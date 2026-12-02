package domain

import "context"

type ExecutionRequest struct {
	Code string `json:"code"`
}
type ExecutionResult struct {
	Output        string `json:"output,omitempty"`
	CompileErrors string `json:"compile_errors,omitempty"`
	Errors        string `json:"errors,omitempty"`
}
type Playground interface {
	Execute(context.Context, string) (ExecutionResult, error)
}
