# 🎓 EduMerge CRM — Admission Management System

A full-stack, role-based **College Admission Management & CRM System** built as an assignment project. The system provides end-to-end admission management — from institute setup and seat matrix configuration to applicant management, seat allocation, and admission confirmation — all with real-time quota enforcement.

---

## 🚀 Live Demo Credentials

| Role | Email | Password |
|---|---|---|
| **Admin** | admin@college.edu | Admin@123 |
| **Admission Officer** | officer@college.edu | Officer@123 |
| **Management** | mgmt@college.edu | Mgmt@123 |

---

## 📸 Screenshots

### Login Page
> Glassmorphism dark-themed login with quick demo login buttons

### Dashboard
> Real-time stats: Total intake, seats filled, fill rate, quota-wise charts, program-wise seat table

### Seat Matrix
> Configure intake + KCET/COMEDK/Management quotas with live validation

---

## 🏗️ Tech Stack

### Frontend
| Technology | Purpose |
|---|---|
| **React 18** | UI framework |
| **Vite** | Build tool & dev server |
| **Tailwind CSS v4** | Utility-first styling |
| **React Router DOM v7** | Client-side routing |
| **Axios** | HTTP client for API calls |
| **Recharts** | Dashboard charts (bar, pie) |
| **Lucide React** | Icon system |
| **React Hot Toast** | Toast notifications |

### Backend
| Technology | Purpose |
|---|---|
| **Node.js** | Runtime |
| **Express.js v5** | REST API framework |
| **MongoDB Atlas** | Cloud database |
| **Mongoose v9** | ODM / schema modeling |
| **JSON Web Token (JWT)** | Auth & session management |
| **bcryptjs** | Password hashing |
| **CORS** | Cross-origin resource sharing |
| **dotenv** | Environment variable management |
| **Nodemon** | Dev auto-restart |

---

## 📁 Project Structure

```
naukriassignment/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js               # MongoDB connection
│   │   ├── controllers/
│   │   │   ├── authController.js   # Login, register, JWT
│   │   │   ├── masterController.js # Institution/Campus/Dept/Program/Year CRUD
│   │   │   ├── seatMatrixController.js # Quota configuration & availability
│   │   │   ├── applicantController.js  # Applicant management & docs
│   │   │   ├── admissionController.js  # Seat allocation & confirmation
│   │   │   └── dashboardController.js  # Aggregated stats
│   │   ├── middleware/
│   │   │   └── auth.js             # JWT protect + role authorize
│   │   ├── models/
│   │   │   ├── User.js             # Admin / Officer / Management
│   │   │   ├── Institution.js
│   │   │   ├── Campus.js
│   │   │   ├── Department.js
│   │   │   ├── Program.js
│   │   │   ├── AcademicYear.js
│   │   │   ├── SeatMatrix.js       # Quota enforcement pre-save
│   │   │   ├── Applicant.js        # Doc checklist + status workflow
│   │   │   └── Admission.js        # Seat lock + admission number
│   │   └── routes/
│   │       ├── authRoutes.js
│   │       ├── masterRoutes.js
│   │       ├── seatMatrixRoutes.js
│   │       ├── applicantRoutes.js
│   │       ├── admissionRoutes.js
│   │       └── dashboardRoutes.js
│   ├── server.js                   # Express app entry point
│   ├── seed.js                     # Demo data seeder
│   ├── .env.example                # Env template
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── context/
    │   │   └── AuthContext.jsx     # JWT auth state + login/logout
    │   ├── services/
    │   │   └── api.js              # Axios instance with interceptors
    │   ├── components/
    │   │   └── Layout.jsx          # Collapsible sidebar + topbar
    │   ├── pages/
    │   │   ├── Login.jsx           # Auth page
    │   │   ├── Dashboard.jsx       # Charts + stats overview
    │   │   ├── MasterSetup.jsx     # Institution hierarchy CRUD
    │   │   ├── SeatMatrix.jsx      # Quota configuration
    │   │   ├── Applicants.jsx      # Applicant list + filters
    │   │   ├── ApplicantForm.jsx   # New applicant form (15 fields)
    │   │   ├── ApplicantDetail.jsx # Doc checklist, seat alloc, confirm
    │   │   ├── Admissions.jsx      # All admissions + fee management
    │   │   └── Users.jsx           # User management (admin only)
    │   ├── App.jsx                 # Router + protected routes
    │   ├── main.jsx
    │   └── index.css               # Tailwind + custom tokens
    ├── index.html
    ├── vite.config.js
    └── package.json
```

---

## ✨ Features

### 2.1 Master Setup (Admin Only)
- ✅ Create **Institution → Campus → Department → Program**
- ✅ **Academic Year** management with "current year" flag
- ✅ Collapsible accordion UI with inline modals for CRUD

### 2.2 Seat Matrix & Quota Control
- ✅ Configure total intake per program per academic year
- ✅ Set quota seats: **KCET, COMEDK, Management, NRI, SNQ**
- ✅ **Real-time validation**: quota total cannot exceed intake
- ✅ **Visual seat counters** with fill-rate progress bars
- ✅ Seat availability check before allocation
- ✅ Optional supernumerary seats

### 2.3 Applicant Management
- ✅ Create applicant with **max 15 fields** (personal + academic + preferences)
- ✅ Auto-assigned **document checklist** (8 standard docs)
- ✅ Document status: `Pending → Submitted → Verified`
- ✅ Applicant status workflow: `Applied → Documents Verified → Seat Allocated → Confirmed`
- ✅ Filter by status, quota, search by name/email

