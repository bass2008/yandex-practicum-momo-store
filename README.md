# Momo Store — Пельменная №2 (NK)

Веб-приложение для заказа пельменей онлайн. Бэкенд написан на Go, фронтенд — на Vue.js, раздаётся через Nginx.

![Momo Store](https://user-images.githubusercontent.com/9394918/167876466-2c530828-d658-4efe-9064-825626cc6db5.png)

## Структура репозитория

```
momo-store/
├── backend/          # Go-приложение (REST API)
│   ├── cmd/          # Точка входа
│   ├── internal/     # Бизнес-логика
│   └── Dockerfile
├── frontend/         # Vue.js SPA
│   ├── src/
│   └── Dockerfile
├── docker-compose.yml
└── .gitlab-ci.yml    # Корневой CI (триггер пайплайнов)
```

## Локальный запуск

### Через Docker Compose (рекомендуется)

```bash
docker-compose up --build
```

Фронтенд будет доступен на http://localhost:80, бэкенд на http://localhost:8081.

### Вручную

**Бэкенд:**
```bash
cd backend
go run ./cmd/api
# тесты:
go test -v ./...
```

**Фронтенд:**
```bash
cd frontend
npm install
NODE_ENV=production VUE_APP_API_URL=http://localhost:8081 npm run serve
```

## CI/CD

Пайплайн запускается при изменениях в ветках `main`, `release`, `dev`.

Корневой `.gitlab-ci.yml` запускает дочерние пайплайны:
- `backend/.gitlab-ci.yml` — при изменениях в `backend/**`
- `frontend/.gitlab-ci.yml` — при изменениях в `frontend/**`

Каждый дочерний пайплайн содержит три стадии:

| Стадия | Что происходит |
|--------|---------------|
| `test` | SAST-анализ + юнит-тесты |
| `build` | Сборка Docker-образа через Kaniko |
| `release` | Тегирование образа версией и `latest` |

Образы публикуются в GitLab Container Registry:
- `gitlab.praktikum-services.ru:5050/std-043-16/momo-store/momo-backend`
- `gitlab.praktikum-services.ru:5050/std-043-16/momo-store/momo-frontend`

## Версионирование

Версия формируется автоматически в CI:

```
{BRANCH_NAME}-{BASE_VERSION}.{PIPELINE_ID}
```

Например: `main-1.0.1.42`

`BASE_VERSION` задаётся вручную в переменной `BASE_VERSION` в `.gitlab-ci.yml` соответствующего компонента при выпуске релиза.

## Релизный цикл

1. Разработка ведётся в ветке `dev`
2. После проверки — merge request в `release`
3. После тестирования на `release` — merge request в `main`
4. В `main` образы тегируются как `latest`
5. При необходимости хотфикса — ветка от `main`, merge request обратно в `main` и `dev`

## Деплой в Kubernetes

> TODO: добавить после настройки кластера и Helm-чарта.

Манифесты и Helm-чарт находятся в репозитории `infrastructure-store`.
