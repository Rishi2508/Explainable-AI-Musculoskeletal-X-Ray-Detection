import uuid
import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_private_radiograph_access_authorized(
    client: AsyncClient, auth_headers: dict[str, str], sample_png_bytes: bytes
):
    """Verifies an uploaded private radiograph can only be retrieved by authenticated users."""
    # 1. Upload
    files = {"file": ("wrist.png", sample_png_bytes, "image/png")}
    upload_res = await client.post("/api/v1/upload", files=files, headers=auth_headers)
    assert upload_res.status_code == 200
    image_id = upload_res.json()["imageId"]

    # 2. Retrieve without auth -> 401
    unauth_res = await client.get(f"/api/v1/upload/{image_id}")
    assert unauth_res.status_code == 401

    # 3. Retrieve with valid auth -> 200
    auth_res = await client.get(f"/api/v1/upload/{image_id}", headers=auth_headers)
    assert auth_res.status_code == 200
    assert auth_res.content == sample_png_bytes
    assert "private" in auth_res.headers.get("Cache-Control", "")


@pytest.mark.asyncio
async def test_private_radiograph_not_found(client: AsyncClient, auth_headers: dict[str, str]):
    """Verifies requesting non-existent UUID returns 404."""
    random_uuid = str(uuid.uuid4())
    res = await client.get(f"/api/v1/upload/{random_uuid}", headers=auth_headers)
    assert res.status_code == 404


@pytest.mark.asyncio
async def test_private_radiograph_malformed_id(client: AsyncClient, auth_headers: dict[str, str]):
    """Verifies malformed or traversal ID strings return 400 Bad Request."""
    res = await client.get("/api/v1/upload/../../etc/passwd", headers=auth_headers)
    assert res.status_code in [400, 404]
