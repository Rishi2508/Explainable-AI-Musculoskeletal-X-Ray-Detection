from fastapi import Request, status
from fastapi.responses import JSONResponse
import logging

logger = logging.getLogger("msk_xai.exceptions")


class MedicalImageValidationError(Exception):
    """Raised when an uploaded radiograph fails cryptographic or structural validation."""

    def __init__(self, message: str, errors: list[str]):
        super().__init__(message)
        self.message = message
        self.errors = errors


class DatabaseConnectionFailClosedError(Exception):
    """Raised when the primary relational database (PostgreSQL) is unreachable."""

    def __init__(self, message: str):
        super().__init__(message)
        self.message = message


async def medical_image_validation_exception_handler(
    request: Request, exc: MedicalImageValidationError
) -> JSONResponse:
    logger.warning(f"Medical image validation rejected: {exc.message} (Errors: {exc.errors})")
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={
            "detail": exc.message,
            "errors": exc.errors,
            "isValid": False,
        },
    )


async def database_fail_closed_exception_handler(
    request: Request, exc: DatabaseConnectionFailClosedError
) -> JSONResponse:
    logger.critical(f"Fail-closed database connectivity fault: {exc.message}")
    return JSONResponse(
        status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        content={
            "detail": "Service unavailable: Database connection failed. The application fails closed to protect audit and patient data integrity.",
            "status": "unhealthy",
        },
    )
