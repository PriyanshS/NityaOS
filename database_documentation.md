# NityaOS Database Documentation

This document provides a detailed overview of the NityaOS database schema, including table structures and an Entity-Relationship (ER) diagram in Chen's notation.

## 1. ER Diagram (Chen's Notation)

```mermaid
flowchart TD
    %% Entities (Rectangles)
    subgraph Entities
        Patient[Patient]
        Doctor[Doctor]
        Nurse[Nurse]
        Department[Department]
        MedicalRecord[Medical Record]
        Bill[Bill]
        User[User]
        AuditLog[Audit Log]
    end

    %% Relationships (Diamonds)
    Rel1{Has}
    Rel2{Has}
    Rel3{Manages}
    Rel4{Contains}
    Rel5{Contains}
    Rel6{Linked to}
    Rel7{Action By}

    %% Attributes (Ovals/Pill shapes)
    %% Patient
    p1(["id (PK)"]) --- Patient
    p2(["name"]) --- Patient
    p3(["gender"]) --- Patient
    p4(["age"]) --- Patient
    p5(["phone"]) --- Patient
    p6(["email"]) --- Patient
    p7(["address"]) --- Patient
    p8(["blood_group"]) --- Patient

    %% Doctor
    d1(["id (PK)"]) --- Doctor
    d2(["name"]) --- Doctor
    d3(["specialist"]) --- Doctor
    d4(["experience"]) --- Doctor
    d5(["status"]) --- Doctor

    %% Department
    dp1(["id (PK)"]) --- Department
    dp2(["name"]) --- Department
    dp3(["bed_capacity"]) --- Department
    dp4(["occupied_beds"]) --- Department

    %% Medical Record
    mr1(["id (PK)"]) --- MedicalRecord
    mr2(["care_level"]) --- MedicalRecord
    mr3(["diagnosis"]) --- MedicalRecord
    mr4(["visit_date"]) --- MedicalRecord

    %% Bill
    b1(["id (PK)"]) --- Bill
    b2(["total_amount"]) --- Bill
    b3(["paid_amount"]) --- Bill
    b4(["status"]) --- Bill

    %% User
    u1(["id (PK)"]) --- User
    u2(["username"]) --- User
    u3(["role"]) --- User

    %% Audit Log
    al1(["id (PK)"]) --- AuditLog
    al2(["action"]) --- AuditLog
    al3(["resource"]) --- AuditLog

    %% Connections (Relationships)
    Patient --- Rel1 ---|N| MedicalRecord
    Patient --- Rel2 ---|N| Bill
    Doctor --- Rel3 ---|N| MedicalRecord
    Department --- Rel4 ---|1:N| Doctor
    Department --- Rel5 ---|1:N| Nurse
    MedicalRecord --- Rel6 ---|1:1| Bill
    User --- Rel7 ---|N| AuditLog
```

## 2. Table Definitions

### `departments`
Stores hospital department information.
- `id` (INT, PK): Unique identifier.
- `name` (VARCHAR): Department name.
- `description` (VARCHAR): Brief description.
- `bed_capacity` (INT): Total beds available.
- `occupied_beds` (INT): Currently occupied beds.
- `created_at` (DATETIME): Timestamp of creation.

### `patients`
Stores patient personal details.
- `id` (INT, PK): Unique identifier.
- `name` (VARCHAR): Full name.
- `gender` (VARCHAR): Gender.
- `age` (INT): Age.
- `phone` (VARCHAR): Contact number.
- `email` (VARCHAR): Email address.
- `address` (TEXT): Residential address.
- `blood_group` (VARCHAR): Blood group.
- `created_at` (DATETIME): Timestamp of creation.

### `doctors`
Stores doctor information and their department.
- `id` (INT, PK): Unique identifier.
- `name` (VARCHAR): Full name.
- `gender` (VARCHAR): Gender.
- `age` (INT): Age.
- `phone` (VARCHAR): Contact number.
- `email` (VARCHAR): Email address.
- `specialist` (VARCHAR): Area of specialization.
- `experience` (INT): Years of experience.
- `department_id` (INT, FK): Reference to `departments`.
- `status` (VARCHAR): Active/Inactive status.
- `created_at` (DATETIME): Timestamp of creation.

### `nurses`
Stores nurse information.
- `id` (INT, PK): Unique identifier.
- `name` (VARCHAR): Full name.
- `gender` (VARCHAR): Gender.
- `age` (INT): Age.
- `phone` (VARCHAR): Contact number.
- `department_id` (INT, FK): Reference to `departments`.
- `shift` (VARCHAR): Working shift (Day/Night).
- `status` (VARCHAR): Active/Inactive status.
- `created_at` (DATETIME): Timestamp of creation.

### `medical_records`
Stores patient clinical data and diagnoses.
- `id` (INT, PK): Unique identifier.
- `patient_id` (INT, FK): Reference to `patients`.
- `doctor_id` (INT, FK): Reference to `doctors`.
- `care_level` (VARCHAR): OPD, IPD, etc.
- `diagnosis` (TEXT): Clinical diagnosis.
- `medicine` (TEXT): Prescribed medicines.
- `prescription` (TEXT): Detailed prescription advice.
- `visit_date` (DATE): Date of visit.
- `status` (VARCHAR): Record status.
- `created_at` (DATETIME): Timestamp of creation.

### `bills`
Stores billing information for medical records.
- `id` (INT, PK): Unique identifier.
- `patient_id` (INT, FK): Reference to `patients`.
- `record_id` (INT, FK): Reference to `medical_records`.
- `consultation_fee` (FLOAT): Fee for consultation.
- `medicine_cost` (FLOAT): Cost of medicines.
- `procedure_cost` (FLOAT): Cost of procedures/tests.
- `room_charges` (FLOAT): Charges for room stay.
- `lab_charges` (FLOAT): Laboratory test charges.
- `total_amount` (FLOAT): Final bill amount.
- `paid_amount` (FLOAT): Amount paid by patient.
- `status` (VARCHAR): Payment status (Pending/Paid/Partial).
- `created_at` (DATETIME): Timestamp of creation.

### `users`
System user accounts for authentication.
- `id` (INT, PK): Unique identifier.
- `username` (VARCHAR): Login name.
- `email` (VARCHAR): User email.
- `hashed_password` (VARCHAR): Encrypted password.
- `role` (VARCHAR): Role (admin, doctor, nurse, patient).
- `name` (VARCHAR): Display name.
- `ref_id` (INT): Optional reference to doctor/patient ID.
- `is_active` (BOOLEAN): Account status.
- `created_at` (DATETIME): Timestamp of creation.

### `audit_logs`
Tracks system activities and changes.
- `id` (INT, PK): Unique identifier.
- `user_id` (INT, FK): Reference to `users`.
- `action` (VARCHAR): Action performed (e.g., INSERT, UPDATE).
- `resource` (VARCHAR): Affected table/module.
- `resource_id` (INT): ID of the affected resource.
- `details` (TEXT): Additional context or payload.
- `ip_address` (VARCHAR): IP of the user.
- `created_at` (DATETIME): Timestamp of log entry.
