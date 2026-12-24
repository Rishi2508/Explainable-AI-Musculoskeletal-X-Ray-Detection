from fastapi import APIRouter, status, Response
from app.db.session import check_database_connectivity
from app.core.config import settings
from app.schemas.health import HealthResponse

router = APIRouter()


@router.get("/health", response_model=HealthResponse, status_code=status.HTTP_200_OK)
async def health_check(response: Response) -> HealthResponse:
    """
    Checks backend service status and verifies active PostgreSQL connectivity.
    Fails closed with 503 Service Unavailable if database is unreachable.
    """
    db_connected = await check_database_connectivity()

    if not db_connected:
        response.status_code = status.HTTP_503_SERVICE_UNAVAILABLE
        return HealthResponse(
            status="unhealthy",
            database="disconnected",
            environment=settings.ENVIRONMENT,
            version="0.1.0",
        )

    return HealthResponse(
        status="healthy",
        database="connected",
        environment=settings.ENVIRONMENT,
        version="0.1.0",
    )
