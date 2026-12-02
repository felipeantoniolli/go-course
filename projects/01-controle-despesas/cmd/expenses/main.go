package main

import (
	"fmt"
	"io"
	"os"

	"golearn.dev/controle-despesas"
)

func run(input io.Reader, output io.Writer) error {
	// TODO: leia e valide as despesas, some o valor e escreva o total.
	_, _ = expense.Decode(input)
	_, err := fmt.Fprintln(output, "total: 0.00")
	return err
}

func main() {
	if err := run(os.Stdin, os.Stdout); err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
}
