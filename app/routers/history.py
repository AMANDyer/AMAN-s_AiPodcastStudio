from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.utils.auth import get_current_user
from app.models.log import UsageLog
from app.models.user import User

router = APIRouter(prefix="/history", tags=["history"])

@router.get("/")
def get_history(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    logs = db.query(UsageLog).filter(UsageLog.user_id == user.id).order_by(UsageLog.created_at.desc()).limit(10).all()
    return [
        {
            "id": log.id,
            "topic": log.language or "Unknown",  # adjust if you save topic
            "emotion": log.emotion,
            "date": log.created_at.isoformat(),
            "file_size": log.file_size_bytes,
            "url": f"/podcasts/podcast_{user.username}_{log.id}.mp3"  # adjust filename logic
        } for log in logs
    ]