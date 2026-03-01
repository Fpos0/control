# Control — Construction Expense Tracker
## Software Development Specification v1.0

**Project:** Control
**Authors:** Flavio & Brother (Owner-Builders)
**Date:** February 2026
**Status:** Planning / Pre-Development

---

## 1. Executive Summary

Control is a bilingual (PT-BR / EN) construction expense tracking application built for owner-builders managing residential construction projects in Brazil. The app enables real-time expense logging, AI-powered receipt scanning via Gemini 3.1, audio/video field notes, budget vs. actual dashboards, and phase-based cost tracking aligned with Brazilian construction standards.

### 1.1 Core Problem

Building a house in Brazil involves hundreds of small purchases across dozens of vendors — hardware stores, material suppliers, labor payments, delivery fees — many paid in cash with paper receipts. Tracking all this manually (spreadsheets, shoeboxes of receipts) leads to budget overruns, lost receipts, and zero visibility into where the money is going per construction phase.

### 1.2 Solution

A mobile-friendly web app where you can snap a photo of a receipt on the job site, have AI extract all the data, attach it to the right construction phase, and instantly see how your budget is tracking — all in Portuguese or English.

### 1.3 Key Differentiators vs. Existing Solutions

| Feature | BuildBook / Procore / etc. | Control |
|---|---|---|
| Language | English only | PT-BR + EN native |
| Target user | US contractors / enterprises | Brazilian owner-builders |
| Pricing | $79-$349+/month | Self-hosted / low-cost |
| Receipt scanning | Basic OCR or none | Gemini 3.1 Vision AI |
| Nota Fiscal support | No | Yes (Brazilian tax docs) |
| Audio/video notes | No | Yes |
| Construction phases | Generic | Brazilian standard (SINAPI-aligned) |
| Offline support | Varies | Phase 2 (PWA + IndexedDB) |

---

## 2. Architecture Overview

### 2.1 Tech Stack

```
┌─────────────────────────────────────────────────┐
│                   FRONTEND                       │
│  React 19 + Vite + TypeScript                   │
│  Deployed to: Cloudflare Workers (SSR/SPA)      │
│  i18n: react-i18next                            │
│  UI: Tailwind CSS + shadcn/ui                   │
│  State: Zustand or TanStack Query               │
│  Camera: HTML5 MediaDevices API                  │
│  Audio/Video: MediaRecorder API                  │
└─────────────────────┬───────────────────────────┘
                      │ HTTPS
┌─────────────────────▼───────────────────────────┐
│                 API LAYER                        │
│  Cloudflare Workers (Hono.js framework)         │
│  Routes: /api/expenses, /api/receipts,          │
│          /api/notes, /api/projects, /api/budget  │
│  Auth middleware: Supabase JWT verification      │
│  Receipt processing orchestration               │
│  Gemini API calls (vision + structured output)  │
└──────┬──────────────┬───────────────────────────┘
       │              │
┌──────▼──────┐  ┌────▼────────────────────────────┐
│  Supabase   │  │  External APIs                   │
│  ─────────  │  │  ───────────                     │
│  PostgreSQL │  │  Google Gemini 3.1 Pro (Vision)  │
│  Auth       │  │  Gemini 2.5 Flash (fallback)     │
│  Storage    │  │  (Future: Nota Fiscal APIs)      │
│  Realtime   │  └─────────────────────────────────┘
└─────────────┘
```

### 2.2 Why This Stack

| Choice | Rationale |
|---|---|
| **React + Vite** | Fast dev experience, huge ecosystem, TypeScript support |
| **Cloudflare Workers (frontend)** | Global edge deployment, fast TTFB, familiar from MapMatix work |
| **Cloudflare Workers (API)** | Same platform, no cold starts, built-in KV/R2 if needed, Hono.js is lightweight |
| **Supabase** | Managed Postgres + Auth + Storage + Realtime in one. Row Level Security for multi-user. Free tier generous for MVP |
| **Gemini 3.1 Pro** | Best-in-class vision for receipt parsing, supports PT-BR natively, structured JSON output |
| **Tailwind + shadcn/ui** | Consistent design system, mobile-responsive out of the box |

### 2.3 Deployment Architecture

```
User (mobile/desktop browser)
    │
    ▼
Cloudflare Workers (frontend)
    │  serves React SPA bundle
    │  handles SSR if needed
    │
    ▼
Cloudflare Workers (API)  ──→  Gemini API
    │                          (receipt analysis)
    │
    ▼
Supabase
    ├── PostgreSQL (data)
    ├── Auth (users)
    ├── Storage (receipts, media)
    └── Realtime (live updates)
```

---

## 3. Data Model

### 3.1 Database Schema (Supabase PostgreSQL)

