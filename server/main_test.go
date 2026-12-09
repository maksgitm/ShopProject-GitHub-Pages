package main

import (
	"bytes"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
)

func TestProductsHandlerFiltersCatalog(t *testing.T) {
	api := &API{}
	request := httptest.NewRequest(http.MethodGet, "/api/products?category=Аудио&q=buds", nil)
	response := httptest.NewRecorder()

	api.productsHandler(response, request)

	if response.Code != http.StatusOK {
		t.Fatalf("expected status %d, got %d", http.StatusOK, response.Code)
	}
	var result struct {
		Count int       `json:"count"`
		Items []Product `json:"items"`
	}
	if err := json.Unmarshal(response.Body.Bytes(), &result); err != nil {
		t.Fatalf("decode response: %v", err)
	}
	if result.Count != 1 || len(result.Items) != 1 || result.Items[0].ID != "air" {
		t.Fatalf("unexpected filtered result: %+v", result)
	}
}

func TestCreateRequestHandlerStoresValidRequest(t *testing.T) {
	path := filepath.Join(t.TempDir(), "requests.jsonl")
	api := &API{requestsFile: path}
	body := `{"name":"Алексей","email":"alex@example.test","phone":"+7 (495) 123-45-67","topic":"Заказ","comment":"Перезвонить днём","items":[{"id":"studio","name":"Studio Wireless","quantity":1,"price":7490}],"total":7490}`
	request := httptest.NewRequest(http.MethodPost, "/api/requests", bytes.NewBufferString(body))
	request.Header.Set("Content-Type", "application/json")
	response := httptest.NewRecorder()

	api.createRequestHandler(response, request)

	if response.Code != http.StatusCreated {
		t.Fatalf("expected status %d, got %d: %s", http.StatusCreated, response.Code, response.Body.String())
	}
	stored, err := os.ReadFile(path)
	if err != nil {
		t.Fatalf("read stored request: %v", err)
	}
	if !strings.Contains(string(stored), `"Studio Wireless"`) || !strings.Contains(string(stored), `"total":7490`) {
		t.Fatalf("stored request is incomplete: %s", stored)
	}
}

func TestCreateRequestHandlerRejectsInvalidPhone(t *testing.T) {
	api := &API{requestsFile: filepath.Join(t.TempDir(), "requests.jsonl")}
	body := `{"name":"Алексей","email":"alex@example.test","phone":"123","topic":"Заказ","items":[],"total":0}`
	request := httptest.NewRequest(http.MethodPost, "/api/requests", bytes.NewBufferString(body))
	response := httptest.NewRecorder()

	api.createRequestHandler(response, request)

	if response.Code != http.StatusUnprocessableEntity {
		t.Fatalf("expected status %d, got %d", http.StatusUnprocessableEntity, response.Code)
	}
}
