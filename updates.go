package main

import (
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"time"
)

// Explicit user action only. No manuscript or account data is sent.
func latestVersion() (string, error) {
	client := http.Client{Timeout: 8 * time.Second}
	res, err := client.Get("https://api.github.com/repositories/1497259776/releases?per_page=1")
	if err != nil {
		return "", err
	}
	defer res.Body.Close()
	var rows []struct {
		Tag string `json:"tag_name"`
	}
	if res.StatusCode != 200 || json.NewDecoder(io.LimitReader(res.Body, 1<<20)).Decode(&rows) != nil || len(rows) == 0 || rows[0].Tag == "" {
		return "", errors.New("Consulta no disponible")
	}
	return rows[0].Tag, nil
}