```sql
-- ============================================
-- USERS & AUTH (managed by Supabase Auth)
-- ============================================
-- Supabase handles auth.users automatically
-- We extend with a profiles table

CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  avatar_url TEXT,
  preferred_language TEXT DEFAULT 'pt-BR' CHECK (preferred_language IN ('pt-BR', 'en')),
  timezone TEXT DEFAULT 'America/Sao_Paulo',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- PROJECTS
-- ============================================
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,                          -- "Casa Nova - Vila Mariana"
  description TEXT,
  address TEXT,
  city TEXT,
  state TEXT,                                   -- SP, RJ, MG, etc.
  total_area_sqm NUMERIC(10,2),                -- total square meters
  total_budget NUMERIC(14,2) NOT NULL,          -- total budget in BRL
  currency TEXT DEFAULT 'BRL',
  status TEXT DEFAULT 'active' CHECK (status IN ('planning', 'active', 'paused', 'completed')),
  start_date DATE,
  estimated_end_date DATE,
  actual_end_date DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- PROJECT MEMBERS (share project with brother, etc.)
-- ============================================
CREATE TABLE project_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  role TEXT DEFAULT 'editor' CHECK (role IN ('owner', 'editor', 'viewer')),
  invited_at TIMESTAMPTZ DEFAULT NOW(),
  accepted_at TIMESTAMPTZ,
  UNIQUE(project_id, user_id)
);

-- ============================================
-- CONSTRUCTION PHASES (Brazilian standard)
-- ============================================
CREATE TABLE construction_phases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  name_pt TEXT NOT NULL,                       -- "Fundação"
  name_en TEXT NOT NULL,                       -- "Foundation"
  slug TEXT NOT NULL,                          -- "fundacao"
  description_pt TEXT,
  description_en TEXT,
  sort_order INTEGER NOT NULL,
  budget_allocated NUMERIC(14,2) DEFAULT 0,    -- budget for this phase
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed')),
  start_date DATE,
  end_date DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- EXPENSE CATEGORIES
-- ============================================
CREATE TABLE expense_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  name_pt TEXT NOT NULL,                       -- "Cimento e Concreto"
  name_en TEXT NOT NULL,                       -- "Cement & Concrete"
  slug TEXT NOT NULL,
  icon TEXT,                                    -- lucide-react icon name (e.g. "hammer", "zap")
  color TEXT,                                   -- hex color for UI
  sort_order INTEGER DEFAULT 0,
  is_default BOOLEAN DEFAULT FALSE,            -- seeded categories
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- VENDORS / SUPPLIERS
-- ============================================
CREATE TABLE vendors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  name TEXT NOT NULL,                          -- "Leroy Merlin"
  cnpj TEXT,                                    -- Brazilian tax ID
  phone TEXT,
  address TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- EXPENSES (core table)
-- ============================================
CREATE TABLE expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  phase_id UUID REFERENCES construction_phases(id) ON DELETE SET NULL,
  category_id UUID REFERENCES expense_categories(id) ON DELETE SET NULL,
  vendor_id UUID REFERENCES vendors(id) ON DELETE SET NULL,
  created_by UUID NOT NULL REFERENCES profiles(id),

  -- Core fields
  description TEXT NOT NULL,                   -- "50 sacos de cimento CP-II"
  amount NUMERIC(14,2) NOT NULL,               -- total amount in BRL
  currency TEXT DEFAULT 'BRL',
  payment_method TEXT CHECK (payment_method IN (
    'cash', 'pix', 'credit_card', 'debit_card',
    'bank_transfer', 'boleto', 'other'
  )),

  -- Receipt / Nota Fiscal
  receipt_image_url TEXT,                       -- Supabase Storage path
  receipt_thumbnail_url TEXT,                   -- compressed thumbnail
  nota_fiscal_number TEXT,                     -- NF number if available
  nota_fiscal_series TEXT,
  ai_extracted_data JSONB,                     -- raw Gemini response
  ai_confidence_score NUMERIC(3,2),            -- 0.00 to 1.00
  ai_processing_status TEXT DEFAULT 'none' CHECK (ai_processing_status IN (
    'none', 'processing', 'completed', 'failed', 'needs_review'
  )),

  -- Line items (extracted or manual)
  line_items JSONB DEFAULT '[]',
  -- Format: [{ "description": "Cimento CP-II 50kg", "quantity": 50,
  --            "unit_price": 38.90, "total": 1945.00 }]

  -- Metadata
  expense_date DATE NOT NULL DEFAULT CURRENT_DATE,
  tags TEXT[] DEFAULT '{}',
  notes TEXT,
  is_recurring BOOLEAN DEFAULT FALSE,
  recurring_frequency TEXT,                    -- 'weekly', 'monthly'

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- MEDIA NOTES (audio, video, text, photos)
-- ============================================
CREATE TABLE media_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  phase_id UUID REFERENCES construction_phases(id) ON DELETE SET NULL,
  expense_id UUID REFERENCES expenses(id) ON DELETE SET NULL,
  created_by UUID NOT NULL REFERENCES profiles(id),

  type TEXT NOT NULL CHECK (type IN ('audio', 'video', 'text', 'photo')),
  title TEXT,
  content TEXT,                                -- text content or transcription
  media_url TEXT,                              -- Supabase Storage path
  thumbnail_url TEXT,                          -- for video/photo
  duration_seconds INTEGER,                    -- for audio/video
  file_size_bytes BIGINT,
  mime_type TEXT,

  -- Location (captured on job site)
  latitude NUMERIC(10,7),
  longitude NUMERIC(10,7),

  -- AI transcription (future)
  transcription TEXT,
  transcription_status TEXT DEFAULT 'none',

  tags TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- BUDGET SNAPSHOTS (periodic budget tracking)
-- ============================================
CREATE TABLE budget_snapshots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  snapshot_date DATE NOT NULL DEFAULT CURRENT_DATE,
  total_budget NUMERIC(14,2) NOT NULL,
  total_spent NUMERIC(14,2) NOT NULL,
  total_remaining NUMERIC(14,2) NOT NULL,
  phase_breakdown JSONB NOT NULL,
  -- Format: [{ "phase_id": "...", "budget": 50000, "spent": 32000 }]
  category_breakdown JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- WORKERS (account-level, shared across projects)
-- ============================================
-- Workers belong to the ACCOUNT (owner), not to a single project.
-- This lets the same pedreiro be assigned to multiple projects.
CREATE TABLE workers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,  -- the account owner
  full_name TEXT NOT NULL,                       -- "João da Silva"
  nickname TEXT,                                  -- "Joãozinho" (common on job sites)
  role_pt TEXT NOT NULL,                         -- "Pedreiro", "Eletricista", "Encanador"
  role_en TEXT,                                   -- "Mason", "Electrician", "Plumber"
  phone TEXT,                                     -- WhatsApp number
  cpf TEXT,                                       -- Brazilian individual tax ID (optional)
  pix_key TEXT,                                   -- Pix key for payments (optional)
  daily_rate NUMERIC(10,2),                      -- diária (daily rate in BRL)
  hourly_rate NUMERIC(10,2),                     -- hourly rate alternative
  rate_type TEXT DEFAULT 'daily' CHECK (rate_type IN ('daily', 'hourly', 'fixed', 'task')),
  specialties TEXT[] DEFAULT '{}',               -- ["alvenaria", "reboco", "contrapiso"]
  emergency_contact_name TEXT,
  emergency_contact_phone TEXT,
  notes TEXT,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'blocked')),
  photo_url TEXT,                                 -- profile photo
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- WORKER ASSIGNMENTS (allocate workers to projects)
-- ============================================
-- A worker can be assigned to multiple projects.
-- Tracks which phase they're working on and their schedule.
CREATE TABLE worker_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  worker_id UUID NOT NULL REFERENCES workers(id) ON DELETE CASCADE,
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  phase_id UUID REFERENCES construction_phases(id) ON DELETE SET NULL,
  role_override TEXT,                            -- if different from worker's default role
  start_date DATE,                               -- when they start on this project
  end_date DATE,                                 -- planned end date
  status TEXT DEFAULT 'active' CHECK (status IN ('scheduled', 'active', 'paused', 'completed', 'cancelled')),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(worker_id, project_id)                  -- one assignment per worker per project
);

-- ============================================
-- WORK LOGS (daily attendance and hours)
-- ============================================
-- Track when workers actually worked — for payroll and accountability.
CREATE TABLE work_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  worker_id UUID NOT NULL REFERENCES workers(id) ON DELETE CASCADE,
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  phase_id UUID REFERENCES construction_phases(id) ON DELETE SET NULL,
  work_date DATE NOT NULL DEFAULT CURRENT_DATE,
  check_in TIME,                                 -- arrival time (optional, some just log full day)
  check_out TIME,                                -- departure time
  hours_worked NUMERIC(4,1),                     -- calculated or manual (e.g. 8.0, 4.5)
  rate_applied NUMERIC(10,2),                    -- the daily/hourly rate used that day
  total_pay NUMERIC(10,2),                       -- computed: hours * rate or daily rate
  status TEXT DEFAULT 'present' CHECK (status IN ('present', 'absent', 'half_day', 'holiday', 'rain_day')),
  -- rain_day is common in Brazilian construction — can't work, nobody's fault
  description TEXT,                              -- what they worked on that day
  logged_by UUID NOT NULL REFERENCES profiles(id), -- who logged this entry
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(worker_id, project_id, work_date)       -- one log per worker per project per day
);

-- ============================================
-- TASKS / TO-DOS (schedule & action items)
-- ============================================
-- The unified "what needs to happen" table.
-- Covers: deliveries, pickups, inspections, reminders, milestones.
CREATE TABLE tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  phase_id UUID REFERENCES construction_phases(id) ON DELETE SET NULL,
  created_by UUID NOT NULL REFERENCES profiles(id),
  assigned_to UUID REFERENCES profiles(id),      -- app user (project member)
  worker_id UUID REFERENCES workers(id) ON DELETE SET NULL, -- or a worker

  -- Core fields
  title TEXT NOT NULL,                           -- "Portas prontas - retirar na loja"
  description TEXT,                              -- details, instructions
  type TEXT NOT NULL DEFAULT 'task' CHECK (type IN (
    'task',         -- generic to-do
    'delivery',     -- material delivery arriving
    'pickup',       -- need to go pick up something
    'inspection',   -- CREA inspection, city permit check
    'milestone',    -- phase completion, key date
    'reminder'      -- just a reminder/alert
  )),

  -- Scheduling
  due_date DATE,                                 -- when it needs to happen
  due_time TIME,                                 -- specific time (e.g. delivery at 08:00)
  all_day BOOLEAN DEFAULT TRUE,                  -- full day vs specific time
  start_date DATE,                               -- for multi-day tasks (optional)

  -- Status tracking
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'cancelled', 'overdue')),
  priority TEXT DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
  completed_at TIMESTAMPTZ,
  completed_by UUID REFERENCES profiles(id),

  -- Related entities
  vendor_id UUID REFERENCES vendors(id) ON DELETE SET NULL,  -- related vendor (e.g. delivery from)
  expense_id UUID REFERENCES expenses(id) ON DELETE SET NULL, -- linked expense

  -- Metadata
  tags TEXT[] DEFAULT '{}',
  recurrence TEXT,                               -- null, 'daily', 'weekly', 'monthly' (future)
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- INDEXES
-- ============================================
CREATE INDEX idx_expenses_project ON expenses(project_id);
CREATE INDEX idx_expenses_phase ON expenses(phase_id);
CREATE INDEX idx_expenses_date ON expenses(expense_date DESC);
CREATE INDEX idx_expenses_category ON expenses(category_id);
CREATE INDEX idx_expenses_vendor ON expenses(vendor_id);
CREATE INDEX idx_expenses_ai_status ON expenses(ai_processing_status);
CREATE INDEX idx_media_notes_project ON media_notes(project_id);
CREATE INDEX idx_media_notes_phase ON media_notes(phase_id);
CREATE INDEX idx_media_notes_expense ON media_notes(expense_id);
CREATE INDEX idx_construction_phases_project ON construction_phases(project_id);
CREATE INDEX idx_workers_owner ON workers(owner_id);
CREATE INDEX idx_worker_assignments_project ON worker_assignments(project_id);
CREATE INDEX idx_worker_assignments_worker ON worker_assignments(worker_id);
CREATE INDEX idx_work_logs_project ON work_logs(project_id);
CREATE INDEX idx_work_logs_worker ON work_logs(worker_id);
CREATE INDEX idx_work_logs_date ON work_logs(work_date DESC);
CREATE INDEX idx_tasks_project ON tasks(project_id);
CREATE INDEX idx_tasks_due_date ON tasks(due_date);
CREATE INDEX idx_tasks_status ON tasks(status);
CREATE INDEX idx_tasks_type ON tasks(type);
CREATE INDEX idx_tasks_worker ON tasks(worker_id);

-- ============================================
-- ROW LEVEL SECURITY
-- ============================================
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE media_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE construction_phases ENABLE ROW LEVEL SECURITY;
ALTER TABLE expense_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE vendors ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE budget_snapshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE workers ENABLE ROW LEVEL SECURITY;
ALTER TABLE worker_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE work_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

-- Policy: Users can see projects they own or are members of
CREATE POLICY "Users see own projects" ON projects
  FOR ALL USING (
    owner_id = auth.uid()
    OR id IN (SELECT project_id FROM project_members WHERE user_id = auth.uid())
  );

-- Policy: Workers belong to the account owner, visible to project members
CREATE POLICY "Users see own workers" ON workers
  FOR ALL USING (
    owner_id = auth.uid()
    OR id IN (
      SELECT wa.worker_id FROM worker_assignments wa
      JOIN project_members pm ON pm.project_id = wa.project_id
      WHERE pm.user_id = auth.uid()
    )
  );

-- Similar policies for all related tables...
-- (expenses, media_notes, phases, categories, vendors,
--  worker_assignments, work_logs, tasks)
-- All scoped through project membership or account ownership
```

