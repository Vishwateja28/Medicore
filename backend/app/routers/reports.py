from io import BytesIO
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
from sqlalchemy.orm import Session
from ..database import get_db
from ..dependencies import get_current_user
from ..models import Patient, User

router = APIRouter(prefix="/api/reports", tags=["Reports"])

@router.get("/patient/{patient_id}.pdf")
def patient_pdf(patient_id: int, db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    p = db.get(Patient, patient_id)
    if not p:
        raise HTTPException(404, "Patient not found")
    bmi = round(p.weight / (p.height ** 2), 2)
    verdict = "Underweight" if bmi < 18.5 else "Normal" if bmi < 25 else "Overweight" if bmi < 30 else "Obese"
    buffer = BytesIO()
    pdf = canvas.Canvas(buffer, pagesize=A4)
    pdf.setTitle(f"Patient report - {p.patient_code}")
    pdf.setFont("Helvetica-Bold", 20)
    pdf.drawString(50, 790, "Patient Summary Report")
    pdf.setFont("Helvetica", 11)
    lines = [
        f"Patient code: {p.patient_code}", f"Name: {p.name}", f"City: {p.city}",
        f"Age: {p.age}", f"Gender: {p.gender}", f"Height: {p.height} m",
        f"Weight: {p.weight} kg", f"BMI: {bmi}", f"BMI category: {verdict}",
        f"Phone: {p.phone or 'Not provided'}", f"Email: {p.email or 'Not provided'}",
        f"Notes: {p.notes or 'None'}"
    ]
    y = 745
    for line in lines:
        pdf.drawString(50, y, line[:110])
        y -= 28
    pdf.setFont("Helvetica-Oblique", 8)
    pdf.drawString(50, 60, "Confidential patient information. Handle according to your organisation's privacy policy.")
    pdf.save()
    buffer.seek(0)
    return StreamingResponse(
        buffer, media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{p.patient_code}-report.pdf"'}
    )
