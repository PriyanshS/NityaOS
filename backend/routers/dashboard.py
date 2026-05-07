from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from database import get_db
import models

router = APIRouter()

@router.get("/stats")
def get_dashboard_stats(db: Session = Depends(get_db)):
    total_patients = db.query(models.Patient).count()
    total_doctors = db.query(models.Doctor).filter(models.Doctor.status == "active").count()
    total_nurses = db.query(models.Nurse).filter(models.Nurse.status == "active").count()
    total_departments = db.query(models.Department).count()
    
    active_records = db.query(models.MedicalRecord).filter(models.MedicalRecord.status == "active").count()
    
    # Revenue
    bills = db.query(models.Bill).all()
    total_revenue = sum(b.paid_amount for b in bills)
    pending_revenue = sum(b.total_amount - b.paid_amount for b in bills)
    
    # Care level breakdown
    care_levels = db.query(
        models.MedicalRecord.care_level,
        func.count(models.MedicalRecord.id).label("count")
    ).group_by(models.MedicalRecord.care_level).all()
    
    # Department occupancy
    departments = db.query(models.Department).all()
    dept_data = []
    for d in departments:
        dept_data.append({
            "name": d.name,
            "occupied": d.occupied_beds,
            "capacity": d.bed_capacity,
            "rate": round((d.occupied_beds / d.bed_capacity * 100) if d.bed_capacity > 0 else 0, 1)
        })
    
    # Recent records
    recent_records = db.query(models.MedicalRecord).options(
        __import__('sqlalchemy.orm', fromlist=['joinedload']).joinedload(models.MedicalRecord.patient),
        __import__('sqlalchemy.orm', fromlist=['joinedload']).joinedload(models.MedicalRecord.doctor)
    ).order_by(models.MedicalRecord.created_at.desc()).limit(5).all()
    
    recent = []
    for r in recent_records:
        recent.append({
            "id": r.id,
            "patient": r.patient.name if r.patient else "Unknown",
            "doctor": r.doctor.name if r.doctor else "Unknown",
            "care_level": r.care_level,
            "diagnosis": r.diagnosis,
            "date": str(r.visit_date),
            "status": r.status
        })
    
    return {
        "total_patients": total_patients,
        "total_doctors": total_doctors,
        "total_nurses": total_nurses,
        "total_departments": total_departments,
        "active_records": active_records,
        "total_revenue": total_revenue,
        "pending_revenue": pending_revenue,
        "care_level_breakdown": [{"level": cl.care_level, "count": cl.count} for cl in care_levels],
        "department_occupancy": dept_data,
        "recent_records": recent
    }

@router.get("/search")
def global_search(q: str, db: Session = Depends(get_db)):
    patients = db.query(models.Patient).filter(
        models.Patient.name.contains(q) | models.Patient.phone.contains(q)
    ).limit(5).all()
    
    doctors = db.query(models.Doctor).filter(
        models.Doctor.name.contains(q) | models.Doctor.specialist.contains(q)
    ).limit(5).all()
    
    return {
        "patients": [{"id": p.id, "name": p.name, "type": "patient", "subtitle": p.phone} for p in patients],
        "doctors": [{"id": d.id, "name": d.name, "type": "doctor", "subtitle": d.specialist} for d in doctors]
    }
