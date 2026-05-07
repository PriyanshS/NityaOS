-- ═══════════════════════════════════════════════════════════════
--  NityaOS — MySQL Database Setup Script
--  Run this script ONCE in MySQL Workbench or mysql CLI before
--  starting the backend for the first time.
--
--  Usage:
--    mysql -u root -p < mysql_setup.sql
--  OR paste into MySQL Workbench and run.
-- ═══════════════════════════════════════════════════════════════

-- 1. Create the database
CREATE DATABASE IF NOT EXISTS nityaos
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

-- 2. Create a dedicated application user (recommended over root)
--    Change 'nityaos_user' and 'StrongPassword123!' to your preference.
CREATE USER IF NOT EXISTS 'nityaos_user'@'localhost'
  IDENTIFIED BY 'StrongPassword123!';

-- 3. Grant full privileges on the nityaos database only
GRANT ALL PRIVILEGES ON nityaos.* TO 'nityaos_user'@'localhost';
FLUSH PRIVILEGES;

-- 4. Switch into the database
USE nityaos;

-- ───────────────────────────────────────────────────────────────
--  The FastAPI backend (SQLAlchemy) will auto-create all tables
--  on first startup. The SQL below is for reference / manual
--  inspection in MySQL Workbench.
-- ───────────────────────────────────────────────────────────────

