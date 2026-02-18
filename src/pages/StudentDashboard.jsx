import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileText, BookOpen, Calendar, Bell, Search,
  Clock, Star, ChevronRight, Download, Eye, BookMarked,
  Award, Target, Zap, BarChart3, CheckCircle2, Circle,
  Settings, LogOut, Home, GraduationCap, Layers
} from "lucide-react";

// --- Mock Data ---
const recentPapers = [
  { id: 1, title: "Advanced Calculus – 2023", subject: "Mathematics", year: 2023, views: 1240, saved: true, color: "#6366f1" },
  { id: 2, title: "Organic Chemistry Final", subject: "Chemistry", year: 2023, views: 980, saved: false, color: "#ec4899" },
  { id: 3, title: "Data Structures & Algorithms", subject: "Computer Science", year: 2022, views: 2100, saved: true, color: "#14b8a6" },
  { id: 4, title: "Macroeconomics – Semester 4", subject: "Economics", year: 2022, views: 760, saved: false, color: "#f59e0b" },
];

const upcomingExams = [
  { id: 1, name: "Physics Mid-Term", date: "Feb 24, 2026", daysLeft: 6, color: "#6366f1" },
  { id: 2, name: "English Literature", date: "Mar 2, 2026", daysLeft: 12, color: "#ec4899" },
  { id: 3, name: "Statistics", date: "Mar 10, 2026", daysLeft: 20, color: "#14b8a6" },
];

const todos = [
  { id: 1, text: "Revise Calculus Chapter 7", done: true },
  { id: 2, text: "Download Chemistry paper", done: false },
  { id: 3, text: "Practice DSA problems", done: false },
  { id: 4, text: "Read Economics notes", done: true },
];

const subjects = [
  { name: "Math", progress: 78, color: "#6366f1" },
  { name: "Physics", progress: 55, color: "#ec4899" },
  { name: "Chemistry", progress: 90, color: "#14b8a6" },
  { name: "CS", progress: 65, color: "#f59e0b" },
];

const navItems = [
  { icon: Home, label: "Home" },
  { icon: FileText, label: "My Papers" },
  { icon: BookOpen, label: "Browse" },
  { icon: Calendar, label: "Schedule" },
  { icon: GraduationCap, label: "Grades" },
  { icon: Settings, label: "Settings" },
];

// --- Sub-components ---
const StatCard = ({ icon: Icon, label, value, sub, color, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 24 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay, duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
    className="relative overflow-hidden rounded-2xl p-5 border"
    style={{ background: `${color}12`, borderColor: `${color}30` }}
  >
    <div className="absolute -top-4 -right-4 w-20 h-20 rounded-full opacity-10" style={{ background: color }} />
    <div className="flex items-start justify-between">
      <div>
        <p className="text-xs font-medium tracking-widest uppercase" style={{ color: `${color}cc` }}>{label}</p>
        <p className="mt-1 text-3xl font-black text-white">{value}</p>
        <p className="mt-1 text-xs text-gray-500">{sub}</p>
      </div>
      <div className="p-2.5 rounded-xl" style={{ background: `${color}22` }}>
        <Icon size={20} style={{ color }} />
      </div>
    </div>
  </motion.div>
);

const PaperCard = ({ paper, delay }) => {
  const [saved, setSaved] = useState(paper.saved);
  return (
    <motion.div
      initial={{ opacity: 0, x: -16 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay, duration: 0.4 }}
      whileHover={{ x: 4 }}
      className="flex items-center gap-4 p-4 rounded-xl border border-white/5 bg-white/[0.03] hover:bg-white/[0.06] transition-colors cursor-pointer group"
    >
      <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: `${paper.color}22` }}>
        <FileText size={18} style={{ color: paper.color }} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-white truncate">{paper.title}</p>
        <p className="text-xs text-gray-500 mt-0.5">{paper.subject} · {paper.year}</p>
      </div>
      <div className="flex items-center gap-3 shrink-0">
        <div className="flex items-center gap-1 text-xs text-gray-600">
          <Eye size={12} />
          <span>{paper.views.toLocaleString()}</span>
        </div>
        <button onClick={() => setSaved(!saved)} className="opacity-0 group-hover:opacity-100 transition-opacity">
          <Star size={16} fill={saved ? "#f59e0b" : "none"} color={saved ? "#f59e0b" : "#6b7280"} />
        </button>
        <button className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 transition-colors">
          <Download size={13} className="text-gray-400" />
        </button>
      </div>
    </motion.div>
  );
};

