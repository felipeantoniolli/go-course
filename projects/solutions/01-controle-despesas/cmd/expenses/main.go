package main

import (
	"fmt"
	"io"
	"os"

	"golearn.dev/controle-despesas"
)

func run(input io.Reader, output io.Writer) error {
	items, err := expense.Decode(input)
	if err != nil {
		return err
	}
	for index, item := range items {
		if err := item.Validate(); err != nil {
			return fmt.Errorf("despesa %d: %w", index+1, err)
		}
	}
	amount := expense.Total(items)
	_, err = fmt.Fprintf(output, "total: %d.%02d\n", amount/100, amount%100)
	return err
}

func main() {
	if err := run(os.Stdin, os.Stdout); err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
}
