import uuid
from fastapi import APIRouter, Depends, UploadFile, File, HTTPException, status, Request
from fastapi.responses import FileResponse
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.session import get_db
from app.api.deps import get_current_user
from app.models.user import User
from app.models.audit_event import AuditEvent
from app.schemas.upload import ImageValidationResponse
from app.services.file_validator import process_and_store_image, detect_file_type
from app.core.config import settings

router = APIRouter()


@router.post("/upload", response_model=ImageValidationResponse)
async def upload_radiograph(
    request: Request,
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> ImageValidationResponse:
    """
    Ingests and validates a musculoskeletal radiograph (PNG, JPEG, DICOM).
    Stores file securely in private internal storage without exposing public static paths.
    """
    client_ip = request.client.host if request.client else "unknown"

    try:
        content = await file.read()
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Failed to read upload payload: {str(exc)}",
        )

    # Execute content-based validation and private storage
    result = await process_and_store_image(filename=file.filename or "unknown", content=content)

    if not result.is_valid:
        audit = AuditEvent(
            event_type="IMAGE_UPLOAD_REJECTED",
            user_id=current_user.id,
            ip_address=client_ip,
            details=f"File rejected. Format: {result.file_format}, Errors: {', '.join(result.errors)}",
        )
        db.add(audit)
        await db.commit()

        return ImageValidationResponse(
            imageId="",
            isValid=False,
            fileFormat=result.file_format,
            fileSizeBytes=result.size_bytes,
            width=result.width,
            height=result.height,
            isReadable=result.is_readable,
            errors=result.errors,
        )

    # Record successful upload in audit log
    audit = AuditEvent(
        event_type="IMAGE_UPLOAD_SUCCESS",
        user_id=current_user.id,
        ip_address=client_ip,
        resource_id=result.image_id,
        details=f"Radiograph stored privately: {result.image_id} ({result.width}x{result.height}, {result.size_bytes} bytes)",
    )
    db.add(audit)
    await db.commit()

    return ImageValidationResponse(
        imageId=result.image_id,
        isValid=True,
        fileFormat=result.file_format,
        fileSizeBytes=result.size_bytes,
        width=result.width,
        height=result.height,
        isReadable=True,
        errors=[],
    )


@router.get("/upload/{image_id}")
async def get_private_radiograph(
    image_id: str,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """
    Secure, authenticated streaming endpoint for private medical radiographs.
    Never exposes raw filesystem paths; requires active clinical authorization.
    """
    client_ip = request.client.host if request.client else "unknown"

    # Validate image_id format (UUIDv4)
    try:
        uuid.UUID(image_id)
    except ValueError:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid radiograph identifier.")

    target_file = (settings.STORAGE_DIR / f"{image_id}.bin").resolve()

    # Path traversal protection
    if not str(target_file).startswith(str(settings.STORAGE_DIR.resolve())):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied.")

    if not target_file.is_file():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Radiograph record not found.")

    # Audit access
    audit = AuditEvent(
        event_type="IMAGE_ACCESSED",
        user_id=current_user.id,
        ip_address=client_ip,
        resource_id=image_id,
        details=f"Radiograph {image_id} accessed by {current_user.id}",
    )
    db.add(audit)
    await db.commit()

    content_sample = target_file.read_bytes()[:132]
    mime_type = detect_file_type(content_sample)
    if mime_type == "unknown":
        mime_type = "application/octet-stream"

    return FileResponse(
        path=target_file,
        media_type=mime_type,
        headers={
            "Cache-Control": "private, no-cache, no-store, must-revalidate",
            "Content-Disposition": f'inline; filename="radiograph-{image_id[:8]}"',
        },
    )
