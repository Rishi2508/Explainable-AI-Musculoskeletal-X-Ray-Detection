import io
import pytest
from httpx import AsyncClient
import pydicom
from pydicom.dataset import Dataset, FileDataset
from pydicom.uid import ExplicitVRLittleEndian


def generate_synthetic_dicom_bytes() -> bytes:
    """Generates a minimal valid synthetic DICOM stream in memory."""
    filename_little_endian = "temp.dcm"
    file_meta = Dataset()
    file_meta.MediaStorageSOPClassUID = "1.2.840.10008.5.1.4.1.1.1"  # Computed Radiography Image
    file_meta.MediaStorageSOPInstanceUID = "1.2.3.4.5.6.7"
    file_meta.TransferSyntaxUID = ExplicitVRLittleEndian

    ds = FileDataset(filename_little_endian, {}, file_meta=file_meta, preamble=b"\0" * 128)
    ds.Modality = "CR"
    ds.PatientName = "ANONYMOUS^STUDY"
    ds.PatientID = "XR-ANON-01"
    ds.Rows = 256
    ds.Columns = 256
    ds.BitsAllocated = 8
    ds.BitsStored = 8
    ds.HighBit = 7
    ds.PixelRepresentation = 0
    ds.SamplesPerPixel = 1
    ds.PhotometricInterpretation = "MONOCHROME2"
    ds.PixelData = b"\x00" * (256 * 256)

    buffer = io.BytesIO()
    pydicom.dcmwrite(buffer, ds)
    return buffer.getvalue()


@pytest.mark.asyncio
async def test_upload_valid_png(client: AsyncClient, auth_headers: dict[str, str], sample_png_bytes: bytes):
    """Verifies that uploading a valid PNG succeeds and returns ImageValidationResponse."""
    files = {"file": ("wrist_study.png", sample_png_bytes, "image/png")}
    response = await client.post("/api/v1/upload", files=files, headers=auth_headers)

    assert response.status_code == 200
    data = response.json()
    assert data["isValid"] is True
    assert data["fileFormat"] == "image/png"
    assert data["width"] == 512
    assert data["height"] == 512
    assert data["isReadable"] is True
    assert len(data["errors"]) == 0
    assert len(data["imageId"]) > 0


@pytest.mark.asyncio
async def test_upload_valid_jpeg(client: AsyncClient, auth_headers: dict[str, str], sample_jpeg_bytes: bytes):
    """Verifies uploading a valid JPEG succeeds."""
    files = {"file": ("shoulder_study.jpg", sample_jpeg_bytes, "image/jpeg")}
    response = await client.post("/api/v1/upload", files=files, headers=auth_headers)

    assert response.status_code == 200
    data = response.json()
    assert data["isValid"] is True
    assert data["fileFormat"] == "image/jpeg"
    assert data["width"] == 400
    assert data["height"] == 400


@pytest.mark.asyncio
async def test_upload_valid_dicom(client: AsyncClient, auth_headers: dict[str, str]):
    """Verifies uploading a real valid DICOM stream succeeds through pydicom parser."""
    dicom_bytes = generate_synthetic_dicom_bytes()
    files = {"file": ("study.dcm", dicom_bytes, "application/dicom")}
    response = await client.post("/api/v1/upload", files=files, headers=auth_headers)

    assert response.status_code == 200
    data = response.json()
    assert data["isValid"] is True
    assert data["fileFormat"] == "application/dicom"
    assert data["width"] == 256
    assert data["height"] == 256


@pytest.mark.asyncio
async def test_upload_unauthenticated(client: AsyncClient, sample_png_bytes: bytes):
    """Verifies unauthenticated upload attempts are rejected with 401."""
    files = {"file": ("test.png", sample_png_bytes, "image/png")}
    response = await client.post("/api/v1/upload", files=files)
    assert response.status_code == 401


@pytest.mark.asyncio
async def test_upload_corrupted_file(client: AsyncClient, auth_headers: dict[str, str]):
    """Verifies corrupted file payload is rejected by content validator."""
    fake_content = b"This is just plain text, not a valid image."
    files = {"file": ("fake_image.png", fake_content, "image/png")}
    response = await client.post("/api/v1/upload", files=files, headers=auth_headers)

    assert response.status_code == 200
    data = response.json()
    assert data["isValid"] is False
    assert len(data["errors"]) > 0
    assert "Unsupported or unrecognized" in data["errors"][0]


@pytest.mark.asyncio
async def test_upload_path_traversal_neutralized(
    client: AsyncClient, auth_headers: dict[str, str], sample_png_bytes: bytes
):
    """Verifies that malicious path traversal filenames are neutralized and stored safely."""
    malicious_filename = "../../../../../etc/shadow.png"
    files = {"file": (malicious_filename, sample_png_bytes, "image/png")}
    response = await client.post("/api/v1/upload", files=files, headers=auth_headers)

    assert response.status_code == 200
    data = response.json()
    assert data["isValid"] is True
    # The generated imageId is a random UUID, not the client filename
    assert "/" not in data["imageId"]
    assert "\\" not in data["imageId"]
