.PHONY: help build up down logs restart clean seed shell prisma-studio

help: ## Show this help message
	@echo 'Usage: make [target]'
	@echo ''
	@echo 'Available targets:'
	@awk 'BEGIN {FS = ":.*?## "} /^[a-zA-Z_-]+:.*?## / {printf "  %-15s %s\n", $$1, $$2}' $(MAKEFILE_LIST)

build: ## Build Docker images
	docker-compose build

up: ## Start production containers
	docker-compose up -d app

up-dev: ## Start development containers with hot reload
	docker-compose --profile dev up app-dev

down: ## Stop all containers
	docker-compose down

logs: ## View logs from production container
	docker-compose logs -f app

logs-dev: ## View logs from development container
	docker-compose --profile dev logs -f app-dev

restart: ## Restart production containers
	docker-compose restart app

restart-dev: ## Restart development containers
	docker-compose --profile dev restart app-dev

clean: ## Remove containers, volumes, and images
	docker-compose down -v
	docker-compose --profile dev down -v
	docker rmi task-manager-app task-manager-app-dev 2>/dev/null || true

seed: ## Seed the database with sample data
	docker-compose exec app npx prisma db seed

shell: ## Open shell in production container
	docker-compose exec app sh

shell-dev: ## Open shell in development container
	docker-compose --profile dev exec app-dev sh

prisma-studio: ## Open Prisma Studio
	docker-compose exec app npx prisma studio

prisma-generate: ## Generate Prisma Client
	docker-compose exec app npx prisma generate

prisma-push: ## Push database schema
	docker-compose exec app npx prisma db push

status: ## Show container status
	docker-compose ps

rebuild: ## Rebuild and restart containers
	docker-compose down
	docker-compose build --no-cache
	docker-compose up -d app

rebuild-dev: ## Rebuild and restart development containers
	docker-compose --profile dev down
	docker-compose --profile dev build --no-cache
	docker-compose --profile dev up -d app-dev
