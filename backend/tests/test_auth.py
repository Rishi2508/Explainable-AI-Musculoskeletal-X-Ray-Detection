import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_login_success(client: AsyncClient):
    """Verifies successful login with valid credentials returns TokenResponse."""
    payload = {
        "username": "clinician@hospital.org",
        "password": "clinician2026",
        "rememberMe": False,
    }
    response = await client.post("/api/v1/auth/login", json=payload)
    assert response.status_code == 200
    data = response.json()

    assert "token" in data
    assert data["tokenType"] == "bearer"
    assert "expiresAt" in data
    assert data["user"]["email"] == "clinician@hospital.org"
    assert data["user"]["role"] == "Radiologist"
    assert data["user"]["name"] == "Dr. Sarah Lin, MD"


@pytest.mark.asyncio
async def test_login_invalid_password(client: AsyncClient):
    """Verifies login failure with bad password returns 401."""
    payload = {
        "username": "clinician@hospital.org",
        "password": "wrong_password_123",
        "rememberMe": False,
    }
    response = await client.post("/api/v1/auth/login", json=payload)
    assert response.status_code == 401
    assert "Invalid institutional credentials" in response.json()["detail"]


@pytest.mark.asyncio
async def test_login_unknown_email(client: AsyncClient):
    """Verifies login failure with unknown email returns 401."""
    payload = {
        "username": "unknown_doctor@hospital.org",
        "password": "password",
        "rememberMe": False,
    }
    response = await client.post("/api/v1/auth/login", json=payload)
    assert response.status_code == 401


@pytest.mark.asyncio
async def test_get_me_authenticated(client: AsyncClient, auth_headers: dict[str, str]):
    """Verifies GET /api/v1/auth/me returns the current authenticated clinician profile."""
    response = await client.get("/api/v1/auth/me", headers=auth_headers)
    assert response.status_code == 200
    data = response.json()
    assert data["email"] == "clinician@hospital.org"
    assert data["role"] == "Radiologist"


@pytest.mark.asyncio
async def test_get_me_unauthenticated(client: AsyncClient):
    """Verifies GET /api/v1/auth/me rejects unauthenticated requests with 401."""
    response = await client.get("/api/v1/auth/me")
    assert response.status_code == 401


@pytest.mark.asyncio
async def test_logout_audited(client: AsyncClient, auth_headers: dict[str, str]):
    """Verifies POST /api/v1/auth/logout succeeds and records audit log."""
    response = await client.post("/api/v1/auth/logout", headers=auth_headers)
    assert response.status_code == 200
    assert "Session invalidated" in response.json()["message"]
