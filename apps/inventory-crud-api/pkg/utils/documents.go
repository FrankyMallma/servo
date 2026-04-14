package utils

import (
	"encoding/base64"
	"fmt"
	"io"
	"log"
	"sync"

	"github.com/99designs/gqlgen/graphql"
	"github.com/nats-io/nats.go"
	"github.com/servotec/inventory-crud-api/pkg/models"
	n "github.com/servotec/inventory-crud-api/pkg/nats"
)

type SaveStorageRequest struct {
	Content  string `json:"content"`
	Mimetype string `json:"mimetype"`
	Filename string `json:"filename"`
	Compress string `json:"compress"`
}

type SaveStorageResponse struct {
	Filename  string `json:"filename"`
	Thumbnail string `json:"thumbnail"`
}

func SaveOnStorageNats(nc *nats.Conn, files []*graphql.Upload) ([]*models.Document, error) {
	var (
		documents []*models.Document
		wg        sync.WaitGroup
		mutex     sync.Mutex
		errs      []error
	)

	for _, f := range files {
		wg.Add(1)
		go func(i *graphql.Upload) {
			defer wg.Done()

			// Read file content
			// println("SaveStorageRequest", i.Filename, i.ContentType)
			content, err := io.ReadAll(i.File)
			if err != nil {
				log.Printf("Error reading file: %v", err)
				mutex.Lock()
				errs = append(errs, err)
				mutex.Unlock()
				return
			}

			// Encode to base64
			base64Content := base64.StdEncoding.EncodeToString(content)

			// Create request with actual upload data
			response, err := n.Request[SaveStorageRequest, SaveStorageResponse](
				nc,
				"storage.cold-treatment.save-file",
				SaveStorageRequest{
					Content:  base64Content,
					Mimetype: i.ContentType,
					Filename: i.Filename,
					Compress: "true",
				})

			if err != nil {
				mutex.Lock()
				errs = append(errs, err)
				mutex.Unlock()
				return
			}

			// Create document
			doc := &models.Document{
				Filename:  response.Filename,
				Thumbnail: response.Thumbnail,
			}

			mutex.Lock()
			documents = append(documents, doc)
			mutex.Unlock()
		}(f)
	}
	wg.Wait()
	if len(errs) > 0 {
		return documents, fmt.Errorf("%d errors occurred during file processing", len(errs))
	}
	return documents, nil
}

type DeleteStorageRequest struct {
	Filename string `json:"filename"`
}

func DeleteOnStorageNats(nc *nats.Conn, docs []*models.Document) ([]*models.Document, error) {
	var (
		documents []*models.Document
		wg        sync.WaitGroup
		mutex     sync.Mutex
		errs      = make(chan error, len(docs))
	)

	for _, d := range docs {
		wg.Add(1)
		go func(i *models.Document) {
			defer wg.Done()
			_, err := n.Request[DeleteStorageRequest, string](
				nc,
				"storage.cold-treatment.delete-file",
				DeleteStorageRequest{
					Filename: d.Filename,
				})

			if err != nil {
				log.Printf("NATS request error: %v", err)
				errs <- err
				return
			}
			mutex.Lock()
			documents = append(documents, d)
			mutex.Unlock()
		}(d)
	}
	wg.Wait()
	close(errs)

	if len(errs) > 0 {
		// return nil, <-errs
		return documents, fmt.Errorf("%d errors occurred during file processing", len(errs))
	}
	return documents, nil
}
