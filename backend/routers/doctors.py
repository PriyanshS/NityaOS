from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload
from pydantic import BaseModel
from typing import Optional
from database import get_db
import models

router = APIRouter()

class DoctorCreate(BaseModel):
    name: str
    gender: str
    age: int
    phone: str
    email: Optional[str] = None
    specialist: str
    experience: int
    department_id: int
    status: str = "active"

@router.get("/")
def get_doctors(search: Optional[str] = None, department_id: Optional[int] = None, db: Session = Depends(get_db)):
    query = db.query(models.Doctor).options(joinedload(models.Doctor.department))
    if search:
        query = query.filter(models.Doctor.name.contains(search) | models.Doctor.specialist.contains(search))
    if department_id:
        query = query.filter(models.Doctor.department_id == department_id)
    return query.all()

@router.get("/{doctor_id}")
def get_doctor(doctor_id: int, db: Session = Depends(get_db)):
    doctor = db.query(models.Doctor).options(joinedload(models.Doctor.department)).filter(models.Doctor.id == doctor_id).first()
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")
    return doctor

@router.post("/")
def create_doctor(doctor: DoctorCreate, db: Session = Depends(get_db)):
    db_doctor = models.Doctor(**doctor.dict())
    db.add(db_doctor)
    db.commit()
    db.refresh(db_doctor)
    return db_doctor

@router.put("/{doctor_id}")
def update_doctor(doctor_id: int, doctor: DoctorCreate, db: Session = Depends(get_db)):
    db_doctor = db.query(models.Doctor).filter(models.Doctor.id == doctor_id).first()
    if not db_doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")
    for key, value in doctor.dict().items():
        setattr(db_doctor, key, value)
    db.commit()
    db.refresh(db_doctor)
    return db_doctor

@router.delete("/{doctor_id}")
def delete_doctor(doctor_id: int, db: Session = Depends(get_db)):
    db_doctor = db.query(models.Doctor).filter(models.Doctor.id == doctor_id).first()
    if not db_doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")
    db.delete(db_doctor)
    db.commit()
    return {"message": "Doctor deleted"}
