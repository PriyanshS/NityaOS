from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload
from pydantic import BaseModel
from typing import Optional, List
from database import get_db
import models

router = APIRouter()

class PatientCreate(BaseModel):
    name: str
    gender: str
    age: int
    phone: str
    email: Optional[str] = None
    address: Optional[str] = None
    blood_group: Optional[str] = None

class PatientUpdate(PatientCreate):
    pass

@router.get("/")
def get_patients(skip: int = 0, limit: int = 100, search: Optional[str] = None, db: Session = Depends(get_db)):
    query = db.query(models.Patient)
    if search:
        query = query.filter(
            models.Patient.name.contains(search) | 
            models.Patient.phone.contains(search) |
            models.Patient.email.contains(search)
        )
    patients = query.offset(skip).limit(limit).all()
    return patients

@router.get("/{patient_id}")
def get_patient(patient_id: int, db: Session = Depends(get_db)):
    patient = db.query(models.Patient).options(
        joinedload(models.Patient.medical_records).joinedload(models.MedicalRecord.doctor),
        joinedload(models.Patient.bills)
    ).filter(models.Patient.id == patient_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    return patient

@router.post("/")
def create_patient(patient: PatientCreate, db: Session = Depends(get_db)):
    db_patient = models.Patient(**patient.dict())
    db.add(db_patient)
    db.commit()
    db.refresh(db_patient)
    return db_patient

@router.put("/{patient_id}")
def update_patient(patient_id: int, patient: PatientUpdate, db: Session = Depends(get_db)):
    db_patient = db.query(models.Patient).filter(models.Patient.id == patient_id).first()
    if not db_patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    for key, value in patient.dict().items():
        setattr(db_patient, key, value)
    db.commit()
    db.refresh(db_patient)
    return db_patient

@router.delete("/{patient_id}")
def delete_patient(patient_id: int, db: Session = Depends(get_db)):
    db_patient = db.query(models.Patient).filter(models.Patient.id == patient_id).first()
    if not db_patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    db.delete(db_patient)
    db.commit()
    return {"message": "Patient deleted"}

@router.get("/{patient_id}/timeline")
def get_patient_timeline(patient_id: int, db: Session = Depends(get_db)):
    records = db.query(models.MedicalRecord).options(
        joinedload(models.MedicalRecord.doctor)
    ).filter(models.MedicalRecord.patient_id == patient_id).order_by(models.MedicalRecord.visit_date.desc()).all()
    
    timeline = []
    for r in records:
        timeline.append({
            "id": r.id,
            "date": str(r.visit_date),
            "care_level": r.care_level,
            "diagnosis": r.diagnosis,
            "medicine": r.medicine,
            "prescription": r.prescription,
            "doctor_name": r.doctor.name if r.doctor else "Unknown",
            "doctor_specialist": r.doctor.specialist if r.doctor else "",
            "status": r.status
        })
    return timeline
