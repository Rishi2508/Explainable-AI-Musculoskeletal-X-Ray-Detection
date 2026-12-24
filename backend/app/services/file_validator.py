import io
import uuid
import logging
from pathlib import Path
from typing import Tuple, List, Optional
from PIL import Image
import pydicom
from pydicom.errors import InvalidDicomError

from app.core.config import settings

logger = logging.getLogger("msk_xai.validator")

# Protect against decompression bombs while allowing high-resolution radiographs
Image.MAX_IMAGE_PIXELS = 100_000_000

PNG_MAGIC = b"\x89PNG\r\n\x1a\n"
JPEG_MAGIC = b"\xff\xd8\xff"
DICOM_MAGIC = b"DICM"


class ValidationResult:
    def __init__(
        self,
        is_valid: bool,
        file_format: str,
        size_bytes: int,
        width: int,
        height: int,
        is_readable: bool,
        errors: List[str],
        image_id: Optional[str] = None,
        stored_path: Optional[Path] = None,
    ):
        self.is_valid = is_valid
        self.file_format = file_format
        self.size_bytes = size_bytes
        self.width = width
        self.height = height
        self.is_readable = is_readable
        self.errors = errors
        self.image_id = image_id
        self.stored_path = stored_path


def detect_file_type(content: bytes) -> str:
    """Sniffs actual binary signatures rather than relying on client MIME."""
    if content.startswith(PNG_MAGIC):
        return "image/png"
    if content.startswith(JPEG_MAGIC):
        return "image/jpeg"
    if len(content) > 132 and content[128:132] == DICOM_MAGIC:
        return "application/dicom"
    return "unknown"


def validate_standard_image(content: bytes) -> Tuple[bool, str, int, int, List[str]]:
    """Validates PNG and JPEG image buffers safely using Pillow."""
    errors: List[str] = []
    width = 0
    height = 0
    detected_format = "unknown"

    try:
        buffer = io.BytesIO(content)
        # First pass: structural integrity verify
        with Image.open(buffer) as img:
            img.verify()
            detected_format = f"image/{img.format.lower()}" if img.format else "unknown"

        # Second pass: read dimensions and mode
        buffer.seek(0)
        with Image.open(buffer) as img:
            width, height = img.size
            if width <= 0 or height <= 0:
                errors.append("Invalid or empty image dimensions detected.")

    except (Image.DecompressionBombError, Image.DecompressionBombWarning):
        errors.append("Image rejected: Potential decompression bomb exceeding safe memory limits.")
    except Exception as exc:
        logger.warning(f"Image decode failed: {exc}")
        errors.append("Corrupted or unreadable image stream.")

    return len(errors) == 0, detected_format, width, height, errors


def validate_dicom_image(content: bytes) -> Tuple[bool, str, int, int, List[str]]:
    """Validates DICOM medical dataset buffers using pydicom."""
    errors: List[str] = []
    width = 0
    height = 0

    try:
        buffer = io.BytesIO(content)
        ds = pydicom.dcmread(buffer, force=False)

        width = getattr(ds, "Columns", 0)
        height = getattr(ds, "Rows", 0)

        if width <= 0 or height <= 0:
            errors.append("DICOM missing valid Rows/Columns dimension metadata.")

        # Check pixel array presence without writing to disk
        if not hasattr(ds, "PixelData") or len(ds.PixelData) == 0:
            errors.append("DICOM file contains no PixelData frame.")

    except InvalidDicomError:
        errors.append("Invalid DICOM header: Missing standard DICM signature at offset 128.")
    except Exception as exc:
        logger.warning(f"DICOM parsing error: {exc}")
        errors.append(f"DICOM parsing failure: {str(exc)}")

    return len(errors) == 0, "application/dicom", width, height, errors


async def process_and_store_image(filename: str, content: bytes) -> ValidationResult:
    """
    Validates uploaded radiograph against file size, magic bytes, and parsers,
    then stores privately using a random UUID filename (no client filename or path traversal).
    """
    size_bytes = len(content)
    errors: List[str] = []

    # 1. Size constraint
    if size_bytes > settings.MAX_FILE_SIZE_BYTES:
        errors.append(
            f"File size ({size_bytes / (1024 * 1024):.1f}MB) exceeds maximum limit of "
            f"{settings.MAX_FILE_SIZE_BYTES / (1024 * 1024):.0f}MB."
        )
        return ValidationResult(
            is_valid=False,
            file_format="unknown",
            size_bytes=size_bytes,
            width=0,
            height=0,
            is_readable=False,
            errors=errors,
        )

    # 2. Magic byte content sniffing
    mime_type = detect_file_type(content)

    if mime_type == "unknown":
        errors.append("Unsupported or unrecognized file format. Only PNG, JPEG, and DICOM radiographs are permitted.")
        return ValidationResult(
            is_valid=False,
            file_format="unknown",
            size_bytes=size_bytes,
            width=0,
            height=0,
            is_readable=False,
            errors=errors,
        )

    # 3. Dedicated format parser
    if mime_type == "application/dicom":
        is_valid, final_format, width, height, parse_errors = validate_dicom_image(content)
    else:
        is_valid, final_format, width, height, parse_errors = validate_standard_image(content)

    errors.extend(parse_errors)

    if not is_valid:
        return ValidationResult(
            is_valid=False,
            file_format=final_format,
            size_bytes=size_bytes,
            width=width,
            height=height,
            is_readable=False,
            errors=errors,
        )

    # 4. Safe server-side UUID storage (Private storage, no client filename)
    image_id = str(uuid.uuid4())
    stored_path = settings.STORAGE_DIR / f"{image_id}.bin"

    try:
        stored_path.write_bytes(content)
    except Exception as exc:
        logger.error(f"Failed to persist private radiograph file: {exc}")
        errors.append("Failed to securely store image on internal private storage.")
        return ValidationResult(
            is_valid=False,
            file_format=final_format,
            size_bytes=size_bytes,
            width=width,
            height=height,
            is_readable=False,
            errors=errors,
        )

    return ValidationResult(
        is_valid=True,
        file_format=final_format,
        size_bytes=size_bytes,
        width=width,
        height=height,
        is_readable=True,
        errors=[],
        image_id=image_id,
        stored_path=stored_path,
    )
