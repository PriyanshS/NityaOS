# 🏥 NityaOS — Hospital Operating System

A full-stack Hospital Management System — **Python FastAPI + MySQL + React 18**.

---

## 📁 Project Structure

```
nityaos/
├── backend/
│   ├── main.py                 # FastAPI app entry point
│   ├── database.py             # MySQL engine (PyMySQL + SQLAlchemy)
│   ├── models.py               # ORM models (7 tables)
│   ├── auth_utils.py           # JWT + bcrypt
│   ├── routers/                # 8 API route files
│   ├── mysql_setup.sql         # Run this in MySQL Workbench first!
│   ├── .env                    # ← YOUR credentials go here
│   ├── .env.example            # Template (safe to commit)
│   └── requirements.txt
│
└── frontend/
    ├── src/
    │   ├── pages/              # 8 pages (Login, Dashboard, Patients 360…)
    │   ├── components/         # Sidebar, Topbar, GlobalSearch, UI kit
    │   ├── store/              # Redux Toolkit
    │   └── api/                # Axios client
    └── package.json
```

---

### 🐳 Docker & One-Click Run (Recommended)

The easiest way to start everything (Database, Backend, and Frontend):

```bash
chmod +x run.sh
./run.sh
```

This script:
1. Starts **MySQL** and **Adminer** via Docker.
2. Automatically handles virtual environments and dependencies.
3. Launches both the Backend and Frontend concurrently.

---

### 🖥️ Desktop Launcher (Linux)
You can now launch NityaOS directly from your application menu! Look for the **NityaOS** icon in your program list. 

*If it doesn't appear immediately, you can run:*
```bash
./launch_nityaos.sh
```
This will start the services and open the browser automatically.

---

### Manual Setup

#### Step 1 — Database (Docker)
Ensure Docker is running, then start the database:
```bash
docker compose up -d
```
*Direct access via Adminer: [http://localhost:8080](http://localhost:8080)*

#### Step 2 — Start the Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python main.py
```
Backend: **http://localhost:8000** | Swagger: **/docs**

#### Step 3 — Start the Frontend
```bash
cd frontend
npm install --legacy-peer-deps
npm start
```
App: **http://localhost:3002**

---

## 🔑 Demo Login Credentials

| Role | Username | Password |
|------|----------|----------|
| **Admin** | `admin` | `admin123` |
| **Doctor** | `drArjun` | `doctor123` |
| **Patient** | `patient1` | `patient123` |

---

## 🗄️ MySQL Schema

### Tables

| Table | Description |
|-------|-------------|
| `departments` | Hospital departments (Cardiology, Neurology…) |
| `patients` | Patient demographics |
| `doctors` | Doctor profiles linked to departments |
| `nurses` | Nursing staff with shift assignments |
| `medical_records` | The hub — links patients ↔ doctors, stores diagnosis/prescriptions |
| `bills` | Financial records linked to medical records |
| `users` | Auth accounts (admin / doctor / patient roles) |
| `audit_logs` | Every INSERT/UPDATE action logged automatically |

### Views (browse in Workbench)

```sql
SELECT * FROM v_patient_summary;        -- Patients with visit & billing totals
SELECT * FROM v_department_occupancy;   -- Bed occupancy % per department
SELECT * FROM v_revenue_summary;        -- Hospital-wide revenue snapshot
```

### Triggers

| Trigger | Table | What it does |
|---------|-------|--------------|
| `trg_bill_auto_total` | `bills` BEFORE INSERT | Auto-calculates `total_amount` and sets `status` |
| `trg_audit_record_insert` | `medical_records` AFTER INSERT | Writes to `audit_logs` |

---

## 🌐 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Login → JWT token |
| POST | `/api/auth/register` | Register new user (Admin only) |
| GET | `/api/dashboard/stats` | Analytics summary |
| GET | `/api/dashboard/search?q=` | Global search |
| GET / POST | `/api/patients/` | List / create patients |
| GET / PUT / DELETE | `/api/patients/{id}` | Patient CRUD |
| GET | `/api/patients/{id}/timeline` | Medical timeline |
| GET / POST | `/api/doctors/` | Doctors |
| GET / POST | `/api/nurses/` | Nurses |
| GET / POST | `/api/departments/` | Departments |
| GET / POST | `/api/records/` | Medical records |
| GET / POST | `/api/bills/` | Billing |
| PATCH | `/api/bills/{id}/pay` | Record payment |

Full interactive docs at **http://localhost:8000/docs**

---

## ✨ Features

- **Patient 360 View** — 3-column layout: demographics · diagnosis + care level · medications
- **Smart Medical Timeline** — chronological health journey with colour-coded care levels
- **Departmental Heatmap** — real-time bed occupancy bars per department
- **Global Search** — ⌘K / Ctrl+K command palette
- **Auto-Billing** — bills generated on record creation; MySQL trigger keeps totals consistent
- **User Registration** — Admins can create linked accounts for staff and patients
- **Role-Based Access** — Specialized views for Admin, Doctor, and Patient roles
- **JWT Auth** — Secure session management
- **Glassmorphism UI** — dark translucent design, Outfit + Space Mono fonts

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router 6, Redux Toolkit, Recharts |
| Backend | Python FastAPI (async) |
| ORM | SQLAlchemy 2.0 |
| Database | **MySQL 8 / MariaDB** via PyMySQL |
| Auth | JWT (python-jose) + bcrypt (passlib) |
| Config | python-dotenv |

---

*NityaOS — purpose-built for seamless data flow between patients, staff, and administration.*
