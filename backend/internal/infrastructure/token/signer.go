package token

import (
	"crypto/hmac"
	"crypto/sha256"
	"encoding/base64"
	"encoding/json"
	"errors"
	"strings"
	"time"
)

type Signer struct {
	secret []byte
	ttl    time.Duration
}
type claims struct {
	Subject string `json:"sub"`
	Expires int64  `json:"exp"`
}

func New(secret string, ttl time.Duration) *Signer { return &Signer{secret: []byte(secret), ttl: ttl} }
func (s *Signer) Issue(id string) (string, error) {
	payload, err := json.Marshal(claims{Subject: id, Expires: time.Now().Add(s.ttl).Unix()})
	if err != nil {
		return "", err
	}
	part := base64.RawURLEncoding.EncodeToString(payload)
	return part + "." + s.sign(part), nil
}
func (s *Signer) Verify(raw string) (string, error) {
	parts := strings.Split(raw, ".")
	if len(parts) != 2 {
		return "", errors.New("token inválido")
	}
	if !hmac.Equal([]byte(parts[1]), []byte(s.sign(parts[0]))) {
		return "", errors.New("token inválido")
	}
	b, err := base64.RawURLEncoding.DecodeString(parts[0])
	if err != nil {
		return "", err
	}
	var c claims
	if json.Unmarshal(b, &c) != nil || c.Subject == "" || c.Expires < time.Now().Unix() {
		return "", errors.New("token expirado ou inválido")
	}
	return c.Subject, nil
}
func (s *Signer) sign(value string) string {
	m := hmac.New(sha256.New, s.secret)
	m.Write([]byte(value))
	return base64.RawURLEncoding.EncodeToString(m.Sum(nil))
}
