import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from slowapi.errors import RateLimitExceeded
from slowapi import _rate_limit_exceeded_handler

from app.core.config import settings
from app.core.rate_limit import limiter
from app.core.exceptions import (
    MedicalImageValidationError,
    DatabaseConnectionFailClosedError,
    medical_image_validation_exception_handler,
    database_fail_closed_exception_handler,
)
from app.api.v1.router import api_v1_router
from app.db.session import engine, async_session_factory
from app.db.seed import seed_demo_users_if_enabled

# Configure logging
logging.basicConfig(
    level=logging.INFO if settings.DEBUG else logging.WARNING,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger("msk_xai.main")


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Ensure private storage directory exists
    settings.STORAGE_DIR.mkdir(parents=True, exist_ok=True)
    logger.info(f"Initialized private radiograph storage at: {settings.STORAGE_DIR}")

    # Seed development personas if explicitly configured
    if settings.ENVIRONMENT == "development" and settings.SEED_DEMO_USERS:
        try:
            async with async_session_factory() as session:
                await seed_demo_users_if_enabled(session)
        except Exception as exc:
            logger.warning(f"Development demo seeding skipped or failed: {exc}")

    logger.info(f"MSK XAI Backend initialized in [{settings.ENVIRONMENT}] mode.")
    yield

    # Clean shutdown
    await engine.dispose()
    logger.info("Database engine connections closed.")


def create_application() -> FastAPI:
    app = FastAPI(
        title="Explainable AI Musculoskeletal X-Ray Detection API",
        version="0.1.0",
        description="Clinical-grade decision support backend with Grad-CAM saliency and anti-hallucination gates.",
        lifespan=lifespan,
    )

    # Attach Rate Limiter
    app.state.limiter = limiter
    app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

    # Attach Domain Exception Handlers
    app.add_exception_handler(MedicalImageValidationError, medical_image_validation_exception_handler)
    app.add_exception_handler(DatabaseConnectionFailClosedError, database_fail_closed_exception_handler)

    # CORS configuration
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origin_list,
        allow_credentials=True,
        allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        allow_headers=["*"],
    )

    # Mount v1 Router
    app.include_router(api_v1_router, prefix="/api/v1")

    return app


app = create_application()
