# 🎓 Student Management Portal

A **production-grade, full-stack Student Management System** built for educational institutions, training centers, and coaching institutes. The portal features a modern React frontend, a Django REST API backend, an AI-powered assistant, and is deployed on AWS.

**Live**: [students.simplesphere.in](https://students.simplesphere.in)

---

## Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Database Design](#database-design)
- [AI Module](#ai-module)
- [Authentication & Security](#authentication--security)
- [Installation & Setup](#installation--setup)
- [Running Locally](#running-locally)
- [Environment Variables](#environment-variables)
- [Deployment](#deployment)
- [CI/CD Pipeline](#cicd-pipeline)
- [API Overview](#api-overview)
- [Future Improvements](#future-improvements)

---

## Overview

### What is this project?

The Student Management Portal is a production-ready, decoupled web application that centralizes the administration of students, leads, documents, attendance, fee records, certificates, and company documents — all from a single platform.

### Real-world use case

A training or coaching institute receives inquiries from prospective students. Staff can:

1. Add inquiries as **leads** with their interested courses
2. Track communication status (New → Contacted → Converted)
3. **Convert** qualified leads into students with full enrollment details
4. Upload and manage **documents** (offer letters, certificates, experience letters)
5. Track **attendance** per student and import bulk records
6. Monitor **fee payments** and outstanding amounts
7. Generate and issue **certificates**
8. Use the **AI Assistant** to query any data in plain English
9. View **analytics** on monthly admissions, course distribution, and financial health

---

## Key Features

### 🏫 Student Management
- Full CRUD for student records (name, email, phone, course, dates, fees, status)
- Paginated list view with search (name / email / phone) and filters (status, course)
- Automatic `remaining_fees` calculation (`total - paid`)
- Per-student detail view with linked documents and attendance

### 📋 Leads Management
- Capture prospective student inquiries with notes and follow-up status
- One-click **lead → student conversion** (pre-fills the enrollment form)
- Bulk **lead import via CSV/Excel**
- Lead status pipeline: `New → Contacted → Converted`

### 📁 Documents Module
- Upload multiple document types per student: Offer Letter, Internship Certificate, Experience Letter, Other Certificates, Company Documents
- Secure server-side file storage in AWS S3 (production) or local `media/` (development)
- View and delete documents per student with confirmation guards

### ✅ Attendance Tracking
- Mark and view daily attendance per student
- Bulk attendance import via Excel
- Per-student attendance detail view and summary

### 💰 Accounts / Fees Management
- Total fees, paid fees, and pending fees per student
- Aggregated accounts overview for all students
- Identify students with outstanding payments at a glance

### 🏅 Certificates
- Generate and manage student certificates
- Associate certificates with course completions

### 🤖 AI Assistant (RAG-based)
- Natural language Q&A over your own student data
- Powered by LlamaIndex with OpenAI (GPT) or Google Gemini
- Five specialized AI services: Admin Assistant, Attendance Insights, Document QA, Lead Intelligence, Accounts Advisor
- Staff-only access; read-only, no data mutations

### 📊 Dashboard & Analytics
- Summary cards: total students, leads, documents
- Overall fee statistics (total / paid / pending)
- Monthly admissions bar chart (Chart.js)
- Student status pie chart (Active / Completed / Dropped)
- Quick access to recent documents and account summaries

### 👥 User Management
- Admin and Manager role-based access control
- User management page (create, edit, deactivate users)
- Settings page for profile and preferences

### 🏢 Company Documents
- Separate module for internal/company-level documents
- Independent from per-student documents

---

## Technology Stack

### Frontend

| Technology | Version | Purpose |
|---|---|---|
| React | 19.x | UI framework |
| TypeScript | 5.9.x | Type safety |
| Vite | 7.x | Build tool & dev server |
| React Router | 7.x | Client-side routing |
| Axios | 1.x | HTTP client for API calls |
| Framer Motion | 12.x | Animations & transitions |
| Lucide React | 0.577.x | Icon library |
| Radix UI | Latest | Accessible UI primitives |

### Backend

| Technology | Version | Purpose |
|---|---|---|
| Python | 3.x | Runtime |
| Django | 4.2.11 | Web framework (MVT + REST API) |
| django-cors-headers | 4.9.0 | Cross-origin API access |
| PostgreSQL | Latest | Production database |
| SQLite | — | Development / CI database |
| Gunicorn | 23.0.0 | WSGI production server |
| Celery | 5.3.6 | Background task queue |
| Redis | — | Celery message broker |
| python-dotenv | 1.2.1 | Environment variable management |

### AI & LLM

| Technology | Purpose |
|---|---|
| LlamaIndex 0.14 | RAG orchestration framework |
| OpenAI (GPT) | Primary LLM provider |
| Google Gemini | Alternative LLM provider |
| Groq | Fast inference alternative |
| tiktoken | Token counting |

### Document & Export

| Library | Purpose |
|---|---|
| openpyxl / xlsxwriter | Excel import/export |
| PyPDF2 | PDF reading |
| xhtml2pdf / WeasyPrint | PDF generation |
| ReportLab | Advanced PDF creation |
| Pillow | Image processing |

### Infrastructure & DevOps

| Service | Purpose |
|---|---|
| AWS EC2 | Backend hosting |
| AWS RDS (PostgreSQL) | Managed database |
| AWS S3 | Media file storage (student documents) |
| AWS CloudFront | CDN for frontend + API routing |
| Nginx | Reverse proxy on EC2 |
| GitHub Actions | CI/CD pipeline |
| Sentry (optional) | Error monitoring |

---

## Architecture

The project follows a **decoupled (headless) architecture**:

```
                   ┌─────────────────────────────────────┐
                   │          CloudFront CDN              │
                   │   students.simplesphere.in           │
                   └──────────┬──────────────────────────┘
                              │
            ┌─────────────────┼─────────────────────┐
            │                 │                      │
     Default (/)          /api/*               /ai/*
            │                 │                      │
     ┌──────▼──────┐   ┌──────▼──────────────────────▼──┐
     │   S3 Bucket  │   │    EC2 → Nginx → Gunicorn       │
     │  React SPA   │   │    Django REST API Backend      │
     │  (TypeScript)│   │    students1.simplesphere.in    │
     └─────────────┘   └──────────────┬─────────────────┘
                                       │
               ┌───────────────────────┼───────────────┐
               │                       │               │
        ┌──────▼──────┐     ┌──────────▼──────┐  ┌────▼─────┐
        │  RDS         │     │  Celery Worker  │  │  S3      │
        │  PostgreSQL  │     │  + Redis Broker │  │  Media   │
        └─────────────┘     └─────────────────┘  └──────────┘
```

### Request-Response Flow

```
User Browser (React SPA)
    ↓  HTTP/HTTPS (Axios)
CloudFront → Nginx → Gunicorn
    ↓
Django View / API Endpoint
    ↓
Django ORM → PostgreSQL
    ↓
JSON Response → React State Update → UI Re-render
```

---

## Project Structure

```
Student-Management-Portal/
│
├── .github/workflows/         # GitHub Actions CI/CD pipelines
│
├── backend/                   # Django REST API
│   ├── core/                  # Project settings, URLs, WSGI/ASGI, Celery
│   ├── accounts/              # Authentication: login, logout, role checks
│   ├── student/               # Student CRUD, Lead management
│   ├── documents/             # Student document upload & management
│   ├── attendance/            # Attendance marking & import
│   ├── certificates/          # Certificate generation & management
│   ├── company_documents/     # Company-level document management
│   ├── dashboards/            # Dashboard analytics & aggregations
│   ├── ai/                    # AI Assistant (RAG) module
│   │   ├── core/              # AI config & permissions
│   │   ├── data_sources/      # Data extraction from Django models
│   │   ├── prompts/           # LLM prompt templates
│   │   ├── services/          # AI orchestration services
│   │   └── management/        # CLI test commands
│   ├── ai_engine/             # Underlying LLM engine abstraction
│   ├── manage.py              # Django management script
│   ├── requirements.txt       # All Python dependencies
│   └── .env                   # Local environment variables (not in git)
│
├── frontend/                  # React + TypeScript SPA
│   ├── src/
│   │   ├── pages/             # Route-level page components
│   │   │   ├── LoginPage.tsx
│   │   │   ├── AdminDashboard.tsx
│   │   │   ├── StudentsPage.tsx
│   │   │   ├── LeadsPage.tsx
│   │   │   ├── DocumentsPage.tsx
│   │   │   ├── AttendancePage.tsx
│   │   │   ├── AttendanceImportPage.tsx
│   │   │   ├── AccountsPage.tsx
│   │   │   ├── CertificatePage.tsx
│   │   │   ├── CompanyDocsPage.tsx
│   │   │   ├── AIPage.tsx
│   │   │   ├── UserManagementPage.tsx
│   │   │   ├── SettingsPage.tsx
│   │   │   ├── LeadImportPage.tsx
│   │   │   └── StudentUploadPage.tsx
│   │   ├── components/        # Reusable UI components
│   │   ├── context/           # React context (auth, theme, etc.)
│   │   ├── hooks/             # Custom React hooks
│   │   ├── layouts/           # Page layout wrappers
│   │   ├── services/          # Axios API service functions
│   │   ├── App.tsx            # Root component & router
│   │   └── main.tsx           # React DOM entry point
│   ├── package.json
│   ├── vite.config.ts
│   └── tsconfig.json
│
├── media/                     # Local media file storage (dev only)
├── static/                    # Shared static file references
├── data/                      # Sample data files
├── sample_leads.csv           # Example CSV for bulk lead import
├── DEPLOYMENT_GUIDE.md        # Detailed AWS deployment steps
└── README.md                  # This file
```

---

## Database Design

### Student Model (`student/models.py`)

| Field | Type | Notes |
|---|---|---|
| `full_name` | CharField(100) | Student's full name |
| `email` | EmailField | Unique identifier |
| `phone` | CharField(10) | 10-digit contact number |
| `course_name` | CharField | Enrolled course |
| `admission_date` | DateField | Date of enrollment |
| `completion_date` | DateField | Optional; course end date |
| `total_fees` | DecimalField | Total course fee |
| `paid_fees` | DecimalField | Amount paid; default 0 |
| `remaining_fees` | DecimalField | **Auto-calculated**: `total - paid` |
| `status` | CharField | `Active` / `Completed` / `Dropped` |
| `lms_username` | CharField | Optional LMS login |
| `certificate_id` | CharField | Optional certificate reference |
| `created_at` | DateTimeField | Auto-set on creation |
| `updated_at` | DateTimeField | Auto-updated on save |

### Lead Model

| Field | Type | Notes |
|---|---|---|
| `full_name` | CharField | Prospect's name |
| `email` | EmailField | Contact email |
| `phone` | CharField | 10-digit phone |
| `college_name` | CharField | Current institution |
| `interested_course` | CharField | Desired course |
| `notes` | TextField | Follow-up remarks |
| `enquiry_date` | DateField | Auto-set |
| `status` | CharField | `New` / `Contacted` / `Converted` |

### Document Model

| Field | Type | Notes |
|---|---|---|
| `student` | ForeignKey(Student) | `CASCADE` on delete |
| `document_type` | CharField | Offer Letter / Internship Cert / Experience Letter / Other |
| `file` | FileField | Stored in S3 (prod) or `media/` (dev) |
| `uploaded_at` | DateTimeField | Auto-set on upload |

### Attendance Model

| Field | Type | Notes |
|---|---|---|
| `student` | ForeignKey(Student) | `CASCADE` on delete |
| `date` | DateField | Attendance date |
| `status` | CharField | `Present` / `Absent` / `Late` |

---

## AI Module

The `ai/` Django app provides a **Retrieval-Augmented Generation (RAG)** layer over all portal data. It is read-only and staff-restricted.

### Available AI Services

| Service | What it answers |
|---|---|
| **Admin Assistant** | Any question about students, leads, fees, documents |
| **Attendance Insights** | At-risk students, patterns, threshold alerts |
| **Document QA** | Missing documents, document status per student |
| **Lead Intelligence** | Lead prioritization (Hot/Warm/Cold), follow-up tips |
| **Accounts Advisor** | Pending fees, course-wise financial analysis |

### LLM Providers

Configure via `.env`:

```env
AI_LLM_PROVIDER=openai   # or 'google' or 'groq'
OPENAI_API_KEY=sk-...
GOOGLE_API_KEY=AIza...
```

### CLI Testing

```bash
cd backend
python manage.py test_ai_service --list
python manage.py test_ai_service admin_assistant "Which students have pending fees?"
python manage.py test_ai_service attendance_insight at_risk
```

---

## Authentication & Security

- **Session-based authentication** via Django's built-in auth framework
- **Role-based access control**: `Admin` (superuser) and `Manager` (group-based)
- All API views protected by `@login_required`; sensitive views additionally check `is_admin_or_manager`
- **CSRF protection** on all POST/PUT/DELETE forms and API calls
- Production security headers: HSTS, XSS filter, Content-Type nosniff, Secure cookies, SSL redirect
- Passwords hashed with PBKDF2 (Django default)
- CORS restricted to known origins only

---

## 🔑 Google OAuth2 Setup

To enable "Login with Google", follow these steps to configure your Google Cloud Project:

### 1. Create Google Cloud Project
- Go to the [Google Cloud Console](https://console.cloud.google.com/).
- Create a new project named **Simplesphere LMS**.

### 2. Configure OAuth Consent Screen
- Select **User Type: External**.
- Fill in the App Name (`Simplesphere LMS`), support email, and developer contact info.
- **Scopes**: Add `.../auth/userinfo.email` and `.../auth/userinfo.profile`.
- **Publish**: Click "Publish App" to move it from Testing to Production to avoid "Unverified App" warnings.

### 3. Generate Credentials (OAuth Client ID)
- Go to **Credentials** > **Create Credentials** > **OAuth client ID**.
- **Application Type**: Web application.
- **Authorized JavaScript origins**:
  - `http://localhost:5173` (Local Dev)
  - `https://students.simplesphere.in` (Production)
- **Authorized redirect URIs**:
  - `http://localhost:5173` (Local Dev)
  - `https://students.simplesphere.in` (Production)
- **Copy the Client ID**: You will need this for your frontend env variables.

> [!IMPORTANT]
> **Production Note**: Google requires **HTTPS** for all production origins (except localhost). Ensure your deployed site is served over SSL.

---

## Installation & Setup

### Prerequisites

- Python 3.10+
- Node.js 18+ and npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Rohanphegade/Student-Management-Portal.git
cd Student-Management-Portal
```

### 2. Backend Setup

```bash
cd backend

# Create and activate virtual environment
python -m venv venv

# Windows
venv\Scripts\activate

# macOS / Linux
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Create .env file (see Environment Variables section below)
copy .env.example .env   # Windows
# cp .env.example .env   # macOS/Linux

# Run migrations
python manage.py makemigrations
python manage.py migrate

# Create superuser (Admin account)
python manage.py createsuperuser
```

### 3. Frontend Setup

```bash
cd ../frontend

# Install dependencies
npm install
```

---

## Running Locally

### Start the Backend (Django Dev Server)

```bash
cd backend
# Activate venv if not active
python manage.py runserver
# API available at http://127.0.0.1:8000/
```

### Start the Frontend (Vite Dev Server)

```bash
cd frontend
npm run dev
# App available at http://localhost:5173/
```

### Access Points

| URL | Description |
|---|---|
| `http://localhost:5173/` | React frontend (main app) |
| `http://127.0.0.1:8000/admin/` | Django admin panel |
| `http://127.0.0.1:8000/accounts/login/` | Django login (legacy) |

---

## Environment Variables

Create `backend/.env` with the following keys:

```env
# Django
SECRET_KEY=your-secret-key
DEBUG=True
USE_SQLITE=True                  # Set to False for PostgreSQL

# Database (if USE_SQLITE=False)
DB_NAME=your_db_name
DB_USER=your_db_user
DB_PASSWORD=your_db_password
DB_HOST=localhost
DB_PORT=5432

# AI / LLM (optional — required for AI features)
AI_LLM_PROVIDER=openai          # or 'google' or 'groq'
OPENAI_API_KEY=sk-...
GOOGLE_API_KEY=AIza...

# AWS S3 (optional — required for media in production)
USE_S3=False
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_STORAGE_BUCKET_NAME=student-portal-media
AWS_S3_REGION_NAME=ap-south-1

# Celery / Redis (optional — for background AI tasks)
CELERY_BROKER_URL=redis://localhost:6379/0
CELERY_RESULT_BACKEND=redis://localhost:6379/1
CELERY_TASK_ALWAYS_EAGER=True   # Set True to skip Redis in dev

# Sentry (optional)
SENTRY_DSN=

# Google OAuth2 (New)
VITE_GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
```

---

## Deployment

This project is deployed on **AWS** using a decoupled architecture.

| Component | Service |
|---|---|
| React Frontend | S3 + CloudFront |
| Django Backend API | EC2 (Gunicorn + Nginx) |
| Database | RDS PostgreSQL |
| Media Files | S3 (separate bucket) |
| CDN & Routing | CloudFront |
| Domain | `students.simplesphere.in` |

### Production URLs

- **Frontend**: `https://students.simplesphere.in`
- **Backend API**: `https://students1.simplesphere.in`

For full step-by-step deployment instructions, see [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md).

---

## CI/CD Pipeline

Automated deployments are handled via **GitHub Actions** (`.github/workflows/`).

Every push to `main`:
1. ✅ Runs backend tests (Django `pytest`)
2. 🏗️ Builds the React frontend (`npm run build`)
3. 🚀 Syncs the frontend build to S3 and invalidates the CloudFront cache
4. 🔄 SSH's into EC2 and restarts Gunicorn with the latest backend code

### Required GitHub Secrets

| Secret | Value |
|---|---|
| `EC2_HOST` | `students1.simplesphere.in` |
| `EC2_USER` | `ubuntu` |
| `EC2_SSH_KEY` | Content of your `.pem` private key |
| `AWS_ACCESS_KEY_ID` | IAM user key |
| `AWS_SECRET_ACCESS_KEY` | IAM user secret |
| `AWS_FRONTEND_BUCKET_NAME` | `student-portal-frontend` |
| `AWS_CLOUDFRONT_ID` | CloudFront distribution ID |

---

## API Overview

All API routes are prefixed and served by the Django backend. Key route groups:

| Prefix | Module |
|---|---|
| `/accounts/` | Authentication (login, logout, me) |
| `/students/` | Student CRUD & Leads management |
| `/documents/` | Document upload, view, delete |
| `/attendance/` | Attendance records & import |
| `/company-documents/` | Company document management |
| `/ai/` | AI Assistant endpoints |
| `/admin/` | Django admin panel |

---

## Future Improvements

- **Payment Gateway** — Integrate Razorpay/Stripe for online fee collection and automated receipts
- **Email Notifications** — Welcome emails, fee reminders, and course completion alerts
- **Advanced Reporting** — PDF/Excel export of custom reports and scheduled email delivery
- **Batch Management** — Group students into batches, track class schedules and batch analytics
- **PWA / Mobile App** — Progressive Web App support and dedicated native mobile views
- **Multi-tenant Architecture** — Support multiple institutes with isolated data and custom branding
- **Granular RBAC** — Viewer, Accountant, and Instructor roles beyond Admin/Manager
- **Document Preview** — In-browser document preview without download

---

## Skills Demonstrated

**Backend**: Django ORM, REST API design, authentication & permissions, file handling, Celery async tasks, PostgreSQL, migrations, Django admin

**Frontend**: React 19, TypeScript, Vite, React Router, Axios, Framer Motion, component architecture, responsive design

**AI/ML**: RAG pipeline with LlamaIndex, multi-provider LLM integration (OpenAI, Gemini, Groq)

**DevOps**: AWS (EC2, RDS, S3, CloudFront), Nginx, Gunicorn, GitHub Actions CI/CD, environment management

**Database**: Relational schema design, ForeignKey relationships, CASCADE deletes, query aggregations

**Software Engineering**: Decoupled architecture, separation of concerns, DRY principle, Git version control, documentation
