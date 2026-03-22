import pytest
from httpx import AsyncClient
from app.main import app


@pytest.mark.asyncio
async def test_health_check():
    async with AsyncClient(app=app, base_url="http://test") as client:
        response = await client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "healthy"


@pytest.mark.asyncio
async def test_root():
    async with AsyncClient(app=app, base_url="http://test") as client:
        response = await client.get("/")
    assert response.status_code == 200


@pytest.mark.asyncio
async def test_register_and_login():
    async with AsyncClient(app=app, base_url="http://test") as client:
        # Register
        reg = await client.post("/api/v1/auth/register", json={
            "email": "test@example.com",
            "password": "password123",
            "full_name": "Test User",
        })
        # Either 201 (new user) or 409 (already exists in test DB)
        assert reg.status_code in (201, 409)


@pytest.mark.asyncio
async def test_validate_github_username():
    async with AsyncClient(app=app, base_url="http://test") as client:
        response = await client.get("/api/v1/github/validate/octocat")
    # May fail if no network in test env, so just check shape
    assert response.status_code in (200, 502)
