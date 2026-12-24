import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_health_check_healthy(client: AsyncClient, monkeypatch):
    """Verifies GET /api/v1/health returns 200 with healthy status when DB is connected."""
    # Mock check_database_connectivity to True for isolated test
    async def mock_check():
        return True

    monkeypatch.setattr("app.api.v1.health.check_database_connectivity", mock_check)

    response = await client.get("/api/v1/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert data["database"] == "connected"
    assert data["version"] == "0.1.0"


@pytest.mark.asyncio
async def test_health_check_fail_closed_on_db_disconnect(client: AsyncClient, monkeypatch):
    """Verifies GET /api/v1/health fails closed with 503 when DB connectivity is broken."""
    async def mock_check_fail():
        return False

    monkeypatch.setattr("app.api.v1.health.check_database_connectivity", mock_check_fail)

    response = await client.get("/api/v1/health")
    assert response.status_code == 503
    data = response.json()
    assert data["status"] == "unhealthy"
    assert data["database"] == "disconnected"
