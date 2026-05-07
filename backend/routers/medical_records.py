from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload
from pydantic import BaseModel
from typing import Optional
from datetime import date
from database import get_db
import models

router = APIRouter()

class RecordCreate(BaseModel):
    patient_id: int
    doctor_id: int
    care_level: str
    diagnosis: str
    medicine: Optional[str] = None
    prescription: Optional[str] = None
    visit_date: Optional[date] = None
    status: str = "active"

@router.get("/")
def get_records(patient_id: Optional[int] = None, doctor_id: Optional[int] = None, care_level: Optional[str] = None, db: Session = Depends(get_db)):
    query = db.query(models.MedicalRecord).options(
        joinedload(models.MedicalRecord.patient),
        joinedload(models.MedicalRecord.doctor).joinedload(models.Doctor.department)
    )
    if patient_id:
        query = query.filter(models.MedicalRecord.patient_id == patient_id)
    if doctor_id:
        query = query.filter(models.MedicalRecord.doctor_id == doctor_id)
    if care_level:
        query = query.filter(models.MedicalRecord.care_level == care_level)
    return query.order_by(models.MedicalRecord.created_at.desc()).all()

@router.get("/{record_id}")
def get_record(record_id: int, db: Session = Depends(get_db)):
    record = db.query(models.MedicalRecord).options(
        joinedload(models.MedicalRecord.patient),
        joinedload(models.MedicalRecord.doctor).joinedload(models.Doctor.department),
        joinedload(models.MedicalRecord.bill)
    ).filter(models.MedicalRecord.id == record_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Record not found")
    return record

@router.post("/")
def create_record(record: RecordCreate, db: Session = Depends(get_db)):
    if not record.visit_date:
        record.visit_date = date.today()
    db_record = models.MedicalRecord(**record.dict())
    db.add(db_record)
    db.commit()
    db.refresh(db_record)
    
    # Auto-create bill based on care level
    bill_amounts = {
        "OPD": {"consultation_fee": 600, "total": 600},
        "IPD": {"consultation_fee": 1000, "room_charges": 3000, "total": 4000},
        "Pathology": {"consultation_fee": 500, "lab_charges": 2000, "total": 2500},
        "Scans": {"consultation_fee": 500, "lab_charges": 3500, "total": 4000},
    }
    amounts = bill_amounts.get(record.care_level, {"consultation_fee": 500, "total": 500})
    bill = models.Bill(
        patient_id=record.patient_id,
        record_id=db_record.id,
        consultation_fee=amounts.get("consultation_fee", 0),
        room_charges=amounts.get("room_charges", 0),
        lab_charges=amounts.get("lab_charges", 0),
        total_amount=amounts.get("total", 0),
        status="pending"
    )
    db.add(bill)
    db.commit()
    return db_record

@router.put("/{record_id}")
def update_record(record_id: int, record: RecordCreate, db: Session = Depends(get_db)):
    db_record = db.query(models.MedicalRecord).filter(models.MedicalRecord.id == record_id).first()
    if not db_record:
        raise HTTPException(status_code=404, detail="Record not found")
    for key, value in record.dict().items():
        setattr(db_record, key, value)
    db.commit()
    db.refresh(db_record)
    return db_record
