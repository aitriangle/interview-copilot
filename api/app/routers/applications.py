import logging
from datetime import datetime, timezone
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import desc, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.auth import get_current_user
from app.core.database import get_db
from app.models.db import Application, User

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/applications", tags=["applications"])


# ── Pydantic models ───────────────────────────────────────────────────────────

VALID_STATUSES = {"preparing", "active", "offer", "rejected", "withdrawn"}


class ApplicationCreate(BaseModel):
    company: str
    role: str
    status: str = "preparing"
    job_description_text: Optional[str] = None
    interview_date: Optional[str] = None
    notes: Optional[str] = None


class ApplicationUpdate(BaseModel):
    company: Optional[str] = None
    role: Optional[str] = None
    status: Optional[str] = None
    job_description_text: Optional[str] = None
    interview_date: Optional[str] = None
    notes: Optional[str] = None


class ApplicationResponse(BaseModel):
    id: str
    user_id: str
    company: str
    role: str
    status: str
    job_description_text: Optional[str]
    interview_date: Optional[str]
    notes: Optional[str]
    created_at: str
    updated_at: str


# ── Helpers ───────────────────────────────────────────────────────────────────


def _to_response(app: Application) -> ApplicationResponse:
    return ApplicationResponse(
        id=app.id,
        user_id=app.user_id,
        company=app.company,
        role=app.role,
        status=app.status,
        job_description_text=app.job_description_text,
        interview_date=app.interview_date,
        notes=app.notes,
        created_at=app.created_at.isoformat(),
        updated_at=app.updated_at.isoformat(),
    )


async def _get_or_404(
    db: AsyncSession, app_id: str, user_id: str
) -> Application:
    result = await db.execute(
        select(Application).where(
            Application.id == app_id, Application.user_id == user_id
        )
    )
    app = result.scalar_one_or_none()
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")
    return app


# ── Endpoints ─────────────────────────────────────────────────────────────────


@router.get("", response_model=list[ApplicationResponse])
async def list_applications(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> list[ApplicationResponse]:
    result = await db.execute(
        select(Application)
        .where(Application.user_id == current_user.id)
        .order_by(desc(Application.created_at))
    )
    return [_to_response(a) for a in result.scalars().all()]


@router.post("", response_model=ApplicationResponse, status_code=201)
async def create_application(
    body: ApplicationCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> ApplicationResponse:
    if body.status not in VALID_STATUSES:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid status. Must be one of: {', '.join(VALID_STATUSES)}",
        )
    app = Application(user_id=current_user.id, **body.model_dump())
    db.add(app)
    await db.commit()
    await db.refresh(app)
    logger.info("Application created: %s @ %s", body.role, body.company)
    return _to_response(app)


@router.get("/{app_id}", response_model=ApplicationResponse)
async def get_application(
    app_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> ApplicationResponse:
    return _to_response(await _get_or_404(db, app_id, current_user.id))


@router.put("/{app_id}", response_model=ApplicationResponse)
async def update_application(
    app_id: str,
    body: ApplicationUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> ApplicationResponse:
    app = await _get_or_404(db, app_id, current_user.id)

    updates = body.model_dump(exclude_none=True)
    if "status" in updates and updates["status"] not in VALID_STATUSES:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid status. Must be one of: {', '.join(VALID_STATUSES)}",
        )
    for k, v in updates.items():
        setattr(app, k, v)
    app.updated_at = datetime.now(timezone.utc)

    await db.commit()
    await db.refresh(app)
    return _to_response(app)


@router.delete("/{app_id}", status_code=204)
async def delete_application(
    app_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> None:
    app = await _get_or_404(db, app_id, current_user.id)
    await db.delete(app)
    await db.commit()
