package main

import (
	"crypto/rand"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"log"
	"net/http"
	"net/mail"
	"os"
	"path/filepath"
	"strings"
	"sync"
	"time"
	"unicode"
)

type Product struct {
	ID          string `json:"id"`
	Name        string `json:"name"`
	Category    string `json:"category"`
	Kind        string `json:"kind"`
	Price       int    `json:"price"`
	Description string `json:"description"`
}

type RequestItem struct {
	ID       string `json:"id"`
	Name     string `json:"name"`
	Quantity int    `json:"quantity"`
	Price    int    `json:"price"`
}

type CreateRequest struct {
	Name    string        `json:"name"`
	Email   string        `json:"email"`
	Phone   string        `json:"phone"`
	Topic   string        `json:"topic"`
	Comment string        `json:"comment"`
	Items   []RequestItem `json:"items"`
	Total   int           `json:"total"`
}

type SavedRequest struct {
	ID        string    `json:"id"`
	CreatedAt time.Time `json:"createdAt"`
	CreateRequest
}

type API struct {
	requestsFile string
	mu           sync.Mutex
}

var catalog = []Product{
	{ID: "studio", Name: "Studio Wireless", Category: "Аудио", Kind: "Беспроводные наушники", Price: 7490, Description: "Полноразмерные наушники для музыки, работы и поездок."},
	{ID: "pulse", Name: "Pulse Watch S2", Category: "Гаджеты", Kind: "Смарт-часы", Price: 6990, Description: "Уведомления, спортивные режимы и статистика активности."},
	{ID: "air", Name: "Air Buds Lite", Category: "Аудио", Kind: "Беспроводные вкладыши", Price: 3490, Description: "Компактные вкладыши с сенсорным управлением."},
	{ID: "sound", Name: "Sound Mini", Category: "Аудио", Kind: "Портативная колонка", Price: 3990, Description: "Компактная колонка с тканевой отделкой и объёмным звучанием."},
	{ID: "charge", Name: "Charge Pro 20", Category: "Аксессуары", Kind: "Внешний аккумулятор", Price: 2990, Description: "Внешний аккумулятор с USB-C и быстрой зарядкой."},
}

func main() {
	requestsFile := os.Getenv("SHOP_REQUESTS_FILE")
	if requestsFile == "" {
		requestsFile = filepath.Join("server", "data", "requests.jsonl")
	}

	api := &API{requestsFile: requestsFile}
	mux := http.NewServeMux()
	mux.HandleFunc("GET /api/products", api.productsHandler)
	mux.HandleFunc("POST /api/requests", api.createRequestHandler)

	address := os.Getenv("SHOP_API_ADDR")
	if address == "" {
		address = ":8090"
	}
	server := &http.Server{
		Addr:              address,
		Handler:           mux,
		ReadHeaderTimeout: 5 * time.Second,
	}

	log.Printf("ShopProject Go API запущен: http://localhost%s", server.Addr)
	log.Fatal(server.ListenAndServe())
}

// productsHandler — функция №1: выдаёт каталог с фильтрами по категории и поисковому запросу.
func (api *API) productsHandler(w http.ResponseWriter, r *http.Request) {
	category := strings.TrimSpace(r.URL.Query().Get("category"))
	query := strings.ToLower(strings.TrimSpace(r.URL.Query().Get("q")))
	result := make([]Product, 0, len(catalog))

	for _, product := range catalog {
		if category != "" && category != "Все" && !strings.EqualFold(category, product.Category) {
			continue
		}
		searchable := strings.ToLower(strings.Join([]string{product.Name, product.Category, product.Kind, product.Description}, " "))
		if query != "" && !strings.Contains(searchable, query) {
			continue
		}
		result = append(result, product)
	}

	writeJSON(w, http.StatusOK, map[string]any{
		"items": result,
		"count": len(result),
	})
}

