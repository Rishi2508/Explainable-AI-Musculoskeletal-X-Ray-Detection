# Musculoskeletal XAI Decision Support Backend

A clinical-grade FastAPI backend service supporting the Explainable AI Musculoskeletal X-Ray Detection workflow.

## Quickstart (Windows PowerShell)

### 1. Environment Setup
```powershell
cd backend
uv venv --python 3.12
.\.venv\Scripts\Activate.ps1
uv pip install -e ".[test]"
```

### 2. Configuration
Copy `.env.example` to `backend/.env` and update the connection string:
```powershell
cp ..\.env.example .env
```

### 3. Database (PostgreSQL)
Run PostgreSQL via Docker:
```powershell
docker compose up -d
```
Run database migrations:
```powershell
uv run alembic upgrade head
```

### 4. Running the Development Server
```powershell
uv run uvicorn app.main:app --reload --port 8000
```

### 5. Running Tests
```powershell
uv run pytest tests -v
```
