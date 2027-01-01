from datetime import datetime
from typing import Literal
from pydantic import BaseModel, ConfigDict, Field, EmailStr

Gender = Literal["male", "female", "others"]

class UserCreate(BaseModel):
    full_name: str = Field(min_length=2, max_length=150)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)

class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    full_name: str
    email: EmailStr
    role: str

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut

class PatientBase(BaseModel):
    name: str = Field(min_length=2, max_length=150)
    city: str = Field(min_length=1, max_length=100)
    age: int = Field(gt=0, lt=120)
    gender: Gender
    height: float = Field(gt=0, le=2.8, description="Height in metres")
    weight: float = Field(gt=0, le=500, description="Weight in kg")
    phone: str | None = None
    email: EmailStr | None = None
    notes: str | None = None

class PatientCreate(PatientBase):
    patient_code: str = Field(min_length=2, max_length=30)

class PatientUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=150)
    city: str | None = None
    age: int | None = Field(default=None, gt=0, lt=120)
    gender: Gender | None = None
    height: float | None = Field(default=None, gt=0, le=2.8)
    weight: float | None = Field(default=None, gt=0, le=500)
    phone: str | None = None
    email: EmailStr | None = None
    notes: str | None = None

class PatientOut(PatientBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    patient_code: str
    created_at: datetime
    bmi: float
    verdict: str

class AppointmentCreate(BaseModel):
    patient_id: int
    title: str = Field(min_length=2, max_length=150)
    doctor_name: str = Field(min_length=2, max_length=150)
    scheduled_at: datetime
    status: Literal["scheduled", "completed", "cancelled"] = "scheduled"
    notes: str | None = None

class AppointmentUpdate(BaseModel):
    title: str | None = None
    doctor_name: str | None = None
    scheduled_at: datetime | None = None
    status: Literal["scheduled", "completed", "cancelled"] | None = None
    notes: str | None = None

class AppointmentOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    patient_id: int
    title: str
    doctor_name: str
    scheduled_at: datetime
    status: str
    notes: str | None
