import logging
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.core.config import settings
from app.core.security import get_password_hash
from app.models.user import User

logger = logging.getLogger("msk_xai.seed")


async def seed_demo_users_if_enabled(session: AsyncSession) -> None:
    """
    Seeds development clinician accounts ONLY when explicit environment flags are set.
    Never executes in production or staging environments.
    """
    if settings.ENVIRONMENT != "development" or not settings.SEED_DEMO_USERS:
        return

    demo_accounts = [
        {
            "id": "usr-rad-01",
            "name": "Dr. Sarah Lin, MD",
            "email": "clinician@hospital.org",
            "password": settings.DEMO_CLINICIAN_PASSWORD,
            "role": "Radiologist",
            "institution": "Stanford Health Care / University Medical Center",
            "department": "Department of Musculoskeletal Radiology",
            "avatar_url": "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=200",
        },
        {
            "id": "usr-res-02",
            "name": "Dr. Marcus Vance, MD",
            "email": "resident@hospital.org",
            "password": settings.DEMO_RESIDENT_PASSWORD,
            "role": "Orthopedic Resident",
            "institution": "University Orthopedic & Trauma Center",
            "department": "Department of Orthopedic Surgery",
            "avatar_url": "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=200",
        },
        {
            "id": "usr-rev-03",
            "name": "Dr. Elena Rostova, MD",
            "email": "reviewer@hospital.org",
            "password": settings.DEMO_REVIEWER_PASSWORD,
            "role": "Clinical Reviewer",
            "institution": "Regional Quality & Clinical AI Oversight Board",
            "department": "Clinical Decision Support Audit Unit",
            "avatar_url": "https://images.unsplash.com/photo-1594824813628-97ffb762506e?auto=format&fit=crop&q=80&w=200",
        },
    ]

    for acc in demo_accounts:
        stmt = select(User).where(User.email == acc["email"])
        result = await session.execute(stmt)
        existing_user = result.scalar_one_or_none()

        if not existing_user:
            new_user = User(
                id=acc["id"],
                name=acc["name"],
                email=acc["email"],
                password_hash=get_password_hash(acc["password"]),
                role=acc["role"],
                institution=acc["institution"],
                department=acc["department"],
                avatar_url=acc["avatar_url"],
            )
            session.add(new_user)
            logger.info(f"Seeded development demo persona: {acc['name']} ({acc['email']})")

    await session.commit()
