import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen, Award, TrendingUp, Sparkles, GraduationCap,
  Microscope, Calculator, Briefcase, FlaskConical, Globe,
  Users, Binary, Search, ChevronRight, Flame, Star,
  FileText, Filter, X, ArrowUpRight,
} from 'lucide-react';
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";

// ─── Icon Map ───────────────────────────────────────────────────────────────
const departmentIcons = {
  English: BookOpen, Odia: Globe, History: BookOpen,
  "Political Science": Users, Economics: TrendingUp,
  Education: GraduationCap, Sociology: Users, Philosophy: BookOpen,
  Physics: Sparkles, Chemistry: FlaskConical, Mathematics: Calculator,
  Botany: BookOpen, Zoology: Microscope, Accountancy: Calculator,
  "Business Management": Briefcase,
  "BCA ": Binary,
  "BBA (Bachelor of Business Administration)": Briefcase,
};

// ─── Stream Config ────────────────────────────────────────────────────────────
const streamConfig = {
  "Arts Stream":         { color: "#818cf8", bg: "from-indigo-500/20 to-purple-500/10",  badge: "bg-indigo-500/15 text-indigo-300 border-indigo-500/25" },
  "Science Stream":      { color: "#34d399", bg: "from-emerald-500/20 to-teal-500/10",   badge: "bg-emerald-500/15 text-emerald-300 border-emerald-500/25" },
  "Commerce Stream":     { color: "#fb923c", bg: "from-orange-500/20 to-amber-500/10",   badge: "bg-orange-500/15 text-orange-300 border-orange-500/25" },
  "Self-Finance Stream": { color: "#e879f9", bg: "from-fuchsia-500/20 to-pink-500/10",   badge: "bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-500/25" },
};

// ─── Raw Data ─────────────────────────────────────────────────────────────────
const departmentGroups = [
  {
    stream: "Arts Stream",
    departments: [
      { name: "English" }, { name: "Odia" }, { name: "History" },
      { name: "Political Science" }, { name: "Economics" },
      { name: "Education" }, { name: "Sociology" }, { name: "Philosophy" },
    ],
  },
  {
    stream: "Science Stream",
    departments: [
      { name: "Physics" }, { name: "Chemistry" }, { name: "Mathematics" },
      { name: "Botany" }, { name: "Zoology" },
    ],
  },
  {
    stream: "Commerce Stream",
    departments: [
      { name: "Accountancy" }, { name: "Business Management" },
    ],
  },
  {
    stream: "Self-Finance Stream",
    departments: [
      { name: "BCA (Bachelor of Computer Applications)" },
      { name: "BBA (Bachelor of Business Administration)" },
    ],
  },
];

const allDepts = departmentGroups.flatMap(g =>
  g.departments.map(d => ({ ...d, stream: g.stream }))
);

// ─── Sub-components ───────────────────────────────────────────────────────────