### 3.2 Default Construction Phases (Brazilian Standard)

These are seeded when a new project is created:

| # | Slug | PT-BR | EN | Typical % of Budget |
|---|---|---|---|---|
| 1 | `planejamento` | Planejamento e Projeto | Planning & Design | 3-5% |
| 2 | `terreno` | Terreno e Preparação | Land & Site Prep | 5-10% |
| 3 | `fundacao` | Fundação | Foundation | 5-8% |
| 4 | `estrutura` | Estrutura | Structure / Framing | 15-20% |
| 5 | `alvenaria` | Alvenaria | Masonry / Walls | 8-12% |
| 6 | `cobertura` | Cobertura / Telhado | Roofing | 5-8% |
| 7 | `instalacoes-eletricas` | Instalações Elétricas | Electrical | 5-8% |
| 8 | `instalacoes-hidraulicas` | Instalações Hidráulicas | Plumbing | 5-8% |
| 9 | `revestimento` | Revestimento | Plastering / Coating | 5-8% |
| 10 | `pisos` | Pisos e Contrapiso | Flooring | 5-8% |
| 11 | `esquadrias` | Esquadrias (Portas/Janelas) | Doors & Windows | 5-8% |
| 12 | `pintura` | Pintura | Painting | 3-5% |
| 13 | `acabamento` | Acabamento | Finishing | 5-10% |
| 14 | `limpeza-entrega` | Limpeza e Entrega | Cleanup & Handover | 1-2% |
| 15 | `outros` | Outros / Imprevistos | Other / Contingency | 5-10% |

### 3.3 Default Expense Categories

| Slug | PT-BR | EN |
|---|---|---|
| `cimento-concreto` | Cimento e Concreto | Cement & Concrete |
| `tijolos-blocos` | Tijolos e Blocos | Bricks & Blocks |
| `areia-brita` | Areia e Brita | Sand & Gravel |
| `ferro-aco` | Ferro e Aço | Iron & Steel |
| `madeira` | Madeira | Lumber / Wood |
| `tubos-conexoes` | Tubos e Conexões | Pipes & Fittings |
| `fios-cabos` | Fios e Cabos Elétricos | Wires & Cables |
| `telhas` | Telhas | Roof Tiles |
| `tintas` | Tintas e Vernizes | Paints & Varnishes |
| `pisos-revestimentos` | Pisos e Revestimentos | Tiles & Flooring |
| `portas-janelas` | Portas e Janelas | Doors & Windows |
| `ferragens` | Ferragens e Acessórios | Hardware & Fittings |
| `mao-de-obra` | Mão de Obra | Labor |
| `aluguel-equipamento` | Aluguel de Equipamento | Equipment Rental |
| `transporte-frete` | Transporte / Frete | Transport / Freight |
| `taxas-licencas` | Taxas e Licenças | Fees & Permits |
| `alimentacao` | Alimentação (obra) | Meals (job site) |
| `outros` | Outros | Other |

---

## 4. Feature Specifications

### 4.1 Authentication & User Management

**Provider:** Supabase Auth
**Methods:** Email/password + Magic Link

#### Flow
1. User registers with email + password
2. Email verification sent (Supabase handles this)
3. On first login → create `profiles` record
4. Magic link as alternative login (good for quick mobile access on site)
5. JWT token stored in httpOnly cookie (set by Cloudflare Worker)
6. Cloudflare Worker middleware validates JWT on every API request

#### API Endpoints
```
POST   /api/auth/register     → Supabase createUser
POST   /api/auth/login        → Supabase signInWithPassword
POST   /api/auth/magic-link   → Supabase signInWithOtp
POST   /api/auth/logout       → Clear session
GET    /api/auth/me           → Current user profile
PATCH  /api/auth/me           → Update profile (name, language, etc.)
```

### 4.2 Project Management

#### Features
- Create a new construction project with name, budget, location, sqm
- Auto-seed default phases and categories on project creation
- Invite brother (or others) via email → creates `project_members` entry
- Project dashboard shows overall budget health at a glance
- Support multiple projects (future: if they build more than one)

#### API Endpoints
```
GET    /api/projects                    → List user's projects
POST   /api/projects                    → Create project (auto-seeds phases + categories)
GET    /api/projects/:id                → Project detail + summary stats
PATCH  /api/projects/:id                → Update project
DELETE /api/projects/:id                → Soft delete / archive
POST   /api/projects/:id/members        → Invite member
DELETE /api/projects/:id/members/:uid   → Remove member
```

### 4.3 Expense Tracking (Core Feature)

#### Manual Entry Flow
1. Tap "+" button → expense form
2. Fill: description, amount, date, payment method
3. Select phase (dropdown, grouped by status)
4. Select category (with icons)
5. Select or create vendor
6. Optional: add tags, notes
7. Save → appears in expense list and updates dashboard

#### Quick Entry Mode
- Minimal form: just amount + description + photo
- AI fills the rest from receipt
- User confirms/edits before saving

#### API Endpoints
```
GET    /api/projects/:id/expenses           → List expenses (filterable, paginated)
POST   /api/projects/:id/expenses           → Create expense
GET    /api/projects/:id/expenses/:eid      → Expense detail
PATCH  /api/projects/:id/expenses/:eid      → Update expense
DELETE /api/projects/:id/expenses/:eid      → Delete expense
GET    /api/projects/:id/expenses/summary   → Aggregated stats
```

#### Query Filters
```
?phase_id=...
?category_id=...
?vendor_id=...
?date_from=2026-01-01&date_to=2026-03-01
?payment_method=pix
?min_amount=100&max_amount=5000
?search=cimento
?sort=date_desc|amount_desc|amount_asc
?page=1&limit=20
```

### 4.4 AI Receipt Scanner (Gemini 3.1 Pro Vision)

