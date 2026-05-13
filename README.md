# NityaOS

NityaOS is a full-stack hospital management system built with FastAPI, MySQL, and React. It brings patient records, departments, doctors, nurses, billing, dashboards, and role-based access into one web application.

The project is designed as a practical hospital operating system prototype with a relational database model, seeded demo data, interactive API documentation, and a polished React dashboard.

## Features

- Patient 360 view with demographics, diagnoses, medication, care level, and timeline data
- Department dashboards with bed capacity and occupancy insights
- Doctor, nurse, patient, medical record, and billing management
- JWT authentication with admin, doctor, and patient roles
- Global search command palette with `Ctrl+K` / `Cmd+K`
- Auto-billing and audit logging backed by MySQL triggers
- Interactive FastAPI docs through Swagger UI
- React dashboard with routing, Redux state, charts, and responsive UI components

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 18, React Router, Redux Toolkit, Axios, Recharts, Framer Motion |
| Backend | Python, FastAPI, Uvicorn |
| Database | MySQL 8, SQLAlchemy, PyMySQL |
| Auth | JWT, python-jose, passlib, bcrypt |
| Tooling | Docker Compose, Adminer, npm, Python venv |

## Project Structure

```text
nityaos/
├── backend/
│   ├── main.py                  # FastAPI application entry point
│   ├── database.py              # SQLAlchemy engine and DB session setup
│   ├── models.py                # ORM models
│   ├── auth_utils.py            # Password hashing and JWT helpers
│   ├── routers/                 # API route modules
│   ├── mysql_setup.sql          # Schema, views, triggers, and seed data
│   ├── reset_db_and_seed.py     # Database reset/seed helper
│   ├── requirements.txt         # Python dependencies
│   └── .env.example             # Backend environment template
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── api/                 # Axios API client
│   │   ├── components/          # Layout and shared UI components
│   │   ├── pages/               # App screens
│   │   └── store/               # Redux store
│   └── package.json
├── database_documentation.md    # Database schema notes and ER diagram
├── docker-compose.yml           # MySQL and Adminer services
├── er_diagram.html              # ER diagram preview
├── run.sh                       # Linux all-in-one launcher
├── start-all.sh                 # Linux backend/frontend launcher
└── start-all.bat                # Windows backend/frontend launcher
```

## Quick Start

### Prerequisites

- Python 3.10+
- Node.js 18+
- npm
- Docker and Docker Compose

### Run Everything

Create the backend environment file first:

```bash
cp backend/.env.example backend/.env
```

If you are using the provided Docker Compose database, set these values in `backend/.env`:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=nityaos_user
DB_PASSWORD=StrongPassword123!
DB_NAME=nityaos
```

Then start the application:

```bash
chmod +x run.sh
./run.sh
```

This starts:

| Service | URL |
| --- | --- |
| Frontend | http://localhost:3002 |
| Backend API | http://localhost:8000 |
| Swagger API Docs | http://localhost:8000/docs |
| Adminer | http://localhost:8080 |

## Manual Setup

### 1. Start MySQL

```bash
docker compose up -d
```

The Docker database uses the values defined in `docker-compose.yml`:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=nityaos_user
DB_PASSWORD=StrongPassword123!
DB_NAME=nityaos
```

Adminer is available at http://localhost:8080.

### 2. Configure the Backend

```bash
cd backend
cp .env.example .env
```

Update `backend/.env` with your local MySQL credentials. If you are using the provided Docker Compose database, use the values shown above.

### 3. Install and Run the Backend

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python main.py
```

The API runs at http://localhost:8000.

### 4. Install and Run the Frontend

In a second terminal:

```bash
cd frontend
npm install --legacy-peer-deps
PORT=3002 npm start
```

The app runs at http://localhost:3002.

## Demo Accounts

| Role | Username | Password |
| --- | --- | --- |
| Admin | `admin` | `admin123` |
| Doctor | `drArjun` | `doctor123` |
| Patient | `patient1` | `patient123` |

## API Overview

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/auth/login` | Authenticate and receive a JWT |
| `POST` | `/api/auth/register` | Register a user account |
| `GET` | `/api/dashboard/stats` | Dashboard statistics |
| `GET` | `/api/dashboard/search?q=` | Global search |
| `GET`, `POST` | `/api/patients/` | List or create patients |
| `GET`, `PUT`, `DELETE` | `/api/patients/{id}` | Read, update, or delete a patient |
| `GET` | `/api/patients/{id}/timeline` | Patient medical timeline |
| `GET`, `POST` | `/api/doctors/` | List or create doctors |
| `GET`, `POST` | `/api/nurses/` | List or create nurses |
| `GET`, `POST` | `/api/departments/` | List or create departments |
| `GET`, `POST` | `/api/records/` | List or create medical records |
| `GET`, `POST` | `/api/bills/` | List or create bills |
| `PATCH` | `/api/bills/{id}/pay` | Record a bill payment |

For the complete interactive API reference, open http://localhost:8000/docs after starting the backend.

## Database

NityaOS uses a MySQL schema with core hospital entities and operational reporting helpers.

| Table | Purpose |
| --- | --- |
| `departments` | Department metadata and bed occupancy |
| `patients` | Patient demographics and contact details |
| `doctors` | Doctor profiles and department assignments |
| `nurses` | Nursing staff and shifts |
| `medical_records` | Visits, diagnosis, medicine, care level, and prescriptions |
| `bills` | Billing totals, payments, and status |
| `users` | Login accounts and roles |
| `audit_logs` | Database action history |

The schema also includes views for patient summaries, department occupancy, and revenue reporting, plus triggers for bill total calculation and audit logging. See [database_documentation.md](database_documentation.md) for the ER diagram and table-level details.

## Useful Scripts

| Script | Purpose |
| --- | --- |
| `./run.sh` | Starts MySQL, Adminer, backend, and frontend |
| `./start-all.sh` | Starts backend and frontend |
| `./launch_nityaos.sh` | Linux desktop-style launcher |
| `start-all.bat` | Windows backend/frontend launcher |
| `backend/reset_db_and_seed.py` | Resets and seeds the database |

## Development Notes

- Keep secrets in `backend/.env`; use `backend/.env.example` as the committed template.
- The frontend proxies API requests to `http://localhost:8000` during development.
- The default frontend port used by the launcher scripts is `3002`.
- Run database setup from `backend/mysql_setup.sql` if you are preparing MySQL manually instead of using the reset/seed helper.

## License

No license file is currently included. Add one before publishing if you want to define reuse permissions for the project.
