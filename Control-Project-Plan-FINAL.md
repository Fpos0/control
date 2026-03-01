# Control — Project Management Document
## User Stories, Implementation Plan & Task Breakdown

**Project:** Control — Construction Management App
**Version:** 1.1
**Date:** February 28, 2026
**Team:** Flavio (Lead Dev), Brother (QA / End User)

---

## Table of Contents

1. [User Stories (by Epic)](#1-user-stories)
2. [Implementation Plan (Phase-by-Phase)](#2-implementation-plan)
3. [ClickUp Task List (Ready to Import)](#3-clickup-task-list)
4. [Sprint Planning Suggestion](#4-sprint-planning)
5. [Risk Register](#5-risk-register)
6. [Definition of Done](#6-definition-of-done)

---

## 1. User Stories

### Epic 1: Authentication & User Management

| ID | Story | Priority | Points |
|---|---|---|---|
| AUTH-01 | As a new user, I want to register with my email and password so I can create an account and start tracking my construction expenses. | Must Have | 3 |
| AUTH-02 | As a user, I want to receive a verification email after registration so my account is secure. | Must Have | 2 |
| AUTH-03 | As a user, I want to log in with my email and password so I can access my projects. | Must Have | 2 |
| AUTH-04 | As a user, I want to request a magic link via email so I can log in quickly from my phone at the job site without remembering my password. | Should Have | 3 |
| AUTH-05 | As a user, I want to set my preferred language (PT-BR or EN) during onboarding so the app displays in my language from the start. | Must Have | 2 |
| AUTH-06 | As a user, I want to update my profile (name, language, timezone) so my experience is personalized. | Should Have | 2 |
| AUTH-07 | As a user, I want to log out securely from any device so my data stays protected. | Must Have | 1 |
| AUTH-08 | As a user, I want to reset my password via email so I can recover access if I forget it. | Must Have | 2 |

**Acceptance Criteria for AUTH-01:**
- User fills email + password (min 8 chars) + full name
- System validates email format and password strength
- Account is created in Supabase Auth
- Profile record is created in profiles table
- User receives verification email
- User is redirected to onboarding/language selection

---

### Epic 2: Project Management

| ID | Story | Priority | Points |
|---|---|---|---|
| PROJ-01 | As a user, I want to create a new construction project with a name, address, total budget, and square meters so I can start tracking expenses for my build. | Must Have | 5 |
| PROJ-02 | As a user, when I create a project, I want default Brazilian construction phases (Fundação, Estrutura, Alvenaria, etc.) to be automatically created so I don't have to set them up manually. | Must Have | 3 |
| PROJ-03 | As a user, when I create a project, I want default expense categories (Cimento, Tijolos, Mão de Obra, etc.) to be auto-seeded so I can immediately start categorizing expenses. | Must Have | 2 |
| PROJ-04 | As a user, I want to see a list of my projects so I can switch between them if I have more than one. | Should Have | 2 |
| PROJ-05 | As a user, I want to edit my project details (name, budget, dates, status) so I can adjust as the build evolves. | Must Have | 2 |
| PROJ-06 | As a project owner, I want to invite my brother via email to join my project so we can both log expenses and view the dashboard. | Must Have | 5 |
| PROJ-07 | As an invited member, I want to accept a project invitation and immediately see the shared project in my project list. | Must Have | 3 |
| PROJ-08 | As a project owner, I want to set member roles (editor or viewer) so I can control who can add/edit expenses. | Should Have | 3 |
| PROJ-09 | As a user, I want to customize construction phases (add, edit, reorder, delete) so I can match my actual build plan. | Should Have | 3 |
| PROJ-10 | As a user, I want to allocate a budget amount to each construction phase so I can track spending per phase against plan. | Must Have | 3 |
| PROJ-11 | As a user, I want to add custom expense categories beyond the defaults so I can capture project-specific costs. | Should Have | 2 |

**Acceptance Criteria for PROJ-01:**
- Form captures: name, description (optional), address, city, state, total budget (BRL), total area (sqm), start date, estimated end date
- Budget is required and must be > 0
- On save: project record created, 15 default phases seeded, 18 default categories seeded
- User is redirected to the new project's dashboard
- All text labels display in user's preferred language

---

### Epic 3: Expense Tracking

| ID | Story | Priority | Points |
|---|---|---|---|
| EXP-01 | As a user, I want to manually add an expense with description, amount, date, phase, category, vendor, and payment method so I can log a purchase. | Must Have | 5 |
| EXP-02 | As a user, I want to see a scrollable, paginated list of all expenses for my project so I can review my spending history. | Must Have | 5 |
| EXP-03 | As a user, I want to filter expenses by phase, category, vendor, payment method, and date range so I can find specific purchases. | Must Have | 5 |
| EXP-04 | As a user, I want to search expenses by description or vendor name so I can quickly find a specific expense. | Should Have | 3 |
| EXP-05 | As a user, I want to edit an existing expense so I can fix mistakes or update information. | Must Have | 3 |
| EXP-06 | As a user, I want to delete an expense (with confirmation) so I can remove entries logged in error. | Must Have | 2 |
| EXP-07 | As a user, I want to select a payment method from Pix, Dinheiro, Cartão de Crédito, Cartão de Débito, Boleto, Transferência, or Outro so the payment type is recorded. | Must Have | 1 |
| EXP-08 | As a user, I want to create and manage vendors (name, CNPJ, phone, address) so I can track which suppliers I'm buying from and how much I'm spending with each. | Should Have | 3 |
| EXP-09 | As a user, I want to tag expenses with custom labels so I can organize and filter them by my own criteria. | Could Have | 2 |
| EXP-10 | As a user, I want to see the total amount spent when viewing a filtered expense list so I know the subtotal for that filter. | Should Have | 2 |
| EXP-11 | As a user, I want to add a quick expense (amount + description only) so I can log something in seconds when I'm busy on site. | Should Have | 3 |
| EXP-12 | As a user, I want to sort expenses by date, amount, or vendor so I can view them in the order that makes sense for my task. | Should Have | 2 |
| EXP-13 | As a user, I want to view a single expense's full details including receipt image, line items, AI data, and linked notes so I have complete visibility. | Must Have | 3 |

**Acceptance Criteria for EXP-01:**
- Form fields: description (required), amount in BRL (required), date (defaults to today), phase (dropdown), category (dropdown), vendor (dropdown + create new), payment method (dropdown), notes (optional)
- Amount supports Brazilian format (1.945,00)
- On save: expense record created, dashboard stats update in real-time
- Expense appears at top of expense list sorted by date desc
- Form shows "Scan Receipt" button that navigates to scanner

---

### Epic 4: AI Receipt Scanner

| ID | Story | Priority | Points |
|---|---|---|---|
| SCAN-01 | As a user, I want to take a photo of a receipt directly from the app so the AI can analyze it without switching apps. | Must Have | 5 |
| SCAN-02 | As a user, I want to upload a receipt image from my phone gallery so I can process receipts I already photographed. | Must Have | 3 |
| SCAN-03 | As a user, after capturing/uploading a receipt, I want the AI to automatically extract vendor name, date, line items, quantities, prices, and total amount so I don't have to type everything manually. | Must Have | 8 |
| SCAN-04 | As a user, I want to see a review screen with all AI-extracted data so I can verify accuracy before saving. | Must Have | 5 |
| SCAN-05 | As a user, I want the AI to suggest which construction phase and expense category best match the receipt so I can confirm with one tap instead of manually selecting. | Must Have | 3 |
| SCAN-06 | As a user, I want to edit any field the AI extracted (correct wrong amounts, change category, etc.) before saving so I maintain data accuracy. | Must Have | 3 |
| SCAN-07 | As a user, I want to see an AI confidence score so I know whether to double-check the extracted data. | Should Have | 2 |
| SCAN-08 | As a user, I want the receipt image to be stored and linked to the expense so I have a digital backup for my records. | Must Have | 2 |
| SCAN-09 | As a user, I want the AI to recognize Brazilian Nota Fiscal format (CNPJ, NF number, series) so electronic invoices are properly parsed. | Must Have | 3 |
| SCAN-10 | As a user, if the AI fails to process a receipt, I want to be notified and given the option to retry or enter data manually so I'm never blocked. | Must Have | 3 |
| SCAN-11 | As a user, I want the AI to detect the payment method from the receipt if printed (Pix, cartão, etc.) so it's auto-filled. | Could Have | 2 |
| SCAN-12 | As a user, I want to see a processing animation while the AI analyzes my receipt so I know the app is working. | Should Have | 2 |

**Acceptance Criteria for SCAN-03:**
- Image sent to Cloudflare Worker → Gemini 3.1 Pro Vision API
- Gemini returns structured JSON with: vendor name, CNPJ, date, line items (description, qty, unit price, total), subtotal, tax, total, suggested category, suggested phase
- Processing completes in < 10 seconds for normal receipts
- If Gemini 3.1 fails, automatically retry with Gemini 2.5 Flash
- If both fail, show error message and offer manual entry option
- Extracted data displayed in review UI for user confirmation

---

### Epic 5: Dashboard & Budget Tracking

| ID | Story | Priority | Points |
|---|---|---|---|
| DASH-01 | As a user, I want to see a dashboard showing total budget, total spent, and remaining amount so I have an instant financial overview of my project. | Must Have | 5 |
| DASH-02 | As a user, I want to see a progress bar showing overall budget consumption with color zones (green/yellow/red) so I can quickly gauge financial health. | Must Have | 3 |
| DASH-03 | As a user, I want to see budget vs. actual spending for each construction phase in a bar/chart view so I know which phases are over or under budget. | Must Have | 5 |
| DASH-04 | As a user, I want to see a category breakdown (pie chart) so I understand where my money is going (materials, labor, transport, etc.). | Should Have | 3 |
| DASH-05 | As a user, I want to see a monthly spending trend (line/bar chart) so I can track how my spending changes over time. | Should Have | 3 |
| DASH-06 | As a user, I want to see a ranking of my top vendors by total spend so I know who my biggest suppliers are. | Could Have | 2 |
| DASH-07 | As a user, I want to receive a visual alert when a phase exceeds 80% of its budget (yellow) and 100% (red) so I can act before overspending. | Must Have | 3 |
| DASH-08 | As a user, I want to see recent expenses on the dashboard so I can review the latest transactions without navigating away. | Should Have | 2 |
| DASH-09 | As a user, I want to see a payment method breakdown so I can track how much I'm paying via Pix, cash, card, etc. | Could Have | 2 |

**Acceptance Criteria for DASH-01:**
- Dashboard loads in < 2 seconds
- Shows: total budget (from project), total spent (sum of all expenses), remaining (calculated), percentage consumed
- Numbers formatted as BRL (R$) with Brazilian formatting (1.000,00)
- Updates in real-time when a new expense is added (via Supabase Realtime or refetch)
- All labels display in user's preferred language

---

### Epic 6: Media Notes

| ID | Story | Priority | Points |
|---|---|---|---|
| NOTE-01 | As a user, I want to record an audio note directly in the app so I can capture thoughts, reminders, or observations hands-free while on the job site. | Must Have | 5 |
| NOTE-02 | As a user, I want to record a short video note so I can document visual issues or progress. | Should Have | 5 |
| NOTE-03 | As a user, I want to write a text note so I can log quick written observations. | Must Have | 3 |
| NOTE-04 | As a user, I want to take a photo note so I can capture a visual without full video. | Should Have | 3 |
| NOTE-05 | As a user, I want to attach a note to a specific construction phase so I can organize notes by where they belong in the project. | Must Have | 2 |
| NOTE-06 | As a user, I want to optionally link a note to a specific expense so I can add context to a purchase. | Should Have | 2 |
| NOTE-07 | As a user, I want to tag notes with custom labels so I can search and filter them later. | Should Have | 2 |
| NOTE-08 | As a user, I want to see a timeline of all notes (all types) sorted by date so I have a chronological field journal. | Must Have | 3 |
| NOTE-09 | As a user, I want to play back audio and video notes directly in the app so I don't need a separate player. | Must Have | 3 |
| NOTE-10 | As a user, I want the app to capture my GPS location when I create a note so I can reference where on the site it was taken. | Could Have | 2 |
| NOTE-11 | As a user, I want to delete notes I no longer need so I can keep my notes organized. | Must Have | 1 |

**Acceptance Criteria for NOTE-01:**
- Tap record button → MediaRecorder API starts capturing audio
- Live timer shows recording duration
- Tap stop → recording saved as webm/ogg to Supabase Storage
- User can assign to a phase, add tags, add optional title
- Audio file linked in media_notes table with type="audio"
- Max recording length: 10 minutes
- Audio plays back inline with play/pause and progress bar

---

### Epic 7: Reports & Export

| ID | Story | Priority | Points |
|---|---|---|---|
| RPT-01 | As a user, I want to export all expenses as a CSV file so I can share with my accountant or import into a spreadsheet. | Must Have | 3 |
| RPT-02 | As a user, I want to generate a PDF report summarizing budget vs. actual by phase so I have a printable financial overview. | Should Have | 5 |
| RPT-03 | As a user, I want to filter the export by date range, phase, or category so I can generate targeted reports. | Should Have | 3 |
| RPT-04 | As a user, I want the PDF report to include the project name, date range, and summary charts so it looks professional. | Could Have | 3 |

---

### Epic 8: Internationalization (i18n)

| ID | Story | Priority | Points |
|---|---|---|---|
| I18N-01 | As a user, I want the entire app to display in Portuguese (PT-BR) by default so it's native to my language. | Must Have | 5 |
| I18N-02 | As a user, I want to switch the app language to English at any time so my English-speaking collaborators can use it. | Must Have | 2 |
| I18N-03 | As a user, I want dates to display in my locale format (DD/MM/YYYY for PT-BR, MM/DD/YYYY for EN) so they feel natural. | Must Have | 2 |
| I18N-04 | As a user, I want currency to always display as BRL (R$) with Brazilian number formatting (1.000,00) regardless of language so financial data is consistent. | Must Have | 1 |
| I18N-05 | As a user, I want construction phases and categories to display in my selected language so I can understand them without translating. | Must Have | 2 |

---

### Epic 9: Settings & Configuration

| ID | Story | Priority | Points |
|---|---|---|---|
| SET-01 | As a user, I want a settings screen to manage my profile, language, notifications, and project settings from one place. | Must Have | 3 |
| SET-02 | As a user, I want to enable/disable budget alert notifications so I control how much the app notifies me. | Should Have | 2 |
| SET-03 | As a user, I want to view project members and their roles so I know who has access. | Should Have | 2 |
| SET-04 | As a user, I want to remove a member from my project so I can manage access. | Should Have | 2 |

---


---

### Epic 10: Workforce Management (Workers)

| ID | Story | Priority | Points |
|---|---|---|---|
| WRK-01 | As an admin, I want to add workers to my account with name, nickname, role, phone, and daily/hourly rate so I have a roster of all my construction workers. | Must Have | 5 |
| WRK-02 | As an admin, I want each worker to have a profile with role (pedreiro, eletricista, encanador, etc.), phone/WhatsApp, CPF, Pix key, and specialties so I have all their info in one place. | Must Have | 3 |
| WRK-03 | As an admin, I want to assign a worker to a specific project and optionally to a specific construction phase so I know who is working where. | Must Have | 5 |
| WRK-04 | As an admin, I want to see all workers assigned to a project (the "crew roster") so I know who's on this job. | Must Have | 3 |
| WRK-05 | As an admin, I want workers to exist at the account level (not project level) so the same worker can be assigned to multiple projects. | Must Have | 3 |
| WRK-06 | As an admin, I want to see which projects a worker is currently assigned to so I can manage their availability. | Should Have | 2 |
| WRK-07 | As an admin, I want to edit or deactivate a worker so I can keep my roster current when someone leaves or takes a break. | Must Have | 2 |
| WRK-08 | As an admin, I want to add a photo to a worker's profile so I can identify them easily. | Could Have | 2 |
| WRK-09 | As a project member (editor), I want to see workers assigned to my project but not manage the global roster, so access is properly scoped. | Must Have | 3 |
| WRK-10 | As an admin, I want to set a worker's rate type (daily, hourly, fixed, or per-task) so the system calculates pay correctly. | Must Have | 2 |

**Acceptance Criteria for WRK-01:**
- Form captures: full name, nickname (optional), role (dropdown with common Brazilian roles), phone, daily_rate or hourly_rate, rate_type
- Worker is saved at account level (owner_id = current user)
- Worker appears in global roster, can be assigned to any project
- Common roles pre-populated: Pedreiro, Mestre de Obras, Eletricista, Encanador, Pintor, Servente, Carpinteiro, Azulejista, Serralheiro, Gesseiro
- All labels in user's preferred language

---

### Epic 11: Work Logs & Attendance

| ID | Story | Priority | Points |
|---|---|---|---|
| LOG-01 | As a user, I want to see a "Today's Crew" screen showing all workers assigned to a project so I can quickly log who showed up today. | Must Have | 5 |
| LOG-02 | As a user, I want to toggle each worker as present, absent, half-day, or rain day so I can record daily attendance with one tap per worker. | Must Have | 5 |
| LOG-03 | As a user, I want to log hours worked and what phase a worker was on so I have detailed records for payroll and cost tracking. | Must Have | 3 |
| LOG-04 | As a user, I want to add a brief description of what a worker did that day so I have a record of activities. | Should Have | 2 |
| LOG-05 | As a user, I want to see a payroll summary for a date range showing total days worked, hours, and total pay per worker so I can calculate payments. | Must Have | 5 |
| LOG-06 | As a user, I want the system to automatically calculate total pay based on the worker's rate and hours/days logged so I don't have to do math manually. | Must Have | 3 |
| LOG-07 | As a user, I want to view a worker's full work history on a project (all logged days) so I can verify records. | Should Have | 3 |
| LOG-08 | As a user, I want to edit or delete a work log entry so I can fix mistakes. | Must Have | 2 |
| LOG-09 | As a user, I want "rain day" as a status option (distinct from absent) so I can differentiate between no-shows and weather days, which are common in Brazilian construction. | Must Have | 1 |
| LOG-10 | As a user, I want to optionally auto-generate a labor expense (Mao de Obra) from work logs for a pay period so attendance and expenses are connected. | Could Have | 5 |

**Acceptance Criteria for LOG-01 + LOG-02:**
- Screen shows all workers assigned to the current project
- Each worker row shows: name, nickname, role, a status toggle
- Status options: Present (full day), Half Day, Absent, Rain Day, Holiday
- Default status: unlogged (must be explicitly set)
- After setting status for all workers, tap "Save Day" to log all entries
- One log entry per worker per project per day (UNIQUE constraint)
- Quick "Mark All Present" bulk action button

---

### Epic 12: Tasks, To-Dos & Schedule

| ID | Story | Priority | Points |
|---|---|---|---|
| TASK-01 | As a user, I want to create a task with a title, description, due date, and priority so I can track what needs to happen on my project. | Must Have | 3 |
| TASK-02 | As a user, I want to categorize tasks by type (task, delivery, pickup, inspection, milestone, reminder) so I can organize and filter different kinds of action items. | Must Have | 3 |
| TASK-03 | As a user, I want to assign a task to a project member or link it to a worker so someone is responsible for it. | Should Have | 2 |
| TASK-04 | As a user, I want to link a task to a construction phase so I can see all tasks related to that phase. | Should Have | 2 |
| TASK-05 | As a user, I want to mark a task as completed so I can track progress and know what's done. | Must Have | 1 |
| TASK-06 | As a user, I want to see a task list filtered by type, status, phase, or assignee so I can find what I'm looking for quickly. | Must Have | 3 |
| TASK-07 | As a user, I want to see a Day View schedule showing everything happening today (workers on site, tasks due, deliveries expected) so I have a daily briefing. | Must Have | 5 |
| TASK-08 | As a user, I want to see a Week View schedule so I can plan the week ahead. | Should Have | 5 |
| TASK-09 | As a user, I want to see a Month View calendar with dots/badges showing task density per day so I get a big-picture overview. | Should Have | 3 |
| TASK-10 | As a user, I want overdue tasks to be automatically flagged so I never miss a deadline without knowing. | Must Have | 2 |
| TASK-11 | As a user, I want to add a delivery task (e.g. "3m3 areia - sexta 08h") and link it to a vendor so I know what's arriving and from whom. | Must Have | 3 |
| TASK-12 | As a user, I want to add a pickup task (e.g. "Portas prontas - retirar Leroy Merlin") so I don't forget to go get things. | Must Have | 2 |
| TASK-13 | As a user, I want to edit and delete tasks so I can update plans as they change. | Must Have | 2 |
| TASK-14 | As a user, I want to set a specific time for time-sensitive tasks (deliveries at 08:00) vs all-day tasks so the schedule view shows them correctly. | Should Have | 2 |
| TASK-15 | As a user, I want a floating action button (FAB) on all screens so I can quickly add an expense, scan a receipt, create a task, add a note, or log attendance from anywhere. | Must Have | 3 |

**Acceptance Criteria for TASK-07 (Day View Schedule):**
- Shows a single day (defaults to today, can navigate to other days)
- Sections: "Crew on Site" (workers marked present today), "Tasks & Deliveries" (tasks due today sorted by time then priority), "Milestones" (if any milestones on this date)
- Each task shows: type icon, title, time (if set), priority badge, status, assigned person/worker
- Overdue tasks from previous days shown at top with warning styling
- Tapping a task opens detail/edit view
- Empty state: "Nothing scheduled for today" with quick-add button

### Story Points Summary

| Epic | Must Have | Should Have | Could Have | Total Points |
|---|---|---|---|---|
| Auth & Users | 12 | 5 | 0 | **17** |
| Project Management | 23 | 8 | 0 | **31** |
| Expense Tracking | 26 | 12 | 2 | **40** |
| AI Receipt Scanner | 32 | 4 | 2 | **38** |
| Dashboard | 16 | 8 | 4 | **28** |
| Media Notes | 14 | 12 | 2 | **28** |
| Reports | 3 | 8 | 3 | **14** |
| i18n | 10 | 2 | 0 | **12** |
| Settings | 3 | 6 | 0 | **9** |
| **Workforce (NEW)** | **26** | **2** | **2** | **30** |
| **Work Logs (NEW)** | **24** | **5** | **5** | **34** |
| **Tasks/Schedule (NEW)** | **27** | **14** | **0** | **41** |
| **TOTAL** | **216** | **86** | **20** | **322** |

---

## 2. Implementation Plan

### Overview

20-week plan split into 8 phases. Each phase has a clear deliverable that can be tested independently. We work in 1-week sprints with a target velocity of ~16 story points/week.

### Phase 1: Foundation (Weeks 1–3)

**Goal:** Deployable skeleton — auth works, project creation works, app runs on Cloudflare Workers, bilingual from day one.

**Week 1 — Monorepo & Infrastructure**
- Initialize pnpm monorepo with apps/web, apps/api, packages/shared
- React + Vite scaffold with TypeScript
- Cloudflare Workers + Hono.js API scaffold
- Supabase project creation, run initial schema migration (profiles, projects, phases, categories)
- Configure wrangler.toml for both frontend and API workers
- Setup environment variables and secrets
- Deploy "Hello World" to Cloudflare Workers (both frontend and API)
- Tailwind CSS + shadcn/ui setup
- i18n setup with react-i18next (PT-BR + EN locale files, language switcher)

**Week 2 — Authentication**
- Supabase Auth integration (email/password registration + login)
- Magic link login flow
- Password reset flow
- JWT middleware on Cloudflare Worker API (verify Supabase tokens)
- Profile creation on first login (trigger or API)
- Onboarding screen: language selection + name
- Protected routes on frontend (redirect to login if unauthenticated)
- Auth state management (Zustand store)

**Week 3 — Project Management**
- Project CRUD API endpoints
- Create project form (name, budget, address, sqm, dates)
- Auto-seed default phases (15 Brazilian construction phases) on project creation
- Auto-seed default categories (18 expense categories) on project creation
- Project list screen (if multiple projects)
- Project selector / context provider on frontend
- Invite member flow (send email, create project_members record)
- Accept invitation flow
- Phase management UI (view, edit budget allocation, reorder)
- Row Level Security policies for projects and project_members
- Deploy Phase 1 to production

**Phase 1 Deliverable:** User can register, log in, create a project, see default phases, invite brother. App is live, bilingual, on Cloudflare.

---

### Phase 2: Core Expense Tracking (Weeks 4–6)

**Goal:** Full manual expense CRUD — the core feature that everything else builds on.

**Week 4 — Expense Backend + Basic Form**
- Expense CRUD API endpoints (create, read, update, delete)
- Zod validation schemas for expense input (shared package)
- Vendor CRUD API endpoints
- Expense list API with filtering, search, sorting, pagination
- Expense form component (all fields, dropdowns for phase/category/vendor/payment)
- Brazilian currency input component (R$ formatting with comma decimals)
- Date picker with PT-BR locale support

**Week 5 — Expense List + Filters**
- Expense list screen with infinite scroll / pagination
- Filter bar: phase, category, vendor, payment method, date range
- Search by description or vendor name
- Sort by date, amount
- Total amount display for filtered results
- Empty states for no expenses / no results
- Quick expense mode (minimal form: amount + description)

**Week 6 — Expense Details + Vendor Management**
- Expense detail screen (full info, receipt image preview, line items)
- Edit expense flow (pre-filled form)
- Delete expense with confirmation dialog
- Vendor management screen (list, create, edit)
- Vendor detail: total spend, expense history
- Tags input component for expenses
- RLS policies for expenses, vendors, categories
- Deploy Phase 2 to production

**Phase 2 Deliverable:** User can add, view, filter, edit, delete expenses. Vendor tracking works. All in PT-BR and EN.

---

### Phase 3: AI Receipt Scanner (Weeks 7–9)

**Goal:** The killer feature — snap photo, AI extracts everything, user confirms, expense saved.

**Week 7 — Camera + Image Upload**
- Camera capture component (HTML5 MediaDevices API)
- Front/back camera toggle
- Image upload from gallery
- Image compression and optimization before upload
- Upload to Supabase Storage (receipts bucket, private)
- Receipt thumbnail generation
- Camera viewfinder UI with framing guide

**Week 8 — Gemini Integration**
- Gemini API wrapper service on Cloudflare Worker
- Receipt analysis prompt (optimized for Brazilian receipts, Nota Fiscal, cupom fiscal)
- Send image to Gemini 3.1 Pro Preview, parse structured JSON response
- Fallback logic: if 3.1 fails → retry with Gemini 2.5 Flash
- Error handling: timeout, invalid response, low confidence
- Rate limiting (30 scans/day/user)
- Store raw AI response in ai_extracted_data JSONB field
- Processing status tracking (none → processing → completed/failed/needs_review)

**Week 9 — Review UI + Expense Creation**
- AI processing animation screen (progress indicator, step-by-step status)
- Review screen: display all extracted fields for user verification
- AI confidence score display with color coding
- Editable fields: user can correct any AI-extracted value
- Phase/category suggestion with "AI" badge
- "Confirm & Save" → creates expense + links receipt image
- "Retake" → back to camera
- "Enter Manually" → blank expense form
- Test with 20+ real Brazilian receipts (hardware store, material suppliers, restaurants)
- Deploy Phase 3 to production

**Phase 3 Deliverable:** User snaps receipt photo, AI extracts all data, user reviews and saves as expense. Works with Brazilian Nota Fiscal.

---

### Phase 4: Dashboard & Reports (Weeks 10–11)

**Goal:** Visual budget tracking — see where every Real went.

**Week 10 — Dashboard**
- Dashboard API endpoint (aggregated stats, phase breakdown, category breakdown, monthly trend, top vendors, alerts)
- Budget overview card (total budget, spent, remaining, percentage with progress bar)
- Phase breakdown chart (budget vs. actual per phase, bar chart with Recharts)
- Budget alerts engine (yellow > 80%, red > 100%)
- Alert display on dashboard
- Category pie chart (spending distribution)
- Monthly spend trend line/bar chart
- Top vendors ranking
- Recent expenses widget (last 5 expenses)
- Payment method breakdown
- Real-time updates (Supabase Realtime subscription or refetch on focus)

**Week 11 — Reports & Export**
- CSV export endpoint (all expenses, with filters)
- CSV download on frontend (date range, phase, category filters)
- PDF report generation (Cloudflare Worker: phase summary, totals, date range)
- PDF download on frontend
- Budget snapshot creation (periodic save of budget state)
- Deploy Phase 4 to production

**Phase 4 Deliverable:** Full dashboard with charts, alerts, and export capabilities.

---

### Phase 5: Workforce Management (Weeks 12-14)

**Goal:** Track your entire crew -- who they are, where they're assigned, and whether they showed up.

**Week 12 -- Worker Roster**
- Worker CRUD API endpoints (account-level)
- Worker form: name, nickname, role, phone, rates, specialties
- Default worker roles (pedreiro, eletricista, etc.) bilingual
- Worker roster screen (list all workers in account)
- Worker detail screen (profile, assigned projects, contact info)
- Worker photo upload
- Worker status management (active/inactive)
- RLS policies for workers table

**Week 13 -- Assignments & Attendance**
- Worker assignment API (assign to project + phase)
- Project crew roster screen (workers on this project)
- "Today's Crew" screen (daily attendance)
- Work log CRUD API endpoints
- Attendance toggle UI (present/absent/half/rain day per worker)
- Hours and phase logging per worker per day
- "Mark All Present" bulk action
- RLS policies for worker_assignments and work_logs

**Week 14 -- Payroll & Integration**
- Payroll summary API (total days, hours, pay per worker for date range)
- Payroll summary screen with date range filter
- Worker work history view (all logged days on a project)
- Auto-calculate total pay from rate x hours/days
- Optional: auto-generate labor expense from work logs
- Worker availability view (which projects is a worker on)
- i18n locale: workers.json (PT-BR + EN)
- Deploy Phase 5 to production

**Phase 5 Deliverable:** Full crew management -- add workers, assign to projects, log daily attendance, track hours, calculate payroll.

---

### Phase 6: Tasks & Schedule (Weeks 15-16)

**Goal:** One place to see everything happening on a project -- tasks, deliveries, milestones, crew schedule.

**Week 15 -- Task System**
- Task CRUD API endpoints
- Task form: title, type (task/delivery/pickup/inspection/milestone/reminder), due date, priority, assignment, phase, vendor link
- Task list screen with filters (type, status, phase, assignee)
- Task detail/edit screen
- Mark task as completed flow
- Overdue task detection (auto-flag past due_date)
- Task priority badges and type icons (Truck for delivery, Package for pickup, Flag for milestone, etc.)
- i18n locale: tasks.json (PT-BR + EN)

**Week 16 -- Schedule Views & FAB**
- Schedule API (combines tasks + workers for a date/range)
- Day View: today's briefing (crew on site + tasks due + deliveries)
- Week View: 7-day agenda layout
- Month View: calendar grid with dot density per day
- Floating Action Button (FAB) component -- quick-add: expense, scan, task, note, attendance
- Updated bottom navigation (Dashboard, Expenses, Schedule, Crew, More)
- RLS policies for tasks table
- Deploy Phase 6 to production

**Phase 6 Deliverable:** Full task/schedule system with day/week/month views. FAB for quick actions from any screen.

---

### Phase 7: Media Notes (Weeks 17-18)

**Goal:** Field journal -- audio, video, text, photo notes attached to phases and expenses.

**Week 17 -- Audio & Text Notes**
- Media notes CRUD API endpoints
- Audio recording component (MediaRecorder API)
- Recording UI (live timer, waveform indicator, stop button)
- Audio upload to Supabase Storage
- Audio playback component (play/pause, progress bar, duration)
- Text note creation (textarea)
- Notes list screen (timeline view, all types mixed, sorted by date)
- Note detail screen
- Attach note to phase (dropdown)
- Attach note to expense (optional link)
- Tags input for notes

**Week 18 -- Video, Photo & Polish**
- Video recording component (MediaRecorder API, front/back camera)
- Video upload to Supabase Storage (with size limits)
- Video playback component (inline player)
- Photo capture and upload
- Photo display in notes list (thumbnail)
- GPS location capture on note creation (Geolocation API, with permission)
- Filter notes by type and phase
- Delete notes with confirmation
- RLS policies for media_notes
- Deploy Phase 7 to production

**Phase 7 Deliverable:** Full media notes system -- record audio, video, take photos, write text, all attached to phases/expenses.

---

### Phase 8: Polish & Launch (Weeks 19-20)

**Goal:** Production-ready, tested, deployed, and actually used on a real construction project.

**Week 19 -- Mobile Polish & Security**
- Mobile responsive audit (every screen, iPhone + Android)
- Touch target audit (minimum 44px for job site use)
- Loading states for all async operations
- Error states and retry logic for all API calls
- Empty states with helpful guidance
- Skeleton screens for initial loads
- Toast notifications for success/error actions
- Onboarding tour for first-time users
- Security audit: RLS policies for ALL tables (including workers, tasks)
- Input sanitization audit, API rate limiting

**Week 20 -- Testing & Launch**
- End-to-end testing of all core flows (expenses, scanner, workers, tasks, notes)
- Cross-browser testing (Chrome, Safari, Firefox on mobile)
- Test with real construction purchases (10+ real receipts)
- Test AI scanner accuracy (target > 85%)
- Test attendance flow with real crew
- Fix critical bugs
- Production deployment (final)
- Write user guide (quick PT-BR guide for brother)
- >> LAUNCH -- Start using on real construction project

**Phase 8 Deliverable:** Production app, tested, secure, performant, and being used on a real build.

---

## 3. ClickUp Task List

Below are all tasks organized by List (phase) → ready to create in ClickUp. Each task includes the suggested status workflow, priority, estimate, tags, and dependencies.

**ClickUp Structure:**
```
Workspace: MapMatix (or personal)
+-- Space: Control
    +-- List: Phase 1 -- Foundation
    +-- List: Phase 2 -- Expense Tracking
    +-- List: Phase 3 -- AI Scanner
    +-- List: Phase 4 -- Dashboard & Reports
    +-- List: Phase 5 -- Workforce Management
    +-- List: Phase 6 -- Tasks & Schedule
    +-- List: Phase 7 -- Media Notes
    +-- List: Phase 8 -- Polish & Launch
    +-- List: Backlog -- Post-MVP
```

**Status Workflow:** `To Do → In Progress → Review → Testing → Done`
**Priority Levels:** Urgent (1), High (2), Normal (3), Low (4)

---

### List: Phase 1 — Foundation

| # | Task Name | Priority | Estimate | Tags | Dependencies | Story |
|---|---|---|---|---|---|---|
| 1.01 | Initialize pnpm monorepo (apps/web, apps/api, packages/shared) | Urgent | 2h | `setup`, `infra` | — | — |
| 1.02 | Scaffold React + Vite + TypeScript frontend (apps/web) | Urgent | 2h | `setup`, `frontend` | 1.01 | — |
| 1.03 | Scaffold Cloudflare Workers + Hono.js API (apps/api) | Urgent | 2h | `setup`, `backend` | 1.01 | — |
| 1.04 | Setup Tailwind CSS + shadcn/ui component library | High | 3h | `setup`, `frontend`, `ui` | 1.02 | — |
| 1.05 | Create Supabase project + configure environment | Urgent | 1h | `setup`, `infra`, `supabase` | — | — |
| 1.06 | Write initial DB migration: profiles, projects, project_members | Urgent | 3h | `backend`, `database` | 1.05 | — |
| 1.07 | Write DB migration: construction_phases, expense_categories | Urgent | 2h | `backend`, `database` | 1.06 | PROJ-02, PROJ-03 |
| 1.08 | Write DB migration: vendors, expenses, media_notes, budget_snapshots | Urgent | 3h | `backend`, `database` | 1.06 | — |
| 1.09 | Write seed data: 15 default phases (PT-BR + EN names) | High | 1h | `backend`, `database` | 1.07 | PROJ-02 |
| 1.10 | Write seed data: 18 default categories (PT-BR + EN names) | High | 1h | `backend`, `database` | 1.07 | PROJ-03 |
| 1.11 | Configure wrangler.toml for frontend + API workers | High | 2h | `setup`, `infra`, `cloudflare` | 1.02, 1.03 | — |
| 1.12 | Deploy "Hello World" frontend to Cloudflare Workers | High | 1h | `infra`, `deploy` | 1.11 | — |
| 1.13 | Deploy "Hello World" API to Cloudflare Workers | High | 1h | `infra`, `deploy` | 1.11 | — |
| 1.14 | Setup i18n: react-i18next config, PT-BR + EN locale files | Urgent | 4h | `frontend`, `i18n` | 1.02 | I18N-01, I18N-02 |
| 1.15 | Create language switcher component | High | 1h | `frontend`, `i18n`, `ui` | 1.14 | I18N-02 |
| 1.16 | Write locale: common.json (PT-BR + EN — nav, buttons, labels) | High | 2h | `frontend`, `i18n` | 1.14 | I18N-01 |
| 1.17 | Setup Zustand stores (auth, project, ui) | High | 2h | `frontend`, `state` | 1.02 | — |
| 1.18 | Create shared Zod validation schemas (packages/shared) | High | 3h | `shared`, `validation` | 1.01 | — |
| 1.19 | Integrate Supabase Auth: registration (email/password) | Urgent | 3h | `backend`, `auth` | 1.05, 1.06 | AUTH-01 |
| 1.20 | Integrate Supabase Auth: login (email/password) | Urgent | 2h | `backend`, `auth` | 1.19 | AUTH-03 |
| 1.21 | Integrate Supabase Auth: magic link login | High | 2h | `backend`, `auth` | 1.19 | AUTH-04 |
| 1.22 | Integrate Supabase Auth: password reset | High | 2h | `backend`, `auth` | 1.19 | AUTH-08 |
| 1.23 | Build JWT verification middleware for Cloudflare Worker API | Urgent | 3h | `backend`, `auth`, `middleware` | 1.03, 1.19 | — |
| 1.24 | Build registration screen UI (form + validation) | Urgent | 3h | `frontend`, `auth`, `ui` | 1.04, 1.19 | AUTH-01 |
| 1.25 | Build login screen UI (email/password + magic link toggle) | Urgent | 3h | `frontend`, `auth`, `ui` | 1.04, 1.20, 1.21 | AUTH-03, AUTH-04 |
| 1.26 | Build onboarding screen (language + name selection) | High | 2h | `frontend`, `auth`, `ui` | 1.24, 1.14 | AUTH-05 |
| 1.27 | Implement protected routes (redirect to login if unauthed) | Urgent | 2h | `frontend`, `auth` | 1.17, 1.20 | — |
| 1.28 | Build profile update API + UI | Normal | 2h | `fullstack`, `auth` | 1.19 | AUTH-06 |
| 1.29 | Implement logout flow | Normal | 1h | `fullstack`, `auth` | 1.20 | AUTH-07 |
| 1.30 | Build project CRUD API endpoints | Urgent | 4h | `backend`, `api` | 1.06, 1.23 | PROJ-01 |
| 1.31 | Auto-seed phases + categories on project creation (DB trigger or API logic) | Urgent | 3h | `backend`, `database` | 1.30, 1.09, 1.10 | PROJ-02, PROJ-03 |
| 1.32 | Build create project form UI | Urgent | 4h | `frontend`, `ui` | 1.04, 1.30 | PROJ-01 |
| 1.33 | Build project list / selector screen | High | 2h | `frontend`, `ui` | 1.30 | PROJ-04 |
| 1.34 | Build phase management UI (list, edit budget, reorder) | High | 4h | `frontend`, `ui` | 1.30, 1.31 | PROJ-09, PROJ-10 |
| 1.35 | Build member invitation flow (send invite + API) | High | 4h | `fullstack` | 1.30 | PROJ-06 |
| 1.36 | Build accept invitation flow | High | 3h | `fullstack` | 1.35 | PROJ-07 |
| 1.37 | Write RLS policies: projects, project_members | Urgent | 3h | `backend`, `security`, `database` | 1.06 | — |
| 1.38 | Build mobile bottom navigation component | High | 2h | `frontend`, `ui`, `navigation` | 1.04 | — |
| 1.39 | Build app shell layout (header + nav + content area) | High | 3h | `frontend`, `ui`, `navigation` | 1.38 | — |
| 1.40 | Production deploy Phase 1 | Urgent | 2h | `deploy`, `infra` | All above | — |

---

### List: Phase 2 — Expense Tracking

| # | Task Name | Priority | Estimate | Tags | Dependencies | Story |
|---|---|---|---|---|---|---|
| 2.01 | Build expense CRUD API endpoints (create, read, update, delete) | Urgent | 5h | `backend`, `api` | 1.30 | EXP-01 |
| 2.02 | Build expense list API (filters, search, sort, pagination) | Urgent | 4h | `backend`, `api` | 2.01 | EXP-02, EXP-03 |
| 2.03 | Build expense summary API (totals, aggregations) | High | 3h | `backend`, `api` | 2.01 | EXP-10 |
| 2.04 | Build vendor CRUD API endpoints | High | 3h | `backend`, `api` | 1.30 | EXP-08 |
| 2.05 | Build BRL currency input component (Brazilian formatting) | Urgent | 3h | `frontend`, `ui`, `component` | — | I18N-04 |
| 2.06 | Build expense form UI (all fields, dropdowns, validation) | Urgent | 5h | `frontend`, `ui` | 2.01, 2.05 | EXP-01 |
| 2.07 | Build quick expense mode (minimal form) | High | 2h | `frontend`, `ui` | 2.06 | EXP-11 |
| 2.08 | Build expense list screen (card layout, infinite scroll) | Urgent | 5h | `frontend`, `ui` | 2.02 | EXP-02 |
| 2.09 | Build filter bar component (phase, category, vendor, date, payment) | Urgent | 4h | `frontend`, `ui` | 2.08 | EXP-03 |
| 2.10 | Build search expenses component | High | 2h | `frontend`, `ui` | 2.08 | EXP-04 |
| 2.11 | Build sort toggle (date, amount) | High | 1h | `frontend`, `ui` | 2.08 | EXP-12 |
| 2.12 | Build expense detail screen (full info, receipt preview, line items) | Urgent | 4h | `frontend`, `ui` | 2.01 | EXP-13 |
| 2.13 | Build edit expense flow (pre-filled form) | Urgent | 3h | `frontend`, `ui` | 2.06 | EXP-05 |
| 2.14 | Build delete expense with confirmation dialog | High | 1h | `frontend`, `ui` | 2.01 | EXP-06 |
| 2.15 | Build vendor management screen (list, create, edit, total spend) | High | 4h | `frontend`, `ui` | 2.04 | EXP-08 |
| 2.16 | Build tags input component | Normal | 2h | `frontend`, `ui`, `component` | — | EXP-09 |
| 2.17 | Build empty states (no expenses, no results, no vendors) | High | 2h | `frontend`, `ui` | 2.08 | — |
| 2.18 | Write i18n locale: expenses.json (PT-BR + EN) | High | 2h | `frontend`, `i18n` | 1.14 | I18N-01 |
| 2.19 | Write RLS policies: expenses, vendors, expense_categories | Urgent | 3h | `backend`, `security` | 2.01 | — |
| 2.20 | Production deploy Phase 2 | Urgent | 2h | `deploy` | All above | — |

---

### List: Phase 3 — AI Scanner

| # | Task Name | Priority | Estimate | Tags | Dependencies | Story |
|---|---|---|---|---|---|---|
| 3.01 | Build camera capture component (MediaDevices API, front/back toggle) | Urgent | 5h | `frontend`, `ui`, `camera` | — | SCAN-01 |
| 3.02 | Build image upload component (gallery picker) | High | 2h | `frontend`, `ui` | — | SCAN-02 |
| 3.03 | Build camera viewfinder UI (framing guide, capture button) | High | 3h | `frontend`, `ui` | 3.01 | SCAN-01 |
| 3.04 | Image compression + optimization before upload | High | 2h | `frontend`, `utility` | 3.01 | — |
| 3.05 | Upload receipt image to Supabase Storage | Urgent | 2h | `backend`, `storage` | 1.05 | SCAN-08 |
| 3.06 | Generate receipt thumbnail | Normal | 2h | `backend`, `storage` | 3.05 | — |
| 3.07 | Build Gemini API wrapper service (Cloudflare Worker) | Urgent | 4h | `backend`, `ai`, `gemini` | 1.03 | SCAN-03 |
| 3.08 | Design + test receipt analysis prompt (Brazilian receipts, Nota Fiscal) | Urgent | 6h | `backend`, `ai`, `prompt` | 3.07 | SCAN-03, SCAN-09 |
| 3.09 | Implement Gemini 3.1 Pro → 2.5 Flash fallback logic | High | 3h | `backend`, `ai` | 3.07 | SCAN-10 |
| 3.10 | Implement receipt analysis API endpoint (/api/receipts/analyze) | Urgent | 4h | `backend`, `api`, `ai` | 3.07, 3.05 | SCAN-03 |
| 3.11 | Rate limiting for receipt scans (30/day/user) | High | 2h | `backend`, `middleware` | 3.10 | — |
| 3.12 | Build AI processing animation screen | High | 3h | `frontend`, `ui` | — | SCAN-12 |
| 3.13 | Build review screen (display extracted data, confidence score) | Urgent | 5h | `frontend`, `ui` | 3.10 | SCAN-04, SCAN-07 |
| 3.14 | Build editable fields on review screen (correct AI errors) | Urgent | 3h | `frontend`, `ui` | 3.13 | SCAN-06 |
| 3.15 | Build AI suggestion badges (phase + category with "AI" label) | High | 2h | `frontend`, `ui` | 3.13 | SCAN-05 |
| 3.16 | "Confirm & Save" flow (review → create expense + link receipt) | Urgent | 3h | `fullstack` | 3.13, 2.01 | SCAN-04 |
| 3.17 | "Retake" flow (back to camera) | Normal | 1h | `frontend`, `ui` | 3.13 | — |
| 3.18 | "Enter Manually" fallback (error → blank expense form) | High | 1h | `frontend`, `ui` | 3.13 | SCAN-10 |
| 3.19 | Test with 20+ real Brazilian receipts | Urgent | 4h | `qa`, `testing`, `ai` | 3.10 | — |
| 3.20 | Write i18n locale: scanner.json (PT-BR + EN) | High | 1h | `frontend`, `i18n` | 1.14 | I18N-01 |
| 3.21 | Production deploy Phase 3 | Urgent | 2h | `deploy` | All above | — |

---

### List: Phase 4 — Dashboard & Reports

| # | Task Name | Priority | Estimate | Tags | Dependencies | Story |
|---|---|---|---|---|---|---|
| 4.01 | Build dashboard API endpoint (aggregated stats, breakdowns, alerts) | Urgent | 5h | `backend`, `api` | 2.01 | DASH-01 |
| 4.02 | Build budget overview card (total, spent, remaining, progress bar) | Urgent | 3h | `frontend`, `ui` | 4.01 | DASH-01, DASH-02 |
| 4.03 | Build phase breakdown bar chart (Recharts) | Urgent | 4h | `frontend`, `ui`, `chart` | 4.01 | DASH-03 |
| 4.04 | Build budget alert engine (80% yellow, 100% red thresholds) | Urgent | 3h | `backend`, `logic` | 4.01 | DASH-07 |
| 4.05 | Build alert display component on dashboard | High | 2h | `frontend`, `ui` | 4.04 | DASH-07 |
| 4.06 | Build category pie chart (Recharts) | High | 3h | `frontend`, `ui`, `chart` | 4.01 | DASH-04 |
| 4.07 | Build monthly trend chart (Recharts) | High | 3h | `frontend`, `ui`, `chart` | 4.01 | DASH-05 |
| 4.08 | Build top vendors ranking widget | Normal | 2h | `frontend`, `ui` | 4.01 | DASH-06 |
| 4.09 | Build recent expenses widget (last 5) | High | 2h | `frontend`, `ui` | 4.01 | DASH-08 |
| 4.10 | Build payment method breakdown widget | Normal | 2h | `frontend`, `ui` | 4.01 | DASH-09 |
| 4.11 | Build CSV export API endpoint (with filters) | Urgent | 3h | `backend`, `api`, `export` | 2.01 | RPT-01 |
| 4.12 | Build CSV download UI (date range, phase, category filters) | High | 3h | `frontend`, `ui` | 4.11 | RPT-01, RPT-03 |
| 4.13 | Build PDF report generation (Cloudflare Worker) | High | 5h | `backend`, `report` | 4.01 | RPT-02 |
| 4.14 | Build PDF download UI | Normal | 2h | `frontend`, `ui` | 4.13 | RPT-02 |
| 4.15 | Write i18n locale: dashboard.json (PT-BR + EN) | High | 1h | `frontend`, `i18n` | 1.14 | I18N-01 |
| 4.16 | Production deploy Phase 4 | Urgent | 2h | `deploy` | All above | — |

---

### List: Phase 5 — Workforce Management

| # | Task Name | Priority | Estimate | Tags | Dependencies | Story |
|---|---|---|---|---|---|---|
| 5.01 | Build worker CRUD API endpoints (account-level) | Urgent | 4h | `backend`, `api` | 1.08 | WRK-01 |
| 5.02 | Write DB migration: workers, worker_assignments, work_logs | Urgent | 3h | `backend`, `database` | 1.05 | -- |
| 5.03 | Build worker form UI (name, nickname, role, phone, rates, specialties) | Urgent | 4h | `frontend`, `ui` | 5.01 | WRK-01, WRK-02 |
| 5.04 | Build default worker roles list (pedreiro, eletricista, etc. PT-BR + EN) | High | 1h | `shared`, `i18n` | -- | WRK-02 |
| 5.05 | Build worker roster screen (list all workers in account) | Urgent | 3h | `frontend`, `ui` | 5.01 | WRK-04 |
| 5.06 | Build worker detail screen (profile, assignments, contact info) | High | 3h | `frontend`, `ui` | 5.05 | WRK-06 |
| 5.07 | Build worker photo upload | Normal | 2h | `frontend`, `storage` | 5.01 | WRK-08 |
| 5.08 | Build worker assignment API (assign to project + phase) | Urgent | 3h | `backend`, `api` | 5.01 | WRK-03 |
| 5.09 | Build project crew roster screen (workers on this project) | Urgent | 3h | `frontend`, `ui` | 5.08 | WRK-04 |
| 5.10 | Build "Today's Crew" attendance screen | Urgent | 5h | `frontend`, `ui` | 5.09 | LOG-01 |
| 5.11 | Build work log CRUD API endpoints | Urgent | 4h | `backend`, `api` | 5.02 | LOG-02 |
| 5.12 | Build attendance toggle UI (present/absent/half/rain per worker) | Urgent | 3h | `frontend`, `ui` | 5.10, 5.11 | LOG-02, LOG-09 |
| 5.13 | Build "Mark All Present" bulk action | High | 1h | `frontend`, `ui` | 5.12 | LOG-02 |
| 5.14 | Build hours + phase logging per worker per day | High | 3h | `frontend`, `ui` | 5.12 | LOG-03 |
| 5.15 | Build work description field for daily log | Normal | 1h | `frontend`, `ui` | 5.12 | LOG-04 |
| 5.16 | Build payroll summary API (total days/hours/pay per worker, date range) | Urgent | 4h | `backend`, `api` | 5.11 | LOG-05 |
| 5.17 | Build payroll summary screen with date range filter | Urgent | 4h | `frontend`, `ui` | 5.16 | LOG-05 |
| 5.18 | Build auto-calculate total pay (rate x hours/days) | High | 2h | `backend`, `logic` | 5.11 | LOG-06 |
| 5.19 | Build worker work history view (all logged days on project) | High | 3h | `frontend`, `ui` | 5.11 | LOG-07 |
| 5.20 | Build edit/delete work log entry | High | 2h | `frontend`, `ui` | 5.11 | LOG-08 |
| 5.21 | Build worker availability view (which projects they're on) | Normal | 2h | `frontend`, `ui` | 5.08 | WRK-06 |
| 5.22 | Write RLS policies: workers, worker_assignments, work_logs | Urgent | 3h | `backend`, `security` | 5.02 | WRK-09 |
| 5.23 | Write i18n locale: workers.json (PT-BR + EN) | High | 2h | `frontend`, `i18n` | 1.14 | -- |
| 5.24 | Optional: auto-generate labor expense from work logs | Normal | 4h | `fullstack` | 5.11, 2.01 | LOG-10 |
| 5.25 | Production deploy Phase 5 | Urgent | 2h | `deploy` | All above | -- |

---

### List: Phase 6 -- Tasks & Schedule

| # | Task Name | Priority | Estimate | Tags | Dependencies | Story |
|---|---|---|---|---|---|---|
| 6T.01 | Write DB migration: tasks table | Urgent | 2h | `backend`, `database` | 1.05 | -- |
| 6T.02 | Build task CRUD API endpoints | Urgent | 4h | `backend`, `api` | 6T.01 | TASK-01 |
| 6T.03 | Build task form UI (title, type, due date, priority, assignment, phase, vendor) | Urgent | 5h | `frontend`, `ui` | 6T.02 | TASK-01, TASK-02 |
| 6T.04 | Build task type selector with icons (Truck=delivery, Package=pickup, Flag=milestone, etc.) | High | 2h | `frontend`, `ui` | 6T.03 | TASK-02 |
| 6T.05 | Build task list screen with filters (type, status, phase, assignee) | Urgent | 4h | `frontend`, `ui` | 6T.02 | TASK-06 |
| 6T.06 | Build task detail/edit screen | High | 3h | `frontend`, `ui` | 6T.05 | TASK-13 |
| 6T.07 | Build mark-as-completed flow | Urgent | 2h | `fullstack` | 6T.02 | TASK-05 |
| 6T.08 | Build overdue task detection (flag past due_date) | High | 2h | `backend`, `logic` | 6T.02 | TASK-10 |
| 6T.09 | Build task assignment (to project member or worker) | High | 2h | `frontend`, `ui` | 6T.03 | TASK-03 |
| 6T.10 | Build task vendor link (for deliveries) | High | 2h | `frontend`, `ui` | 6T.03 | TASK-11 |
| 6T.11 | Build task time picker (all-day vs specific time) | Normal | 2h | `frontend`, `ui` | 6T.03 | TASK-14 |
| 6T.12 | Build schedule API (combines tasks + workers for date/range) | Urgent | 4h | `backend`, `api` | 6T.02, 5.11 | TASK-07 |
| 6T.13 | Build Day View schedule screen (daily briefing) | Urgent | 5h | `frontend`, `ui` | 6T.12 | TASK-07 |
| 6T.14 | Build Week View schedule screen (7-day agenda) | High | 4h | `frontend`, `ui` | 6T.12 | TASK-08 |
| 6T.15 | Build Month View calendar (grid with density dots) | High | 4h | `frontend`, `ui` | 6T.12 | TASK-09 |
| 6T.16 | Build Floating Action Button (FAB) component | Urgent | 3h | `frontend`, `ui`, `navigation` | -- | TASK-15 |
| 6T.17 | Update bottom navigation (Dashboard, Expenses, Schedule, Crew, More) | Urgent | 3h | `frontend`, `ui`, `navigation` | -- | -- |
| 6T.18 | Build "More" tab screen (Notes, Scanner, Settings, Reports) | High | 2h | `frontend`, `ui` | -- | -- |
| 6T.19 | Write RLS policies: tasks | Urgent | 2h | `backend`, `security` | 6T.01 | -- |
| 6T.20 | Write i18n locale: tasks.json, schedule.json (PT-BR + EN) | High | 2h | `frontend`, `i18n` | 1.14 | -- |
| 6T.21 | Production deploy Phase 6 | Urgent | 2h | `deploy` | All above | -- |

---

### List: Phase 7 -- Media Notes

| # | Task Name | Priority | Estimate | Tags | Dependencies | Story |
|---|---|---|---|---|---|---|
| 7.01 | Build media notes CRUD API endpoints | Urgent | 4h | `backend`, `api` | 1.08 | — |
| 7.02 | Build audio recording component (MediaRecorder API) | Urgent | 5h | `frontend`, `ui`, `media` | — | NOTE-01 |
| 7.03 | Build recording UI (live timer, stop, waveform) | High | 3h | `frontend`, `ui` | 5.02 | NOTE-01 |
| 7.04 | Upload audio to Supabase Storage | High | 2h | `backend`, `storage` | 5.01 | NOTE-01 |
| 7.05 | Build audio playback component (play/pause, progress, duration) | Urgent | 3h | `frontend`, `ui`, `media` | — | NOTE-09 |
| 7.06 | Build text note creation UI | High | 2h | `frontend`, `ui` | 5.01 | NOTE-03 |
| 7.07 | Build video recording component (MediaRecorder, camera toggle) | High | 5h | `frontend`, `ui`, `media` | — | NOTE-02 |
| 7.08 | Upload video to Supabase Storage (with size limits) | High | 2h | `backend`, `storage` | 5.01 | NOTE-02 |
| 7.09 | Build video playback component (inline) | High | 3h | `frontend`, `ui`, `media` | — | NOTE-09 |
| 7.10 | Build photo capture + upload | High | 3h | `frontend`, `ui`, `media` | 3.01 | NOTE-04 |
| 7.11 | Build notes list screen (timeline, all types, date sorted) | Urgent | 4h | `frontend`, `ui` | 5.01 | NOTE-08 |
| 7.12 | Build note detail screen | High | 2h | `frontend`, `ui` | 5.11 | — |
| 7.13 | Phase attachment dropdown for notes | High | 1h | `frontend`, `ui` | 5.01 | NOTE-05 |
| 7.14 | Expense link for notes (optional) | Normal | 2h | `frontend`, `ui` | 5.01 | NOTE-06 |
| 7.15 | Tags input for notes | Normal | 1h | `frontend`, `ui` | 2.16 | NOTE-07 |
| 7.16 | GPS location capture on note creation | Normal | 2h | `frontend`, `geo` | — | NOTE-10 |
| 7.17 | Delete note with confirmation | High | 1h | `frontend`, `ui` | 5.01 | NOTE-11 |
| 7.18 | Write RLS policies: media_notes | High | 2h | `backend`, `security` | 5.01 | — |
| 7.19 | Write i18n locale: notes.json (PT-BR + EN) | High | 1h | `frontend`, `i18n` | 1.14 | I18N-01 |
| 7.20 | Production deploy Phase 7 | Urgent | 2h | `deploy` | All above | — |

---

### List: Phase 8 -- Polish & Launch

| # | Task Name | Priority | Estimate | Tags | Dependencies | Story |
|---|---|---|---|---|---|---|
| 8.01 | Mobile responsive audit (every screen, iPhone + Android) | Urgent | 4h | `qa`, `mobile`, `ui` | — | — |
| 8.02 | Touch target audit (min 44px for job site use) | High | 2h | `qa`, `mobile`, `ui` | — | — |
| 8.03 | Build loading states for all async operations | Urgent | 3h | `frontend`, `ui`, `ux` | — | — |
| 8.04 | Build error states and retry logic for all API calls | Urgent | 3h | `frontend`, `ui`, `ux` | — | — |
| 8.05 | Build empty states with helpful guidance | High | 2h | `frontend`, `ui`, `ux` | — | — |
| 8.06 | Build skeleton/shimmer screens for initial loads | High | 2h | `frontend`, `ui`, `ux` | — | — |
| 8.07 | Build toast notification system (success, error, warning) | High | 2h | `frontend`, `ui` | — | — |
| 8.08 | Build onboarding tour for first-time users | Normal | 3h | `frontend`, `ux` | — | — |
| 8.09 | Build settings screen (profile, language, project, members) | High | 4h | `frontend`, `ui` | — | SET-01 |
| 8.10 | Build budget alert notification settings | Normal | 2h | `frontend`, `ui` | 4.04 | SET-02 |
| 8.11 | Security audit: verify all RLS policies | Urgent | 3h | `qa`, `security` | 1.37, 2.19, 5.18 | — |
| 8.12 | Input sanitization audit (Zod on all endpoints) | Urgent | 2h | `qa`, `security` | 1.18 | — |
| 8.13 | File upload validation audit (type, size, dimensions) | High | 2h | `qa`, `security` | — | — |
| 8.14 | API rate limiting setup (Cloudflare Worker) | High | 2h | `backend`, `security` | — | — |
| 8.15 | Performance: lazy load routes, code splitting | High | 3h | `frontend`, `performance` | — | — |
| 8.16 | Performance: image optimization, bundle size audit | High | 2h | `frontend`, `performance` | — | — |
| 8.17 | Lighthouse mobile audit (target > 90) | High | 2h | `qa`, `performance` | 8.15, 6.16 | — |
| 8.18 | End-to-end testing: auth flows | Urgent | 2h | `qa`, `testing` | — | — |
| 8.19 | End-to-end testing: expense CRUD flows | Urgent | 2h | `qa`, `testing` | — | — |
| 8.20 | End-to-end testing: scanner flow | Urgent | 3h | `qa`, `testing` | — | — |
| 8.21 | End-to-end testing: notes flow | High | 2h | `qa`, `testing` | — | — |
| 8.22 | Cross-browser testing (Chrome, Safari, Firefox mobile) | High | 3h | `qa`, `testing` | — | — |
| 8.23 | Test AI scanner with 10+ real hardware store receipts | Urgent | 3h | `qa`, `testing`, `ai` | — | — |
| 8.24 | Bug fixing sprint (critical issues from testing) | Urgent | 8h | `bugfix` | 8.18–6.23 | — |
| 8.25 | Configure Supabase backup strategy | High | 1h | `infra`, `ops` | — | — |
| 8.26 | Write quick user guide (PT-BR for brother) | High | 2h | `docs` | — | — |
| 8.27 | Final production deployment | Urgent | 2h | `deploy` | All above | — |
| 8.28 | >> LAUNCH: Start using on real construction project | Urgent | — | `milestone` | 8.27 | — |

---

### List: Backlog — Post-MVP

| # | Task Name | Priority | Estimate | Tags | Story |
|---|---|---|---|---|---|
| BL-01 | AI audio transcription (Gemini) — transcribe audio notes to searchable text | High | 8h | `ai`, `feature`, `P1` | — |
| BL-02 | WhatsApp receipt forwarding — forward receipt photos via WhatsApp to log expenses | High | 16h | `integration`, `feature`, `P2` | — |
| BL-03 | NFe SEFAZ integration — auto-import Nota Fiscal Eletrônica | Normal | 20h | `integration`, `feature`, `P3` | — |
| BL-04 | AI spending predictions — predict budget overruns based on velocity | Normal | 12h | `ai`, `feature`, `P4` | — |
| BL-05 | Offline PWA support — Service Worker + IndexedDB + sync | Normal | 24h | `feature`, `P5` | — |
| BL-06 | Photo timeline — visual construction progress diary per phase | Normal | 8h | `feature`, `P6` | — |
| BL-07 | Spanish language support — add ES locale files | Low | 4h | `i18n`, `P7` | — |
| BL-08 | Material price comparison -- compare vendor prices for common items | Low | 10h | `feature`, `P8` | -- |
| BL-09 | Desktop/tablet optimized views -- extended dashboard | Low | 8h | `ui`, `P9` | -- |
| BL-10 | Worker mobile check-in -- workers self-check-in via QR code or GPS geofence | Normal | 10h | `feature`, `P10` | -- |
| BL-11 | Recurring tasks -- auto-create weekly/monthly tasks | Normal | 6h | `feature`, `P11` | -- |
| BL-12 | Worker contracts & documents -- store signed contracts per worker | Normal | 10h | `feature`, `P12` | -- |

---

## 4. Sprint Planning Suggestion

Using 1-week sprints with a target of ~15 story points / ~20 task hours per sprint (assuming part-time dev alongside MapMatix work).

| Sprint | Week | Focus | Key Tasks | Milestone |
|---|---|---|---|---|
| Sprint 1 | W1 | Infra + Setup | 1.01–1.13 | Monorepo deployed to CF Workers |
| Sprint 2 | W2 | Auth + i18n | 1.14–1.29 | Login/register working, bilingual |
| Sprint 3 | W3 | Project Management | 1.30–1.40 | Projects, phases, invitations |
| Sprint 4 | W4 | Expense Backend + Form | 2.01–2.07 | Can create expenses |
| Sprint 5 | W5 | Expense List + Filters | 2.08–2.12 | Full expense list with filtering |
| Sprint 6 | W6 | Expense Details + Vendors | 2.13–2.20 | Edit/delete, vendor management |
| Sprint 7 | W7 | Camera + Upload | 3.01–3.06 | Camera capture working |
| Sprint 8 | W8 | Gemini Integration | 3.07–3.11 | AI receipt analysis working |
| Sprint 9 | W9 | Scanner UI + Testing | 3.12–3.21 | Full scan flow end-to-end |
| Sprint 10 | W10 | Dashboard | 4.01–4.10 | Charts and alerts live |
| Sprint 11 | W11 | Reports + Export | 4.11–4.16 | CSV + PDF export |
| Sprint 12 | W12 | Worker Roster + Assignments | 5.01–5.09 | Workers CRUD, assign to projects |
| Sprint 13 | W13 | Attendance + Work Logs | 5.10–5.19 | Today's Crew, payroll summary |
| Sprint 14 | W14 | Work Logs Polish + Deploy | 5.20–5.25 | Workforce system complete |
| Sprint 15 | W15 | Tasks + Schedule Views | 6.01–6.14 | Tasks CRUD, day/week/month views |
| Sprint 16 | W16 | Schedule Polish + Deploy | 6.15–6.20 | Schedule/agenda fully working |
| Sprint 17 | W17 | Audio + Text Notes | 7.01–7.06 | Audio recording + text notes |
| Sprint 18 | W18 | Video + Photo Notes | 7.07–7.20 | All media note types working |
| Sprint 19 | W19 | Mobile Polish + Security | 8.01–8.17 | UX refined, security audited |
| Sprint 20 | W20 | Testing + Launch | 8.18–8.30 | >> LIVE ON REAL PROJECT |

---

## 5. Risk Register

| # | Risk | Impact | Probability | Mitigation |
|---|---|---|---|---|
| R1 | Gemini API changes or deprecates 3.1 Pro Preview model | High | Medium | Fallback to 2.5 Flash. Wrapper service makes model swapping a config change. |
| R2 | Brazilian receipt formats too varied for consistent AI parsing | High | Medium | Test with 50+ real receipts during Phase 3. Tune prompt iteratively. Manual entry always available as fallback. |
| R3 | Cloudflare Worker request size limits for large images | Medium | Low | Compress images client-side before upload. Workers support up to 100MB with streaming. |
| R4 | Supabase free tier storage limits reached (1 GB) | Medium | Medium | Monitor usage. Compress media. Upgrade to Pro ($25/mo) when needed. Consider R2 for media. |
| R5 | Job site has poor internet connectivity | High | High | Accepted risk for MVP (online-first). Offline PWA is priority P5 in backlog. |
| R6 | Scope creep delays MVP launch | High | Medium | Strict phase boundaries. Must Have stories only for each phase. Backlog is backlog. |
| R7 | Only 2 users (Flavio + brother) limits feedback | Low | High | That's fine for MVP. Build for yourselves first, iterate fast. |
| R8 | Supabase RLS misconfiguration leaks data | High | Low | Security audit in Phase 8. Test all policies with multiple user accounts. |
| R9 | Worker data privacy (CPF, Pix key) | High | Low | Encrypt sensitive fields, strict RLS, only account owner sees full worker data. |
| R10 | Schedule view performance with many tasks + workers | Medium | Medium | Paginate schedule API, limit date range queries, index on due_date + work_date. |
| R11 | 20-week timeline too long, motivation drops | Medium | Medium | Each phase has a working deliverable. Ship and use incrementally. Phases 5-6 can be parallel-tracked. |

---

## 6. Definition of Done

A task is "Done" when:

- [ ] Code is written and compiles without errors
- [ ] TypeScript strict mode passes
- [ ] Zod validation applied to API inputs
- [ ] UI displays correctly in both PT-BR and EN
- [ ] Mobile responsive (tested on 375px width minimum)
- [ ] Loading state implemented for async operations
- [ ] Error state handles API failures gracefully
- [ ] RLS policies verified for any database changes
- [ ] Manual testing passed for happy path + 1 error path
- [ ] Worker-related screens tested with multiple project assignments
- [ ] Schedule views tested with overlapping tasks and workers
- [ ] Deployed to Cloudflare Workers (staging or production)

---

## Appendix: ClickUp Import Cheat Sheet

**To bulk-create tasks in ClickUp:**

1. Create the Space "Control" in your workspace
2. Create 7 Lists matching the phases above
3. Use ClickUp's CSV import or bulk task creation
4. Apply the tag scheme: `setup`, `frontend`, `backend`, `ui`, `api`, `ai`, `i18n`, `security`, `deploy`, `qa`, `testing`, `bugfix`, `infra`
5. Set custom fields: `Story ID` (text), `Estimate` (time), `Sprint` (dropdown)
6. Create a Sprint 1–20 dropdown field and assign tasks accordingly

**Automations to set up:**
- When task moves to "In Progress" → assign to Flavio
- When task moves to "Testing" → assign to Brother
- When all tasks in a sprint are "Done" → notify Slack/email

---

*Document generated: March 1, 2026*
*Total tasks: 165 (MVP) + 12 (Backlog) = 177 tasks*
*Estimated total effort: ~420 hours across 20 weeks*
