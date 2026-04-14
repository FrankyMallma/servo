package nats

type StandardRequest[T any] struct {
	Data T `json:"data"`
}

type StandardResponse[T any] struct {
	Success bool   `json:"success,omitempty"`
	Message T      `json:"message,omitempty"`
	Error   string `json:"error,omitempty"`
}

// NewStandardRequest is a helper function to easily create a new standard request.
func NewStandardRequest[T any](payload T) StandardRequest[T] {
	return StandardRequest[T]{
		Data: payload,
	}
}

func NewSuccessResponse[T any](message T) StandardResponse[T] {
	return StandardResponse[T]{
		Success: true,
		Message: message,
	}
}
func NewErrorResponse[T string](message string) StandardResponse[T] {
	return StandardResponse[T]{
		Success: false,
		Message: "",
		Error:   message,
	}
}