This is the killer feature. User takes a photo → AI extracts everything → structured data back in the app.

#### Flow

```
┌──────────────┐     ┌───────────────────┐     ┌──────────────────┐
│  User takes  │     │ Cloudflare Worker  │     │  Gemini 3.1 Pro  │
│  photo or    │────▶│  /api/receipts     │────▶│  Vision API      │
│  uploads     │     │  /analyze          │     │                  │
│  receipt     │     └───────────────────┘     └──────────────────┘
└──────────────┘              │                         │
                              │    ◀────────────────────┘
                              │    structured JSON response
                              ▼
                    ┌───────────────────┐
                    │ Return to frontend│
                    │ User reviews &    │
                    │ confirms data     │
                    │ Save as expense   │
                    └───────────────────┘
```

#### Gemini Prompt Design

```javascript
const RECEIPT_ANALYSIS_PROMPT = `
You are a receipt and invoice analysis assistant for a construction project
expense tracker used in Brazil.

Analyze this receipt/invoice image and extract the following data.
Return ONLY a valid JSON object with this exact structure:

{
  "vendor_name": "string — store/supplier name",
  "vendor_cnpj": "string or null — CNPJ if visible",
  "vendor_address": "string or null",
  "vendor_phone": "string or null",

  "document_type": "receipt | nota_fiscal | invoice | other",
  "document_number": "string or null — NF number, receipt number",
  "document_series": "string or null — NF series if applicable",

  "date": "YYYY-MM-DD",
  "time": "HH:MM or null",

  "line_items": [
    {
      "description": "string — item name in original language",
      "description_en": "string — English translation if original is Portuguese",
      "quantity": number,
      "unit": "string — un, kg, m, m², saco, etc.",
      "unit_price": number,
      "total": number
    }
  ],

  "subtotal": number or null,
  "discount": number or null,
  "tax_total": number or null,
  "total": number,
  "currency": "BRL",

  "payment_method": "cash | pix | credit_card | debit_card | boleto | other | null",
  "payment_details": "string or null — card last 4, pix key, etc.",

  "suggested_category": "string — best matching category slug from:
    cimento-concreto, tijolos-blocos, areia-brita, ferro-aco, madeira,
    tubos-conexoes, fios-cabos, telhas, tintas, pisos-revestimentos,
    portas-janelas, ferragens, mao-de-obra, aluguel-equipamento,
    transporte-frete, taxas-licencas, alimentacao, outros",

  "suggested_phase": "string — best matching phase slug from:
    planejamento, terreno, fundacao, estrutura, alvenaria, cobertura,
    instalacoes-eletricas, instalacoes-hidraulicas, revestimento, pisos,
    esquadrias, pintura, acabamento, limpeza-entrega, outros",

  "confidence": number between 0 and 1,
  "notes": "string or null — anything unusual or noteworthy about this receipt",
  "raw_text": "string — full OCR text from the receipt for reference"
}

Important:
- All monetary values in BRL (R$). Do not include currency symbols in numbers.
- If a field is not visible or legible, use null.
- For Brazilian Nota Fiscal, extract CNPJ, series, and NF number.
- Translate item descriptions to English in description_en field.
- Be precise with quantities and unit prices.
- If the image is blurry or partially obscured, note this in the confidence score.
`;
```

#### Cloudflare Worker Implementation

```typescript
// /api/receipts/analyze — POST
// Receives: multipart/form-data with image file
// Returns: Gemini-extracted structured data

export async function analyzeReceipt(request: Request, env: Env) {
  const formData = await request.formData();
  const imageFile = formData.get('image') as File;
  const projectId = formData.get('project_id') as string;

  // 1. Upload original to Supabase Storage
  const imageBuffer = await imageFile.arrayBuffer();
  const storagePath = `receipts/${projectId}/${Date.now()}-${imageFile.name}`;
  const { data: uploadData } = await supabase.storage
    .from('receipts')
    .upload(storagePath, imageBuffer, {
      contentType: imageFile.type,
    });

  // 2. Convert to base64 for Gemini
  const base64Image = btoa(
    String.fromCharCode(...new Uint8Array(imageBuffer))
  );

  // 3. Call Gemini 3.1 Pro Vision
  const geminiResponse = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-pro-preview:generateContent?key=${env.GEMINI_API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          parts: [
            { text: RECEIPT_ANALYSIS_PROMPT },
            {
              inlineData: {
                mimeType: imageFile.type,
                data: base64Image,
              }
            }
          ]
        }],
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0.1,  // Low temp for accuracy
        }
      })
    }
  );

  const geminiData = await geminiResponse.json();
  const extractedData = JSON.parse(
    geminiData.candidates[0].content.parts[0].text
  );

  // 4. Return extracted data for user review
  return Response.json({
    success: true,
    receipt_image_url: uploadData.path,
    extracted: extractedData,
    status: 'needs_review'  // User must confirm before saving
  });
}
```

#### Fallback Strategy
- **Primary:** Gemini 3.1 Pro Preview (`gemini-3.1-pro-preview`)
- **Fallback:** Gemini 2.5 Flash (`gemini-2.5-flash`) — cheaper, faster, slightly less accurate
- **Error handling:** If both fail, save image and let user enter data manually
- **Rate limiting:** Max 30 receipt scans per day per user (adjustable)

#### Cost Estimation
- Gemini 3.1 Pro: ~$0.01-0.03 per receipt analysis
- At 10 receipts/day during active construction: ~$6-18/month
- Gemini 2.5 Flash fallback: ~60% cheaper

### 4.5 Media Notes (Audio, Video, Text, Photo)

#### Types

| Type | Capture Method | Storage | Max Size |
|---|---|---|---|
| **Audio** | MediaRecorder API (browser) | Supabase Storage | 10 min / 25 MB |
| **Video** | MediaRecorder API or file upload | Supabase Storage | 5 min / 100 MB |
| **Text** | Text input / rich text | Database (content field) | 10,000 chars |
| **Photo** | Camera or upload | Supabase Storage | 15 MB |

#### Features
- Record audio directly in the app (press and hold or toggle)
- Record video with front/back camera
- Attach notes to a specific phase, expense, or just to the project
- Tag notes for searchability
- GPS location auto-captured (if permission granted)
- Thumbnail generation for videos and photos
- Future: AI transcription of audio/video using Gemini

#### Audio Recording UI
```
┌────────────────────────────────┐
│  Recording... 00:45       │
│  [======------]  [Stop]   │
│                                │
│  Phase: [Fundação ▾]          │
│  Tags:  [obra] [lembrete]     │
│  Note:  [optional text...]     │
│                                │
│  [Cancel]          [Save Note] │
└────────────────────────────────┘
```

#### API Endpoints
```
GET    /api/projects/:id/notes              → List notes (filterable)
POST   /api/projects/:id/notes              → Create note (multipart for media)
GET    /api/projects/:id/notes/:nid         → Note detail
PATCH  /api/projects/:id/notes/:nid         → Update note
DELETE /api/projects/:id/notes/:nid         → Delete note
GET    /api/projects/:id/notes/:nid/media   → Stream media file
```

### 4.6 Budget Dashboard

#### Key Metrics (always visible)
- **Total Budget:** R$ 500,000.00
- **Total Spent:** R$ 187,340.00 (37.5%)
- **Remaining:** R$ 312,660.00
- **Projected Overage/Underage:** based on phase completion % vs spend %

#### Visualizations
1. **Progress bar** — overall budget consumption (green/yellow/red zones)
2. **Phase breakdown chart** — bar chart showing budget vs actual per phase
3. **Category pie chart** — where is the money going by category
4. **Monthly spend trend** — line chart of spending over time
5. **Top vendors** — who are you spending the most with
6. **Payment method breakdown** — Pix vs Cash vs Card, etc.

#### Budget Alerts
- Yellow alert (TriangleAlert icon): Phase spending > 80% of phase budget
- Red alert (CircleAlert icon): Phase spending > 100% of phase budget
- Weekly summary notification (optional)

#### API Endpoints
```
GET /api/projects/:id/dashboard
  → Returns: {
    total_budget, total_spent, total_remaining,
    by_phase: [...], by_category: [...],
    monthly_trend: [...], top_vendors: [...],
    alerts: [...]
  }

GET /api/projects/:id/reports/export?format=pdf|csv
  → Generate downloadable report
```

