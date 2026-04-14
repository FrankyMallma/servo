package utils

import (
	"bytes"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"mime"
	"mime/multipart"
	"net/http"
	"os"
	"path/filepath"

	"github.com/99designs/gqlgen/graphql"
	"github.com/google/uuid"
)

type BodyError struct {
	Message string
}
type BodyOk struct {
	StatusCode int    `json:"status_code"`
	Message    string `json:"message"`
	Data       string `json:"data"`
}

type contentTypeWriter struct {
	io.Writer
	contentType string
}

type FileMessage struct {
	Content  []byte `json:"content"`  // The image file content
	Mimetype string `json:"mimetype"` // The MIME type of the image (e.g., "image/jpeg")
	Filename string `json:"filename"` // The name of the file (e.g., "example.jpg")
}

func (w contentTypeWriter) Write(p []byte) (n int, err error) {
	return w.Writer.Write(p)
}

func SaveFileTemp(file *graphql.Upload) (string, error) {
	uploadFiles := "tmp/"
	id := uuid.New()
	filename := uploadFiles + id.String() + filepath.Ext(file.Filename)

	content, err := io.ReadAll(file.File)
	if err != nil {
		return "", err
	}

	err = os.WriteFile(filename, content, 0644)
	if err != nil {
		return "", err
	}
	return filename, nil
}

func DeleteFileTemp(filename string) error {
	err := os.Remove(filename)
	if err != nil {
		return err
	}
	return nil
}

func UploadToStorage(filename string) (*string, error) {

	url := os.Getenv("GATEWAY_API_URL") + "/api/cold-treatment/storage"

	file, err := os.Open(filename)
	if err != nil {
		return nil, fmt.Errorf("failed to open file: %w", err) // Wrap error for context
	}

	defer file.Close() // Close file immediately after opening

	// Create the multipart form
	body := &bytes.Buffer{}
	writer := multipart.NewWriter(body) // Write directly to the buffer
	part, err := writer.CreateFormFile("file", filepath.Base(filename))

	fileExt := filepath.Ext(filename)
	contentType := mime.TypeByExtension(fileExt)
	if contentType == "" { // Handle cases where mime type is unknown
		contentType = "application/octet-stream" // Default to octet-stream if unknown
	}
	partWithContentType := contentTypeWriter{
		Writer:      part,
		contentType: contentType,
	}

	if err != nil {
		return nil, fmt.Errorf("failed to create form file: %w", err) // Wrap
	}
	if _, err := io.Copy(partWithContentType, file); err != nil { // Copy file content
		return nil, fmt.Errorf("failed to copy file data to form: %w", err) // Wrap
	}
	if err := writer.Close(); err != nil { // Must close the writer
		return nil, fmt.Errorf("failed to close multipart writer: %w", err) // Wrap
	}

	req, err := http.NewRequest(http.MethodPost, url, body)
	if err != nil {
		return nil, fmt.Errorf("failed to create request: %w", err) // Wrap error
	}
	req.Header.Set("Content-Type", writer.FormDataContentType())

	client := &http.Client{} // Usually better to reuse an http.Client
	resp, err := client.Do(req)
	if err != nil {
		return nil, fmt.Errorf("failed to send request: %w", err) // Wrap
	}
	defer resp.Body.Close() // Close response body

	if resp.StatusCode != http.StatusCreated {
		var bodyError BodyError
		if err := json.NewDecoder(resp.Body).Decode(&bodyError); err != nil {
			return nil, fmt.Errorf("failed to decode error response: %w", err) // Wrap
		}
		return nil, fmt.Errorf("upload failed: %s: %s", resp.Status, bodyError.Message) // More informative error
	}

	var bodyCreated BodyOk
	if err := json.NewDecoder(resp.Body).Decode(&bodyCreated); err != nil {
		return nil, fmt.Errorf("failed to decode success response: %w", err) // Wrap
	}

	return &bodyCreated.Data, nil
}

func SaveOnStorage(file *graphql.Upload) (string, error) {
	if file != nil {
		filename, err := SaveFileTemp(file)
		if err != nil {
			return "", err
		}

		file_name, err := UploadToStorage(filename)

		if err != nil {
			// DeleteFileTemp(filename)
			return "", err
		}
		DeleteFileTemp(filename)

		return *file_name, nil
	}
	return "", nil
}

func DeleteFromStorage(filename string) error {

	url := os.Getenv("GATEWAY_API_URL") + "/api/cold-treatment/storage"

	at := map[string]interface{}{
		"filename": filename,
	}
	a, _ := json.Marshal(at)

	body := bytes.NewBuffer(a)
	request, _ := http.NewRequest("DELETE", url, body)
	request.Header.Add("Content-Type", "application/json")
	client := &http.Client{}
	response, err := client.Do(request)

	if err != nil {
		return err
	}

	// if response.StatusCode != http.StatusOK {
	// 	var body_error = BodyError{}
	// 	return errors.New(response.Status + ":" + body_error.Message)
	// }

	if response.StatusCode != http.StatusOK && response.StatusCode != http.StatusNoContent {
		var body_error = BodyError{}
		return errors.New(response.Status + ":" + body_error.Message)
	}

	defer response.Body.Close()

	return nil
}

// func SaveOnStorageNats(nc *nats.Conn, file graphql.Upload) (string, error) {
// 	fileBytes, err := io.ReadAll(file.File)
//
// 	if err != nil {
// 		fmt.Printf("Failed to read image file: %v", err)
// 		return "", err
// 	}
//
// 	message := FileMessage{
// 		Content:  fileBytes,
// 		Mimetype: file.ContentType,
// 		Filename: file.Filename,
// 	}
// 	messageJSON, err := json.Marshal(message)
// 	if err != nil {
// 		fmt.Printf("Failed to serialize message to JSON: %v", err)
// 		return "", err
// 	}
//
// 	subject := "storage.cold-treatment.save-file"
// 	msg, err := nc.Request(subject, messageJSON, 10*time.Second)
// 	if err != nil {
// 		fmt.Printf("Failed to send request to NATS: %v", err)
// 		return "", err
// 	}
//
// 	url := string(msg.Data)
// 	fmt.Printf("Received URL from microservice: %s", url)
//
// 	return url, nil
// }
