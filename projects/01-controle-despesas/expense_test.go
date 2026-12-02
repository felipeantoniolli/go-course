package expense

import (
	"bytes"
	"errors"
	"strings"
	"testing"
)

func TestExpenseValidate(t *testing.T) {
	tests := []struct {
		name    string
		item    Expense
		wantErr bool
	}{
		{name: "valid", item: Expense{Description: "Café", AmountCents: 1250}},
		{name: "blank description", item: Expense{Description: "  ", AmountCents: 100}, wantErr: true},
		{name: "zero amount", item: Expense{Description: "Café", AmountCents: 0}, wantErr: true},
		{name: "negative amount", item: Expense{Description: "Café", AmountCents: -1}, wantErr: true},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			err := tt.item.Validate()
			if (err != nil) != tt.wantErr {
				t.Fatalf("Validate() error = %v, wantErr %v", err, tt.wantErr)
			}
			if tt.wantErr && !errors.Is(err, ErrInvalidExpense) {
				t.Fatalf("Validate() error = %v, want ErrInvalidExpense", err)
			}
		})
	}
}

func TestTotalDoesNotMutateInput(t *testing.T) {
	items := []Expense{{Description: "A", AmountCents: 125}, {Description: "B", AmountCents: 275}}
	if got := Total(items); got != 400 {
		t.Fatalf("Total() = %d, want 400", got)
	}
	if items[0].AmountCents != 125 {
		t.Fatal("Total() mutated its input")
	}
}

func TestEncodeAndDecodeRoundTrip(t *testing.T) {
	want := []Expense{{Description: "Livro", AmountCents: 4590}}
	var buffer bytes.Buffer
	if err := Encode(&buffer, want); err != nil {
		t.Fatalf("Encode() error = %v", err)
	}
	got, err := Decode(&buffer)
	if err != nil {
		t.Fatalf("Decode() error = %v", err)
	}
	if len(got) != 1 || got[0] != want[0] {
		t.Fatalf("round trip = %#v, want %#v", got, want)
	}
}

func TestDecodeRejectsMalformedJSON(t *testing.T) {
	if _, err := Decode(strings.NewReader(`{"description":`)); err == nil {
		t.Fatal("Decode() error = nil, want malformed JSON error")
	}
}
