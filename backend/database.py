from sqlalchemy import create_engine, text
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from dotenv import load_dotenv
import os

# Load .env file from the backend directory
load_dotenv(os.path.join(os.path.dirname(__file__), ".env"))

# ── MySQL connection settings ──────────────────────────────────────────────
DB_HOST     = os.getenv("DB_HOST",     "localhost")
DB_PORT     = os.getenv("DB_PORT",     "3306")
DB_USER     = os.getenv("DB_USER",     "root")
DB_PASSWORD = os.getenv("DB_PASSWORD", "")
DB_NAME     = os.getenv("DB_NAME",     "nityaos")

# PyMySQL driver: mysql+pymysql://user:pass@host:port/dbname
DATABASE_URL = (
    f"mysql+pymysql://{DB_USER}:{DB_PASSWORD}"
    f"@{DB_HOST}:{DB_PORT}/{DB_NAME}"
    f"?charset=utf8mb4"
)

engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True,          # auto-reconnect on stale connections
    pool_recycle=3600,           # recycle connections after 1 hour
    pool_size=10,
    max_overflow=20,
    echo=False,                  # set True to log all SQL to console
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def seed_data():
    from sqlalchemy.orm import Session
    import models
    from datetime import date, datetime
    
    db = SessionLocal()
    try:
        # Only seed if empty
        if db.query(models.Department).count() > 0:
            return

        # Departments
        depts = [
            models.Department(name="Cardiology", description="Heart & Vascular", bed_capacity=40, occupied_beds=28),
            models.Department(name="Neurology", description="Brain & Nervous System", bed_capacity=30, occupied_beds=18),
            models.Department(name="Orthopedics", description="Bones & Joints", bed_capacity=50, occupied_beds=35),
            models.Department(name="Pediatrics", description="Children's Health", bed_capacity=35, occupied_beds=22),
            models.Department(name="Oncology", description="Cancer Treatment", bed_capacity=45, occupied_beds=30),
            models.Department(name="Emergency", description="Emergency & Trauma", bed_capacity=20, occupied_beds=15),
        ]
        for d in depts:
            db.add(d)
        db.commit()

        # Doctors
        doctors = [
            models.Doctor(name="Dr. Arjun Mehta", gender="Male", age=45, phone="9876543210", email="arjun.mehta@nityaos.in", specialist="Cardiologist", experience=18, department_id=1, status="active"),
            models.Doctor(name="Dr. Priya Sharma", gender="Female", age=38, phone="9876543211", email="priya.sharma@nityaos.in", specialist="Neurologist", experience=12, department_id=2, status="active"),
            models.Doctor(name="Dr. Rahul Gupta", gender="Male", age=52, phone="9876543212", email="rahul.gupta@nityaos.in", specialist="Orthopedic Surgeon", experience=25, department_id=3, status="active"),
            models.Doctor(name="Dr. Neha Patel", gender="Female", age=34, phone="9876543213", email="neha.patel@nityaos.in", specialist="Pediatrician", experience=8, department_id=4, status="active"),
            models.Doctor(name="Dr. Vikram Singh", gender="Male", age=48, phone="9876543214", email="vikram.singh@nityaos.in", specialist="Oncologist", experience=20, department_id=5, status="active"),
            models.Doctor(name="Dr. Ananya Iyer", gender="Female", age=41, phone="9876543215", email="ananya.iyer@nityaos.in", specialist="Emergency Medicine", experience=15, department_id=6, status="active"),
        ]
        for d in doctors:
            db.add(d)
        db.commit()

        # Nurses
        nurses = [
            models.Nurse(name="Sunita Rao", gender="Female", age=29, phone="9876543220", department_id=1, shift="Morning", status="active"),
            models.Nurse(name="Rekha Joshi", gender="Female", age=32, phone="9876543221", department_id=2, shift="Evening", status="active"),
            models.Nurse(name="Mohan Lal", gender="Male", age=27, phone="9876543222", department_id=3, shift="Night", status="active"),
            models.Nurse(name="Kavita Nair", gender="Female", age=31, phone="9876543223", department_id=4, shift="Morning", status="active"),
            models.Nurse(name="Deepak Verma", gender="Male", age=28, phone="9876543224", department_id=5, shift="Evening", status="active"),
            models.Nurse(name="Anjali Das", gender="Female", age=30, phone="9876543225", department_id=6, shift="Night", status="active"),
        ]
        for n in nurses:
            db.add(n)
        db.commit()

        # Patients
        patients = [
            models.Patient(name="Rajesh Kumar", gender="Male", age=58, phone="9111111101", email="rajesh.k@email.com", address="12 MG Road, Bhopal", blood_group="A+"),
            models.Patient(name="Sunita Devi", gender="Female", age=45, phone="9111111102", email="sunita.d@email.com", address="45 Nehru Nagar, Indore", blood_group="B+"),
            models.Patient(name="Amit Patel", gender="Male", age=32, phone="9111111103", email="amit.p@email.com", address="78 Gandhi Chowk, Jabalpur", blood_group="O+"),
            models.Patient(name="Meena Sharma", gender="Female", age=67, phone="9111111104", email="meena.s@email.com", address="23 Lal Bagh, Bhopal", blood_group="AB+"),
            models.Patient(name="Rohit Singh", gender="Male", age=28, phone="9111111105", email="rohit.s@email.com", address="56 Sadar Bazaar, Gwalior", blood_group="A-"),
            models.Patient(name="Prerna Gupta", gender="Female", age=15, phone="9111111106", email="prerna.g@email.com", address="34 Station Road, Ujjain", blood_group="O-"),
            models.Patient(name="Harish Nair", gender="Male", age=71, phone="9111111107", email="harish.n@email.com", address="89 Lake View, Bhopal", blood_group="B-"),
            models.Patient(name="Lalita Mishra", gender="Female", age=39, phone="9111111108", email="lalita.m@email.com", address="67 Civil Lines, Rewa", blood_group="AB-"),
        ]
        for p in patients:
            db.add(p)
        db.commit()

        # Medical Records
        records = [
            models.MedicalRecord(patient_id=1, doctor_id=1, care_level="IPD", diagnosis="Hypertensive Heart Disease", medicine="Amlodipine 5mg, Atenolol 50mg", prescription="Take Amlodipine at night, Atenolol morning. Low sodium diet. Follow-up in 2 weeks.", visit_date=date(2024, 10, 15), status="completed"),
            models.MedicalRecord(patient_id=2, doctor_id=2, care_level="OPD", diagnosis="Migraine with Aura", medicine="Sumatriptan 50mg, Propranolol 40mg", prescription="Take Sumatriptan at onset of headache. Avoid triggers. Rest in dark room.", visit_date=date(2024, 11, 3), status="active"),
            models.MedicalRecord(patient_id=3, doctor_id=3, care_level="IPD", diagnosis="ACL Tear - Right Knee", medicine="Ibuprofen 400mg, Tramadol 50mg", prescription="Post-surgical care. Ice application 3x daily. Physiotherapy sessions.", visit_date=date(2024, 11, 20), status="active"),
            models.MedicalRecord(patient_id=4, doctor_id=1, care_level="Pathology", diagnosis="Type 2 Diabetes with Cardiac Risk", medicine="Metformin 500mg, Aspirin 75mg", prescription="Monitor blood sugar daily. Diet control. Avoid alcohol.", visit_date=date(2024, 12, 1), status="active"),
            models.MedicalRecord(patient_id=5, doctor_id=6, care_level="OPD", diagnosis="Acute Appendicitis", medicine="Ciprofloxacin 500mg, Metronidazole 400mg", prescription="Emergency observation. Surgery planned. NPO status.", visit_date=date(2024, 12, 10), status="active"),
            models.MedicalRecord(patient_id=6, doctor_id=4, care_level="OPD", diagnosis="Viral Fever & Tonsillitis", medicine="Paracetamol 500mg, Amoxicillin 250mg", prescription="Rest and fluids. Antibiotics for 5 days. Gargle with warm salt water.", visit_date=date(2024, 12, 12), status="completed"),
            models.MedicalRecord(patient_id=7, doctor_id=5, care_level="Scans", diagnosis="Lung Nodule - Monitoring", medicine="Vitamin D3, Calcium supplement", prescription="CT scan follow-up in 3 months. Avoid smoking. Regular exercise.", visit_date=date(2024, 12, 5), status="active"),
            models.MedicalRecord(patient_id=8, doctor_id=2, care_level="OPD", diagnosis="Cervical Spondylosis", medicine="Diclofenac 50mg, Muscle relaxant", prescription="Physiotherapy 3x weekly. Posture correction. Hot fomentation.", visit_date=date(2024, 12, 8), status="active"),
        ]
        for r in records:
            db.add(r)
        db.commit()

        # Bills
        bills = [
            models.Bill(patient_id=1, record_id=1, consultation_fee=800, medicine_cost=1200, procedure_cost=15000, room_charges=5000, lab_charges=2500, total_amount=24500, paid_amount=24500, status="paid"),
            models.Bill(patient_id=2, record_id=2, consultation_fee=600, medicine_cost=800, procedure_cost=0, room_charges=0, lab_charges=0, total_amount=1400, paid_amount=1400, status="paid"),
            models.Bill(patient_id=3, record_id=3, consultation_fee=1000, medicine_cost=2000, procedure_cost=85000, room_charges=8000, lab_charges=5000, total_amount=101000, paid_amount=50000, status="partial"),
            models.Bill(patient_id=4, record_id=4, consultation_fee=700, medicine_cost=600, procedure_cost=0, room_charges=0, lab_charges=3500, total_amount=4800, paid_amount=0, status="pending"),
            models.Bill(patient_id=5, record_id=5, consultation_fee=1500, medicine_cost=1500, procedure_cost=45000, room_charges=3000, lab_charges=2000, total_amount=53000, paid_amount=20000, status="partial"),
        ]
        for b in bills:
            db.add(b)
        db.commit()

        # Users
        from auth_utils import hash_password
        users = [
            models.User(username="admin", email="admin@nityaos.in", hashed_password=hash_password("admin123"), role="admin", name="System Admin"),
            models.User(username="drArjun", email="arjun.mehta@nityaos.in", hashed_password=hash_password("doctor123"), role="doctor", name="Dr. Arjun Mehta", ref_id=1),
            models.User(username="patient1", email="rajesh.k@email.com", hashed_password=hash_password("patient123"), role="patient", name="Rajesh Kumar", ref_id=1),
        ]
        for u in users:
            db.add(u)
        db.commit()
        
        print("✅ Seed data loaded successfully")
    except Exception as e:
        db.rollback()
        print(f"Seed already exists or error: {e}")
    finally:
        db.close()
