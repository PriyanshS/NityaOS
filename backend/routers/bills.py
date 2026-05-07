from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload
from pydantic import BaseModel
from typing import Optional
from database import get_db
import models

router = APIRouter()

class BillCreate(BaseModel):
    patient_id: int
    record_id: int
    consultation_fee: float = 0
    medicine_cost: float = 0
    procedure_cost: float = 0
    room_charges: float = 0
    lab_charges: float = 0
    paid_amount: float = 0

@router.get("/")
def get_bills(patient_id: Optional[int] = None, status: Optional[str] = None, db: Session = Depends(get_db)):
    query = db.query(models.Bill).options(
        joinedload(models.Bill.patient),
        joinedload(models.Bill.record)
    )
    if patient_id:
        query = query.filter(models.Bill.patient_id == patient_id)
    if status:
        query = query.filter(models.Bill.status == status)
    return query.order_by(models.Bill.created_at.desc()).all()

@router.get("/{bill_id}")
def get_bill(bill_id: int, db: Session = Depends(get_db)):
    bill = db.query(models.Bill).options(
        joinedload(models.Bill.patient),
        joinedload(models.Bill.record).joinedload(models.MedicalRecord.doctor)
    ).filter(models.Bill.id == bill_id).first()
    if not bill:
        raise HTTPException(status_code=404, detail="Bill not found")
    return bill

@router.post("/")
def create_bill(bill: BillCreate, db: Session = Depends(get_db)):
    total = bill.consultation_fee + bill.medicine_cost + bill.procedure_cost + bill.room_charges + bill.lab_charges
    status = "paid" if bill.paid_amount >= total else ("partial" if bill.paid_amount > 0 else "pending")
    db_bill = models.Bill(**bill.dict(), total_amount=total, status=status)
    db.add(db_bill)
    db.commit()
    db.refresh(db_bill)
    return db_bill

@router.patch("/{bill_id}/pay")
def update_payment(bill_id: int, paid_amount: float, db: Session = Depends(get_db)):
    bill = db.query(models.Bill).filter(models.Bill.id == bill_id).first()
    if not bill:
        raise HTTPException(status_code=404, detail="Bill not found")
    bill.paid_amount = paid_amount
    bill.status = "paid" if paid_amount >= bill.total_amount else ("partial" if paid_amount > 0 else "pending")
    db.commit()
    db.refresh(bill)
    return bill