### 4.7 Internationalization (i18n)

#### Implementation: `react-i18next`

```
src/
  locales/
    pt-BR/
      common.json        — shared strings (buttons, labels, nav)
      expenses.json      — expense module strings
      dashboard.json     — dashboard strings
      receipts.json      — receipt scanner strings
      notes.json         — media notes strings
      phases.json        — construction phases
      categories.json    — expense categories
    en/
      common.json
      expenses.json
      dashboard.json
      receipts.json
      notes.json
      phases.json
      categories.json
```

#### Key Decisions
- **Default language:** PT-BR (primary users are Brazilian)
- **Language detection:** Browser language → user preference → PT-BR fallback
- **Database bilingual fields:** `name_pt` + `name_en` on phases, categories
- **Dynamic content:** Expense descriptions stay in original language (not translated)
- **Date formats:** PT-BR uses DD/MM/YYYY, EN uses MM/DD/YYYY
- **Currency:** Always BRL with R$ prefix, use `Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })`
- **Adding new languages:** Create new locale folder, add translations, register in i18n config. No code changes needed.

#### Example Translation File (pt-BR/common.json)
```json
{
  "app_name": "Control",
  "nav": {
    "dashboard": "Painel",
    "expenses": "Despesas",
    "scanner": "Escanear Nota",
    "notes": "Anotações",
    "settings": "Configurações"
  },
  "actions": {
    "save": "Salvar",
    "cancel": "Cancelar",
    "delete": "Excluir",
    "edit": "Editar",
    "add": "Adicionar",
    "search": "Buscar",
    "filter": "Filtrar",
    "export": "Exportar",
    "scan_receipt": "Escanear Nota Fiscal",
    "take_photo": "Tirar Foto",
    "record_audio": "Gravar Áudio",
    "record_video": "Gravar Vídeo"
  },
  "labels": {
    "amount": "Valor",
    "date": "Data",
    "description": "Descrição",
    "phase": "Fase da Obra",
    "category": "Categoria",
    "vendor": "Fornecedor",
    "payment_method": "Forma de Pagamento",
    "budget": "Orçamento",
    "spent": "Gasto",
    "remaining": "Restante"
  },
  "payment_methods": {
    "cash": "Dinheiro",
    "pix": "Pix",
    "credit_card": "Cartão de Crédito",
    "debit_card": "Cartão de Débito",
    "bank_transfer": "Transferência",
    "boleto": "Boleto",
    "other": "Outro"
  }
}
```

---

### 4.8 Workforce Management (Workers)

Workers are managed at the **account level**, not the project level. This means Flavio's list of pedreiros, eletricistas, and encanadores persists across all his projects. A worker can be assigned to multiple projects simultaneously.

**Key concepts:**
- **Worker profile:** Name, nickname, role (pedreiro, eletricista, etc.), phone/WhatsApp, CPF, Pix key, daily/hourly rate, specialties, photo
- **Account-level ownership:** Workers belong to the account owner (admin). Invited project members (editors) can see workers assigned to their projects but can't manage the global worker list unless they're admins
- **Project assignment:** Assign a worker to a project, optionally to a specific phase, with start/end dates
- **Status tracking:** Active, inactive, blocked

**Worker roles (common in Brazilian construction):**
- Pedreiro (Mason), Mestre de Obras (Foreman), Eletricista (Electrician), Encanador (Plumber), Pintor (Painter), Azulejista (Tile Setter), Serralheiro (Ironworker), Carpinteiro (Carpenter), Servente (Helper/Laborer), Gesseiro (Plasterer), Vidraceiro (Glazier), Marmorista (Stone/Marble), Paisagista (Landscaper), Arquiteto (Architect), Engenheiro (Engineer)

**API Endpoints:**
- `GET /api/workers` — list all workers for account owner
- `POST /api/workers` — create new worker
- `PATCH /api/workers/:id` — update worker
- `DELETE /api/workers/:id` — deactivate worker (soft delete)
- `POST /api/projects/:projectId/workers/:workerId/assign` — assign worker to project
- `DELETE /api/projects/:projectId/workers/:workerId/assign` — remove assignment
- `GET /api/projects/:projectId/workers` — list workers assigned to a project

### 4.9 Work Logs (Attendance & Hours)

Track which workers showed up each day, how many hours they worked, and what they were doing. Essential for calculating payments and knowing who was on site.

**Key concepts:**
- **Daily log:** One entry per worker per project per day
- **Status options:** Present (full day), half day, absent, holiday, rain day (dia de chuva — very common in Brazil, work stops but it's nobody's fault)
- **Rate tracking:** Records the rate applied that day (daily or hourly) and total pay, so even if the worker's rate changes later, historical logs are accurate
- **Phase association:** Link work to a specific construction phase for labor cost tracking per phase
- **Logged by:** Records which app user logged the entry (accountability)

**Quick log flow (mobile-optimized):**
1. Open project → "Today's Crew" screen
2. See all assigned workers with toggle (present/absent)
3. Tap worker to set: status, hours, phase, description
4. Bulk actions: mark all as present, set same phase for all

**API Endpoints:**
- `POST /api/projects/:projectId/work-logs` — log a day's work
- `GET /api/projects/:projectId/work-logs?date=YYYY-MM-DD` — get logs for a specific day
- `GET /api/projects/:projectId/work-logs?worker_id=X&start=&end=` — get logs for a worker in date range
- `PATCH /api/projects/:projectId/work-logs/:id` — update a log entry
- `GET /api/projects/:projectId/work-logs/summary?start=&end=` — payroll summary (total hours, total pay per worker)

**Integration with expenses:** Work logs can optionally auto-generate labor expenses (mão de obra) at the end of a pay period, linking to the "Mão de Obra" expense category.

### 4.10 Tasks & To-Dos (Schedule / Action Items)

A unified task system that covers everything that "needs to happen" on a project — deliveries, pickups, inspections, reminders, and milestones. This replaces the need for a separate calendar app.

**Task types:**
- **Task** — generic to-do ("Comprar mais 30 sacos de cimento")
- **Delivery** — material arriving ("Entrega de 3m³ de areia - Sexta 08h")
- **Pickup** — need to go get something ("Portas prontas - retirar na Leroy Merlin")
- **Inspection** — permit or compliance check ("Vistoria CREA - laudo estrutural")
- **Milestone** — key project date ("Conclusão da laje", "Entrega das chaves")
- **Reminder** — just a heads-up ("Renovar seguro da obra", "Ligar pro eletricista")

**Key features:**
- **Due date + optional time:** "Friday" or "Friday at 08:00"
- **Priority levels:** Low, normal, high, urgent
- **Assignment:** Assign to a project member (app user) or link to a worker
- **Phase link:** Associate with a construction phase
- **Vendor link:** Associate with a vendor (useful for deliveries)
- **Status flow:** Pending → In Progress → Completed / Cancelled / Overdue
- **Overdue detection:** Auto-mark tasks as overdue when due_date passes (cron or on-read)
- **Tags:** Custom labels for extra filtering

**Schedule view (the "agenda"):**
A calendar/agenda view showing everything happening on each day:
- Workers scheduled to be on site
- Tasks and to-dos due that day
- Deliveries expected
- Milestones
- Notes linked to that day

This is the "daily briefing" screen — open it in the morning and know exactly what's happening today.

**API Endpoints:**
- `POST /api/projects/:projectId/tasks` — create task
- `GET /api/projects/:projectId/tasks?status=&type=&due_start=&due_end=` — list tasks with filters
- `PATCH /api/projects/:projectId/tasks/:id` — update task
- `PATCH /api/projects/:projectId/tasks/:id/complete` — mark as completed
- `DELETE /api/projects/:projectId/tasks/:id` — delete task
- `GET /api/projects/:projectId/schedule?date=YYYY-MM-DD` — daily schedule (combines tasks + workers + deliveries)
- `GET /api/projects/:projectId/schedule?start=&end=` — date range schedule (week/month view)

---

## 5. UI / UX Design

