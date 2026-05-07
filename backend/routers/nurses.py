from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload
from pydantic import BaseModel
from typing import Optional
from database import get_db
import models

router = APIRouter()

class NurseCreate(BaseModel):
    name: str
    gender: str
    age: int
    phone: str
    department_id: int
    shift: str
    status: str = "active"

@router.get("/")
def get_nurses(department_id: Optional[int] = None, db: Session = Depends(get_db)):
    query = db.query(models.Nurse).options(joinedload(models.Nurse.department))
    if department_id:
        query = query.filter(models.Nurse.department_id == department_id)
    return query.all()

@router.post("/")
def create_nurse(nurse: NurseCreate, db: Session = Depends(get_db)):
    db_nurse = models.Nurse(**nurse.dict())
    db.add(db_nurse)
    db.commit()
    db.refresh(db_nurse)
    return db_nurse

@router.put("/{nurse_id}")
def update_nurse(nurse_id: int, nurse: NurseCreate, db: Session = Depends(get_db)):
    db_nurse = db.query(models.Nurse).filter(models.Nurse.id == nurse_id).first()
    if not db_nurse:
        raise HTTPException(status_code=404, detail="Nurse not found")
    for key, value in nurse.dict().items():
        setattr(db_nurse, key, value)
    db.commit()
    db.refresh(db_nurse)
    return db_nurse

@router.delete("/{nurse_id}")
def delete_nurse(nurse_id: int, db: Session = Depends(get_db)):
    db_nurse = db.query(models.Nurse).filter(models.Nurse.id == nurse_id).first()
    if not db_nurse:
        raise HTTPException(status_code=404, detail="Nurse not found")
    db.delete(db_nurse)
    db.commit()
    return {"message": "Nurse deleted"}
