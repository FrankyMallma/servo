package nats

import (
	"encoding/json"
	"fmt"
	"log"
	"os"
	"time"

	"github.com/nats-io/nats.go"
)

type NatsClient struct {
	Nc *nats.Conn
}

func NewNatsClient(serviceName string) (*NatsClient, error) {
	var err error
	var nats_server string

	nats_server, isNatsServer := os.LookupEnv("NATS_SERVER")
	if isNatsServer {
		nats_server = fmt.Sprintf("%s", nats_server)
	} else {
		nats_server = nats.DefaultURL
	}
	nc, err := nats.Connect(nats_server,
		nats.Name(serviceName),
		nats.RetryOnFailedConnect(true),
		nats.MaxReconnects(10),
		nats.ReconnectWait(1*time.Second),
		nats.ErrorHandler(func(conn *nats.Conn, sub *nats.Subscription, err error) {
			log.Printf("[NATS Error] Service: %s, Subject: %s, Error: %v", serviceName, sub.Subject, err)
		}),
		nats.ClosedHandler(func(conn *nats.Conn) {
			log.Printf("[NATS Closed] Service: %s, Connection closed.", serviceName)
		}),
		nats.ReconnectHandler(func(conn *nats.Conn) {
			// Note that this will be invoked for the first asynchronous connect.
			log.Printf("[NATS Reconnect] Service: %s, Reconnected to: %s", serviceName, conn.ConnectedUrl())
		}))
	if err != nil {
		return nil, err
	}
	log.Printf("[%s] Connected to NATS at %s", serviceName, nc.ConnectedUrl())

	return &NatsClient{
		Nc: nc,
	}, nil
}

func (nc *NatsClient) AddListener(subject string, fn func(msg *nats.Msg) (T any, err error)) error {
	_, err := nc.Nc.Subscribe(subject, func(msg *nats.Msg) {
		data, err := fn(msg)
		if err != nil {
			resp := NewErrorResponse(err.Error())
			respBytes, _ := json.Marshal(resp)
			msg.Respond(respBytes)
		}
		resp := NewSuccessResponse(data)
		respBytes, _ := json.Marshal(resp)
		msg.Respond(respBytes)
	})
	if err != nil {
		log.Fatalf("[%s] Error subscribing: %v", subject, err)
		return err
	}
	log.Printf("[%s] subscribed", subject)
	return nil
}

func (c *NatsClient) Close() {
	if c.Nc != nil {
		// graceful way to shut down a NATS client.
		c.Nc.Drain()
		// but calling Close() is safe and ensures it's closed if Drain() errors out.
		c.Nc.Close()
	}
}

func Request[P any, R any](
	nc *nats.Conn,
	subject string,
	data P) (R, error) {
	timeout := 10 * time.Second

	var i R
	request := NewStandardRequest(data)

	requestBytes, err := json.Marshal(request)
	if err != nil {
		return i, err
	}
	msg, err := nc.Request(subject, []byte(requestBytes), timeout)
	if err != nil {
		log.Printf("%s service is unavailable", err)
		return i, err
	}
	var response StandardResponse[R]
	if err := json.Unmarshal(msg.Data, &response); err != nil {
		return i, err
	}

	if !response.Success {
		return i, fmt.Errorf("%s", response.Error)
	}

	return response.Message, nil
}
