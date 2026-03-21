# Momo Store

Интернет-магазин пельменей. Бэкенд — Go, фронтенд — Vue.js + Nginx.

## Локальный запуск

```bash
docker-compose up --build
```

Фронтенд: http://localhost/momo-store/, бэкенд: http://localhost:8081.

## CI/CD

Пайплайн срабатывает на ветки `main`, `release`, `dev`.  
Корневой `.gitlab-ci.yml` запускает дочерние пайплайны при изменениях в `backend/**` или `frontend/**`.

Стадии каждого пайплайна:

| Стадия    | Действие                              |
|-----------|---------------------------------------|
| `test`    | SAST + юнит-тесты                     |
| `build`   | Сборка Docker-образа через Kaniko     |
| `release` | Тегирование образа версией и `latest` |

Образы публикуются в GitLab Container Registry:
- `gitlab.praktikum-services.ru:5050/std-043-16/momo-store/momo-backend`
- `gitlab.praktikum-services.ru:5050/std-043-16/momo-store/momo-frontend`

## Git Flow

| Ветка                      | Назначение        | test | build | publish image |
|----------------------------|-------------------|------|-------|---------------|
| `feature/*`, `fix/*` и др. | разработка        | ✅   | ✅    | ❌            |
| `dev`                      | интеграция        | ✅   | ✅    | ✅            |
| `main`                     | стабильный код    | ✅   | ✅    | ✅            |
| `release`                  | production-релиз  | ✅   | ✅    | ✅            |

**Процесс:**
1. Разработка ведётся в `feature/*` ветках
2. После проверки мёржится в `dev`
3. После тестирования мёржится в `main`
4. Для деплоя в production — мёрж в `release` (триггерит деплой в k8s через infrastructure-store)

## Версионирование

Docker-образы тегируются по схеме:

```
{BRANCH_NAME}-{BASE_VERSION}.{PIPELINE_ID}
```

`BASE_VERSION` задаётся вручную в переменной `BASE_VERSION` в `.gitlab-ci.yml` компонента (backend/frontend). Дополнительно образ всегда тегируется как `latest`.

## Деплой в Kubernetes

Манифесты — в репозитории [infrastructure-store](https://gitlab.praktikum-services.ru/std-043-16/infrastructure-store).

### Локально через Minikube

Предполагается что репозитории `momo-store` и `infrastructure-store` клонированы в одну директорию.

```bash
minikube start --driver=kvm2
minikube addons enable ingress; kubectl wait --namespace ingress-nginx \
  --for=condition=ready pod \
  --selector=app.kubernetes.io/component=controller \
  --timeout=3m

# Собрать образы
docker build -t gitlab.praktikum-services.ru:5050/std-043-16/momo-store/momo-backend:latest ./backend
docker build -t gitlab.praktikum-services.ru:5050/std-043-16/momo-store/momo-frontend:latest ./frontend

# Загрузить образы в minikube
minikube image load gitlab.praktikum-services.ru:5050/std-043-16/momo-store/momo-backend:latest
minikube image load gitlab.praktikum-services.ru:5050/std-043-16/momo-store/momo-frontend:latest

# Задеплоить через Helm
helm upgrade --install momo-store ../infrastructure-store/helm/momo-store/ \
  --namespace momo-store \
  --create-namespace
```

Приложение доступно на `http://$(minikube ip)/momo-store/`.

### Остановка и очистка

```bash
minikube stop && minikube delete
```