-- departments
CREATE TABLE IF NOT EXISTS departments (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    name          VARCHAR(100) NOT NULL UNIQUE,
    description   VARCHAR(255),
    bed_capacity  INT DEFAULT 0,
    occupied_beds INT DEFAULT 0,
    created_at    DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- patients
CREATE TABLE IF NOT EXISTS patients (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(100) NOT NULL,
    gender      VARCHAR(10),
    age         INT,
    phone       VARCHAR(15),
    email       VARCHAR(100),
    address     TEXT,
    blood_group VARCHAR(5),
    created_at  DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- doctors
CREATE TABLE IF NOT EXISTS doctors (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    name          VARCHAR(100) NOT NULL,
    gender        VARCHAR(10),
    age           INT,
    phone         VARCHAR(15),
    email         VARCHAR(100),
    specialist    VARCHAR(100),
    experience    INT,
    department_id INT,
    status        VARCHAR(20) DEFAULT 'active',
    created_at    DATETIME DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_doctor_dept FOREIGN KEY (department_id)
        REFERENCES departments(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- nurses
CREATE TABLE IF NOT EXISTS nurses (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    name          VARCHAR(100) NOT NULL,
    gender        VARCHAR(10),
    age           INT,
    phone         VARCHAR(15),
    department_id INT,
    shift         VARCHAR(20),
    status        VARCHAR(20) DEFAULT 'active',
    created_at    DATETIME DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_nurse_dept FOREIGN KEY (department_id)
        REFERENCES departments(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- medical_records
CREATE TABLE IF NOT EXISTS medical_records (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    patient_id   INT,
    doctor_id    INT,
    care_level   VARCHAR(20),
    diagnosis    TEXT,
    medicine     TEXT,
    prescription TEXT,
    visit_date   DATE,
    status       VARCHAR(20) DEFAULT 'active',
    created_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_record_patient FOREIGN KEY (patient_id)
        REFERENCES patients(id) ON DELETE CASCADE,
    CONSTRAINT fk_record_doctor  FOREIGN KEY (doctor_id)
        REFERENCES doctors(id)  ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- bills
CREATE TABLE IF NOT EXISTS bills (
    id               INT AUTO_INCREMENT PRIMARY KEY,
    patient_id       INT,
    record_id        INT,
    consultation_fee DECIMAL(10,2) DEFAULT 0,
    medicine_cost    DECIMAL(10,2) DEFAULT 0,
    procedure_cost   DECIMAL(10,2) DEFAULT 0,
    room_charges     DECIMAL(10,2) DEFAULT 0,
    lab_charges      DECIMAL(10,2) DEFAULT 0,
    total_amount     DECIMAL(10,2) DEFAULT 0,
    paid_amount      DECIMAL(10,2) DEFAULT 0,
    status           VARCHAR(20) DEFAULT 'pending',
    created_at       DATETIME DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_bill_patient FOREIGN KEY (patient_id)
        REFERENCES patients(id) ON DELETE CASCADE,
    CONSTRAINT fk_bill_record  FOREIGN KEY (record_id)
        REFERENCES medical_records(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- users
CREATE TABLE IF NOT EXISTS users (
    id              INT AUTO_INCREMENT PRIMARY KEY,
    username        VARCHAR(50) NOT NULL UNIQUE,
    email           VARCHAR(100) UNIQUE,
    hashed_password VARCHAR(255) NOT NULL,
    role            VARCHAR(20) DEFAULT 'patient',
    name            VARCHAR(100),
    ref_id          INT,
    is_active       TINYINT(1) DEFAULT 1,
    created_at      DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- audit_logs
CREATE TABLE IF NOT EXISTS audit_logs (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    user_id     INT,
    action      VARCHAR(50),
    resource    VARCHAR(100),
    resource_id INT,
    details     TEXT,
    ip_address  VARCHAR(45),
    created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_log_user FOREIGN KEY (user_id)
        REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ───────────────────────────────────────────────────────────────
--  MySQL Trigger: Auto-update bill total when a record is created
-- ───────────────────────────────────────────────────────────────
DELIMITER $$

DROP TRIGGER IF EXISTS trg_bill_auto_total$$
CREATE TRIGGER trg_bill_auto_total
BEFORE INSERT ON bills
FOR EACH ROW
BEGIN
    SET NEW.total_amount =
        NEW.consultation_fee +
        NEW.medicine_cost    +
        NEW.procedure_cost   +
        NEW.room_charges     +
        NEW.lab_charges;

    -- Auto-set status based on payment
    IF NEW.paid_amount >= NEW.total_amount AND NEW.total_amount > 0 THEN
        SET NEW.status = 'paid';
    ELSEIF NEW.paid_amount > 0 THEN
        SET NEW.status = 'partial';
    ELSE
        SET NEW.status = 'pending';
    END IF;
END$$

-- Trigger: audit log on medical_record insert
DROP TRIGGER IF EXISTS trg_audit_record_insert$$
CREATE TRIGGER trg_audit_record_insert
AFTER INSERT ON medical_records
FOR EACH ROW
BEGIN
    INSERT INTO audit_logs (action, resource, resource_id, details)
    VALUES (
        'INSERT',
        'medical_records',
        NEW.id,
        CONCAT('New record: patient_id=', NEW.patient_id,
               ', doctor_id=', NEW.doctor_id,
               ', care_level=', NEW.care_level)
    );
END$$

DELIMITER ;

-- ───────────────────────────────────────────────────────────────
--  Useful views for MySQL Workbench inspection
-- ───────────────────────────────────────────────────────────────

CREATE OR REPLACE VIEW v_patient_summary AS
SELECT
    p.id,
    p.name,
    p.age,
    p.gender,
    p.blood_group,
    p.phone,
    COUNT(DISTINCT mr.id)  AS total_visits,
    COUNT(DISTINCT b.id)   AS total_bills,
    COALESCE(SUM(b.total_amount), 0) AS total_billed,
    COALESCE(SUM(b.paid_amount),  0) AS total_paid
FROM patients p
LEFT JOIN medical_records mr ON mr.patient_id = p.id
LEFT JOIN bills           b  ON b.patient_id  = p.id
GROUP BY p.id;

CREATE OR REPLACE VIEW v_department_occupancy AS
SELECT
    d.id,
    d.name,
    d.bed_capacity,
    d.occupied_beds,
    ROUND(d.occupied_beds / d.bed_capacity * 100, 1) AS occupancy_pct,
    COUNT(DISTINCT dr.id) AS doctor_count,
    COUNT(DISTINCT n.id)  AS nurse_count
FROM departments d
LEFT JOIN doctors dr ON dr.department_id = d.id
LEFT JOIN nurses  n  ON n.department_id  = d.id
GROUP BY d.id;

CREATE OR REPLACE VIEW v_revenue_summary AS
SELECT
    SUM(total_amount)                        AS total_billed,
    SUM(paid_amount)                         AS total_collected,
    SUM(total_amount - paid_amount)          AS total_outstanding,
    COUNT(CASE WHEN status='paid'    THEN 1 END) AS paid_count,
    COUNT(CASE WHEN status='partial' THEN 1 END) AS partial_count,
    COUNT(CASE WHEN status='pending' THEN 1 END) AS pending_count
FROM bills;

SELECT '✅ NityaOS MySQL setup complete.' AS status;
