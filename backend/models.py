from sqlalchemy import Column, Integer, String, Float, Date, DateTime, ForeignKey, Text, Enum, Boolean
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database import Base
import enum

class CareLevel(str, enum.Enum):
    OPD = "OPD"
    IPD = "IPD"
    Pathology = "Pathology"
    Scans = "Scans"

class Department(Base):
    __tablename__ = "departments"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, nullable=False)
    description = Column(String(255))
    bed_capacity = Column(Integer, default=0)
    occupied_beds = Column(Integer, default=0)
    created_at = Column(DateTime, default=func.now())
    
    doctors = relationship("Doctor", back_populates="department")
    nurses = relationship("Nurse", back_populates="department")

class Patient(Base):
    __tablename__ = "patients"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    gender = Column(String(10))
    age = Column(Integer)
    phone = Column(String(15))
    email = Column(String(100))
    address = Column(Text)
    blood_group = Column(String(5))
    created_at = Column(DateTime, default=func.now())
    
    medical_records = relationship("MedicalRecord", back_populates="patient")
    bills = relationship("Bill", back_populates="patient")

class Doctor(Base):
    __tablename__ = "doctors"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    gender = Column(String(10))
    age = Column(Integer)
    phone = Column(String(15))
    email = Column(String(100))
    specialist = Column(String(100))
    experience = Column(Integer)
    department_id = Column(Integer, ForeignKey("departments.id"))
    status = Column(String(20), default="active")
    created_at = Column(DateTime, default=func.now())
    
    department = relationship("Department", back_populates="doctors")
    medical_records = relationship("MedicalRecord", back_populates="doctor")

class Nurse(Base):
    __tablename__ = "nurses"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    gender = Column(String(10))
    age = Column(Integer)
    phone = Column(String(15))
    department_id = Column(Integer, ForeignKey("departments.id"))
    shift = Column(String(20))
    status = Column(String(20), default="active")
    created_at = Column(DateTime, default=func.now())
    
    department = relationship("Department", back_populates="nurses")

class MedicalRecord(Base):
    __tablename__ = "medical_records"
    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("patients.id"))
    doctor_id = Column(Integer, ForeignKey("doctors.id"))
    care_level = Column(String(20))
    diagnosis = Column(Text)
    medicine = Column(Text)
    prescription = Column(Text)
    visit_date = Column(Date)
    status = Column(String(20), default="active")
    created_at = Column(DateTime, default=func.now())
    
    patient = relationship("Patient", back_populates="medical_records")
    doctor = relationship("Doctor", back_populates="medical_records")
    bill = relationship("Bill", back_populates="record", uselist=False)

class Bill(Base):
    __tablename__ = "bills"
    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("patients.id"))
    record_id = Column(Integer, ForeignKey("medical_records.id"))
    consultation_fee = Column(Float, default=0)
    medicine_cost = Column(Float, default=0)
    procedure_cost = Column(Float, default=0)
    room_charges = Column(Float, default=0)
    lab_charges = Column(Float, default=0)
    total_amount = Column(Float, default=0)
    paid_amount = Column(Float, default=0)
    status = Column(String(20), default="pending")
    created_at = Column(DateTime, default=func.now())
    
    patient = relationship("Patient", back_populates="bills")
    record = relationship("MedicalRecord", back_populates="bill")

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), unique=True, nullable=False)
    email = Column(String(100), unique=True)
    hashed_password = Column(String(255), nullable=False)
    role = Column(String(20), default="patient")  # admin, doctor, nurse, patient
    name = Column(String(100))
    ref_id = Column(Integer, nullable=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=func.now())

class AuditLog(Base):
    __tablename__ = "audit_logs"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    action = Column(String(50))
    resource = Column(String(100))
    resource_id = Column(Integer)
    details = Column(Text)
    ip_address = Column(String(45))
    created_at = Column(DateTime, default=func.now())
