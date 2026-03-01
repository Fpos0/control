import { useState, useEffect } from "react";
import {
  LayoutDashboard, Wallet, Camera, Mic, Settings, Plus, FileText, Video,
  Image, TriangleAlert, CircleCheck, Search, SlidersHorizontal, Calendar,
  Store, Banknote, ArrowLeft, Pencil, Trash2, Upload, Download, Play, Square,
  Pause, MapPin, User, Users, Globe, Bell, LogOut, Layers, Tag, Info,
  Sparkles, ShieldCheck, QrCode, CreditCard, ChevronRight, X, HardHat,
  CircleCheckBig, CircleX, CalendarDays, ClipboardList, MoreHorizontal,
  Clock, Phone, ChevronLeft, CloudRain, CheckCircle2, AlertCircle, Package,
  Truck, Flag, BellRing
} from "lucide-react";

const T = {
  "pt-BR": {
    nav: { dashboard: "Painel", expenses: "Gastos", schedule: "Agenda", crew: "Equipe", more: "Mais" },
    dashboard: {
      greeting: "Ola", project: "Casa Nova - Vila Mariana", totalBudget: "Orcamento Total",
      spent: "Gasto", remaining: "Restante", phases: "Fases da Obra", recentExpenses: "Gastos Recentes",
      alerts: "Alertas", monthlyTrend: "Tendencia Mensal", viewAll: "Ver todos", todayCrew: "Equipe Hoje",
      todayTasks: "Tarefas Hoje", workers: "trabalhadores", onSite: "no local",
    },
    expenses: {
      title: "Despesas", search: "Buscar despesa...", addNew: "Nova Despesa", total: "Total",
    },
    scanner: {
      title: "Escanear Nota", subtitle: "Tire uma foto da nota fiscal ou faca upload",
      takePhoto: "Tirar Foto", processing: "Analisando com IA...", reading: "Lendo sua nota fiscal...",
      extracted: "Dados Extraidos", confidence: "Confianca IA", confirm: "Confirmar e Salvar",
      retake: "Nova Foto", store: "Loja", date: "Data", items: "Itens", total: "Total",
      phase: "Fase", category: "Categoria", payment: "Pagamento",
    },
    crew: {
      title: "Equipe", addWorker: "Novo Trabalhador", roster: "Plantel", todayAttendance: "Presenca Hoje",
      workers: "trabalhadores", assigned: "alocados", present: "Presente", absent: "Ausente",
      halfDay: "Meio Dia", rainDay: "Dia Chuva", markAll: "Marcar Todos Presente", saveDay: "Salvar Dia",
      payroll: "Folha Resumo", totalDays: "Total Dias", totalPay: "Total Pagar", rate: "Diaria",
      phone: "Telefone", specialties: "Especialidades", projects: "Projetos", workHistory: "Historico",
    },
    schedule: {
      title: "Agenda", today: "Hoje", week: "Semana", month: "Mes", addTask: "Nova Tarefa",
      noTasks: "Nenhuma tarefa para este dia", task: "Tarefa", delivery: "Entrega", pickup: "Retirada",
      inspection: "Vistoria", milestone: "Marco", reminder: "Lembrete", onSite: "No local hoje",
      due: "Vence", overdue: "Atrasado", pending: "Pendente", completed: "Concluido",
    },
    more: {
      title: "Mais", scanner: "Escanear Nota", notes: "Anotacoes", settings: "Configuracoes",
      reports: "Relatorios", vendors: "Fornecedores", phases: "Fases", categories: "Categorias",
      export: "Exportar", about: "Sobre", logout: "Sair", language: "Idioma",
    },
    common: { save: "Salvar", cancel: "Cancelar", delete: "Excluir", edit: "Editar", back: "Voltar" },
  },
  en: {
    nav: { dashboard: "Dashboard", expenses: "Expenses", schedule: "Schedule", crew: "Crew", more: "More" },
    dashboard: {
      greeting: "Hello", project: "New House - Vila Mariana", totalBudget: "Total Budget",
      spent: "Spent", remaining: "Remaining", phases: "Construction Phases", recentExpenses: "Recent Expenses",
      alerts: "Alerts", monthlyTrend: "Monthly Trend", viewAll: "View all", todayCrew: "Crew Today",
      todayTasks: "Today's Tasks", workers: "workers", onSite: "on site",
    },
    expenses: {
      title: "Expenses", search: "Search expenses...", addNew: "New Expense", total: "Total",
    },
    scanner: {
      title: "Scan Receipt", subtitle: "Take a photo of the receipt or upload a file",
      takePhoto: "Take Photo", processing: "Analyzing with AI...", reading: "Reading your receipt...",
      extracted: "Extracted Data", confidence: "AI Confidence", confirm: "Confirm & Save",
      retake: "New Photo", store: "Store", date: "Date", items: "Items", total: "Total",
      phase: "Phase", category: "Category", payment: "Payment",
    },
    crew: {
      title: "Crew", addWorker: "New Worker", roster: "Roster", todayAttendance: "Today's Attendance",
      workers: "workers", assigned: "assigned", present: "Present", absent: "Absent",
      halfDay: "Half Day", rainDay: "Rain Day", markAll: "Mark All Present", saveDay: "Save Day",
      payroll: "Payroll Summary", totalDays: "Total Days", totalPay: "Total Pay", rate: "Daily Rate",
      phone: "Phone", specialties: "Specialties", projects: "Projects", workHistory: "History",
    },
    schedule: {
      title: "Schedule", today: "Today", week: "Week", month: "Month", addTask: "New Task",
      noTasks: "No tasks for this day", task: "Task", delivery: "Delivery", pickup: "Pickup",
      inspection: "Inspection", milestone: "Milestone", reminder: "Reminder", onSite: "On site today",
      due: "Due", overdue: "Overdue", pending: "Pending", completed: "Completed",
    },
    more: {
      title: "More", scanner: "Scan Receipt", notes: "Notes", settings: "Settings",
      reports: "Reports", vendors: "Vendors", phases: "Phases", categories: "Categories",
      export: "Export", about: "About", logout: "Log Out", language: "Language",
    },
    common: { save: "Save", cancel: "Cancel", delete: "Delete", edit: "Edit", back: "Back" },
  },
};