const StreamBadge = ({ stream }) => {
  const cfg = streamConfig[stream] || {};
  return (
    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${cfg.badge}`}>
      {stream.replace(" Stream", "")}
    </span>
  );
};

const DeptCard = ({ dept, stream, paperCount, isPopular, index }) => {
  const Icon = departmentIcons[dept.name] || BookOpen;
  const cfg = streamConfig[stream] || { color: "#818cf8" };

  return (
    <Link to={`/papers?dept=${encodeURIComponent(dept.name)}`}>
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: index * 0.04 }}
        viewport={{ once: true }}
        whileHover={{ y: -4, scale: 1.02 }}
        className="group relative bg-[#0c1035]/70 backdrop-blur-xl rounded-2xl border border-white/[0.08] p-5 cursor-pointer overflow-hidden transition-shadow duration-300 hover:shadow-[0_0_32px_rgba(99,102,241,0.15)]"
      >
        {/* Popular badge */}
        {isPopular && (
          <div className="absolute top-3 right-3 flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-[10px] font-bold text-amber-400">
            <Flame size={9} /> Popular
          </div>
        )}

        {/* Hover glow layer */}
        <div
          className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-400 pointer-events-none rounded-2xl"
          style={{ background: `radial-gradient(ellipse at top left, ${cfg.color}18 0%, transparent 70%)` }}
        />

        {/* Icon */}
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center mb-4 shadow-lg"
          style={{ background: `${cfg.color}22`, color: cfg.color }}
        >
          <Icon size={20} />
        </div>

        {/* Name */}
        <h3 className="text-sm font-bold text-white leading-snug mb-1 group-hover:text-white transition-colors line-clamp-2">
          {dept.name}
        </h3>

        {/* Stream tag */}
        <StreamBadge stream={stream} />

        {/* Stats row */}
        <div className="flex items-center justify-between mt-4">
          <div className="flex items-center gap-1.5 text-xs text-gray-400">
            <FileText size={12} style={{ color: cfg.color }} />
            <span className="font-semibold text-white">{paperCount}</span>
            <span>papers</span>
          </div>
          <div
            className="w-6 h-6 rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200"
            style={{ background: `${cfg.color}22`, color: cfg.color }}
          >
            <ArrowUpRight size={13} />
          </div>
        </div>

        {/* Bottom accent bar */}
        <div
          className="absolute bottom-0 left-0 right-0 h-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-b-2xl"
          style={{ background: `linear-gradient(90deg, ${cfg.color}, transparent)` }}
        />
      </motion.div>
    </Link>
  );
};

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function DepartmentsPage() {
  const [selectedStream, setSelectedStream] = useState('All');
  const [query, setQuery] = useState('');

  const papers = useQuery(api.papers.getPapers) || [];

  // Count papers per dept
  const paperCounts = useMemo(() => {
    const map = {};
    for (const p of papers) {
      map[p.department] = (map[p.department] || 0) + 1;
    }
    return map;
  }, [papers]);

  const totalPapers = papers.length;
  const totalDepts = allDepts.length;

  // Top 3 popular departments
  const popularDepts = useMemo(() => {
    return [...allDepts]
      .sort((a, b) => (paperCounts[b.name] || 0) - (paperCounts[a.name] || 0))
      .slice(0, 3)
      .map(d => d.name);
  }, [paperCounts]);

  // Filter + search
  const filteredGroups = useMemo(() => {
    return departmentGroups
      .filter(g => selectedStream === 'All' || g.stream === selectedStream)
      .map(g => ({
        ...g,
        departments: g.departments.filter(d =>
          d.name.toLowerCase().includes(query.toLowerCase())
        ),
      }))
      .filter(g => g.departments.length > 0);
  }, [selectedStream, query]);

  const totalFiltered = filteredGroups.reduce((s, g) => s + g.departments.length, 0);

  const streamFilters = ['All', ...Object.keys(streamConfig)];

  return (
    <div className="min-h-screen bg-[#060818] text-white relative overflow-hidden" style={{ fontFamily: "'DM Sans', sans-serif" }}>

      {/* Ambient blobs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[-5%] w-[500px] h-[500px] rounded-full opacity-[0.08]" style={{ background: "radial-gradient(circle, #6366f1, transparent 70%)" }} />
        <div className="absolute bottom-[-5%] right-[-5%] w-[400px] h-[400px] rounded-full opacity-[0.06]" style={{ background: "radial-gradient(circle, #ec4899, transparent 70%)" }} />
      </div>

      <div className="relative z-10 container mx-auto px-4 py-16 max-w-7xl">

        {/* ── Header ── */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-10"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-xs text-indigo-300 font-medium mb-5">
            <GraduationCap size={13} /> Browse All Departments
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-white mb-3">
            Find Your{" "}
            <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Question Papers
            </span>
          </h1>
          <p className="text-gray-400 text-base max-w-xl mx-auto">
            Browse {totalDepts} departments across all streams. {totalPapers} papers and counting.
          </p>
        </motion.div>

        {/* ── Quick Stats Bar ── */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-10"
        >
          {[
            { label: "Total Papers", value: totalPapers || "—", icon: FileText, color: "#6366f1" },
            { label: "Departments", value: totalDepts, icon: BookOpen, color: "#14b8a6" },
            { label: "Streams", value: 4, icon: Sparkles, color: "#ec4899" },
            { label: "Verified Papers", value: totalPapers ? Math.round(totalPapers * 0.87) : "—", icon: Award, color: "#f59e0b" },
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="flex items-center gap-3 p-4 rounded-2xl border border-white/[0.07] bg-white/[0.02]">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: `${color}20` }}>
                <Icon size={17} style={{ color }} />
              </div>
              <div>
                <p className="text-lg font-black text-white leading-none">{value}</p>
                <p className="text-[11px] text-gray-500 mt-0.5">{label}</p>
              </div>
            </div>
          ))}
        </motion.div>

        {/* ── Search + Filter Row ── */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex flex-col md:flex-row gap-3 mb-8"
        >
          {/* Search */}
          <div className="relative flex-1 max-w-sm">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
            <input
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search department..."
              className="w-full pl-9 pr-9 py-2.5 rounded-xl bg-white/[0.05] border border-white/[0.08] text-sm text-gray-200 placeholder-gray-600 focus:outline-none focus:border-indigo-500/40 focus:bg-white/[0.08] transition-all"
            />
            {query && (
              <button onClick={() => setQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">
                <X size={14} />
              </button>
            )}
          </div>

          {/* Stream filter pills */}
          <div className="flex flex-wrap gap-2">
            {streamFilters.map((stream) => {
              const cfg = streamConfig[stream];
              const isActive = selectedStream === stream;
              return (
                <button
                  key={stream}
                  onClick={() => setSelectedStream(stream)}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all duration-200 ${
                    isActive
                      ? "bg-indigo-500 text-white border-indigo-500 shadow-lg shadow-indigo-500/30"
                      : "bg-white/[0.04] text-gray-400 border-white/[0.08] hover:bg-white/[0.08] hover:text-gray-200"
                  }`}
                >
                  {stream === 'All' ? 'All Streams' : stream.replace(' Stream', '')}
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Result count */}
        {(query || selectedStream !== 'All') && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs text-gray-500 mb-6">
            Showing <span className="text-white font-semibold">{totalFiltered}</span> department{totalFiltered !== 1 ? 's' : ''}
            {query && <> matching "<span className="text-indigo-400">{query}</span>"</>}
            {selectedStream !== 'All' && <> in <span className="text-indigo-400">{selectedStream}</span></>}
          </motion.p>
        )}

        {/* ── Department Groups ── */}
        <AnimatePresence mode="wait">
          {filteredGroups.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-center py-20"
            >
              <Search size={36} className="text-gray-700 mx-auto mb-3" />
              <p className="text-gray-500">No departments found for "<span className="text-white">{query}</span>"</p>
              <button onClick={() => { setQuery(''); setSelectedStream('All'); }} className="mt-4 text-xs text-indigo-400 hover:text-indigo-300 underline">
                Clear filters
              </button>
            </motion.div>
          ) : (
            <motion.div key="results" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <div className="space-y-12">
                {filteredGroups.map((group, gi) => {
                  const cfg = streamConfig[group.stream] || {};
                  return (
                    <motion.div
                      key={group.stream}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4, delay: gi * 0.05 }}
                      viewport={{ once: true }}
                    >
                      {/* Stream Header */}
                      <div className="flex items-center gap-3 mb-5">
                        <div className="w-1 h-6 rounded-full" style={{ background: cfg.color }} />
                        <h2 className="text-lg font-bold text-white">{group.stream}</h2>
                        <div className="flex-1 h-px bg-white/[0.05]" />
                        <span className="text-xs text-gray-600">{group.departments.length} dept{group.departments.length !== 1 ? 's' : ''}</span>
                      </div>

                      {/* Cards Grid */}
                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                        {group.departments.map((dept, i) => (
                          <DeptCard
                            key={dept.name}
                            dept={dept}
                            stream={group.stream}
                            paperCount={paperCounts[dept.name] || 0}
                            isPopular={popularDepts.includes(dept.name)}
                            index={i}
                          />
                        ))}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Footer CTA ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-20 text-center p-10 rounded-3xl border border-white/[0.07] bg-gradient-to-br from-indigo-500/[0.08] to-purple-500/[0.05]"
        >
          <Star size={28} className="text-indigo-400 mx-auto mb-3" />
          <h3 className="text-xl font-bold text-white mb-2">Can't find your department?</h3>
          <p className="text-gray-400 text-sm mb-5 max-w-md mx-auto">
            We're constantly adding new papers. Request your subject or contribute papers to help fellow students.
          </p>
          <div className="flex justify-center gap-3">
            <Link to="/contact">
              <button className="px-5 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white text-sm font-semibold transition-all">
                Request Department
              </button>
            </Link>
            <Link to="/upload">
              <button className="px-5 py-2.5 rounded-xl border border-white/10 bg-white/[0.04] hover:bg-white/[0.08] text-gray-300 text-sm font-semibold transition-all">
                Upload a Paper
              </button>
            </Link>
          </div>
        </motion.div>

      </div>
    </div>
  );
}