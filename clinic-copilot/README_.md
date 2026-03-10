# 🏥 Clinic Copilot — AI Clinical Workflow Assistant
  
> A professional, AI-powered web application designed for small clinics to streamline patient management, visit documentation, follow-ups, lab report tracking, and daily operations through an intelligent assistant interface.
  
---
  
## 🎯 Project Goals
  
Clinic Copilot aims to solve the everyday operational challenges faced by small clinics:
  
1. **Digitize Patient Records** — Replace paper-based patient files with a searchable, organized digital system that clinic staff can access instantly.
2. **Automate Clinical Documentation** — Use AI to transform brief doctor notes into professional, structured clinical summaries with ICD-10 code suggestions, formatted prescriptions, and follow-up recommendations.
3. **Prevent Missed Follow-ups** — Automatically track and surface upcoming and overdue patient follow-ups so no patient falls through the cracks.
4. **Track Lab Reports** — Monitor pending test results, flag overdue reports, and highlight abnormal findings for immediate attention.
5. **Provide Daily Operational Clarity** — Give clinic staff a morning briefing dashboard showing exactly what needs attention today.
6. **Enable Natural Language Queries** — Allow staff to ask questions like "Who hasn't submitted their lab reports?" through an AI chat assistant instead of manually searching through records.
  
---
  
## 🔧 Technology Stack
  
| Layer | Technology |
|-------|-----------|
| **Framework** | Next.js 16 (App Router) |
| **Language** | TypeScript |
| **Styling** | Tailwind CSS v4 + shadcn/ui |
| **Database** | Supabase (PostgreSQL) |
| **ORM** | Prisma 6 |
| **Authentication** | Supabase Auth (Google OAuth) |
| **AI** | Vercel AI SDK + OpenAI GPT-4o-mini |
| **Forms** | React Hook Form + Zod validation |
| **Animations** | Framer Motion |
| **Icons** | Lucide React |
  
---
  
## 📋 Core Modules & What They Do
  
### 1. 🔐 Authentication & Access Control
- **Google OAuth sign-in** via Supabase Auth — clinic staff sign in with their Gmail accounts
- **Role-based access** with three roles: Admin, Doctor, Staff
- **Route protection** — all app pages require authentication; unauthenticated users are redirected to the login page
  
### 2. 📊 Daily Clinic Dashboard (`/`)
The landing page provides a complete operational overview:
- **Morning Briefing** — "Good morning! You have X appointments today, Y overdue follow-ups, Z pending reports"
- **Stats Cards** — Total patients, visits this week, pending follow-ups, overdue reports (animated, color-coded)
- **Today's Patient List** — All patients scheduled for today with visit times and diagnoses
- **Activity Feed** — Timeline of recent clinical activity
- **Upcoming Follow-ups** — Follow-ups due in the next 7 days
- **Pending Reports Widget** — Lab reports that are pending or overdue
  
### 3. 👥 Patient Management (`/patients`)
Complete patient lifecycle management:
- **Registration** — Form with name, age, gender, phone, email, address, medical history
- **Patient List** — Searchable, filterable grid with patient cards showing visit/follow-up/report counts
- **Patient Profile** (`/patients/[id]`) — Detailed view with tabbed sections:
  - **Visits Tab** — Full visit history with diagnoses, prescriptions, and AI summaries
  - **Follow-ups Tab** — Scheduled, completed, and overdue follow-ups
  - **Reports Tab** — All lab tests and their statuses
- **Global Search** — Ctrl+K command palette to quickly find any patient by name, phone, or email
  
### 4. 🩺 Visit Documentation (`/visits/new`)
Structured clinical visit recording:
- **Patient Selection** — Searchable dropdown to pick the patient
- **Vitals Capture** — Blood pressure, pulse, temperature, weight
- **Clinical Details** — Symptoms, diagnosis, prescription, doctor's notes
- **AI-Powered Summary Generation** — One click transforms brief doctor notes into a professional clinical summary including:
  - Chief complaint summary
  - Formatted examination findings
  - Diagnosis with ICD-10 code suggestions
  - Properly formatted prescription
  - Follow-up recommendation with clinical reasoning
- **Save, Print, Copy** — Summaries can be saved to the patient record, printed, or copied to clipboard
  
