from typing import Optional
from pydantic import BaseModel, ConfigDict, Field


class LoginRequest(BaseModel):
    username: str
    password: str
    rememberMe: bool = False


class UserRead(BaseModel):
    model_config = ConfigDict(populate_by_name=True, from_attributes=True)

    id: str
    name: str
    email: str
    role: str
    institution: str
    department: str
    avatarUrl: Optional[str] = Field(default=None, alias="avatar_url")
    lastLogin: Optional[str] = Field(default=None, alias="last_login")


class TokenResponse(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    token: str
    tokenType: str = "bearer"
    expiresAt: int
    user: UserRead