### 5.1 Design Principles
- **Mobile-first:** Most use will be on a phone at the job site
- **Big tap targets:** Users will have dirty/gloved hands
- **High contrast:** Outdoor readability in bright sunlight
- **Minimal steps:** Log an expense in < 30 seconds
- **Bilingual everywhere:** Every screen respects language setting
- **No emojis in UI:** Use only `lucide-react` icons for a professional, consistent look

### 5.1.1 Icon Strategy

Use `lucide-react` (already available in the stack) for ALL icons. No emojis, no unicode symbols.

| Context | Icon | Lucide Name |
|---|---|---|
| Dashboard nav | bar chart | `LayoutDashboard` |
| Expenses nav | wallet | `Wallet` |
| Scanner nav | camera | `Camera` |
| Notes nav | mic | `Mic` |
| Settings nav | gear | `Settings` |
| Add new (FAB) | plus | `Plus` |
| Receipt attached | file-text | `FileText` |
| Audio note | mic | `Mic` |
| Video note | video | `Video` |
| Text note | file-text | `FileText` |
| Photo note | image | `Image` |
| Alert warning | triangle-alert | `TriangleAlert` |
| Alert critical | circle-alert | `CircleAlert` |
| Success | circle-check | `CircleCheck` |
| Search | search | `Search` |
| Filter | sliders-horizontal | `SlidersHorizontal` |
| Calendar/date | calendar | `Calendar` |
| Vendor/store | store | `Store` |
| Money/amount | banknote | `Banknote` |
| Back | arrow-left | `ArrowLeft` |
| Edit | pencil | `Pencil` |
| Delete | trash-2 | `Trash2` |
| Upload | upload | `Upload` |
| Download/export | download | `Download` |
| Play media | play | `Play` |
| Stop recording | square | `Square` |
| Pause | pause | `Pause` |
| GPS location | map-pin | `MapPin` |
| User/profile | user | `User` |
| Members/team | users | `Users` |
| Language | globe | `Globe` |
| Notifications | bell | `Bell` |
| Logout | log-out | `LogOut` |
| Phase/layers | layers | `Layers` |
| Category/tag | tag | `Tag` |
| Info | info | `Info` |
| AI badge | sparkles | `Sparkles` |
| Confidence high | shield-check | `ShieldCheck` |
| Pix payment | qr-code | `QrCode` |
| Cash payment | banknote | `Banknote` |
| Card payment | credit-card | `CreditCard` |
| Boleto | file-text | `FileText` |
| Worker/crew | hard-hat | `HardHat` |
| Worker present | circle-check-big | `CircleCheckBig` |
| Worker absent | circle-x | `CircleX` |
| Rain day | cloud-rain | `CloudRain` |
| Task/to-do | check-square | `CheckSquare` |
| Delivery | truck | `Truck` |
| Pickup | package | `Package` |
| Inspection | clipboard-check | `ClipboardCheck` |
| Milestone | flag | `Flag` |
| Reminder | alarm-clock | `AlarmClock` |
| Schedule/agenda | calendar-days | `CalendarDays` |
| Clock/hours | clock | `Clock` |
| Phone/WhatsApp | phone | `Phone` |
| Assign worker | user-plus | `UserPlus` |
| Priority urgent | alert-circle | `AlertCircle` |
| Overdue | timer-off | `TimerOff` |

### 5.2 Key Screens

#### Bottom Navigation (Mobile)

With workers, tasks, and schedule added, the nav is reorganized. Scanner and Notes move to a quick-action FAB (floating action button) since they're "create" actions, not browsing destinations.

```
┌──────┬──────┬──────┬──────┬──────┐
│DBoard│Wallet│ Cal  │ Hat  │ Menu │
│Painel│Gastos│Agenda│Equipe│ Mais │
└──────┴──────┴──────┴──────┴──────┘
  (LayoutDashboard, Wallet, CalendarDays, HardHat, Menu)

         ┌─────┐
         │  +  │   Floating Action Button (FAB)
         └─────┘   Quick add: Expense, Scan Receipt,
                    Task, Note, Log Attendance
```

**Tab 1 — Dashboard:** Budget overview, phase progress, alerts, recent expenses, today's summary
**Tab 2 — Expenses:** Expense list, filters, vendor tracking, reports
**Tab 3 — Schedule:** Calendar/agenda view — tasks, deliveries, milestones, who's on site today
**Tab 4 — Crew:** Worker roster, project assignments, daily attendance, payroll summary
**Tab 5 — More:** Notes, receipt scanner, settings, reports/export, phases, categories, members

**FAB (Floating Action Button):** Appears on all tabs. Tap to reveal radial menu:
- Add Expense (Banknote icon)
- Scan Receipt (Camera icon)
- Add Task (CheckSquare icon)
- Add Note (Mic icon)
- Log Attendance (HardHat icon)

#### Screen List

**Core:**
1. **Login / Register** — Clean, simple, language selector
2. **Project Selector** — If multiple projects, pick which one
3. **Dashboard** — Budget overview, charts, alerts, today's briefing

**Expenses:**
4. **Expense List** — Scrollable, filterable, searchable
5. **Add Expense** — Form with camera button for receipt scan
6. **Receipt Scanner** — Camera view → AI processing → review extracted data
7. **Expense Detail** — Full info + receipt image + linked notes
8. **Vendor List** — All suppliers with total spend
9. **Reports / Export** — PDF/CSV with date range filters

**Schedule:**
10. **Schedule - Day View** — Everything happening today: workers on site, tasks due, deliveries, milestones
11. **Schedule - Week View** — Week at a glance, drag-and-drop for rescheduling (future)
12. **Schedule - Month View** — Calendar grid with dots showing task density per day
13. **Task List** — All tasks filterable by type, status, phase, assignee
14. **Add/Edit Task** — Type selector (task/delivery/pickup/inspection/milestone/reminder), date, assignment, phase

**Crew:**
15. **Worker Roster** — All workers in your account, with status badges and role
16. **Add/Edit Worker** — Name, nickname, role, phone, rates, specialties, photo
17. **Worker Detail** — Profile, assigned projects, work history, total earnings
18. **Daily Attendance** — Today's crew: toggle present/absent for each worker, log hours
19. **Payroll Summary** — Date range: total days worked, hours, pay per worker

**Notes:**
20. **Media Notes List** — Timeline of audio/video/text/photo notes
21. **Add Note** — Record audio/video, type text, take photo

**Settings:**
22. **Phase Manager** — View/edit construction phases and budgets
23. **Settings** — Language, profile, project settings, notifications
24. **Invite Member** — Share project with brother or others

### 5.3 Receipt Scanner UX Flow

```
Step 1: Camera View
┌────────────────────────┐
│   ┌──────────────────┐ │
│   │                  │ │
│   │   Viewfinder  │ │
│   │                  │ │
│   │   [capture area] │ │
│   │                  │ │
│   └──────────────────┘ │
│                        │
│  Upload from gallery│
│       [Capture]     │
└────────────────────────┘

Step 2: Processing
┌────────────────────────┐
│                        │
│   🔄 Analyzing with AI │
│   "Lendo sua nota..."  │
│   ████████░░░  78%     │
│                        │
└────────────────────────┘

Step 3: Review & Confirm
┌────────────────────────┐
│ Dados Extraídos      │
│                        │
│ Loja: Leroy Merlin     │
│ Data: 15/02/2026       │
│ Total: R$ 1.945,00     │
│                        │
│ Itens:                 │
│ · 50x Cimento CP-II    │
│   R$ 38,90 = R$ 1.945  │
│                        │
│ Fase: [Fundação ▾]     │
│ Cat.: [Cimento ▾]      │
│ Pgto: [Pix ▾]         │
│                        │
│ Confidence: 95%   │
│                        │
│ [Editar]  [Confirmar]  │
└────────────────────────┘
```

---

## 6. API Design (Cloudflare Workers + Hono.js)

### 6.1 Project Structure

