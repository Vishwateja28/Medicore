from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime, date
from ..database import get_db
from ..dependencies import get_current_user
from ..models import Patient, Appointment, User

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])

@router.get("/summary")
def summary(db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    patients = db.query(Patient).all()
    appointments = db.query(Appointment).all()
    bmis = [p.weight / (p.height ** 2) for p in patients if p.height]
    today = date.today()
    return {
        "total_patients": len(patients),
        "average_bmi": round(sum(bmis) / len(bmis), 1) if bmis else 0,
        "underweight": sum(x < 18.5 for x in bmis),
        "normal": sum(18.5 <= x < 25 for x in bmis),
        "overweight": sum(25 <= x < 30 for x in bmis),
        "obese": sum(x >= 30 for x in bmis),
        "appointments_today": sum(a.scheduled_at.date() == today and a.status == "scheduled" for a in appointments),
        "upcoming_appointments": sum(a.scheduled_at >= datetime.now() and a.status == "scheduled" for a in appointments),
        "gender": {
            "male": sum(p.gender == "male" for p in patients),
            "female": sum(p.gender == "female" for p in patients),
            "others": sum(p.gender == "others" for p in patients)
        }
    }