const phases = [
  { slug: "fundacao", pt: "Fundacao", en: "Foundation", budget: 40000, spent: 38200, pct: 95.5, color: "#ef4444" },
  { slug: "estrutura", pt: "Estrutura", en: "Structure", budget: 100000, spent: 72000, pct: 72, color: "#f59e0b" },
  { slug: "alvenaria", pt: "Alvenaria", en: "Masonry", budget: 55000, spent: 41300, pct: 75, color: "#f59e0b" },
  { slug: "cobertura", pt: "Cobertura", en: "Roofing", budget: 35000, spent: 12800, pct: 36.6, color: "#22c55e" },
  { slug: "eletrica", pt: "Eletrica", en: "Electrical", budget: 30000, spent: 8200, pct: 27.3, color: "#22c55e" },
  { slug: "hidraulica", pt: "Hidraulica", en: "Plumbing", budget: 28000, spent: 5400, pct: 19.3, color: "#22c55e" },
];

const expensesData = [
  { id: 1, desc: "Cimento CP-II 50kg x50", amount: 1945, date: "2026-02-27", vendor: "Leroy Merlin", phase: "estrutura", method: "pix", hasReceipt: true },
  { id: 2, desc: "Vergalhao CA-50 3/8\" x200", amount: 3200, date: "2026-02-26", vendor: "Gerdau", phase: "estrutura", method: "boleto", hasReceipt: true },
  { id: 3, desc: "Mao de obra - Pedreiro (semana)", amount: 2800, date: "2026-02-24", vendor: "Joao Pedreiro", phase: "alvenaria", method: "pix", hasReceipt: false },
  { id: 4, desc: "Tijolos ceramicos 9x14x19 x2000", amount: 1600, date: "2026-02-23", vendor: "Ceramica SP", phase: "alvenaria", method: "cash", hasReceipt: true },
  { id: 5, desc: "Areia media - 3m3", amount: 450, date: "2026-02-22", vendor: "Areial Paulista", phase: "estrutura", method: "pix", hasReceipt: true },
];

const workersData = [
  { id: 1, name: "Joao da Silva", nickname: "Joaozinho", role_pt: "Pedreiro", role_en: "Mason", phone: "(11) 98765-4321", rate: 250, status: "present", specialties: ["alvenaria", "reboco"], projects: 2 },
  { id: 2, name: "Carlos Souza", nickname: "Carlao", role_pt: "Eletricista", role_en: "Electrician", phone: "(11) 91234-5678", rate: 300, status: "present", specialties: ["eletrica", "quadros"], projects: 1 },
  { id: 3, name: "Pedro Santos", nickname: "Pedrinho", role_pt: "Encanador", role_en: "Plumber", phone: "(11) 99876-5432", rate: 280, status: "absent", specialties: ["hidraulica", "esgoto"], projects: 1 },
  { id: 4, name: "Antonio Lima", nickname: "Toninho", role_pt: "Servente", role_en: "Helper", phone: "(11) 97654-3210", rate: 150, status: "present", specialties: ["geral"], projects: 2 },
  { id: 5, name: "Roberto Ferreira", nickname: "Beto", role_pt: "Pedreiro", role_en: "Mason", phone: "(11) 93456-7890", rate: 250, status: "half_day", specialties: ["alvenaria", "contrapiso"], projects: 1 },
  { id: 6, name: "Marcos Oliveira", nickname: "Marquinhos", role_pt: "Pintor", role_en: "Painter", phone: "(11) 92345-6789", rate: 200, status: "rain_day", specialties: ["pintura"], projects: 0 },
];

const tasksData = [
  { id: 1, title: "Portas prontas - retirar na loja", type: "pickup", due: "2026-02-28", time: "14:00", priority: "high", status: "pending", phase: "esquadrias", vendor: "Leroy Merlin" },
  { id: 2, title: "Entrega de 3m3 de brita", type: "delivery", due: "2026-02-28", time: "08:00", priority: "normal", status: "completed", phase: "estrutura", vendor: "Areial Paulista" },
  { id: 3, title: "Verificar nivel da laje", type: "task", due: "2026-02-28", priority: "urgent", status: "pending", phase: "estrutura", worker: "Joaozinho" },
  { id: 4, title: "Vistoria eletrica - CREA", type: "inspection", due: "2026-03-02", time: "10:00", priority: "high", status: "pending", phase: "eletrica" },
  { id: 5, title: "Comprar 500 tijolos", type: "task", due: "2026-03-01", priority: "normal", status: "pending", phase: "alvenaria" },
  { id: 6, title: "Marco: Alvenaria 2o andar completa", type: "milestone", due: "2026-03-05", priority: "high", status: "pending", phase: "alvenaria" },
  { id: 7, title: "Ligar para eletricista confirmar", type: "reminder", due: "2026-02-28", priority: "low", status: "pending" },
];