// createRequestHandler — функция №2: проверяет заявку и сохраняет её отдельной JSON-строкой.
func (api *API) createRequestHandler(w http.ResponseWriter, r *http.Request) {
	r.Body = http.MaxBytesReader(w, r.Body, 1<<20)
	decoder := json.NewDecoder(r.Body)
	decoder.DisallowUnknownFields()

	var request CreateRequest
	if err := decoder.Decode(&request); err != nil {
		writeError(w, http.StatusBadRequest, "Некорректный JSON или слишком большой запрос")
		return
	}
	if err := validateRequest(request); err != nil {
		writeError(w, http.StatusUnprocessableEntity, err.Error())
		return
	}

	id, err := newRequestID()
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Не удалось создать номер заявки")
		return
	}
	saved := SavedRequest{
		ID:            id,
		CreatedAt:     time.Now().UTC(),
		CreateRequest: request,
	}

	api.mu.Lock()
	defer api.mu.Unlock()

	if err := os.MkdirAll(filepath.Dir(api.requestsFile), 0o750); err != nil {
		writeError(w, http.StatusInternalServerError, "Не удалось подготовить хранилище заявок")
		return
	}
	file, err := os.OpenFile(api.requestsFile, os.O_APPEND|os.O_CREATE|os.O_WRONLY, 0o600)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Не удалось открыть хранилище заявок")
		return
	}
	encoder := json.NewEncoder(file)
	if err := encoder.Encode(saved); err != nil {
		_ = file.Close()
		writeError(w, http.StatusInternalServerError, "Не удалось сохранить заявку")
		return
	}
	if err := file.Close(); err != nil {
		writeError(w, http.StatusInternalServerError, "Не удалось завершить сохранение заявки")
		return
	}

	writeJSON(w, http.StatusCreated, map[string]any{
		"id":        saved.ID,
		"createdAt": saved.CreatedAt,
		"message":   "Заявка сохранена",
	})
}

func validateRequest(request CreateRequest) error {
	name := strings.TrimSpace(request.Name)
	if len([]rune(name)) < 2 || len([]rune(name)) > 80 {
		return errors.New("Имя должно содержать от 2 до 80 символов")
	}

	if _, err := mail.ParseAddress(strings.TrimSpace(request.Email)); err != nil {
		return errors.New("Укажите корректный адрес электронной почты")
	}

	digits := 0
	for _, char := range request.Phone {
		if unicode.IsDigit(char) {
			digits++
		}
	}
	if digits < 10 || digits > 15 {
		return errors.New("Телефон должен содержать от 10 до 15 цифр")
	}

	if strings.TrimSpace(request.Topic) == "" || len([]rune(request.Topic)) > 80 {
		return errors.New("Укажите тему заявки")
	}
	if len([]rune(request.Comment)) > 1000 {
		return errors.New("Комментарий не должен превышать 1000 символов")
	}
	if request.Total < 0 {
		return errors.New("Сумма заявки не может быть отрицательной")
	}
	if len(request.Items) > 100 {
		return errors.New("В заявке слишком много позиций")
	}
	for _, item := range request.Items {
		if strings.TrimSpace(item.ID) == "" || strings.TrimSpace(item.Name) == "" {
			return errors.New("У каждой позиции должны быть указаны товар и идентификатор")
		}
		if item.Quantity < 1 || item.Quantity > 99 || item.Price < 0 {
			return errors.New("Проверьте количество и цену в позициях заявки")
		}
	}
	return nil
}

func newRequestID() (string, error) {
	bytes := make([]byte, 6)
	if _, err := rand.Read(bytes); err != nil {
		return "", fmt.Errorf("generate request id: %w", err)
	}
	return strings.ToUpper(hex.EncodeToString(bytes)), nil
}

func writeJSON(w http.ResponseWriter, status int, value any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(value)
}

func writeError(w http.ResponseWriter, status int, message string) {
	writeJSON(w, status, map[string]string{"error": message})
}
