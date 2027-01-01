from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import or_
from ..database import get_db
from ..dependencies import get_current_user
from ..models import Patient, User
from ..schemas import PatientCreate, PatientUpdate, PatientOut

router = APIRouter(prefix="/api/patients", tags=["Patients"])

def as_patient_out(p: Patient):
    bmi = round(p.weight / (p.height ** 2), 2)
    verdict = "Underweight" if bmi < 18.5 else "Normal" if bmi < 25 else "Overweight" if bmi < 30 else "Obese"
    return {
        "id": p.id, "patient_code": p.patient_code, "name": p.name, "city": p.city,
        "age": p.age, "gender": p.gender, "height": p.height, "weight": p.weight,
        "phone": p.phone, "email": p.email, "notes": p.notes, "created_at": p.created_at,
        "bmi": bmi, "verdict": verdict
    }

@router.get("", response_model=list[PatientOut])
def list_patients(
    q: str = Query(default=""),
    gender: str | None = None,
    verdict: str | None = None,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    query = db.query(Patient)
    if q:
        like = f"%{q}%"
        query = query.filter(or_(Patient.name.ilike(like), Patient.patient_code.ilike(like), Patient.city.ilike(like)))
    if gender:
        query = query.filter(Patient.gender == gender)
    rows = query.order_by(Patient.created_at.desc()).all()
    result = [as_patient_out(p) for p in rows]
    if verdict:
        result = [p for p in result if p["verdict"].lower() == verdict.lower()]
    return result

@router.post("", response_model=PatientOut, status_code=201)
def create_patient(payload: PatientCreate, db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    if db.query(Patient).filter(Patient.patient_code == payload.patient_code).first():
        raise HTTPException(409, "Patient code already exists")
    patient = Patient(**payload.model_dump())
    db.add(patient)
    db.commit()
    db.refresh(patient)
    return as_patient_out(patient)

@router.get("/{patient_id}", response_model=PatientOut)
def get_patient(patient_id: int, db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    p = db.get(Patient, patient_id)
    if not p:
        raise HTTPException(404, "Patient not found")
    return as_patient_out(p)

@router.put("/{patient_id}", response_model=PatientOut)
def update_patient(patient_id: int, payload: PatientUpdate, db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    p = db.get(Patient, patient_id)
    if not p:
        raise HTTPException(404, "Patient not found")
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(p, key, value)
    db.commit()
    db.refresh(p)
    return as_patient_out(p)

@router.delete("/{patient_id}")
def delete_patient(patient_id: int, db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    p = db.get(Patient, patient_id)
    if not p:
        raise HTTPException(404, "Patient not found")
    db.delete(p)
    db.commit()
    return {"message": "Patient deleted successfully"}