const formatBRL = (v) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v);
const MiniBar = ({ pct, color }) => (
  <div className="w-full h-2 rounded-full bg-slate-700/50 overflow-hidden">
    <div className="h-full rounded-full transition-all duration-700" style={{ width: `${Math.min(pct, 100)}%`, backgroundColor: color }} />
  </div>
);
const PaymentIcon = ({ method, size = 14 }) => {
  if (method === "pix") return <QrCode size={size} />;
  if (method === "credit_card" || method === "debit_card") return <CreditCard size={size} />;
  if (method === "boleto") return <FileText size={size} />;
  return <Banknote size={size} />;
};
const TaskTypeIcon = ({ type, size = 16 }) => {
  const m = { delivery: Truck, pickup: Package, inspection: Search, milestone: Flag, reminder: BellRing, task: ClipboardList };
  const I = m[type] || ClipboardList;
  return <I size={size} />;
};
const TaskTypeColor = (type) => {
  const m = { delivery: "text-blue-400 bg-blue-500/15", pickup: "text-violet-400 bg-violet-500/15", inspection: "text-red-400 bg-red-500/15", milestone: "text-amber-400 bg-amber-500/15", reminder: "text-slate-400 bg-slate-500/15", task: "text-emerald-400 bg-emerald-500/15" };
  return m[type] || m.task;
};
const StatusIcon = ({ status, size = 16 }) => {
  if (status === "present") return <CircleCheckBig size={size} className="text-emerald-400" />;
  if (status === "absent") return <CircleX size={size} className="text-red-400" />;
  if (status === "half_day") return <Clock size={size} className="text-amber-400" />;
  if (status === "rain_day") return <CloudRain size={size} className="text-blue-400" />;
  return <CircleCheckBig size={size} className="text-slate-500" />;
};
const StatusLabel = (status, lang) => {
  const labels = {
    present: lang === "pt-BR" ? "Presente" : "Present",
    absent: lang === "pt-BR" ? "Ausente" : "Absent",
    half_day: lang === "pt-BR" ? "Meio Dia" : "Half Day",
    rain_day: lang === "pt-BR" ? "Chuva" : "Rain",
  };
  return labels[status] || status;
};
const Card = ({ children, className = "" }) => (
  <div className={`rounded-xl p-4 ${className}`} style={{ background: "rgba(30,41,59,0.6)", border: "1px solid rgba(148,163,184,0.08)" }}>{children}</div>
);