### 5. 📅 Follow-Up Management (`/follow-ups`)
Ensures no patient is forgotten:
- **Scheduling** — Set follow-up dates with reasons and notes
- **AI Date Suggestions** — Based on diagnosis and patient history, the AI suggests an appropriate follow-up timeline and urgency level
- **Status Tracking** — Four states: Scheduled → Completed / Overdue / Cancelled
- **Filtered Views** — Tabs for All, Scheduled, Completed, Overdue, Cancelled
- **Quick Actions** — Mark as completed or cancelled directly from the list
  
### 6. 📋 Report & Test Tracking (`/reports`)
Lab report lifecycle management:
- **Test Requisition** — Record test name, lab name, expected date, priority (low/normal/high/urgent)
- **Status Pipeline** — Pending → Received → Reviewed
- **Abnormal Flagging** — Toggle to flag abnormal results (highlighted in red)
- **Overdue Detection** — Reports past their expected date are automatically highlighted
- **Cross-Patient View** — See all pending reports across all patients in one place
  
### 7. 🤖 AI Chat Assistant (Floating Widget)
Available on every page as a bottom-right chat bubble:
- **Natural Language Queries** — Ask questions in plain English:
  - *"What follow-ups are due this week?"*
  - *"Show overdue lab reports"*
  - *"How many patients visited today?"*
  - *"Summarize today's clinic activity"*
- **Streaming Responses** — Real-time AI responses using OpenAI
- **Quick Action Buttons** — Preset queries for common tasks
- **Context-Aware** — The AI knows your clinic's current stats (patient count, pending items, recent visits)
  
---
  
## 🔄 Complete Application Workflow
  
```
┌─────────────────────────────────────────────────────────────────┐
│                    CLINIC COPILOT WORKFLOW                       │
└─────────────────────────────────────────────────────────────────┘
  
  1. SIGN IN
     │  Staff opens app → Redirected to login → Signs in with Google
     │  Role assigned (Admin/Doctor/Staff) → Redirected to Dashboard
     ▼
  2. MORNING DASHBOARD REVIEW
     │  View today's appointments, overdue follow-ups, pending reports
     │  AI provides daily briefing summary
     ▼
  3. PATIENT ARRIVES
     │  Search for existing patient (Ctrl+K) or register new patient
     │  View patient profile: history, past visits, pending items
     ▼
  4. RECORD VISIT
     │  Click "New Visit" → Select patient → Enter vitals
     │  Document symptoms, diagnosis, prescription, notes
     │  Save visit record
     ▼
  5. GENERATE AI SUMMARY
     │  Click "Generate Summary" → AI creates professional clinical note
     │  Review, edit if needed → Save to patient record
     │  Optionally print for patient's copy
     ▼
  6. SCHEDULE FOLLOW-UP
     │  Click "Schedule Follow-up" → AI suggests date & urgency
     │  Accept AI suggestion or set custom date
     │  Add reason and notes → Save
     ▼
  7. ORDER LAB TESTS
     │  Click "Add Report" → Enter test name, lab, expected date
     │  Set priority level → Save
     │  Report enters "Pending" pipeline
     ▼
  8. TRACK RESULTS (ongoing)
     │  Lab report arrives → Mark as "Received"
     │  Doctor reviews → Mark as "Reviewed"
     │  Flag abnormal results if needed
     ▼
  9. FOLLOW-UP MANAGEMENT (ongoing)
     │  System shows upcoming follow-ups on dashboard
     │  Overdue follow-ups highlighted in red
     │  Mark completed or reschedule as needed
     ▼
  10. AI ASSISTANT (anytime)
      │  Open chat → Ask questions in natural language
      │  Get instant answers about patients, follow-ups, reports
      │  Quick actions for common queries
      ▼
  ┌─── CYCLE REPEATS ───┐
  │  Patient returns for │
  │  follow-up → Step 3  │
  └──────────────────────┘
```
  
---
  
## 🗃️ Database Schema
  
```
┌──────────┐     ┌──────────┐     ┌───────────┐     ┌──────────┐
│  Patient  │────<│  Visit   │────<│ FollowUp  │     │   User   │
│           │     │          │     │           │     │          │
│ name      │     │ symptoms │     │ scheduled │     │ email    │
│ age       │     │ diagnosis│     │ reason    │     │ name     │
│ gender    │     │ prescrip.│     │ status    │     │ role     │
│ phone     │     │ vitals   │     │ notes     │     │ (admin/  │
│ email     │     │ aiSummary│     └───────────┘     │  doctor/ │
│ address   │     │ notes    │                        │  staff)  │
│ medHist.  │     └──────────┘     ┌───────────┐     └──────────┘
│           │────<│  Report  │
└──────────┘     │          │
                  │ testName │
                  │ labName  │
                  │ status   │
                  │ priority │
                  │ isAbnorm.│
                  └──────────┘
```
  
