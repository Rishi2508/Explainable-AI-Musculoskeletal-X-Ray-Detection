from typing import List
from pydantic import BaseModel, ConfigDict


class ImageValidationResponse(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    imageId: str
    isValid: bool
    fileFormat: str
    fileSizeBytes: int
    width: int
    height: int
    isReadable: bool
    errors: List[str]
