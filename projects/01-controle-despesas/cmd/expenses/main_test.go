package main

import (
	"bytes"
	"strings"
	"testing"
)

func TestRunPrintsTotalInCents(t *testing.T) {
	input := `[ {"description":"Livro","amount_cents":4590}, {"description":"Café","amount_cents":250} ]`
	var output bytes.Buffer
	if err := run(strings.NewReader(input), &output); err != nil {
		t.Fatalf("run() error = %v", err)
	}
	if got, want := output.String(), "total: 48.40\n"; got != want {
		t.Fatalf("output = %q, want %q", got, want)
	}
}

func TestRunRejectsMalformedJSON(t *testing.T) {
	if err := run(strings.NewReader(`{"broken":`), &bytes.Buffer{}); err == nil {
		t.Fatal("run() error = nil, want malformed JSON error")
	}
}

func TestRunRejectsInvalidExpense(t *testing.T) {
	input := `[{"description":" ","amount_cents":100}]`
	if err := run(strings.NewReader(input), &bytes.Buffer{}); err == nil {
		t.Fatal("run() error = nil, want invalid expense error")
	}
}
