from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.session import get_db
from app.api.deps import get_current_user
from app.models.user import User
from app.models.audit_event import AuditEvent
from app.schemas.auth import LoginRequest, TokenResponse, UserRead
from app.services.auth_service import authenticate_user, issue_user_token
from app.core.rate_limit import limiter
from app.core.config import settings

router = APIRouter()


@router.post("/login", response_model=TokenResponse)
@limiter.limit(settings.AUTH_RATE_LIMIT)
async def login(
    request: Request,
    credentials: LoginRequest,
    db: AsyncSession = Depends(get_db),
) -> TokenResponse:
    """
    Authenticates clinician credentials, applies rate limiting,
    and returns a signed JWT token matching frontend AuthSession format.
    """
    client_ip = request.client.host if request.client else "unknown"

    user = await authenticate_user(
        db=db,
        email=credentials.username,
        password=credentials.password,
        ip_address=client_ip,
    )

    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication failed: Invalid institutional credentials. Please verify your email and security key.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    token, expires_at_ms = issue_user_token(user, remember_me=credentials.rememberMe)

    # Format last_login to ISO string if present
    last_login_str = user.last_login.isoformat() if user.last_login else None

    return TokenResponse(
        token=token,
        tokenType="bearer",
        expiresAt=expires_at_ms,
        user=UserRead(
            id=user.id,
            name=user.name,
            email=user.email,
            role=user.role,
            institution=user.institution,
            department=user.department,
            avatar_url=user.avatar_url,
            last_login=last_login_str,
        ),
    )


@router.get("/me", response_model=UserRead)
async def get_me(current_user: User = Depends(get_current_user)) -> UserRead:
    """Returns the profile of the currently authenticated clinician."""
    last_login_str = current_user.last_login.isoformat() if current_user.last_login else None
    return UserRead(
        id=current_user.id,
        name=current_user.name,
        email=current_user.email,
        role=current_user.role,
        institution=current_user.institution,
        department=current_user.department,
        avatar_url=current_user.avatar_url,
        last_login=last_login_str,
    )


@router.post("/logout")
async def logout(
    request: Request,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> dict:
    """Logs the session teardown event in the compliance audit trail."""
    client_ip = request.client.host if request.client else "unknown"
    audit = AuditEvent(
        event_type="SESSION_LOGOUT",
        user_id=current_user.id,
        ip_address=client_ip,
        details=f"Clinical session terminated for {current_user.id}",
    )
    db.add(audit)
    await db.commit()
    return {"message": "Session invalidated successfully."}