function DashboardScreen({ t, lang }) {
  const totalBudget = 500000, totalSpent = 177900, remaining = totalBudget - totalSpent;
  const pct = ((totalSpent / totalBudget) * 100).toFixed(1);
  const presentWorkers = workersData.filter((w) => w.status === "present").length;
  const todayTasks = tasksData.filter((t) => t.due === "2026-02-28" && t.status === "pending");

  return (
    <div className="pb-24 px-4 pt-4 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-slate-400 text-sm">{t.dashboard.greeting}, Flavio</p>
          <h1 className="text-xl font-bold text-white">{t.dashboard.project}</h1>
        </div>
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-sm font-bold text-slate-900">F</div>
      </div>

      {/* Budget Overview */}
      <div className="rounded-2xl p-5 space-y-4" style={{ background: "linear-gradient(135deg, #1e293b 0%, #0f172a 100%)", border: "1px solid rgba(148,163,184,0.1)" }}>
        <div className="flex items-center justify-between">
          <span className="text-slate-400 text-xs uppercase tracking-wider">{t.dashboard.totalBudget}</span>
          <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 font-medium">{pct}%</span>
        </div>
        <p className="text-3xl font-bold text-white tracking-tight">{formatBRL(totalBudget)}</p>
        <div className="w-full h-3 rounded-full bg-slate-700/60 overflow-hidden">
          <div className="h-full rounded-full" style={{ width: `${pct}%`, background: "linear-gradient(90deg, #22c55e 0%, #f59e0b 70%, #ef4444 100%)" }} />
        </div>
        <div className="flex justify-between text-sm">
          <div><p className="text-slate-500 text-xs">{t.dashboard.spent}</p><p className="text-white font-semibold">{formatBRL(totalSpent)}</p></div>
          <div className="text-right"><p className="text-slate-500 text-xs">{t.dashboard.remaining}</p><p className="text-emerald-400 font-semibold">{formatBRL(remaining)}</p></div>
        </div>
      </div>

      {/* Alert */}
      <div className="rounded-xl p-3 flex items-start gap-2.5" style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)" }}>
        <TriangleAlert size={16} className="text-red-400 mt-0.5 shrink-0" />
        <p className="text-red-200/80 text-xs">
          {lang === "pt-BR" ? "Fundacao ultrapassou 95% do orcamento (R$ 38.200 / R$ 40.000)" : "Foundation exceeded 95% of budget (R$ 38,200 / R$ 40,000)"}
        </p>
      </div>

      {/* Today's Crew + Tasks row */}
      <div className="grid grid-cols-2 gap-3">
        <Card>
          <div className="flex items-center gap-2 mb-2"><HardHat size={16} className="text-amber-400" /><span className="text-slate-400 text-xs">{t.dashboard.todayCrew}</span></div>
          <p className="text-2xl font-bold text-white">{presentWorkers}<span className="text-sm text-slate-500 font-normal">/{workersData.length}</span></p>
          <p className="text-xs text-slate-500">{t.dashboard.onSite}</p>
        </Card>
        <Card>
          <div className="flex items-center gap-2 mb-2"><ClipboardList size={16} className="text-amber-400" /><span className="text-slate-400 text-xs">{t.dashboard.todayTasks}</span></div>
          <p className="text-2xl font-bold text-white">{todayTasks.length}</p>
          <p className="text-xs text-slate-500">{t.schedule.pending}</p>
        </Card>
      </div>

      {/* Phases */}
      <div>
        <h2 className="text-white font-semibold mb-3">{t.dashboard.phases}</h2>
        <div className="space-y-2.5">
          {phases.map((p) => (
            <Card key={p.slug} className="!p-3 space-y-1.5">
              <div className="flex justify-between items-center">
                <span className="text-white text-sm font-medium">{lang === "pt-BR" ? p.pt : p.en}</span>
                <span className="text-xs font-mono" style={{ color: p.color }}>{p.pct}%</span>
              </div>
              <MiniBar pct={p.pct} color={p.color} />
              <div className="flex justify-between text-xs text-slate-500"><span>{formatBRL(p.spent)}</span><span>{formatBRL(p.budget)}</span></div>
            </Card>
          ))}
        </div>
      </div>

      {/* Recent Expenses */}
      <div>
        <h2 className="text-white font-semibold mb-3">{t.dashboard.recentExpenses}</h2>
        <div className="space-y-2">
          {expensesData.slice(0, 3).map((e) => (
            <Card key={e.id} className="!p-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-slate-700/80 flex items-center justify-center text-slate-300">
                  {e.hasReceipt ? <FileText size={16} /> : <Banknote size={16} />}
                </div>
                <div><p className="text-white text-sm font-medium truncate" style={{ maxWidth: 160 }}>{e.desc}</p><p className="text-slate-500 text-xs">{e.vendor}</p></div>
              </div>
              <span className="text-white font-semibold text-sm">{formatBRL(e.amount)}</span>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}

function ExpensesScreen({ t, lang }) {
  const [filter, setFilter] = useState("all");
  const paymentLabel = (m) => ({ pix: "Pix", cash: lang === "pt-BR" ? "Dinheiro" : "Cash", boleto: "Boleto", credit_card: lang === "pt-BR" ? "Cartao" : "Card", debit_card: lang === "pt-BR" ? "Cartao" : "Card" }[m] || m);
  return (
    <div className="pb-24 px-4 pt-4 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-white">{t.expenses.title}</h1>
        <button className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-900 flex items-center gap-1.5" style={{ background: "linear-gradient(135deg, #f59e0b, #d97706)" }}>
          <Plus size={14} strokeWidth={2.5} /> {t.expenses.addNew}
        </button>
      </div>
      <div className="relative">
        <input type="text" placeholder={t.expenses.search} className="w-full rounded-xl py-3 px-4 pl-10 text-sm bg-slate-800/80 border border-slate-700/50 text-white placeholder-slate-500 outline-none focus:border-amber-500/50" />
        <Search size={16} className="absolute left-3.5 top-3.5 text-slate-500" />
      </div>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {[{ key: "all", pt: "Todos", en: "All" }, { key: "estrutura", pt: "Estrutura", en: "Structure" }, { key: "alvenaria", pt: "Alvenaria", en: "Masonry" }, { key: "eletrica", pt: "Eletrica", en: "Electrical" }].map((f) => (
          <button key={f.key} onClick={() => setFilter(f.key)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap ${filter === f.key ? "bg-amber-500/20 text-amber-400 border border-amber-500/30" : "bg-slate-800/50 text-slate-400 border border-slate-700/30"}`}>
            {lang === "pt-BR" ? f.pt : f.en}
          </button>
        ))}
      </div>
      <div className="space-y-2">
        {expensesData.filter((e) => filter === "all" || e.phase === filter).map((e) => (
          <Card key={e.id} className="space-y-2">
            <div className="flex justify-between items-start">
              <div className="flex-1 min-w-0"><p className="text-white text-sm font-medium">{e.desc}</p><p className="text-slate-500 text-xs mt-0.5">{e.vendor} · {new Date(e.date).toLocaleDateString(lang === "pt-BR" ? "pt-BR" : "en-US")}</p></div>
              <span className="text-white font-bold text-sm ml-3">{formatBRL(e.amount)}</span>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-700/80 text-slate-300 flex items-center gap-1"><Layers size={10} />{phases.find((p) => p.slug === e.phase)?.[lang === "pt-BR" ? "pt" : "en"]}</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-700/80 text-slate-300 flex items-center gap-1"><PaymentIcon method={e.method} size={10} />{paymentLabel(e.method)}</span>
              {e.hasReceipt && <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center gap-1"><FileText size={10} />{lang === "pt-BR" ? "Nota" : "Receipt"}</span>}
            </div>
          </Card>
        ))}
      </div>
      <Card className="flex justify-between items-center !bg-slate-800/80">
        <span className="text-slate-400 text-sm font-medium">{t.expenses.total} ({expensesData.length})</span>
        <span className="text-white font-bold text-lg">{formatBRL(expensesData.reduce((s, e) => s + e.amount, 0))}</span>
      </Card>
    </div>
  );
}

function ScheduleScreen({ t, lang }) {
  const [view, setView] = useState("today");
  const [selectedDate] = useState(new Date("2026-02-28"));
  const dayTasks = tasksData.filter((tk) => tk.due === "2026-02-28");
  const presentWorkers = workersData.filter((w) => w.status === "present" || w.status === "half_day");
  const dateStr = selectedDate.toLocaleDateString(lang === "pt-BR" ? "pt-BR" : "en-US", { weekday: "long", day: "numeric", month: "long" });

  return (
    <div className="pb-24 px-4 pt-4 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-white">{t.schedule.title}</h1>
        <button className="px-3 py-2 rounded-xl text-sm font-semibold text-slate-900 flex items-center gap-1.5" style={{ background: "linear-gradient(135deg, #f59e0b, #d97706)" }}>
          <Plus size={14} strokeWidth={2.5} /> {t.schedule.addTask}
        </button>
      </div>

      {/* View Toggle */}
      <div className="flex gap-1 bg-slate-800/60 rounded-xl p-1">
        {["today", "week", "month"].map((v) => (
          <button key={v} onClick={() => setView(v)}
            className={`flex-1 py-2 rounded-lg text-xs font-medium transition-all ${view === v ? "bg-amber-500/20 text-amber-400" : "text-slate-500"}`}>
            {t.schedule[v === "today" ? "today" : v === "week" ? "week" : "month"]}
          </button>
        ))}
      </div>

      {/* Date Header */}
      <div className="flex items-center justify-between">
        <button className="text-slate-500"><ChevronLeft size={20} /></button>
        <div className="text-center">
          <p className="text-white font-semibold text-sm capitalize">{dateStr}</p>
          <p className="text-slate-500 text-xs">{dayTasks.length} {lang === "pt-BR" ? "itens" : "items"} · {presentWorkers.length} {t.schedule.onSite}</p>
        </div>
        <button className="text-slate-500"><ChevronRight size={20} /></button>
      </div>

      {/* Workers on site today */}
      <Card className="!p-3">
        <div className="flex items-center gap-2 mb-2"><HardHat size={14} className="text-amber-400" /><span className="text-xs text-slate-400 font-medium">{t.schedule.onSite}</span></div>
        <div className="flex gap-2 flex-wrap">
          {presentWorkers.map((w) => (
            <span key={w.id} className="text-[11px] px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/15 flex items-center gap-1.5">
              <StatusIcon status={w.status} size={10} /> {w.nickname}
            </span>
          ))}
        </div>
      </Card>

      {/* Timeline */}
      <div className="space-y-2.5">
        {dayTasks.sort((a, b) => (a.time || "99:99").localeCompare(b.time || "99:99")).map((tk) => {
          const colors = TaskTypeColor(tk.type);
          const isCompleted = tk.status === "completed";
          return (
            <Card key={tk.id} className={`!p-3.5 ${isCompleted ? "opacity-60" : ""}`}>
              <div className="flex items-start gap-3">
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${colors}`}>
                  <TaskTypeIcon type={tk.type} size={16} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className={`text-sm font-medium ${isCompleted ? "text-slate-500 line-through" : "text-white"}`}>{tk.title}</p>
                    {tk.priority === "urgent" && <span className="text-[9px] px-1.5 py-0.5 rounded bg-red-500/15 text-red-400 shrink-0 border border-red-500/20">!</span>}
                    {tk.priority === "high" && <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-400 shrink-0 border border-amber-500/20">!!</span>}
                  </div>
                  <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                    {tk.time && <span className="text-[10px] text-slate-400 flex items-center gap-1"><Clock size={10} /> {tk.time}</span>}
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${colors}`}>
                      {t.schedule[tk.type] || tk.type}
                    </span>
                    {tk.phase && <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-slate-700/60 text-slate-400"><Layers size={9} className="inline mr-0.5" />{tk.phase}</span>}
                    {tk.vendor && <span className="text-[10px] text-slate-500"><Store size={9} className="inline mr-0.5" />{tk.vendor}</span>}
                    {tk.worker && <span className="text-[10px] text-slate-500"><HardHat size={9} className="inline mr-0.5" />{tk.worker}</span>}
                  </div>
                </div>
                {isCompleted ? <CircleCheck size={18} className="text-emerald-500 shrink-0 mt-0.5" /> : <div className="w-5 h-5 rounded-full border-2 border-slate-600 shrink-0 mt-0.5" />}
              </div>
            </Card>
          );
        })}
      </div>

      {/* Upcoming */}
      <div>
        <p className="text-slate-500 text-xs uppercase tracking-wider mb-2">{lang === "pt-BR" ? "Proximos dias" : "Upcoming"}</p>
        {tasksData.filter((tk) => tk.due > "2026-02-28").slice(0, 3).map((tk) => {
          const colors = TaskTypeColor(tk.type);
          return (
            <Card key={tk.id} className="!p-3 mb-2">
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${colors}`}><TaskTypeIcon type={tk.type} size={14} /></div>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-medium truncate">{tk.title}</p>
                  <p className="text-slate-500 text-xs">{new Date(tk.due).toLocaleDateString(lang === "pt-BR" ? "pt-BR" : "en-US", { weekday: "short", day: "numeric", month: "short" })} {tk.time ? `· ${tk.time}` : ""}</p>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function CrewScreen({ t, lang }) {
  const [tab, setTab] = useState("attendance");
  const [statuses, setStatuses] = useState(() => Object.fromEntries(workersData.map((w) => [w.id, w.status])));
  const statusOptions = ["present", "absent", "half_day", "rain_day"];
  const cycleStatus = (id) => {
    setStatuses((s) => {
      const idx = statusOptions.indexOf(s[id]);
      return { ...s, [id]: statusOptions[(idx + 1) % statusOptions.length] };
    });
  };

  return (
    <div className="pb-24 px-4 pt-4 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-white">{t.crew.title}</h1>
        <button className="px-3 py-2 rounded-xl text-sm font-semibold text-slate-900 flex items-center gap-1.5" style={{ background: "linear-gradient(135deg, #f59e0b, #d97706)" }}>
          <Plus size={14} strokeWidth={2.5} /> {t.crew.addWorker}
        </button>
      </div>

      <div className="flex gap-1 bg-slate-800/60 rounded-xl p-1">
        {["attendance", "roster", "payroll"].map((v) => (
          <button key={v} onClick={() => setTab(v)}
            className={`flex-1 py-2 rounded-lg text-xs font-medium transition-all ${tab === v ? "bg-amber-500/20 text-amber-400" : "text-slate-500"}`}>
            {v === "attendance" ? t.crew.todayAttendance : v === "roster" ? t.crew.roster : t.crew.payroll}
          </button>
        ))}
      </div>

      {/* Attendance View */}
      {tab === "attendance" && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-slate-400 text-sm">{workersData.length} {t.crew.workers} · {Object.values(statuses).filter((s) => s === "present").length} {t.crew.present.toLowerCase()}</p>
            <button onClick={() => setStatuses((s) => Object.fromEntries(Object.keys(s).map((k) => [k, "present"])))}
              className="text-xs text-amber-400 px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/20">
              {t.crew.markAll}
            </button>
          </div>
          {workersData.map((w) => {
            const st = statuses[w.id];
            return (
              <Card key={w.id} className="!p-3.5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center">
                    <HardHat size={18} className="text-slate-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm font-medium">{w.nickname || w.name}</p>
                    <p className="text-slate-500 text-xs">{lang === "pt-BR" ? w.role_pt : w.role_en} · {formatBRL(w.rate)}/dia</p>
                  </div>
                  <button onClick={() => cycleStatus(w.id)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                      st === "present" ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/20" :
                      st === "absent" ? "bg-red-500/15 text-red-400 border-red-500/20" :
                      st === "half_day" ? "bg-amber-500/15 text-amber-400 border-amber-500/20" :
                      "bg-blue-500/15 text-blue-400 border-blue-500/20"
                    }`}>
                    <StatusIcon status={st} size={14} /> {StatusLabel(st, lang)}
                  </button>
                </div>
              </Card>
            );
          })}
          <button className="w-full py-3 rounded-xl font-bold text-slate-900 text-sm" style={{ background: "linear-gradient(135deg, #f59e0b, #d97706)" }}>
            {t.crew.saveDay}
          </button>
        </div>
      )}

      {/* Roster View */}
      {tab === "roster" && (
        <div className="space-y-2.5">
          {workersData.map((w) => (
            <Card key={w.id} className="!p-3.5">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-slate-700 flex items-center justify-center">
                  <HardHat size={20} className="text-slate-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-white text-sm font-semibold">{w.name}</p>
                    {w.nickname && <span className="text-slate-500 text-xs">"{w.nickname}"</span>}
                  </div>
                  <p className="text-slate-400 text-xs mt-0.5">{lang === "pt-BR" ? w.role_pt : w.role_en}</p>
                  <div className="flex items-center gap-3 mt-1.5">
                    <span className="text-[10px] text-slate-500 flex items-center gap-1"><Phone size={9} />{w.phone}</span>
                    <span className="text-[10px] text-slate-500 flex items-center gap-1"><Banknote size={9} />{formatBRL(w.rate)}/dia</span>
                    <span className="text-[10px] text-slate-500 flex items-center gap-1"><Layers size={9} />{w.projects} {lang === "pt-BR" ? "proj" : "proj"}</span>
                  </div>
                  <div className="flex gap-1.5 mt-1.5">
                    {w.specialties.map((s) => <span key={s} className="text-[9px] px-1.5 py-0.5 rounded bg-slate-700/80 text-slate-400">{s}</span>)}
                  </div>
                </div>
                <ChevronRight size={16} className="text-slate-600 shrink-0" />
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Payroll View */}
      {tab === "payroll" && (
        <div className="space-y-3">
          <Card className="!p-3 flex items-center justify-between !bg-slate-800/80">
            <div><p className="text-slate-500 text-xs">{lang === "pt-BR" ? "Periodo" : "Period"}</p><p className="text-white text-sm font-medium">01/02 - 28/02/2026</p></div>
            <SlidersHorizontal size={16} className="text-slate-500" />
          </Card>
          {workersData.filter((w) => w.projects > 0).map((w) => {
            const days = Math.floor(Math.random() * 12) + 8;
            const total = days * w.rate;
            return (
              <Card key={w.id} className="!p-3.5">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <HardHat size={16} className="text-slate-400" />
                    <span className="text-white text-sm font-medium">{w.nickname || w.name}</span>
                  </div>
                  <span className="text-amber-400 font-bold text-sm">{formatBRL(total)}</span>
                </div>
                <div className="flex items-center gap-4 text-xs text-slate-500">
                  <span>{days} {lang === "pt-BR" ? "dias" : "days"}</span>
                  <span>{formatBRL(w.rate)}/{lang === "pt-BR" ? "dia" : "day"}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-700/60">{lang === "pt-BR" ? w.role_pt : w.role_en}</span>
                </div>
              </Card>
            );
          })}
          <Card className="!p-4 !bg-slate-800/80">
            <div className="flex justify-between items-center">
              <span className="text-slate-400 font-medium text-sm">{t.crew.totalPay}</span>
              <span className="text-white font-bold text-xl">{formatBRL(workersData.filter((w) => w.projects > 0).reduce((s, w) => s + (Math.floor(Math.random() * 12 + 8)) * w.rate, 0))}</span>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

function MoreScreen({ t, lang, onNav, onLangChange }) {
  const sections = [
    { items: [
      { Icon: Camera, label: t.more.scanner, key: "scanner", color: "text-amber-400" },
      { Icon: Mic, label: t.more.notes, key: "notes", color: "text-violet-400" },
      { Icon: Download, label: t.more.reports, key: "reports", color: "text-blue-400" },
    ]},
    { items: [
      { Icon: Store, label: t.more.vendors, color: "text-slate-400" },
      { Icon: Layers, label: t.more.phases, color: "text-slate-400" },
      { Icon: Tag, label: t.more.categories, color: "text-slate-400" },
    ]},
    { items: [
      { Icon: Globe, label: `${t.more.language}: ${lang === "pt-BR" ? "PT-BR" : "English"}`, action: onLangChange, color: "text-slate-400" },
      { Icon: User, label: lang === "pt-BR" ? "Perfil" : "Profile", color: "text-slate-400" },
      { Icon: Bell, label: lang === "pt-BR" ? "Notificacoes" : "Notifications", color: "text-slate-400" },
      { Icon: Users, label: lang === "pt-BR" ? "Membros" : "Members", color: "text-slate-400" },
    ]},
    { items: [
      { Icon: Info, label: t.more.about, sub: "v1.0.0", color: "text-slate-400" },
      { Icon: LogOut, label: t.more.logout, color: "text-red-400", danger: true },
    ]},
  ];
  return (
    <div className="pb-24 px-4 pt-4 space-y-4">
      <h1 className="text-xl font-bold text-white">{t.more.title}</h1>
      <div className="rounded-2xl p-4 flex items-center gap-4" style={{ background: "rgba(30,41,59,0.8)", border: "1px solid rgba(148,163,184,0.1)" }}>
        <div className="w-14 h-14 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-xl font-bold text-slate-900">F</div>
        <div><p className="text-white font-semibold">Flavio</p><p className="text-slate-400 text-sm">flavio@mapmatix.com</p></div>
      </div>
      {sections.map((section, si) => (
        <div key={si} className="rounded-2xl overflow-hidden" style={{ background: "rgba(30,41,59,0.6)", border: "1px solid rgba(148,163,184,0.08)" }}>
          {section.items.map((item, ii) => (
            <button key={ii} onClick={item.action || (() => item.key && onNav(item.key))}
              className={`w-full px-4 py-3.5 flex items-center gap-3 text-left hover:bg-white/[0.02] ${ii < section.items.length - 1 ? "border-b border-slate-700/30" : ""}`}>
              <item.Icon size={18} className={item.color} />
              <span className={`text-sm font-medium flex-1 ${item.danger ? "text-red-400" : "text-white"}`}>{item.label}</span>
              {item.sub && <span className="text-slate-500 text-xs">{item.sub}</span>}
              <ChevronRight size={14} className="text-slate-600" />
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}

function ScannerScreen({ t, lang }) {
  const [step, setStep] = useState("camera");
  const [progress, setProgress] = useState(0);
  useEffect(() => { if (step === "processing") { const i = setInterval(() => setProgress((p) => { if (p >= 100) { clearInterval(i); setTimeout(() => setStep("review"), 400); return 100; } return p + 2; }), 60); return () => clearInterval(i); } }, [step]);

  if (step === "camera") return (
    <div className="pb-24 px-4 pt-4 space-y-4">
      <h1 className="text-xl font-bold text-white">{t.scanner.title}</h1>
      <p className="text-slate-400 text-sm">{t.scanner.subtitle}</p>
      <div className="rounded-2xl overflow-hidden relative" style={{ background: "#000", height: 340, border: "1px solid rgba(148,163,184,0.1)" }}>
        <div className="absolute inset-0 flex items-center justify-center">
          <div style={{ width: "85%", height: "75%", border: "2px dashed rgba(245,158,11,0.5)", borderRadius: 16, position: "relative" }}>
            {[["-top-1 -left-1", "border-t-2 border-l-2 rounded-tl-lg"], ["-top-1 -right-1", "border-t-2 border-r-2 rounded-tr-lg"], ["-bottom-1 -left-1", "border-b-2 border-l-2 rounded-bl-lg"], ["-bottom-1 -right-1", "border-b-2 border-r-2 rounded-br-lg"]].map(([pos, cls], i) => (
              <div key={i} className={`absolute ${pos} w-6 h-6 ${cls} border-amber-400`} />
            ))}
            <div className="absolute inset-0 flex items-center justify-center"><span className="text-slate-600 text-sm">{lang === "pt-BR" ? "Posicione a nota aqui" : "Position receipt here"}</span></div>
          </div>
        </div>
      </div>
      <div className="flex gap-3">
        <button onClick={() => { setStep("processing"); setProgress(0); }} className="flex-1 py-3.5 rounded-xl font-bold text-slate-900 text-sm flex items-center justify-center gap-2" style={{ background: "linear-gradient(135deg, #f59e0b, #d97706)" }}>
          <Camera size={16} /> {t.scanner.takePhoto}
        </button>
        <button onClick={() => { setStep("processing"); setProgress(0); }} className="py-3.5 px-5 rounded-xl text-slate-300 border border-slate-700/50 bg-slate-800/50"><Upload size={18} /></button>
      </div>
    </div>
  );

  if (step === "processing") return (
    <div className="pb-24 px-4 pt-4 flex flex-col items-center justify-center" style={{ minHeight: "70vh" }}>
      <div className="relative w-24 h-24 mb-6">
        <div className="absolute inset-0 rounded-full border-4 border-slate-700/50" />
        <svg className="absolute inset-0 w-24 h-24 -rotate-90"><circle cx="48" cy="48" r="44" fill="none" stroke="#f59e0b" strokeWidth="4" strokeDasharray={`${(progress / 100) * 276.5} 276.5`} strokeLinecap="round" /></svg>
        <div className="absolute inset-0 flex items-center justify-center"><span className="text-amber-400 font-bold text-lg">{progress}%</span></div>
      </div>
      <h2 className="text-white font-bold text-lg mb-1">{t.scanner.processing}</h2>
      <p className="text-slate-400 text-sm">{t.scanner.reading}</p>
      <div className="mt-6 space-y-2 w-full max-w-xs">
        {[{ label: "OCR", threshold: 20 }, { label: lang === "pt-BR" ? "Extraindo dados" : "Extracting", threshold: 50 }, { label: lang === "pt-BR" ? "Categorizando" : "Categorizing", threshold: 80 }].map((s, i) => (
          <div key={i} className="flex items-center gap-3">
            {progress >= s.threshold ? <CircleCheck size={16} className="text-emerald-400" /> : <div className="w-4 h-4 rounded-full border border-slate-600" />}
            <span className={`text-sm ${progress >= s.threshold ? "text-slate-300" : "text-slate-600"}`}>{s.label}</span>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="pb-24 px-4 pt-4 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-white">{t.scanner.extracted}</h1>
        <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 flex items-center gap-1.5"><ShieldCheck size={12} /> 96%</span>
      </div>
      <div className="rounded-2xl overflow-hidden" style={{ background: "rgba(30,41,59,0.8)", border: "1px solid rgba(148,163,184,0.1)" }}>
        <div className="h-28 bg-gradient-to-br from-slate-700 to-slate-800 flex items-center justify-center"><FileText size={36} className="text-slate-500" /></div>
      </div>
      <Card className="space-y-3">
        {[{ Icon: Store, label: t.scanner.store, value: "Leroy Merlin - Marginal Tiete" }, { Icon: Calendar, label: t.scanner.date, value: "27/02/2026 - 14:32" }, { Icon: Banknote, label: t.scanner.total, value: "R$ 1.945,00", highlight: true }].map((f, i) => (
          <div key={i} className="flex items-center gap-3"><f.Icon size={16} className={f.highlight ? "text-amber-400" : "text-slate-400"} /><div className="flex-1"><p className="text-slate-500 text-[10px]">{f.label}</p><p className={`text-sm font-medium ${f.highlight ? "text-amber-400 font-bold" : "text-white"}`}>{f.value}</p></div></div>
        ))}
        <div className="border-t border-slate-700/50 pt-3"><p className="text-slate-500 text-xs mb-1">{t.scanner.items}</p><div className="flex justify-between"><div><p className="text-white text-sm">Cimento CP-II 50kg</p><p className="text-slate-500 text-xs">50 un x R$ 38,90</p></div><span className="text-white font-medium text-sm">R$ 1.945,00</span></div></div>
      </Card>
      {[{ label: t.scanner.phase, value: lang === "pt-BR" ? "Estrutura" : "Structure" }, { label: t.scanner.category, value: lang === "pt-BR" ? "Cimento e Concreto" : "Cement & Concrete" }, { label: t.scanner.payment, value: "Pix" }].map((f, i) => (
        <Card key={i} className="!p-3 flex items-center justify-between">
          <div><p className="text-slate-500 text-[10px]">{f.label}</p><p className="text-white text-sm font-medium">{f.value}</p></div>
          <div className="flex items-center gap-2"><span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-400 flex items-center gap-1"><Sparkles size={10} /> AI</span><ChevronRight size={14} className="text-slate-500" /></div>
        </Card>
      ))}
      <div className="flex gap-3">
        <button onClick={() => setStep("camera")} className="flex-1 py-3 rounded-xl font-medium text-sm text-slate-300 border border-slate-700/50 bg-slate-800/50 flex items-center justify-center gap-2"><Camera size={14} /> {t.scanner.retake}</button>
        <button className="flex-1 py-3 rounded-xl font-bold text-slate-900 text-sm flex items-center justify-center gap-2" style={{ background: "linear-gradient(135deg, #f59e0b, #d97706)" }}><CircleCheck size={14} /> {t.scanner.confirm}</button>
      </div>
    </div>
  );
}

export default function ControlApp() {
  const [screen, setScreen] = useState("dashboard");
  const [lang, setLang] = useState("pt-BR");
  const t = T[lang];
  const navItems = [
    { key: "dashboard", Icon: LayoutDashboard, label: t.nav.dashboard },
    { key: "expenses", Icon: Wallet, label: t.nav.expenses },
    { key: "schedule", Icon: CalendarDays, label: t.nav.schedule },
    { key: "crew", Icon: HardHat, label: t.nav.crew },
    { key: "more", Icon: MoreHorizontal, label: t.nav.more },
  ];

  const renderScreen = () => {
    switch (screen) {
      case "dashboard": return <DashboardScreen t={t} lang={lang} />;
      case "expenses": return <ExpensesScreen t={t} lang={lang} />;
      case "schedule": return <ScheduleScreen t={t} lang={lang} />;
      case "crew": return <CrewScreen t={t} lang={lang} />;
      case "scanner": return <ScannerScreen t={t} lang={lang} />;
      case "more": return <MoreScreen t={t} lang={lang} onNav={setScreen} onLangChange={() => setLang(lang === "pt-BR" ? "en" : "pt-BR")} />;
      default: return null;
    }
  };

  return (
    <div className="min-h-screen flex items-start justify-center p-2 sm:p-4" style={{ background: "#0a0f1a" }}>
      <div className="w-full max-w-sm relative overflow-hidden" style={{ background: "#0f172a", borderRadius: 28, minHeight: "92vh", maxHeight: "92vh", border: "1px solid rgba(148,163,184,0.1)", boxShadow: "0 25px 50px -12px rgba(0,0,0,0.5)" }}>
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3" style={{ background: "rgba(15,23,42,0.95)", borderBottom: "1px solid rgba(148,163,184,0.06)" }}>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md flex items-center justify-center text-xs font-black text-slate-900" style={{ background: "linear-gradient(135deg, #f59e0b, #d97706)" }}>C</div>
            <span className="text-white font-bold text-sm tracking-wide">CONTROL</span>
          </div>
          <button onClick={() => setLang(lang === "pt-BR" ? "en" : "pt-BR")} className="px-2 py-0.5 rounded-md text-[10px] font-bold text-amber-400 bg-amber-500/10 border border-amber-500/20 flex items-center gap-1">
            <Globe size={10} /> {lang === "pt-BR" ? "PT" : "EN"}
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto" style={{ height: "calc(92vh - 52px - 64px)" }}>{renderScreen()}</div>

        {/* Bottom Nav */}
        <div className="absolute bottom-0 left-0 right-0 flex items-stretch justify-around" style={{ background: "rgba(15,23,42,0.97)", borderTop: "1px solid rgba(148,163,184,0.08)", height: 64, backdropFilter: "blur(20px)" }}>
          {navItems.map((item) => (
            <button key={item.key} onClick={() => setScreen(item.key)}
              className={`flex-1 flex flex-col items-center justify-center gap-0.5 transition-all relative ${screen === item.key ? "text-amber-400" : "text-slate-500"}`}>
              <item.Icon size={20} className={screen === item.key ? "scale-110" : ""} />
              <span className="text-[10px] font-medium">{item.label}</span>
              {screen === item.key && <div className="absolute top-0 w-8 h-0.5 rounded-full bg-amber-400" />}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
