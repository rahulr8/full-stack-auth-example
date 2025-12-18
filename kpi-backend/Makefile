RUN=uv run --env-file .env
# Positional argument parsing
ARGS = $(filter-out $@,$(MAKECMDGOALS))
%:
	@:

.PHONY: help setup run lint test
help: ## Show this help
	@egrep -h '\s##\s' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-27s\033[0m %s\n", $$1, $$2}'

setup: ## Sync dependencies and activate venv
	uv sync && source .venv/bin/activate

run: ## Run backend
	$(RUN) src/main.py

lint: ## Check linting and formatting with Ruff. Type check with Pyright
	$(RUN) pyright src && $(RUN) ruff check src && $(RUN) ruff format --check src

format: ## Format with Ruff
	$(RUN) ruff format src


# Database
.PHONY: db-migrate db-upgrade db-downgrade db-stamp db-init
db-migrate: ## Autogenerate new migration file
	$(RUN) alembic revision --autogenerate -m $(ARGS)

db-upgrade: ## Run migrations
	$(RUN) alembic upgrade head

db-downgrade: ## Downgrade db by one revision
	$(RUN) alembic downgrade -1

db-stamp: ## Set alembic version to migration head value
	$(RUN) alembic stamp head

db-init: ## Initialize database
	$(RUN) invoke -r scripts initDB
