package playground

import (
	"context"
	"encoding/json"
	"fmt"
	"golearn/backend/internal/domain"
	"net/http"
	"net/url"
	"strings"
	"time"
)

type Client struct {
	endpoint   string
	httpClient *http.Client
}

func NewClient(endpoint string) *Client {
	return &Client{endpoint: endpoint, httpClient: &http.Client{Timeout: 12 * time.Second}}
}
func (c *Client) Execute(ctx context.Context, code string) (domain.ExecutionResult, error) {
	form := url.Values{"body": {code}, "version": {"2"}}
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, c.endpoint, strings.NewReader(form.Encode()))
	if err != nil {
		return domain.ExecutionResult{}, err
	}
	req.Header.Set("Content-Type", "application/x-www-form-urlencoded")
	req.Header.Set("User-Agent", "GoLearn/0.1 (educational Go learning platform; contact: hello@golearn.local)")
	res, err := c.httpClient.Do(req)
	if err != nil {
		return domain.ExecutionResult{}, fmt.Errorf("serviço de execução indisponível: %w", err)
	}
	defer res.Body.Close()
	if res.StatusCode != 200 {
		return domain.ExecutionResult{}, fmt.Errorf("serviço de execução respondeu com status %d", res.StatusCode)
	}
	var response struct {
		Errors string `json:"Errors"`
		Events []struct {
			Message string `json:"Message"`
			Kind    string `json:"Kind"`
		} `json:"Events"`
		Status int `json:"Status"`
	}
	if err := json.NewDecoder(res.Body).Decode(&response); err != nil {
		return domain.ExecutionResult{}, fmt.Errorf("resposta inválida do serviço de execução: %w", err)
	}
	if response.Errors != "" {
		return domain.ExecutionResult{CompileErrors: response.Errors}, nil
	}
	var output strings.Builder
	for _, event := range response.Events {
		output.WriteString(event.Message)
	}
	if response.Status > 0 {
		fmt.Fprintf(&output, "\nPrograma finalizado com status %d.", response.Status)
	}
	return domain.ExecutionResult{Output: output.String()}, nil
}