**Relationships:**
- A **Patient** has many Visits, FollowUps, and Reports
- A **Visit** belongs to a Patient and can have many FollowUps and Reports
- A **FollowUp** belongs to a Patient and optionally to a Visit
- A **Report** belongs to a Patient and optionally to a Visit
  
---
  
## 🚀 Getting Started
  
### Prerequisites
- Node.js 18+
- A Supabase account (free tier works)
- An OpenAI API key
- Google OAuth credentials (configured in Supabase)
  
### Setup
  
```bash
# Navigate to the project
cd clinic-copilot
  
# Install dependencies
npm install
  
# Configure environment variables
# Edit .env with your Supabase and OpenAI credentials
  
# Push database schema to Supabase
npm run db:push
  
# Generate Prisma client
npm run db:generate
  
# Seed demo data (15 patients, 10 visits, 10 follow-ups, 12 reports)
npm run db:seed
  
# Start the development server
npm run dev
```
  
Open [http://localhost:3000](http://localhost:3000 ) and sign in with Google.
  
### Environment Variables Required
  
```env
NEXT_PUBLIC_SUPABASE_URL=<your-supabase-project-url>
NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-supabase-anon-key>
SUPABASE_SERVICE_ROLE_KEY=<your-supabase-service-role-key>
DATABASE_URL=<postgresql-pooled-connection-string>
DIRECT_URL=<postgresql-direct-connection-string>
OPENAI_API_KEY=<your-openai-api-key>
```
  
### Available Scripts
  
| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run start` | Start production server |
| `npm run db:push` | Push Prisma schema to database |
| `npm run db:generate` | Regenerate Prisma client |
| `npm run db:seed` | Seed database with demo data |
| `npm run db:studio` | Open Prisma Studio (database GUI) |
  
---
  
## 📁 Project Structure
  
```
src/
├── app/                          # Next.js App Router pages
│   ├── page.tsx                  # Dashboard (home)
│   ├── login/page.tsx            # Google sign-in page
│   ├── patients/
│   │   ├── page.tsx              # Patient list
│   │   └── [id]/page.tsx         # Patient profile
│   ├── visits/new/page.tsx       # New visit form
│   ├── follow-ups/page.tsx       # Follow-up management
│   ├── reports/page.tsx          # Report tracking
│   ├── auth/callback/route.ts    # OAuth callback handler
│   └── api/ai/                   # AI API endpoints
│       ├── summary/route.ts      # Visit summary generation
│       ├── chat/route.ts         # Chat assistant
│       └── suggest-followup/     # Follow-up date suggestion
├── components/
│   ├── ui/                       # shadcn/ui components (24)
│   ├── layout/                   # App shell, sidebar, header
│   ├── auth/                     # Auth provider & context
│   ├── dashboard/                # Dashboard widgets (6)
│   ├── patients/                 # Patient components (5)
│   ├── visits/                   # Visit components (3)
│   ├── follow-ups/               # Follow-up components (2)
│   ├── reports/                  # Report components (3)
│   └── chat/                     # AI chat components (3)
├── lib/
│   ├── prisma.ts                 # Prisma client singleton
│   ├── supabase/                 # Supabase client (browser + server)
│   ├── validations.ts            # Zod schemas for all forms
│   └── actions/                  # Server actions (CRUD operations)
├── middleware.ts                  # Auth route protection
└── prisma/
    ├── schema.prisma              # Database schema
    └── seed.ts                    # Demo data seeder
```
  
---
  
## 🎨 UI/UX Design
  
- **Color Scheme**: Medical blue primary (#0066CC), teal accent, semantic status colors
- **Layout**: Collapsible sidebar + top header + scrollable main content
- **Responsive**: Works on desktop and tablets (clinic use)
- **Animations**: Framer Motion for page transitions, card animations, and scroll-triggered effects
- **Smooth Scrolling**: Custom scrollbar styling, scroll-triggered animations throughout
- **Accessibility**: Proper labels, keyboard navigation, ARIA attributes
- **Notifications**: Toast notifications for all actions via Sonner
- **Dialogs**: Confirmation dialogs for destructive actions
  
---
  
## 📜 License
  
This project is for educational and demonstration purposes.
  
---
  
*Built with ❤️ for small clinics that deserve better tools.*
  