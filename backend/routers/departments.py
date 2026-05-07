from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload
from pydantic import BaseModel
from typing import Optional
from database import get_db
import models

router = APIRouter()

class DeptCreate(BaseModel):
    name: str
    description: Optional[str] = None
    bed_capacity: int = 0
    occupied_beds: int = 0

@router.get("/")
def get_departments(db: Session = Depends(get_db)):
    depts = db.query(models.Department).options(
        joinedload(models.Department.doctors),
        joinedload(models.Department.nurses)
    ).all()
    result = []
    for d in depts:
        result.append({
            "id": d.id,
            "name": d.name,
            "description": d.description,
            "bed_capacity": d.bed_capacity,
            "occupied_beds": d.occupied_beds,
            "doctor_count": len(d.doctors),
            "nurse_count": len(d.nurses),
            "occupancy_rate": round((d.occupied_beds / d.bed_capacity * 100) if d.bed_capacity > 0 else 0, 1),
            "doctors": [{"id": doc.id, "name": doc.name, "specialist": doc.specialist, "status": doc.status} for doc in d.doctors],
            "nurses": [{"id": n.id, "name": n.name, "shift": n.shift, "status": n.status} for n in d.nurses]
        })
    return result

@router.get("/{dept_id}")
def get_department(dept_id: int, db: Session = Depends(get_db)):
    dept = db.query(models.Department).options(
        joinedload(models.Department.doctors),
        joinedload(models.Department.nurses)
    ).filter(models.Department.id == dept_id).first()
    if not dept:
        raise HTTPException(status_code=404, detail="Department not found")
    return dept

@router.post("/")
def create_department(dept: DeptCreate, db: Session = Depends(get_db)):
    db_dept = models.Department(**dept.dict())
    db.add(db_dept)
    db.commit()
    db.refresh(db_dept)
    return db_dept

@router.put("/{dept_id}")
def update_department(dept_id: int, dept: DeptCreate, db: Session = Depends(get_db)):
    db_dept = db.query(models.Department).filter(models.Department.id == dept_id).first()
    if not db_dept:
        raise HTTPException(status_code=404, detail="Department not found")
    for key, value in dept.dict().items():
        setattr(db_dept, key, value)
    db.commit()
    db.refresh(db_dept)
    return db_dept
