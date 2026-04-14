package main

import (
	"fmt"
	"log"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/servotec/go-resources/pkg/nats"
	"github.com/servotec/inventory-crud-api/pkg/db"
	"github.com/servotec/inventory-crud-api/pkg/server"
	"github.com/servotec/inventory-crud-api/pkg/utils"
)

const (
	serviceName = "InventoryCrudService"
)

func main() {
	ServerDoneChan := make(chan os.Signal, 1)
	signal.Notify(ServerDoneChan, os.Interrupt, syscall.SIGTERM)

	time.Local = time.UTC
	log.Println("server Started")

	db_client, err := db.NewDBClient()
	if err != nil {
		panic(err)
	}
	defer func() {
		log.Println("Closing database connection...")
		db_client.Close()
	}()

	nats_client, err := nats.NewNatsClient(serviceName)
	if err != nil {
		panic(err)
	}
	defer func() {
		log.Println("Closing NATS connection...")
		nats_client.Close()
	}()

	if err := utils.EnsureDir("tmp"); err != nil {
		log.Fatalf("FATAL: could not create tmp directory: %v", err)
	}

	go func() {
		port, isPort := os.LookupEnv("PORT")

		if isPort {
			port = fmt.Sprintf(":%s", port)
			err := server.RunHttpServer(port, nats_client, db_client)
			if err != nil {
				panic(err)
			}
		} else {
			err := server.RunHttpServer(":8080", nats_client, db_client)
			if err != nil {
				panic(err)
			}
		}
	}()

	go func() {
		err = server.RunNatsServer(nats_client, db_client)
		if err != nil {
			panic(err)
		}
	}()

	<-ServerDoneChan

	// http.Serve.Shutdown(ctx)
	log.Println("server Closed")
}