```
control/
├── apps/
│   ├── web/                          # React + Vite frontend
│   │   ├── src/
│   │   │   ├── components/
│   │   │   │   ├── ui/               # shadcn/ui components
│   │   │   │   ├── expenses/
│   │   │   │   ├── dashboard/
│   │   │   │   ├── scanner/
│   │   │   │   ├── notes/
│   │   │   │   └── layout/
│   │   │   ├── hooks/
│   │   │   ├── lib/
│   │   │   │   ├── supabase.ts       # Supabase client
│   │   │   │   ├── api.ts            # API client
│   │   │   │   └── i18n.ts           # i18n config
│   │   │   ├── locales/
│   │   │   │   ├── pt-BR/
│   │   │   │   └── en/
│   │   │   ├── pages/
│   │   │   ├── stores/               # Zustand stores
│   │   │   ├── types/
│   │   │   └── utils/
│   │   ├── public/
│   │   ├── index.html
│   │   ├── vite.config.ts
│   │   └── package.json
│   │
│   └── api/                          # Cloudflare Workers API
│       ├── src/
│       │   ├── index.ts              # Hono app entry
│       │   ├── middleware/
│       │   │   ├── auth.ts           # JWT verification
│       │   │   ├── cors.ts
│       │   │   └── rateLimit.ts
│       │   ├── routes/
│       │   │   ├── auth.ts
│       │   │   ├── projects.ts
│       │   │   ├── expenses.ts
│       │   │   ├── receipts.ts
│       │   │   ├── notes.ts
│       │   │   ├── dashboard.ts
│       │   │   ├── vendors.ts
│       │   │   ├── reports.ts
│       │   │   ├── workers.ts         # Worker CRUD (account-level)
│       │   │   ├── work-logs.ts       # Attendance & hours tracking
│       │   │   ├── tasks.ts           # Tasks / to-dos / deliveries
│       │   │   └── schedule.ts        # Unified schedule/agenda view
│       │   ├── services/
│       │   │   ├── gemini.ts         # Gemini API wrapper
│       │   │   ├── supabase.ts       # Supabase admin client
│       │   │   └── storage.ts        # File upload helpers
│       │   └── types/
│       ├── wrangler.toml
│       └── package.json
│
├── packages/
│   └── shared/                       # Shared types, utils
│       ├── types.ts
│       ├── constants.ts
│       └── validators.ts             # Zod schemas
│
├── supabase/
│   ├── migrations/                   # SQL migrations
│   │   ├── 001_initial_schema.sql
│   │   ├── 002_seed_phases.sql
│   │   ├── 003_seed_categories.sql
│   │   ├── 004_workers_and_assignments.sql
│   │   ├── 005_work_logs.sql
│   │   └── 006_tasks.sql
│   └── config.toml
│
├── package.json                      # Monorepo root (pnpm workspaces)
├── pnpm-workspace.yaml
├── turbo.json                        # Turborepo config (optional)
└── README.md
```

### 6.2 Hono.js API Example

```typescript
// apps/api/src/index.ts
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { authMiddleware } from './middleware/auth';
import { expensesRouter } from './routes/expenses';
import { receiptsRouter } from './routes/receipts';
import { notesRouter } from './routes/notes';
import { dashboardRouter } from './routes/dashboard';
import { projectsRouter } from './routes/projects';
import { workersRouter } from './routes/workers';
import { workLogsRouter } from './routes/work-logs';
import { tasksRouter } from './routes/tasks';
import { scheduleRouter } from './routes/schedule';

type Env = {
  SUPABASE_URL: string;
  SUPABASE_SERVICE_KEY: string;
  GEMINI_API_KEY: string;
  GEMINI_MODEL: string;         // "gemini-3.1-pro-preview"
  GEMINI_FALLBACK_MODEL: string; // "gemini-2.5-flash"
};

const app = new Hono<{ Bindings: Env }>();

// Global middleware
app.use('/*', cors({
  origin: ['https://control.build', 'http://localhost:5173'],
  credentials: true,
}));

// Public routes
app.route('/api/auth', authRouter);

// Protected routes (require valid JWT)
app.use('/api/*', authMiddleware);
app.route('/api/projects', projectsRouter);
app.route('/api/projects/:projectId/expenses', expensesRouter);
app.route('/api/projects/:projectId/receipts', receiptsRouter);
app.route('/api/projects/:projectId/notes', notesRouter);
app.route('/api/projects/:projectId/dashboard', dashboardRouter);
app.route('/api/projects/:projectId/tasks', tasksRouter);
app.route('/api/projects/:projectId/schedule', scheduleRouter);
app.route('/api/projects/:projectId/work-logs', workLogsRouter);
app.route('/api/projects/:projectId/workers', workersRouter);  // project-level worker views
app.route('/api/workers', workersRouter);                       // account-level worker CRUD

// Health check
app.get('/health', (c) => c.json({ status: 'ok', version: '1.0.0' }));

export default app;
```

### 6.3 Environment Variables (wrangler.toml)

```toml
name = "control-api"
main = "src/index.ts"
compatibility_date = "2026-02-01"

[vars]
GEMINI_MODEL = "gemini-3.1-pro-preview"
GEMINI_FALLBACK_MODEL = "gemini-2.5-flash"

# Secrets (set via wrangler secret put)
# SUPABASE_URL
# SUPABASE_SERVICE_KEY
# GEMINI_API_KEY
```

---

## 7. Development Phases & Roadmap

**Total: 20 weeks (5 months)**

### Phase 1: Foundation (Weeks 1-3)
- [ ] Monorepo setup (pnpm + Turborepo)
- [ ] Supabase project creation + schema migration (all tables including workers, tasks)
- [ ] Cloudflare Workers API skeleton (Hono.js)
- [ ] React + Vite frontend scaffold
- [ ] Supabase Auth integration (email/password + magic link)
- [ ] i18n setup (react-i18next with PT-BR + EN)
- [ ] Basic project CRUD
- [ ] Deploy frontend to Cloudflare Workers
- [ ] Deploy API to Cloudflare Workers

### Phase 2: Core Expense Tracking (Weeks 4-6)
- [ ] Expense CRUD (create, read, update, delete)
- [ ] Expense list with filters, search, pagination
- [ ] Construction phases management
- [ ] Expense categories management
- [ ] Vendor management
- [ ] Payment method selection (Pix, cash, card, boleto, etc.)
- [ ] Basic expense form (manual entry)

### Phase 3: AI Receipt Scanner (Weeks 7-9)
- [ ] Camera capture component (HTML5 MediaDevices)
- [ ] Image upload to Supabase Storage
- [ ] Gemini 3.1 Pro integration (Cloudflare Worker)
- [ ] Receipt analysis prompt engineering & testing
- [ ] Extracted data review UI
- [ ] Auto-fill expense form from AI data
- [ ] Fallback to Gemini 2.5 Flash
- [ ] Error handling for failed/low-confidence scans
- [ ] Brazilian Nota Fiscal specific parsing

### Phase 4: Dashboard & Reports (Weeks 10-11)
- [ ] Budget vs actual dashboard
- [ ] Phase breakdown visualization (recharts)
- [ ] Category pie chart
- [ ] Monthly spend trend line
- [ ] Top vendors ranking
- [ ] Budget alerts (yellow/red thresholds)
- [ ] PDF report generation
- [ ] CSV export

### Phase 5: Workforce Management (Weeks 12-14)
- [ ] Worker CRUD (account-level roster)
- [ ] Worker profile: name, nickname, role, phone, rates, specialties, photo
- [ ] Default worker roles (pedreiro, eletricista, etc.) with PT-BR/EN
- [ ] Assign workers to projects (with phase, dates)
- [ ] Worker roster screen per project
- [ ] Daily attendance logging ("Today's Crew")
- [ ] Work log CRUD (check-in, hours, status: present/absent/half/rain day)
- [ ] Payroll summary view (total days, hours, pay per worker in date range)
- [ ] Integration: auto-generate labor expenses from work logs (optional)

### Phase 6: Tasks & Schedule (Weeks 15-16)
- [ ] Task CRUD (title, type, due date, priority, assignment, phase link)
- [ ] Task types: task, delivery, pickup, inspection, milestone, reminder
- [ ] Task list screen with filters (type, status, phase, assignee)
- [ ] Day view schedule (daily briefing: workers + tasks + deliveries)
- [ ] Week view schedule (7-day agenda)
- [ ] Month view schedule (calendar grid with density dots)
- [ ] Overdue task detection and marking
- [ ] FAB (floating action button) for quick-add across all tabs

