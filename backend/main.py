from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from contextlib import asynccontextmanager
import uvicorn
from database import engine, Base
from routers import patients, doctors, nurses, departments, medical_records, bills, auth, dashboard
import models

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Create tables on startup
    # Base.metadata.create_all(bind=engine)
    # from database import seed_data
    # seed_data()
    yield

app = FastAPI(
    title="NityaOS Hospital Management API",
    description="Advanced Hospital Operating System API",
    version="1.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api/auth", tags=["Authentication"])
app.include_router(patients.router, prefix="/api/patients", tags=["Patients"])
app.include_router(doctors.router, prefix="/api/doctors", tags=["Doctors"])
app.include_router(nurses.router, prefix="/api/nurses", tags=["Nurses"])
app.include_router(departments.router, prefix="/api/departments", tags=["Departments"])
app.include_router(medical_records.router, prefix="/api/records", tags=["Medical Records"])
app.include_router(bills.router, prefix="/api/bills", tags=["Bills"])
app.include_router(dashboard.router, prefix="/api/dashboard", tags=["Dashboard"])

@app.get("/")
def root():
    return {"message": "NityaOS Hospital Management System", "status": "operational"}

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
