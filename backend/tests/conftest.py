import io
import shutil
from typing import AsyncGenerator
import pytest
from httpx import AsyncClient, ASGITransport
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession
from sqlalchemy.pool import StaticPool
from PIL import Image

from app.main import app
from app.db.base import Base
from app.db.session import get_db
from app.models.user import User
from app.core.security import get_password_hash, create_access_token
from app.core.config import settings

# Dedicated isolated test database using in-memory aiosqlite
TEST_DATABASE_URL = "sqlite+aiosqlite:///:memory:"

test_engine = create_async_engine(
    TEST_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)

TestingSessionLocal = async_sessionmaker(
    bind=test_engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autoflush=False,
)

TEST_STORAGE_DIR = settings.STORAGE_DIR / "test_scratch"


@pytest.fixture(scope="session", autouse=True)
def setup_test_storage():
    """Configures isolated scratch directory for tests and cleans up afterwards."""
    TEST_STORAGE_DIR.mkdir(parents=True, exist_ok=True)
    orig_storage = settings.STORAGE_DIR
    settings.STORAGE_DIR = TEST_STORAGE_DIR
    yield
    settings.STORAGE_DIR = orig_storage
    if TEST_STORAGE_DIR.exists():
        shutil.rmtree(TEST_STORAGE_DIR, ignore_errors=True)


@pytest.fixture(scope="function")
async def db_session() -> AsyncGenerator[AsyncSession, None]:
    """Provides a fresh isolated database schema per test function."""
    async with test_engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with TestingSessionLocal() as session:
        # Pre-seed a known test clinician
        test_user = User(
            id="usr-test-01",
            email="clinician@hospital.org",
            name="Dr. Sarah Lin, MD",
            password_hash=get_password_hash("clinician2026"),
            role="Radiologist",
            institution="Stanford Health Care",
            department="Department of Radiology",
            avatar_url="https://example.com/avatar.jpg",
            is_active=True,
        )
        session.add(test_user)
        await session.commit()
        yield session

    async with test_engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)


@pytest.fixture(scope="function")
async def client(db_session: AsyncSession) -> AsyncGenerator[AsyncClient, None]:
    """Provides an async HTTP test client with database dependency override."""
    async def override_get_db():
        yield db_session

    app.dependency_overrides[get_db] = override_get_db

    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        yield ac

    app.dependency_overrides.clear()


@pytest.fixture(scope="function")
def auth_headers() -> dict[str, str]:
    """Generates a valid Authorization header for the test clinician."""
    token, _ = create_access_token(
        subject="usr-test-01",
        claims={"role": "Radiologist", "email": "clinician@hospital.org"},
    )
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture
def sample_png_bytes() -> bytes:
    """Generates a real, non-empty PNG radiograph simulation image in memory."""
    img = Image.new("L", (512, 512), color=30)
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    return buf.getvalue()


@pytest.fixture
def sample_jpeg_bytes() -> bytes:
    """Generates a real, non-empty JPEG image in memory."""
    img = Image.new("RGB", (400, 400), color=(20, 25, 30))
    buf = io.BytesIO()
    img.save(buf, format="JPEG")
    return buf.getvalue()
