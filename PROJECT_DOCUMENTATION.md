# 📚 AdmissionCRM – Complete Project Documentation
### *Interview Preparation Guide — Everything You Need to Know*

---

## 📌 Table of Contents
1. [What is This Project?](#1-what-is-this-project)
2. [Tech Stack Used](#2-tech-stack-used)
3. [Project Folder Structure](#3-project-folder-structure)
4. [How the App Starts (Entry Points)](#4-how-the-app-starts-entry-points)
5. [Database Design – All Models Explained](#5-database-design--all-models-explained)
6. [Seed Script – How Initial Data is Created](#6-seed-script--how-initial-data-is-created)
7. [Authentication – Login & JWT](#7-authentication--login--jwt)
8. [The 3 User Roles & What They Can Do](#8-the-3-user-roles--what-they-can-do)
9. [All Controllers – What Each One Does](#9-all-controllers--what-each-one-does)
10. [API Routes – The Complete URL Map](#10-api-routes--the-complete-url-map)
11. [How Data Flows – Step by Step](#11-how-data-flows--step-by-step)
12. [Frontend Architecture](#12-frontend-architecture)
13. [The Admission Workflow (Full Journey)](#13-the-admission-workflow-full-journey)
14. [Key Design Decisions](#14-key-design-decisions)
15. [Common Interview Questions & Answers](#15-common-interview-questions--answers)

---

## 1. What is This Project?

**AdmissionCRM** is a full-stack web application built for managing college admissions. Think of it as the software that a college's admission office would use to:

- Track how many seats are available in each program (CSE, ECE, etc.)
- Register student applications
- Manage documents submitted by students
- Allocate seats to students based on quota (KCET, COMEDK, Management)
- Confirm admissions and track fee payments
- Give a dashboard overview of everything happening

**Real-world analogy:** Just like how you apply for college through a government portal and the college's office processes your application — this system automates and manages that entire backend process.

---

## 2. Tech Stack Used

| Layer | Technology | Why Used |
|-------|-----------|----------|
| Frontend | **React + Vite** | Fast UI development with components |
| Routing | **React Router v6** | Navigate between pages without refresh |
| HTTP Calls | **Axios** | Makes API calls from frontend to backend |
| State/Auth | **React Context API** | Share user login state across all pages |
| Backend | **Node.js + Express** | REST API server |
| Database | **MongoDB + Mongoose** | NoSQL database, flexible for this use case |
| Auth Tokens | **JWT (JSON Web Tokens)** | Secure, stateless authentication |
| Password Security | **bcryptjs** | Hash passwords before storing in DB |
| UI Icons | **Lucide React** | Clean icon library |
| Notifications | **react-hot-toast** | Show success/error messages to user |
| Dev Tool | **nodemon** | Auto-restart server on file changes |

---

## 3. Project Folder Structure

```
naukriassignment/
├── backend/
│   ├── server.js          → Entry point: starts Express server
│   ├── seed.js            → Script to populate initial/demo data
│   ├── .env               → Secret keys (MongoDB URL, JWT secret)
│   └── src/
│       ├── config/
│       │   └── db.js      → Connects to MongoDB
│       ├── middleware/
│       │   └── auth.js    → Checks if user is logged in + has permission
│       ├── models/        → Define database table structures
│       │   ├── User.js
│       │   ├── Institution.js
│       │   ├── Campus.js
│       │   ├── Department.js
│       │   ├── Program.js
│       │   ├── AcademicYear.js
│       │   ├── SeatMatrix.js
│       │   ├── Applicant.js
│       │   └── Admission.js
│       ├── controllers/   → Business logic for each feature
│       │   ├── authController.js
│       │   ├── masterController.js
│       │   ├── seatMatrixController.js
│       │   ├── applicantController.js
│       │   ├── admissionController.js
│       │   └── dashboardController.js
│       └── routes/        → URL → Controller mapping
│           ├── authRoutes.js
│           ├── masterRoutes.js
│           ├── seatMatrixRoutes.js
│           ├── applicantRoutes.js
│           ├── admissionRoutes.js
│           └── dashboardRoutes.js
│
└── frontend/
    ├── index.html         → The single HTML file
    ├── vite.config.js     → Vite config + proxy to backend
    └── src/
        ├── main.jsx       → React entry point
        ├── App.jsx        → Routes + Protected Route logic
        ├── context/
        │   └── AuthContext.jsx   → Global login state
        ├── services/
        │   └── api.js           → Axios instance with token
        ├── components/
        │   └── Layout.jsx        → Sidebar + top bar wrapper
        └── pages/               → One file per screen
            ├── Login.jsx
            ├── Dashboard.jsx
            ├── MasterSetup.jsx
            ├── SeatMatrix.jsx
            ├── Applicants.jsx
            ├── ApplicantForm.jsx
            ├── ApplicantDetail.jsx
            ├── Admissions.jsx
            └── Users.jsx
```

---

## 4. How the App Starts (Entry Points)

### Backend starts:
```
npm start  →  runs node server.js
```

**`server.js` does this in order:**
1. Loads `.env` file (reads secrets like `MONGODB_URL`, `JWT_SECRET`)
2. Calls `connectDB()` to connect to MongoDB
3. Creates Express app
4. Adds **CORS** (allows frontend on port 5173 to talk to backend on 5000)
5. Adds `express.json()` middleware (so it can read JSON request bodies)
6. Registers all routes (auth, master, seat-matrix, applicants, admissions, dashboard)
7. Starts listening on **port 5000**

### Frontend starts:
```
npm run dev  →  runs Vite dev server on port 5173
```

**`main.jsx` does this:**
```jsx
ReactDOM.createRoot(document.getElementById('root')).render(<App />)
```
This mounts the entire React app inside `index.html`'s `<div id="root">`.

**`vite.config.js` has a proxy:**
Any request to `/api/*` from the frontend is automatically forwarded to `http://localhost:5000`. This means the frontend never needs to hardcode the backend URL.

---

## 5. Database Design – All Models Explained

### 🔹 User Model
```
Fields: name, email, password (hashed), role, isActive
Roles:  "admin" | "officer" | "management"
```
- Passwords are **never stored as plain text** — bcrypt hashes them before saving
- Has a `matchPassword()` method to compare login passwords

### 🔹 Institution
```
Fields: name, code, address, email, phone, isActive
Example: REVA University (code: REVA)
```
A college/university. Everything else belongs under it.

### 🔹 Campus
```
Fields: name, code, institution (→ links to Institution), address, isActive
Example: Main Campus (belongs to REVA University)
```
One institution can have multiple campuses (main, extended, etc.)

### 🔹 Department
```
Fields: name, code, campus (→ Campus), institution (→ Institution), isActive
Example: Computer Science (CS), Electronics & Communication (EC)
```

### 🔹 Program
```
Fields: name, code, department, campus, institution, courseType (UG/PG), 
        entryType (Regular/Lateral), duration (years), isActive
Examples: CSE, AIML, ECE, M.Tech CS
```
Programs are what students actually apply to.

### 🔹 AcademicYear
```
Fields: year ("2026-27"), startDate, endDate, isActive, isCurrent
```
Only one year can be `isCurrent: true` at a time. The system enforces this.

### 🔹 SeatMatrix
```
Fields: program (→ Program), academicYear (→ AcademicYear), totalIntake,
        quotas: [ { type, totalSeats, filledSeats, admissionMode } ],
        supernumerarySeats, supernumeraryFilled
```
**Quota Types:** KCET | COMEDK | Management | NRI | SNQ  
**Admission Modes:** Government | Management

**Key rule (pre-save hook):** Total of all quota seats CANNOT exceed `totalIntake`.

```
Example: CSE has totalIntake = 120
  KCET quota:       60 seats (Government)
  COMEDK quota:     30 seats (Government)
  Management quota: 30 seats (Management)
  Total = 120 ✅ (if it were 121, DB throws error)
```

### 🔹 Applicant
```
Fields: firstName, lastName, email, phone, dateOfBirth, gender, 
        category (GM/SC/ST/OBC/EWS), nationality, aadharNumber,
        qualifyingExam, qualifyingMarks, qualifyingBoard, qualifyingYear,
        program, academicYear, entryType, quotaType, allotmentNumber,
        documents: [ { name, status } ],
        status: Applied → Documents Pending → Documents Verified → 
                Seat Allocated → Confirmed | Rejected,
        createdBy (→ User who registered this applicant)
```

**Document checklist auto-added on registration:**
- 10th Marksheet, 12th/Diploma Marksheet, Transfer Certificate,
  Migration Certificate, Category Certificate, Passport Photo,
  Aadhar Card, Medical Certificate

### 🔹 Admission
```
Fields: applicant (→ Applicant, unique = 1 admission per applicant),
        program, academicYear, seatMatrix,
        quotaType, admissionMode,
        seatAllocated (bool), allocationDate,
        admissionNumber (unique, generated on confirmation),
        admissionDate, feeStatus (Pending/Paid), feeAmount, feePaidDate,
        status: Allocated → Confirmed | Cancelled,
        allocatedBy, confirmedBy, remarks
```

**Admission Number format:** `REVA/2026/UG/CSE/KCET/0001`
- Institution code / Year / Course type / Program code / Quota / Sequence number

---

## 6. Seed Script – How Initial Data is Created

The **seed script** (`backend/seed.js`) is a one-time setup script that fills the database with demo data so you can test the app immediately.

**Run it with:**
```bash
npm run seed
```

**What it does step by step:**
```
1. Connects to MongoDB
2. Deletes ALL existing data (Users, Institutions, Campuses, 
   Departments, Programs, AcademicYears, SeatMatrices)
3. Creates 3 users (admin, officer, management)
4. Creates 1 institution: REVA University
5. Creates 1 campus: Main Campus
6. Creates 3 departments: CS, EC, ME
7. Creates 4 programs: CSE, AIML, ECE, M.Tech CS
8. Creates 1 academic year: 2026-27 (marked as current)
9. Creates seat matrices for each program with quota allocations
10. Prints login credentials to console
11. Disconnects from MongoDB
```

**After seeding, these credentials work:**
| Role | Email | Password |
|------|-------|----------|
| Admin | admin@college.edu | Admin@123 |
| Officer | officer@college.edu | Officer@123 |
| Management | mgmt@college.edu | Mgmt@123 |

> **Interview tip:** "The seed script always wipes clean before seeding, so running it twice gives the same result — it's idempotent."

---

## 7. Authentication – Login & JWT

### How Login Works (Step by Step):

```
User enters email + password on Login page
        ↓
Frontend calls POST /api/auth/login
        ↓
Backend: Find user by email in DB
        ↓
Backend: Compare entered password with stored hash using bcrypt.compareSync()
        ↓
If match: Generate JWT token (expires in 7 days)
        ↓
Return: { _id, name, email, role, token }
        ↓
Frontend stores this in localStorage as "user"
        ↓
Future API calls include: Authorization: Bearer <token>
```

### How Protected Routes Work (Backend):

The `auth.js` middleware has two functions:

**`protect`** – checks if user is logged in:
```javascript
// Reads Authorization header → Bearer <token>
// Verifies token with JWT_SECRET
// Finds user in DB, attaches to req.user
// Calls next() to proceed, or returns 401
```

**`authorize(...roles)`** – checks if user has permission:
```javascript
// Checks if req.user.role is in the allowed roles list
// e.g., authorize('admin') → only admin can access
// Returns 403 if role is not allowed
```

### How Protected Routes Work (Frontend):

The `ProtectedRoute` component in `App.jsx`:
```javascript
// If user is not logged in → redirect to /login
// If user doesn't have required role → redirect to /dashboard
// Otherwise → show the page inside Layout
```

### Token Auto-Attach (api.js):

```javascript
// Axios interceptor runs before EVERY request
// Reads user from localStorage
// Adds Authorization header automatically
// No need to manually add it in every page
```

---

## 8. The 3 User Roles & What They Can Do

### 👑 ADMIN — Full Access

The Admin has the highest level of access. They control the entire system setup.

| Feature | What They Can Do |
|---------|-----------------|
| **Master Setup** | Create/Edit/Delete Institutions, Campuses, Departments, Programs, Academic Years |
| **Seat Matrix** | View, Create, and Update seat allocations |
| **Applicants** | View all applicants, add new applicants, update documents, view details |
| **Admissions** | View all admissions, allocate seats, confirm admissions, update fees, cancel admissions |
| **Users** | Create new users (officers/management), view all users |
| **Dashboard** | Full dashboard with all stats |

**How they use the system:**
1. First sets up Master Data (Institution → Campus → Department → Program → Academic Year)
2. Creates Seat Matrix for each program
3. Can allocate seats and confirm admissions

---

### 🏢 MANAGEMENT — View Only

The Management role is for senior management who wants to **see** what's happening but **not modify** anything.

| Feature | What They Can Do |
|---------|-----------------|
| **Dashboard** | ✅ Full view of stats, seat fill rates, program data |
| **Admissions** | ✅ View all admissions (read-only) |
| **Master Setup** | ❌ No Access |
| **Seat Matrix** | ❌ No Access |
| **Applicants** | ❌ No Access |
| **Users** | ❌ No Access |

**Why this role exists:** College management/directors need reports and visibility but shouldn't change data.

---

### 📋 ADMISSION OFFICER — Operational Access

The Officer does the day-to-day work of processing admissions.

| Feature | What They Can Do |
|---------|-----------------|
| **Seat Matrix** | ✅ View seat availability, add new seat matrices |
| **Applicants** | ✅ Register new applicants, update documents, view details |
| **Admissions** | ✅ Allocate seats, update fees, confirm/cancel admissions |
| **Dashboard** | ✅ View stats |
| **Master Setup** | ❌ No Access (Admin only) |
| **Users** | ❌ No Access (Admin only) |

**How they use the system daily:**
1. Receives student documents → registers applicant in system
2. Verifies each document one by one
3. Checks seat availability in the quota the student applied under
4. Allocates a seat (system decrements quota count automatically)
5. Marks fee as paid when student pays
6. Confirms admission → system generates admission number

---

## 9. All Controllers – What Each One Does

### 🔐 `authController.js`

| Function | Method | Route | What it does |
|----------|--------|-------|-------------|
| `login` | POST | `/api/auth/login` | Verifies email+password, returns JWT token |
| `getMe` | GET | `/api/auth/me` | Returns currently logged-in user's info |
| `register` | POST | `/api/auth/register` | Creates a new user (admin only) |
| `getUsers` | GET | `/api/auth/users` | Returns all users (admin only) |

---

### ⚙️ `masterController.js`

This controller manages all the "master data" – the foundational setup of the system.

**Institutions** (CRUD operations):
- `getInstitutions` – Returns all active institutions
- `createInstitution` – Creates a new institution (admin only)
- `updateInstitution` – Updates institution details
- `deleteInstitution` – **Soft delete**: Sets `isActive: false` (data is NOT deleted from DB)

**Campuses** (CRUD) – Same pattern. Supports filter by institution ID.

**Departments** (CRUD) – Supports filter by campus or institution.

**Programs** (CRUD) – Supports filter by department, campus, or institution.

**Academic Years**:
- `getAcademicYears` – Returns all years (most recent first)
- `createAcademicYear` – Creates a year. If `isCurrent: true`, **all other years are set to `isCurrent: false`** first
- `updateAcademicYear` – Same logic for isCurrent

> **Key concept:** Soft delete is used throughout so historical data is never broken.

---

### 📊 `seatMatrixController.js`

| Function | What it does |
|----------|-------------|
| `getSeatMatrices` | Fetches all seat matrices. Supports filter by program or academic year. Uses `.populate()` to join program, department, institution data |
| `getSeatMatrix` | Fetches one seat matrix by ID |
| `createSeatMatrix` | Creates a new seat matrix. Blocks if one already exists for same program+year. Triggers pre-save validation |
| `updateSeatMatrix` | Updates totalIntake or quota seats |
| `checkAvailability` | Given program+year+quotaType, returns seats total/filled/available and `isAvailable: true/false` |

---

### 👥 `applicantController.js`

| Function | What it does |
|----------|-------------|
| `getApplicants` | Fetches all applicants. Filters by program, academicYear, status, or quotaType |
| `getApplicant` | Fetches one applicant by ID with full details |
| `createApplicant` | Registers a new applicant. Auto-adds 8-document checklist. Sets status to 'Applied'. Records `createdBy` |
| `updateApplicant` | Updates applicant info |
| `updateDocuments` | Updates document statuses. Auto-changes applicant status when all docs are Verified |

**The 8 Documents Auto-Added on registration:**
1. 10th Marksheet
2. 12th / Diploma Marksheet
3. Transfer Certificate
4. Migration Certificate
5. Category Certificate
6. Passport Photo
7. Aadhar Card
8. Medical Certificate

---

### 🎓 `admissionController.js`

The most complex controller — manages actual seat allocation and confirmation.

#### `allocateSeat` – POST /api/admissions/allocate
```
1. Check applicant exists and is NOT already allocated
2. Check no duplicate admission record exists
3. Find the SeatMatrix
4. Find the specific quota (e.g., KCET)
5. Calculate: available = totalSeats - filledSeats
6. If available <= 0 → BLOCK: "Quota Full"
7. If available → Increment filledSeats + 1 in SeatMatrix
8. Update applicant status to 'Seat Allocated'
9. Create Admission record with allocationDate and allocatedBy
10. Return success with remaining seats count
```

#### `confirmAdmission` – POST /api/admissions/:id/confirm
```
1. Find the admission record
2. Check it's not already confirmed
3. CHECK: feeStatus must be 'Paid' — if not, block
4. Generate unique admission number: REVA/2026/UG/CSE/KCET/0001
5. Set status to 'Confirmed', record admissionDate and confirmedBy
6. Update applicant status to 'Confirmed'
```

#### `updateFeeStatus` – PATCH /api/admissions/:id/fee
```
Updates feeStatus to 'Paid' or 'Pending'
If marked as 'Paid' → records feePaidDate = now
```

#### `cancelAdmission` – PATCH /api/admissions/:id/cancel
```
1. Check admission is NOT already Confirmed (can't cancel confirmed)
2. Find the SeatMatrix
3. Decrement filledSeats - 1 → seat RELEASED back
4. Set admission status to 'Cancelled'
5. Reset applicant status back to 'Applied'
```

---

### 📈 `dashboardController.js`

Aggregates data for the dashboard overview. Makes multiple DB queries and combines:

```
1. Fetches all SeatMatrices → calculates totalIntake, totalFilled
2. Groups seats by quota type (KCET: X seats, COMEDK: Y seats, etc.)
3. Counts all Applicants, groups by status using aggregation pipeline
4. Counts applicants with pending documents
5. Counts total Admissions, confirmed, pending fees, paid fees
6. Builds program-wise breakdown table
7. Returns everything in ONE API response
```

---

## 10. API Routes – The Complete URL Map

### Auth Routes (`/api/auth/*`)
| Method | URL | Who Can Access | What It Does |
|--------|-----|---------------|-------------|
| POST | `/api/auth/login` | Everyone | Login |
| GET | `/api/auth/me` | Logged in | Get current user |
| POST | `/api/auth/register` | Admin only | Create user |
| GET | `/api/auth/users` | Admin only | List all users |

### Master Routes (`/api/*`)
| Method | URL | Who Can Access | What It Does |
|--------|-----|---------------|-------------|
| GET | `/api/institutions` | All logged in | List institutions |
| POST | `/api/institutions` | Admin only | Create institution |
| PUT | `/api/institutions/:id` | Admin only | Update |
| DELETE | `/api/institutions/:id` | Admin only | Soft delete |
| GET/POST/PUT/DELETE | `/api/campuses` | Same pattern | Campus CRUD |
| GET/POST/PUT/DELETE | `/api/departments` | Same pattern | Department CRUD |
| GET/POST/PUT/DELETE | `/api/programs` | Same pattern | Program CRUD |
| GET/POST/PUT | `/api/academic-years` | Same pattern | Academic Year CRUD |

### Seat Matrix Routes
| Method | URL | Who Can Access | What It Does |
|--------|-----|---------------|-------------|
| GET | `/api/seat-matrix` | Admin, Officer | List all matrices |
| POST | `/api/seat-matrix` | Admin, Officer | Create matrix |
| GET | `/api/seat-matrix/:id` | Admin, Officer | Get one matrix |
| PUT | `/api/seat-matrix/:id` | Admin, Officer | Update matrix |
| GET | `/api/seat-matrix/availability` | Admin, Officer | Check availability |

### Applicant Routes
| Method | URL | Who Can Access | What It Does |
|--------|-----|---------------|-------------|
| GET | `/api/applicants` | Admin, Officer | List applicants |
| POST | `/api/applicants` | Admin, Officer | Register applicant |
| GET | `/api/applicants/:id` | Admin, Officer | Get applicant |
| PUT | `/api/applicants/:id` | Admin, Officer | Update applicant |
| PATCH | `/api/applicants/:id/documents` | Admin, Officer | Update documents |

### Admission Routes
| Method | URL | Who Can Access | What It Does |
|--------|-----|---------------|-------------|
| GET | `/api/admissions` | All logged in | List admissions |
| POST | `/api/admissions/allocate` | Admin, Officer | Allocate seat |
| GET | `/api/admissions/:id` | All logged in | Get one admission |
| POST | `/api/admissions/:id/confirm` | Admin, Officer | Confirm admission |
| PATCH | `/api/admissions/:id/fee` | Admin, Officer | Update fee status |
| PATCH | `/api/admissions/:id/cancel` | Admin, Officer | Cancel admission |

### Dashboard
| Method | URL | Who Can Access | What It Does |
|--------|-----|---------------|-------------|
| GET | `/api/dashboard` | All logged in | Get all stats |

---

## 11. How Data Flows – Step by Step

### Example: Officer Registering a New Applicant

```
1. Officer fills ApplicantForm.jsx on frontend
   (name, email, program, quota type, qualifying marks, etc.)

2. React form calls: api.post('/applicants', formData)

3. Axios interceptor automatically adds:
   Authorization: Bearer <officer's JWT token>

4. Vite proxy forwards request to http://localhost:5000/api/applicants

5. Express hits /api/applicants route → POST

6. auth.js `protect` middleware runs:
   - Reads token from Authorization header
   - Verifies with JWT_SECRET
   - Finds officer in DB, attaches to req.user

7. auth.js `authorize('admin', 'officer')` middleware runs:
   - Checks req.user.role is 'admin' or 'officer' ✅

8. applicantController.createApplicant() runs:
   - Adds 8 default documents with status 'Pending'
   - Sets status = 'Applied'
   - Sets createdBy = req.user._id
   - Saves to MongoDB

9. Controller populates program and academic year data

10. Returns 201 Created with full applicant object

11. Frontend shows success toast + redirects to applicant list
```

---

## 12. Frontend Architecture

### How Pages Are Protected

In `App.jsx`, a `ProtectedRoute` component wraps every page:
```jsx
<Route path="/master" element={
  <ProtectedRoute roles={['admin']}>
    <MasterSetup />
  </ProtectedRoute>
} />
```
- Not logged in → `/login`
- Wrong role → `/dashboard`
- Correct → shows page inside `<Layout>`

### AuthContext – Global State

`AuthContext.jsx` provides the login state to the **entire app**:

```
AuthProvider wraps the whole app
    ↓
Stores: { user, login, logout, loading }
    ↓
user = { _id, name, email, role, token } from localStorage
    ↓
Any component calls useAuth() to get this
```

- Login: saves to `localStorage` + `setUser(data)`
- Logout: removes from `localStorage` + `setUser(null)` → ProtectedRoute kicks to /login

### The API Service (api.js)

```javascript
// Single axios instance for the whole app
// baseURL = '/api' (proxied to backend by Vite)
// REQUEST interceptor: auto-adds Bearer token
// RESPONSE interceptor: if 401 → auto logout + redirect
```

If JWT token expires, user is automatically logged out.

### The Layout Component

Every page (except Login) is wrapped in `Layout.jsx`:
- **Left sidebar** with navigation (only shows links for user's role)
- **Top bar** with the current date
- **User info** + logout button at bottom of sidebar
- **Collapsible sidebar** (hamburger toggle)
- Sidebar shows only the pages the current user's role can access

---

## 13. The Admission Workflow (Full Journey)

```
STEP 1: APPLY
Student submits physical application
→ Officer opens ApplicantForm.jsx
→ Fills in student details (name, program, quota, marks)
→ System creates Applicant record with status "Applied"
→ 8 documents automatically added as "Pending"

────────────────────────────────────────────

STEP 2: DOCUMENT VERIFICATION
→ Officer opens ApplicantDetail.jsx
→ Goes through each document one by one
→ Marks each as "Submitted" when student gives it
→ Marks each as "Verified" after checking
→ When ALL 8 are Verified: status auto-changes to "Documents Verified"

────────────────────────────────────────────

STEP 3: SEAT ALLOCATION
→ Officer clicks "Allocate Seat" button
→ Selects quota type (KCET/COMEDK/Management)
→ Backend checks: is there a seat available in this quota?
   - If YES: filledSeats + 1, applicant status = "Seat Allocated"
   - If NO: Error "Quota Full" shown to officer
→ Admission record created in DB
   (NOT the admission number yet — just the record)

────────────────────────────────────────────

STEP 4: FEE PAYMENT
→ Student pays admission fee in person
→ Officer marks fee status as "Paid" in Admissions page
→ feePaidDate is recorded automatically

────────────────────────────────────────────

STEP 5: CONFIRMATION
→ Officer clicks "Confirm Admission"
→ Backend checks: feeStatus === 'Paid'?
   - If NOT paid: BLOCKED with error
   - If paid: generates unique admission number
     Format: REVA/2026/UG/CSE/KCET/0001
→ Status changes to "Confirmed"
→ Applicant status changes to "Confirmed"

────────────────────────────────────────────

FINAL RESULT:
✅ Student has a unique admission number
✅ Seat count in SeatMatrix shows one less available
✅ Full audit trail: who allocated, who confirmed, when
```

---

## 14. Key Design Decisions

### Why MongoDB?
MongoDB stores data as JSON-like documents, which maps well to this use case where programs have nested quotas, and applicants have nested documents. No complex table joins needed.

### Why JWT (not sessions)?
JWT is stateless — the server doesn't need to remember sessions. The token itself contains the user's ID and is verified with a secret key. This scales well.

### Why Soft Delete?
When you delete an Institution or Program, we only set `isActive: false`. The actual document stays in MongoDB. This is critical because old Admissions reference these by ID — if we hard-deleted them, those references would break.

### Why Pre-Save Hook on SeatMatrix?
```javascript
seatMatrixSchema.pre('save', function () {
  const totalQuotaSeats = this.quotas.reduce((acc, q) => acc + q.totalSeats, 0);
  if (totalQuotaSeats > this.totalIntake) {
    throw new Error('...');
  }
});
```
This runs automatically every time a SeatMatrix is saved — data integrity without writing the check in every controller.

### Why `unique: true` on Admission's applicant field?
Ensures one applicant can never have two admissions — enforced at the database level.

### Why Axios Interceptors?
Instead of manually adding the JWT token and handling 401 errors in every single page, the interceptors handle it centrally in `api.js`. All pages just call the API and get automatic token attachment.

---

## 15. Common Interview Questions & Answers

**Q: What is this project about?**
> It's a full-stack Admission Management CRM system for colleges. It manages the entire process from student application to final admission — including seat matrix management, document verification, quota-based seat allocation, fee tracking, and admission confirmation. It has role-based access for Admin, Admission Officer, and Management users.

**Q: How does authentication work?**
> We use JWT (JSON Web Tokens). When a user logs in, the backend verifies their email and bcrypt-hashed password, then generates a signed token valid for 7 days. This token is stored in localStorage and sent with every API request in the Authorization header. The backend middleware verifies this token on every protected route.

**Q: What is the Seat Matrix?**
> The Seat Matrix defines how many seats each program has for each academic year, divided by quota type (KCET, COMEDK, Management, etc.). It tracks how many seats are filled vs. available. When a seat is allocated, `filledSeats` increments. When cancelled, it decrements, releasing the seat back.

**Q: How do you prevent overcrowding of seats?**
> In `allocateSeat()`, before allocating, we calculate `available = totalSeats - filledSeats`. If `available <= 0`, we return a 400 error "Quota Full". Also, the SeatMatrix model has a pre-save hook that prevents total quota seats from exceeding total intake.

**Q: What's the difference between Applicant and Admission?**
> An Applicant is someone who has applied and is going through the process. An Admission is created only when a seat is successfully allocated. One Applicant can have at most one Admission (enforced by `unique: true` on the applicant field in the Admission model).

**Q: How do you handle role-based access?**
> There are 3 roles: admin, officer, management. The backend has a `protect` middleware (checks login via JWT) and `authorize()` middleware (checks role). Frontend `ProtectedRoute` component checks role before showing pages. The sidebar only shows navigation links the current user's role is permitted to see.

**Q: What is the seed script?**
> It's a Node.js script (`seed.js`) that populates the database with demo data — users, institution, campus, departments, programs, academic year, and seat matrices. It's run once with `npm run seed`. It first clears all existing data, then creates fresh data, ensuring a clean start for testing.

**Q: How does the admission number get generated?**
> It follows the format: `[InstitutionCode]/[Year]/[CourseType]/[ProgramCode]/[QuotaType]/[SequenceNumber]`. Example: `REVA/2026/UG/CSE/KCET/0001`. The sequence is calculated by counting existing confirmed admissions for the same program+year+quota, then padding to 4 digits. It's only generated upon confirmation, not on allocation.

**Q: How does the frontend communicate with the backend?**
> Through Axios. A single shared `api.js` instance is configured with `baseURL: '/api'`. Vite proxies `/api` to `http://localhost:5000`. A request interceptor automatically attaches the JWT token. A response interceptor handles 401 errors by logging the user out and redirecting to login.

**Q: What happens when all documents are verified?**
> In `updateDocuments()`, after updating the documents array, the system checks `documents.every(d => d.status === 'Verified')`. If true and applicant status is 'Applied', the status automatically changes to 'Documents Verified'. This business logic is enforced on the backend, not just the frontend.

**Q: Why can't you cancel a confirmed admission?**
> `cancelAdmission()` returns a 400 error if `admission.status === 'Confirmed'`. Once an admission is confirmed (official admission number issued, fee paid), it's a legal/official record and shouldn't be reversible through the normal flow.

**Q: What is CORS and why did you need it?**
> CORS (Cross-Origin Resource Sharing) is a browser security feature that blocks requests from one origin (localhost:5173) to another (localhost:5000) by default. We configured Express to explicitly allow requests from the frontend's origin. Without this, the browser would block all API calls.

---

## 🚀 Quick Reference — Running the Project

```bash
# 1. Start Backend
cd backend
npm install
npm run seed    # populate database (first time only)
npm start       # starts on http://localhost:5000

# 2. Start Frontend  
cd frontend
npm install
npm run dev     # starts on http://localhost:5173

# 3. Login with:
# Admin:      admin@college.edu   / Admin@123
# Officer:    officer@college.edu / Officer@123
# Management: mgmt@college.edu    / Mgmt@123
```

---

*This documentation covers the complete project. Focus especially on: the **Admission Workflow**, **Role-Based Access Control**, **Seat Matrix seat management logic**, and **JWT authentication** — these are the most interesting technical aspects.*
