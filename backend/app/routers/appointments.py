from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..dependencies import get_current_user
from ..models import Appointment, Patient, User
from ..schemas import AppointmentCreate, AppointmentUpdate, AppointmentOut

router = APIRouter(prefix="/api/appointments", tags=["Appointments"])

@router.get("", response_model=list[AppointmentOut])
def list_appointments(db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    return db.query(Appointment).order_by(Appointment.scheduled_at.asc()).all()

@router.post("", response_model=AppointmentOut, status_code=201)
def create_appointment(payload: AppointmentCreate, db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    if not db.get(Patient, payload.patient_id):
        raise HTTPException(404, "Patient not found")
    item = Appointment(**payload.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return item

@router.put("/{appointment_id}", response_model=AppointmentOut)
def update_appointment(appointment_id: int, payload: AppointmentUpdate, db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    item = db.get(Appointment, appointment_id)
    if not item:
        raise HTTPException(404, "Appointment not found")
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(item, key, value)
    db.commit()
    db.refresh(item)
    return item

@router.delete("/{appointment_id}")
def delete_appointment(appointment_id: int, db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    item = db.get(Appointment, appointment_id)
    if not item:
        raise HTTPException(404, "Appointment not found")
    db.delete(item)
    db.commit()
    return {"message": "Appointment deleted"}