### Phase 7: Media Notes (Weeks 17-18)
- [ ] Audio recording (MediaRecorder API)
- [ ] Video recording
- [ ] Photo capture
- [ ] Text notes
- [ ] Notes list with media previews
- [ ] Attach notes to phases/expenses
- [ ] GPS location capture
- [ ] Storage management (Supabase Storage)

### Phase 8: Polish & Launch (Weeks 19-20)
- [ ] Updated bottom navigation (Dashboard, Expenses, Schedule, Crew, More)
- [ ] Mobile responsive refinement
- [ ] Error handling & loading states everywhere
- [ ] Onboarding flow for new users
- [ ] Share project invitation flow
- [ ] Performance optimization
- [ ] Security audit (RLS policies for all tables including workers, tasks)
- [ ] End-to-end testing
- [ ] Production deployment
- [ ] Dog-food with real construction project

### Future Phases (Prioritized Backlog)
- [ ] **P1: AI audio transcription** -- Gemini transcribes audio notes to searchable text
- [ ] **P2: WhatsApp integration** -- Forward receipt photos via WhatsApp to log expenses
- [ ] **P3: Nota Fiscal Eletronica** -- Auto-import from SEFAZ
- [ ] **P4: AI spending predictions** -- Predict budget overruns based on spend velocity
- [ ] **P5: Offline support** -- PWA + Service Worker + IndexedDB sync
- [ ] **P6: Photo timeline** -- Visual construction progress diary
- [ ] **P7: Spanish language** -- Expand to LATAM market
- [ ] **P8: Material price comparison** -- Compare vendor prices for common items
- [ ] **P9: Desktop/tablet optimized views** -- Extended dashboard for larger screens
- [ ] **P10: Worker mobile check-in** -- Workers self-check-in via QR code or GPS geofence
- [ ] **P11: Recurring tasks** -- Auto-create weekly/monthly tasks
- [ ] **P12: Worker contracts & documents** -- Store signed contracts, payment receipts

## 8. Security Considerations

### 8.1 Authentication
- Supabase Auth handles password hashing (bcrypt)
- JWT tokens with short expiry (1 hour) + refresh tokens
- Magic links expire after 5 minutes
- Rate limiting on auth endpoints (5 attempts per minute)

### 8.2 Authorization
- Row Level Security (RLS) on all tables
- Users can only access projects they own or are members of
- API middleware validates JWT + project membership on every request
- `viewer` role can read but not write

### 8.3 Data Protection
- All data in transit: HTTPS (Cloudflare enforced)
- Supabase data at rest: encrypted by default
- Receipt images: private Supabase Storage bucket (signed URLs)
- Gemini API calls: images sent over HTTPS, not stored by Google (verify ToS)
- No PII in logs

### 8.4 Input Validation
- Zod schemas for all API inputs (shared package)
- File upload limits: 15 MB images, 25 MB audio, 100 MB video
- Sanitize all user text inputs
- CNPJ validation for vendor records

---

## 9. Cost Estimation (Monthly)

| Service | Free Tier | Estimated Cost (Active Use) |
|---|---|---|
| **Cloudflare Workers** | 100k requests/day free | $0 (likely within free tier) |
| **Supabase** | 500 MB DB, 1 GB storage free | $0-25/month (Pro if needed: $25) |
| **Gemini 3.1 Pro** | Free tier available | $5-20/month (based on ~300 receipts/month) |
| **Domain** | — | $10-15/year |
| **Total MVP** | — | **$0-25/month** |

This is extremely cost-effective compared to $79-349/month for commercial solutions.

---

## 10. Technical Decisions Log

| Decision | Choice | Rationale |
|---|---|---|
| Monorepo | Yes (pnpm workspaces) | Share types between frontend and API |
| Frontend deploy | Cloudflare Workers | Flavio's preference, familiar platform |
| API framework | Hono.js | Lightweight, perfect for Workers, TypeScript native |
| Database | Supabase PostgreSQL | Managed, RLS built-in, realtime, generous free tier |
| File storage | Supabase Storage | Integrated with auth/RLS, simple API |
| AI Vision | Gemini 3.1 Pro Preview | Best-in-class vision, PT-BR native, structured output |
| AI Fallback | Gemini 2.5 Flash | Cheaper, faster, good enough for clear receipts |
| i18n | react-i18next | Industry standard, lazy loading, pluralization |
| UI Components | shadcn/ui + Tailwind | Consistent design, customizable, accessible |
| State management | Zustand + TanStack Query | Light, server-state focused, great for API-heavy app |
| Validation | Zod | Runtime validation, shared between frontend and API |
| Charts | Recharts | React-native, responsive, good for dashboards |

---

## 11. Decisions Log (Resolved)

| # | Question | Decision | Date |
|---|---|---|---|
| 1 | App name | **Control** — Universal English spelling, works bilingually ("controle" in PT-BR) | 2026-02-28 |
| 2 | Platform | **Web app** deployed to Cloudflare Workers (frontend + API). Online-first MVP. | 2026-02-28 |
| 3 | Target users | Start with Flavio & brother. Architecture flexible for future scaling. | 2026-02-28 |
| 4 | Tech stack | React + Vite (frontend), Cloudflare Workers + Hono.js (API), Supabase (DB/Auth/Storage) | 2026-02-28 |
| 5 | AI receipt scanning | **Gemini 3.1 Pro Preview** primary, **Gemini 2.5 Flash** fallback | 2026-02-28 |
| 6 | Auth | Supabase Auth — email/password + magic link | 2026-02-28 |
| 7 | Offline/PWA | **Deferred** — MVP is online-first. PWA + IndexedDB sync in backlog. | 2026-02-28 |
| 8 | Branding | "Control" in English spelling. Dark theme, amber/orange accent. | 2026-02-28 |
| 9 | Workers scope | **Account-level** -- workers belong to the admin account, not individual projects. Assigned to projects as needed. | 2026-03-01 |
| 10 | Tasks/Schedule | **Unified task system** -- covers deliveries, pickups, inspections, milestones, reminders in one table. Schedule view combines tasks + workers. | 2026-03-01 |
| 11 | Navigation | **5-tab + FAB** -- Dashboard, Expenses, Schedule, Crew, More. Floating Action Button for quick-add. Scanner/Notes move to FAB + More tab. | 2026-03-01 |
| 12 | Timeline | **20 weeks** (expanded from 16) -- added Workforce Management (Phase 5) and Tasks/Schedule (Phase 6). | 2026-03-01 |
| 13 | Icons | **lucide-react only** -- no emojis anywhere in UI. Full icon mapping in spec section 5.1.1. | 2026-03-01 |

## 12. Post-MVP Priority Backlog (Ordered)

| Priority | Feature | Effort | Impact | Notes |
|---|---|---|---|---|
| **P1** | AI audio transcription | Medium | High | Gemini natively supports audio — searchable notes |
| **P2** | WhatsApp receipt forwarding | High | High | WhatsApp Business API, huge UX win for job site |
| **P3** | Nota Fiscal Eletrônica (SEFAZ) | High | Medium | Auto-import NFe, eliminates scanning for e-invoices |
| **P4** | AI spending predictions | Medium | Medium | Predictive budget alerts based on spend velocity |
| **P5** | Offline PWA support | High | Medium | Service Worker + IndexedDB, sync on reconnect |
| **P6** | Photo timeline / progress diary | Low | Medium | Visual construction journal per phase |
| **P7** | Spanish language | Low | Low | i18n architecture already supports it |
| **P8** | Material price comparison | Medium | Low | Compare vendor prices for common items |
| **P9** | Desktop/tablet optimized views | Low | Low | Extended dashboard for larger screens |
| **P10** | Worker mobile check-in | Medium | Medium | Workers self-check-in via QR code or GPS geofence |
| **P11** | Recurring tasks | Low | Medium | Auto-create weekly/monthly tasks (e.g. "buy supplies every Monday") |
| **P12** | Worker contracts & documents | Medium | Medium | Store signed contracts, payment receipts per worker |

---

*Document generated: February 28, 2026*
*Last updated: March 1, 2026*
*Status: Spec v1.1 -- Added workforce management, tasks/schedule, updated navigation.*