const TodoItem = ({ todo, onToggle }) => (
  <motion.div
    layout
    className="flex items-center gap-3 py-2.5 cursor-pointer group"
    onClick={() => onToggle(todo.id)}
  >
    {todo.done
      ? <CheckCircle2 size={18} className="text-emerald-400 shrink-0" />
      : <Circle size={18} className="text-gray-600 group-hover:text-gray-400 transition-colors shrink-0" />}
    <span className={`text-sm transition-all ${todo.done ? "line-through text-gray-600" : "text-gray-300"}`}>
      {todo.text}
    </span>
  </motion.div>
);

// --- Mini Calendar ---
const MiniCalendar = ({ events }) => {
  const today = new Date(2026, 1, 18); // Feb 18, 2026
  const [current, setCurrent] = useState(new Date(2026, 1, 1));

  const year = current.getFullYear();
  const month = current.getMonth();
  const monthName = current.toLocaleString("default", { month: "long" });
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const eventDays = new Set(
    events
      .filter(e => {
        const d = new Date(e.rawDate);
        return d.getMonth() === month && d.getFullYear() === year;
      })
      .map(e => new Date(e.rawDate).getDate())
  );

  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const isToday = (d) => d === today.getDate() && month === today.getMonth() && year === today.getFullYear();

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => setCurrent(new Date(year, month - 1, 1))}
          className="w-6 h-6 rounded-lg bg-white/[0.05] hover:bg-white/10 flex items-center justify-center text-gray-400 hover:text-white transition-all text-xs"
        >‹</button>
        <span className="text-sm font-bold text-white">{monthName} {year}</span>
        <button
          onClick={() => setCurrent(new Date(year, month + 1, 1))}
          className="w-6 h-6 rounded-lg bg-white/[0.05] hover:bg-white/10 flex items-center justify-center text-gray-400 hover:text-white transition-all text-xs"
        >›</button>
      </div>

      {/* Day labels */}
      <div className="grid grid-cols-7 mb-1">
        {["Su","Mo","Tu","We","Th","Fr","Sa"].map(d => (
          <div key={d} className="text-center text-[10px] text-gray-600 font-medium py-1">{d}</div>
        ))}
      </div>

      {/* Days grid */}
      <div className="grid grid-cols-7 gap-y-1">
        {cells.map((d, i) => {
          if (!d) return <div key={`e-${i}`} />;
          const hasEvent = eventDays.has(d);
          const isTd = isToday(d);
          return (
            <div key={d} className="flex flex-col items-center">
              <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-medium transition-all cursor-pointer
                ${isTd ? "bg-indigo-500 text-white font-bold" : "text-gray-400 hover:bg-white/[0.07] hover:text-white"}`}>
                {d}
              </div>
              {hasEvent && (
                <div className="w-1 h-1 rounded-full mt-0.5" style={{ background: isTd ? "#fff" : "#ec4899" }} />
              )}
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-1.5 mt-3 pt-3 border-t border-white/[0.05]">
        <div className="w-1.5 h-1.5 rounded-full bg-pink-500" />
        <span className="text-[10px] text-gray-600">Exam scheduled</span>
      </div>
    </div>
  );
};

// events with rawDate for calendar
const calendarEvents = [
  { rawDate: "2026-02-24", name: "Physics Mid-Term" },
  { rawDate: "2026-03-02", name: "English Literature" },
  { rawDate: "2026-03-10", name: "Statistics" },
];

// --- Main Dashboard ---
const StudentDashboard = () => {
  const [todoList, setTodoList] = useState(todos);
  const [activeNav, setActiveNav] = useState(0);
  const [searchOpen, setSearchOpen] = useState(false);
  const [newTask, setNewTask] = useState("");
  const userName = "Aryan";

  const toggleTodo = (id) => setTodoList(prev => prev.map(t => t.id === id ? { ...t, done: !t.done } : t));
  const deleteTodo = (id) => setTodoList(prev => prev.filter(t => t.id !== id));
  const addTodo = () => {
    if (!newTask.trim()) return;
    setTodoList(prev => [...prev, { id: Date.now(), text: newTask.trim(), done: false }]);
    setNewTask("");
  };
  const doneTodos = todoList.filter(t => t.done).length;

  return (
    <div className="min-h-screen bg-[#060818] flex" style={{ fontFamily: "'DM Sans', sans-serif" }}>

      {/* Ambient Background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full opacity-[0.07]" style={{ background: "radial-gradient(circle, #6366f1, transparent 70%)" }} />
        <div className="absolute bottom-[-10%] right-[-5%] w-[500px] h-[500px] rounded-full opacity-[0.05]" style={{ background: "radial-gradient(circle, #ec4899, transparent 70%)" }} />
        <div className="absolute top-[40%] right-[20%] w-[300px] h-[300px] rounded-full opacity-[0.04]" style={{ background: "radial-gradient(circle, #14b8a6, transparent 70%)" }} />
      </div>

      {/* Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 min-h-screen border-r border-white/[0.06] bg-white/[0.015] backdrop-blur-xl fixed top-0 left-0 z-20">
        <div className="p-6 border-b border-white/[0.06]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <GraduationCap size={18} className="text-white" />
            </div>
            <div>
              <p className="text-sm font-bold text-white tracking-tight">EduPapers</p>
              <p className="text-[10px] text-gray-500 tracking-widest uppercase">Student Portal</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item, i) => (
            <button
              key={i}
              onClick={() => setActiveNav(i)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                activeNav === i
                  ? "bg-indigo-500/15 text-indigo-400 border border-indigo-500/20"
                  : "text-gray-500 hover:text-gray-300 hover:bg-white/[0.04]"
              }`}
            >
              <item.icon size={17} />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-white/[0.06]">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.04]">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-pink-500 flex items-center justify-center text-xs font-bold text-white">
              {userName[0]}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-white truncate">{userName} Gantayat</p>
              <p className="text-[10px] text-gray-500 truncate">BCA 3rd Year</p>
            </div>
            <LogOut size={14} className="text-gray-600 hover:text-gray-400 cursor-pointer" />
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 lg:ml-64 p-6 lg:p-8 relative z-10">

        {/* Top Bar */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-8"
        >
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs text-gray-500 tracking-widest uppercase font-medium">Live Dashboard</span>
            </div>
            <h1 className="text-2xl lg:text-3xl font-black text-white">
              Good morning, <span className="bg-gradient-to-r from-indigo-400 to-pink-400 bg-clip-text text-transparent">{userName} 👋</span>
            </h1>
            <p className="text-gray-500 text-sm mt-0.5">Wednesday, 18 Feb 2026 · Semester 6 Active</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSearchOpen(!searchOpen)}
              className="p-2.5 rounded-xl border border-white/10 bg-white/[0.03] text-gray-400 hover:text-white hover:bg-white/[0.07] transition-all"
            >
              <Search size={18} />
            </button>
            <button className="relative p-2.5 rounded-xl border border-white/10 bg-white/[0.03] text-gray-400 hover:text-white hover:bg-white/[0.07] transition-all">
              <Bell size={18} />
              <span className="absolute top-2 right-2 w-1.5 h-1.5 bg-pink-500 rounded-full" />
            </button>
          </div>
        </motion.div>

        <AnimatePresence>
          {searchOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-6 overflow-hidden"
            >
              <div className="relative">
                <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                <input
                  autoFocus
                  type="text"
                  placeholder="Search papers, subjects, years..."
                  className="w-full pl-10 pr-4 py-3 bg-white/[0.05] border border-white/10 rounded-xl text-sm text-gray-200 placeholder-gray-600 focus:outline-none focus:border-indigo-500/50 focus:bg-white/[0.07] transition-all"
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard icon={FileText} label="Saved Papers" value="34" sub="+3 this week" color="#6366f1" delay={0.05} />
          <StatCard icon={Eye} label="Papers Viewed" value="128" sub="Last 30 days" color="#ec4899" delay={0.1} />
          <StatCard icon={Award} label="Subjects" value="6" sub="Active courses" color="#14b8a6" delay={0.15} />
          <StatCard icon={Target} label="Exam Readiness" value="72%" sub="Keep it up!" color="#f59e0b" delay={0.2} />
        </div>

        {/* Middle Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">

          {/* Recent Papers */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="lg:col-span-2 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-6"
          >
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-base font-bold text-white">Recent Papers</h2>
                <p className="text-xs text-gray-500 mt-0.5">Your last accessed papers</p>
              </div>
              <button className="flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 font-medium transition-colors">
                View all <ChevronRight size={14} />
              </button>
            </div>
            <div className="space-y-2">
              {recentPapers.map((paper, i) => (
                <PaperCard key={paper.id} paper={paper} delay={0.3 + i * 0.05} />
              ))}
            </div>
          </motion.div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Subject Progress */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-6"
            >
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-base font-bold text-white">Subject Progress</h2>
                <BarChart3 size={16} className="text-gray-600" />
              </div>
              <div className="space-y-4">
                {subjects.map((s, i) => (
                  <motion.div key={s.name} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35 + i * 0.05 }}>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="text-gray-400 font-medium">{s.name}</span>
                      <span className="font-bold" style={{ color: s.color }}>{s.progress}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${s.progress}%` }}
                        transition={{ delay: 0.5 + i * 0.08, duration: 0.8, ease: [0.23, 1, 0.32, 1] }}
                        className="h-full rounded-full"
                        style={{ background: `linear-gradient(90deg, ${s.color}88, ${s.color})` }}
                      />
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Todos Enhanced */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-6"
            >
              <div className="flex items-center justify-between mb-1">
                <h2 className="text-base font-bold text-white">Today's Tasks</h2>
                <span className="text-xs text-gray-500">{doneTodos}/{todoList.length} done</span>
              </div>
              <div className="h-1 rounded-full bg-white/[0.05] mb-4 overflow-hidden">
                <motion.div
                  animate={{ width: `${todoList.length ? (doneTodos / todoList.length) * 100 : 0}%` }}
                  transition={{ duration: 0.5 }}
                  className="h-full rounded-full bg-emerald-500"
                />
              </div>
              <div className="flex gap-2 mb-3">
                <input
                  type="text"
                  value={newTask}
                  onChange={e => setNewTask(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && addTodo()}
                  placeholder="Add a task..."
                  className="flex-1 px-3 py-2 rounded-lg bg-white/[0.05] border border-white/[0.07] text-xs text-gray-200 placeholder-gray-600 focus:outline-none focus:border-indigo-500/40 transition-all"
                />
                <button
                  onClick={addTodo}
                  className="px-3 py-2 rounded-lg bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-500/30 text-indigo-400 text-xs font-bold transition-all"
                >+ Add</button>
              </div>
              <div className="divide-y divide-white/[0.04] max-h-48 overflow-y-auto">
                <AnimatePresence>
                  {todoList.map(todo => (
                    <motion.div
                      key={todo.id}
                      layout
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="flex items-center gap-3 py-2.5 group"
                    >
                      <button onClick={() => toggleTodo(todo.id)} className="shrink-0">
                        {todo.done
                          ? <CheckCircle2 size={17} className="text-emerald-400" />
                          : <Circle size={17} className="text-gray-600 group-hover:text-gray-400 transition-colors" />}
                      </button>
                      <span className={`flex-1 text-sm transition-all ${todo.done ? "line-through text-gray-600" : "text-gray-300"}`}>
                        {todo.text}
                      </span>
                      <button
                        onClick={() => deleteTodo(todo.id)}
                        className="opacity-0 group-hover:opacity-100 text-gray-700 hover:text-red-400 transition-all text-xs"
                      >✕</button>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Upcoming Exams */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
          className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-6"
        >
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-base font-bold text-white">Upcoming Exams</h2>
              <p className="text-xs text-gray-500 mt-0.5">Plan your preparation early</p>
            </div>
            <Zap size={16} className="text-yellow-500" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {upcomingExams.map((exam, i) => (
              <motion.div
                key={exam.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.5 + i * 0.07 }}
                whileHover={{ y: -3 }}
                className="relative overflow-hidden rounded-xl p-4 border cursor-pointer"
                style={{ background: `${exam.color}0d`, borderColor: `${exam.color}25` }}
              >
                <div className="absolute top-0 right-0 w-16 h-16 rounded-full -translate-y-1/2 translate-x-1/2 opacity-20" style={{ background: exam.color }} />
                <p className="text-xs font-medium text-gray-400 mb-1 uppercase tracking-wider">Exam</p>
                <p className="text-sm font-bold text-white mb-3">{exam.name}</p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs text-gray-500">
                    <Calendar size={12} />
                    {exam.date}
                  </div>
                  <div className="px-2 py-0.5 rounded-full text-xs font-bold" style={{ background: `${exam.color}22`, color: exam.color }}>
                    {exam.daysLeft}d left
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Bottom Row: Calendar + Full Todo */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">

          {/* Mini Calendar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.55 }}
            className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base font-bold text-white">Calendar</h2>
                <p className="text-xs text-gray-500 mt-0.5">Exams &amp; events at a glance</p>
              </div>
              <Calendar size={16} className="text-indigo-400" />
            </div>
            <MiniCalendar events={calendarEvents} />
            <div className="mt-4 space-y-2">
              {calendarEvents.map((ev, i) => (
                <div key={i} className="flex items-center gap-3 p-2.5 rounded-lg bg-white/[0.03] border border-white/[0.05]">
                  <div className="w-1.5 h-1.5 rounded-full bg-pink-500 shrink-0" />
                  <span className="text-xs text-gray-300 flex-1">{ev.name}</span>
                  <span className="text-[10px] text-gray-600">
                    {new Date(ev.rawDate).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Full To-Do Panel */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-6 flex flex-col"
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base font-bold text-white">All Tasks</h2>
                <p className="text-xs text-gray-500 mt-0.5">{doneTodos} of {todoList.length} completed</p>
              </div>
              <div className="w-20 h-1.5 rounded-full bg-white/[0.05] overflow-hidden">
                <motion.div
                  animate={{ width: `${todoList.length ? (doneTodos / todoList.length) * 100 : 0}%` }}
                  className="h-full bg-emerald-500 rounded-full"
                />
              </div>
            </div>

            <div className="flex gap-2 mb-4">
              <input
                type="text"
                value={newTask}
                onChange={e => setNewTask(e.target.value)}
                onKeyDown={e => e.key === "Enter" && addTodo()}
                placeholder="New task... (Enter to add)"
                className="flex-1 px-3 py-2.5 rounded-xl bg-white/[0.05] border border-white/[0.07] text-sm text-gray-200 placeholder-gray-600 focus:outline-none focus:border-indigo-500/40 focus:bg-white/[0.07] transition-all"
              />
              <button
                onClick={addTodo}
                className="px-4 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white text-sm font-bold transition-all"
              >+</button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-1.5 max-h-64">
              <AnimatePresence>
                {todoList.length === 0 && (
                  <div className="text-center py-10 text-gray-600 text-sm">No tasks yet! Add one above ☝️</div>
                )}
                {todoList.map(todo => (
                  <motion.div
                    key={todo.id}
                    layout
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl border transition-all group cursor-pointer
                      ${todo.done
                        ? "border-emerald-500/10 bg-emerald-500/[0.04]"
                        : "border-white/[0.05] bg-white/[0.02] hover:bg-white/[0.05]"}`}
                    onClick={() => toggleTodo(todo.id)}
                  >
                    {todo.done
                      ? <CheckCircle2 size={17} className="text-emerald-400 shrink-0" />
                      : <Circle size={17} className="text-gray-600 group-hover:text-indigo-400 transition-colors shrink-0" />}
                    <span className={`flex-1 text-sm ${todo.done ? "line-through text-gray-600" : "text-gray-200"}`}>
                      {todo.text}
                    </span>
                    <button
                      onClick={e => { e.stopPropagation(); deleteTodo(todo.id); }}
                      className="opacity-0 group-hover:opacity-100 w-5 h-5 rounded-md bg-red-500/10 hover:bg-red-500/20 text-red-400 flex items-center justify-center text-[10px] transition-all shrink-0"
                    >✕</button>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {doneTodos > 0 && (
              <button
                onClick={() => setTodoList(prev => prev.filter(t => !t.done))}
                className="mt-3 text-xs text-gray-600 hover:text-red-400 transition-colors text-right"
              >
                Clear {doneTodos} completed ✕
              </button>
            )}
          </motion.div>
        </div>

        <div className="mt-6 text-center text-xs text-gray-700">
          EduPapers Student Portal · All the best for your exams! 🚀
        </div>
      </main>
    </div>
  );
};

export default StudentDashboard;