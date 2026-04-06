# EMS v3 — Employee Management System

Full-stack MERN app. Admin credentials are stored directly in MongoDB — set them in `.env` before starting the server.

---

## Quick Start

### 1. Backend

```bash
cd backend
npm install
```

Edit `.env` and set your admin credentials:

```env
MONGO_URI=mongodb://localhost:27017/ems_db
PORT=5000
JWT_SECRET=your_secret_key
JWT_EXPIRE=7d

ADMIN_NAME=Super Admin
ADMIN_EMAIL=admin@ems.com
ADMIN_PASSWORD=admin@123
```

Then start:

```bash
npm run dev
```

On first startup the server automatically inserts the Admin user into MongoDB using the values from `.env`. If an admin already exists it is skipped.

### 2. Frontend

```bash
cd frontend
npm install
npm start
```

---

## Registration Pages

| URL | Who |
|-----|-----|
| `/` | Landing — choose Manager or Employee registration |
| `/register/manager` | Manager registration |
| `/register/employee` | Employee registration |
| `/login` | Shared login for **all roles** (Admin, Manager, Employee) |

> **Admin has no registration page.** Credentials come from `.env` and are inserted into MongoDB automatically on server start.

---

## Role Permissions

| Action | Admin | Manager | Employee |
|--------|-------|---------|----------|
| View ALL salaries | ✅ | ✅ | ❌ |
| View OWN salary | ✅ | ✅ | ✅ only own |
| Create salary record | ✅ | ❌ | ❌ |
| Update salary record | ✅ | ✅ | ❌ |
| Delete salary record | ✅ | ❌ | ❌ |
| Add / Edit employees | ✅ | view only | ❌ |
| Delete employees | ✅ | ❌ | ❌ |
| Record attendance | ✅ | ✅ | ❌ |
| Delete attendance | ✅ | ❌ | ❌ |
| Change password | ✅ | ✅ | ✅ |

---

## Leave Policy

- 5 free leaves/month — no deduction  
- 6th leave onwards: `Deduction = (BasicSalary ÷ 26) × ExcessLeaves`  
- Auto-calculated when salary record is created/updated if attendance exists