### 2.4 Admission Allocation
- ✅ **Government Flow**: Enter allotment number, select KCET/COMEDK quota, system checks availability
- ✅ **Management Flow**: Select program + management quota, check & allocate
- ✅ **Block if quota full** with clear error feedback
- ✅ Seat counter decrements on allocation, increments on cancellation

### 2.5 Admission Confirmation
- ✅ Generates **unique, immutable admission number**
- ✅ Format: `INST/YEAR/COURSE_TYPE/PROGRAM_CODE/QUOTA/0001` (e.g., `REVA/2026/UG/CSE/KCET/0001`)
- ✅ Admission number assigned only once — never overwritten

### 2.6 Fee Status
- ✅ Fee status: `Pending / Paid`
- ✅ **Admission confirmation blocked** until fee = Paid
- ✅ Quick toggle from the Admissions list view

### 2.7 Dashboard
- ✅ Total intake vs admitted (overview cards)
- ✅ **Quota-wise filled/remaining** (bar chart via Recharts)
- ✅ **Applicant status breakdown** (pie chart)
- ✅ Program-wise seat table with fill-rate progress bars
- ✅ Academic year filter
- ✅ Pending documents count, fee pending count

---

## 👥 User Roles

| Role | Permissions |
|---|---|
| **Admin** | Full access — master setup, users, all modules |
| **Admission Officer** | Create applicants, allocate seats, verify docs, confirm admissions |
| **Management** | View-only — dashboard and admissions list |

---

## ⚙️ Key System Rules (Enforced)

- 🔒 Quota seats total **cannot exceed** program intake (enforced in Mongoose pre-save + frontend validation)
- 🚫 **No seat allocation** when quota is full (HTTP 400 with `quotaFull: true`)
- 🔑 Admission number **generated only once**, never mutable
- 💳 Admission **confirmed only when fee = Paid**
- 📊 Seat counters update **in real time** on allocation/cancellation

---

## 🛠️ Setup & Installation

### Prerequisites
- Node.js v18+
- MongoDB Atlas account (or local MongoDB)
- Git

### 1. Clone the repository
```bash
git clone https://github.com/SandeeepKrish/edumergeCRM.git
cd edumergeCRM
```

### 2. Backend Setup
```bash
cd backend
npm install

# Copy and configure environment
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret
```

### 3. Frontend Setup
```bash
cd frontend
npm install
```

### 4. Seed the Database
```bash
cd backend
npm run seed
```
This creates demo users, institution, campus, departments, programs, academic year, and seat matrices.

### 5. Run the Application

```bash
# Terminal 1 — Backend (http://localhost:5000)
cd backend
npm run dev

# Terminal 2 — Frontend (http://localhost:5173)
cd frontend
npm run dev
```

---

## 🔌 API Endpoints

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | `/api/auth/login` | User login | Public |
| GET | `/api/auth/me` | Current user | Protected |
| POST | `/api/auth/register` | Create user | Admin |
| GET/POST | `/api/institutions` | Institution CRUD | Protected |
| GET/POST | `/api/campuses` | Campus CRUD | Protected |
| GET/POST | `/api/departments` | Department CRUD | Protected |
| GET/POST | `/api/programs` | Program CRUD | Protected |
| GET/POST | `/api/academic-years` | Academic year CRUD | Protected |
| GET/POST | `/api/seat-matrix` | Seat matrix config | Protected |
| GET | `/api/seat-matrix/availability` | Quota availability check | Protected |
| GET/POST | `/api/applicants` | Applicant management | Protected |
| PATCH | `/api/applicants/:id/documents` | Update doc status | Officer+ |
| POST | `/api/admissions/allocate` | Allocate seat | Officer+ |
| POST | `/api/admissions/:id/confirm` | Confirm admission | Officer+ |
| PATCH | `/api/admissions/:id/fee` | Update fee status | Officer+ |
| PATCH | `/api/admissions/:id/cancel` | Cancel & release seat | Officer+ |
| GET | `/api/dashboard` | Dashboard stats | Protected |

---

## 📋 BRS Coverage

Based on the Business Requirements Specification provided for the assignment:

| Requirement | Status |
|---|---|
| Institution → Campus → Department → Program hierarchy | ✅ |
| Academic Year with current flag | ✅ |
| Course Type (UG/PG), Entry Type (Regular/Lateral) | ✅ |
| Seat matrix with KCET, COMEDK, Management quotas | ✅ |
| Quota cannot exceed intake | ✅ |
| Supernumerary seats | ✅ |
| Applicant form (≤15 fields) | ✅ |
| Category (GM/SC/ST/OBC/EWS) | ✅ |
| Document checklist (Pending/Submitted/Verified) | ✅ |
| Government admission flow (allotment number) | ✅ |
| Management admission flow | ✅ |
| Block allocation when quota full | ✅ |
| Admission number generation (INST/YEAR/TYPE/CODE/QUOTA/SEQ) | ✅ |
| Unique, immutable admission number | ✅ |
| Fee status (Pending/Paid) | ✅ |
| Confirm only when fee paid | ✅ |
| Dashboard: intake vs admitted | ✅ |
| Dashboard: quota-wise seats | ✅ |
| Dashboard: pending documents | ✅ |
| Dashboard: fee pending list | ✅ |
| Role-based access (Admin/Officer/Management) | ✅ |

---

## 👨‍💻 Author

Built by **Sandeep** as part of the Naukri Assignment for an Admission Management & CRM system.

---

## 📄 License

MIT License
