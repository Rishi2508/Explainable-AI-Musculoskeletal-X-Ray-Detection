from datetime import datetime, timezone, timedelta
from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.core.config import settings
from app.core.security import verify_password, create_access_token
from app.models.user import User
from app.models.audit_event import AuditEvent


async def authenticate_user(
    db: AsyncSession,
    email: str,
    password: str,
    ip_address: Optional[str] = None,
) -> Optional[User]:
    """Authenticates a clinician against hashed database credentials."""
    stmt = select(User).where(User.email == email.strip().lower())
    result = await db.execute(stmt)
    user = result.scalar_one_or_none()

    if not user or not user.is_active:
        audit = AuditEvent(
            event_type="LOGIN_FAILED",
            user_id=None,
            ip_address=ip_address,
            details=f"Failed login attempt for email: {email.strip().lower()}",
        )
        db.add(audit)
        await db.commit()
        return None

    if not verify_password(password, user.password_hash):
        audit = AuditEvent(
            event_type="LOGIN_FAILED",
            user_id=user.id,
            ip_address=ip_address,
            details=f"Invalid password provided for user: {user.id}",
        )
        db.add(audit)
        await db.commit()
        return None

    # Update last login
    user.last_login = datetime.now(timezone.utc)
    audit = AuditEvent(
        event_type="LOGIN_SUCCESS",
        user_id=user.id,
        ip_address=ip_address,
        details=f"Successful clinical login: {user.id} ({user.role})",
    )
    db.add(audit)
    await db.commit()
    await db.refresh(user)

    return user


def issue_user_token(user: User, remember_me: bool = False) -> tuple[str, int]:
    """Issues a cryptographically signed JWT token with appropriate lifespan."""
    expire_minutes = (
        settings.REMEMBER_ME_EXPIRE_MINUTES if remember_me else settings.ACCESS_TOKEN_EXPIRE_MINUTES
    )
    token, expires_at_ms = create_access_token(
        subject=user.id,
        claims={"role": user.role, "email": user.email},
        expires_delta=timedelta(minutes=expire_minutes),
    )
    return token, expires_at_ms
