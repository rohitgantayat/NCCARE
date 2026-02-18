import React, { useEffect, useRef } from "react";
import { motion, useAnimation, useMotionValue, useTransform } from "framer-motion";
import { Link } from "react-router-dom";
import { Sparkles, Zap, ArrowRight, CheckCircle, Star, Users, BookOpen } from "lucide-react";

// ── Floating particle component ──────────────────────────────────────────────
const Particle = ({ x, y, size, delay, color }) => (
  <motion.div
    className="absolute rounded-full pointer-events-none"
    style={{ left: `${x}%`, top: `${y}%`, width: size, height: size, background: color }}
    animate={{ y: [0, -18, 0], opacity: [0, 1, 0], scale: [0.6, 1.2, 0.6] }}
    transition={{ duration: 3.5 + Math.random() * 2, repeat: Infinity, delay, ease: "easeInOut" }}
  />
);

const particles = Array.from({ length: 22 }, (_, i) => ({
  id: i,
  x: Math.random() * 100,
  y: Math.random() * 100,
  size: Math.random() * 5 + 3,
  delay: Math.random() * 4,
  color: ["#c4b5fd88", "#e879f966", "#a78bfa77", "#f0abfc55"][Math.floor(Math.random() * 4)],
}));

// ── Star sparkles around character ───────────────────────────────────────────
const CharSparkle = ({ angle, dist, delay }) => {
  const rad = (angle * Math.PI) / 180;
  const cx = 50 + dist * Math.cos(rad);
  const cy = 50 + dist * Math.sin(rad);
  return (
    <motion.div
      className="absolute pointer-events-none"
      style={{ left: `${cx}%`, top: `${cy}%`, transform: "translate(-50%,-50%)" }}
      animate={{ scale: [0, 1.4, 0], opacity: [0, 1, 0], rotate: [0, 180] }}
      transition={{ duration: 2.2, repeat: Infinity, delay, ease: "easeInOut" }}
    >
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
        <path d="M7 0L8.2 5.8L14 7L8.2 8.2L7 14L5.8 8.2L0 7L5.8 5.8L7 0Z" fill="#e879f9" />
      </svg>
    </motion.div>
  );
};

const charSparkles = [
  { angle: -30, dist: 42, delay: 0 },
  { angle: 20, dist: 46, delay: 0.8 },
  { angle: 200, dist: 40, delay: 0.4 },
  { angle: 160, dist: 44, delay: 1.5 },
  { angle: 80, dist: 48, delay: 1.0 },
  { angle: 260, dist: 38, delay: 2.0 },
];

// ── Main Hero ─────────────────────────────────────────────────────────────────
const Hero = () => {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const charX = useTransform(mouseX, [-1, 1], [-8, 8]);
  const charY = useTransform(mouseY, [-1, 1], [-6, 6]);

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(((e.clientX - rect.left) / rect.width - 0.5) * 2);
    mouseY.set(((e.clientY - rect.top) / rect.height - 0.5) * 2);
  };

  const stagger = {
    hidden: {},
    show: { transition: { staggerChildren: 0.1 } },
  };
  const fadeUp = {
    hidden: { opacity: 0, y: 24 },
    show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: "easeOut" } },
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: "easeOut" }}
      className="relative mb-10"
      onMouseMove={handleMouseMove}
    >
      {/* ── Outer wrapper ── */}
      <div
        className="relative overflow-hidden rounded-2xl"
        style={{
          background: "linear-gradient(135deg, #0f0520 0%, #1e0a3c 40%, #2d1060 70%, #1a0533 100%)",
          minHeight: "60vh",
        }}
      >
        {/* ── Ambient particles ── */}
        {particles.map((p) => (
          <Particle key={p.id} {...p} />
        ))}

        {/* ── Background blobs ── */}
        <motion.div
          animate={{ scale: [1, 1.2, 1], opacity: [0.35, 0.6, 0.35] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-24 -left-24 w-80 h-80 rounded-full pointer-events-none"
          style={{ background: "radial-gradient(circle, #7c3aed44 0%, transparent 70%)", filter: "blur(50px)" }}
        />
        <motion.div
          animate={{ scale: [1, 1.25, 1], opacity: [0.25, 0.5, 0.25] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 2 }}
          className="absolute -bottom-20 -right-20 w-96 h-96 rounded-full pointer-events-none"
          style={{ background: "radial-gradient(circle, #a855f744 0%, transparent 70%)", filter: "blur(55px)" }}
        />
        {/* centre glow */}
        <motion.div
          animate={{ opacity: [0.1, 0.25, 0.1] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-40 rounded-full pointer-events-none"
          style={{ background: "radial-gradient(ellipse, #8b5cf622 0%, transparent 70%)", filter: "blur(40px)" }}
        />

        {/* ── Glassmorphism card ── */}
        <div
          className="relative m-3 md:m-5 rounded-xl overflow-hidden"
          style={{
            background: "rgba(255,255,255,0.035)",
            border: "1px solid rgba(167,139,250,0.18)",
            backdropFilter: "blur(24px)",
            WebkitBackdropFilter: "blur(24px)",
            boxShadow: "0 8px 48px rgba(124,58,237,0.2), inset 0 1px 0 rgba(255,255,255,0.07)",
          }}
        >
          {/* ── Inner layout: text left / character right ── */}
          <div className="flex flex-col md:flex-row items-center justify-between px-5 py-10 md:px-14 md:py-12 gap-8">

            {/* LEFT — text content */}
            <motion.div
              className="flex-1 flex flex-col items-center md:items-start text-center md:text-left z-10"
              variants={stagger}
              initial="hidden"
              animate="show"
            >
              {/* Badge */}
              <motion.div
                variants={fadeUp}
                className="inline-flex items-center gap-1.5 px-3 py-1 mb-5 rounded-full"
                style={{ background: "rgba(139,92,246,0.18)", border: "1px solid rgba(167,139,250,0.35)" }}
              >
                <motion.span animate={{ opacity: [1, 0.5, 1] }} transition={{ duration: 2.5, repeat: Infinity }}>
                  <Sparkles className="w-3.5 h-3.5 text-violet-300" />
                </motion.span>
                <span className="text-xs font-semibold tracking-wide text-violet-200">#1 Question Paper Portal</span>
                <motion.span animate={{ opacity: [1, 0.5, 1] }} transition={{ duration: 2.5, repeat: Infinity, delay: 0.5 }}>
                  <Sparkles className="w-3.5 h-3.5 text-violet-300" />
                </motion.span>
              </motion.div>

              {/* Heading */}
              <motion.h1
                variants={fadeUp}
                className="mb-4 text-3xl font-extrabold leading-tight text-white md:text-5xl"
              >
                Your Gateway to
                <span
                  className="block mt-1"
                  style={{
                    background: "linear-gradient(90deg, #c4b5fd, #e879f9, #a78bfa)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    backgroundClip: "text",
                    filter: "drop-shadow(0 0 16px #a855f799)",
                  }}
                >
                  Exam Excellence
                </span>
              </motion.h1>

              {/* Subtitle */}
              <motion.p
                variants={fadeUp}
                className="max-w-sm mb-7 text-sm leading-relaxed md:text-base"
                style={{ color: "rgba(221,214,254,0.72)" }}
              >
                Access{" "}
                <span className="font-semibold text-violet-300">10,000+ verified</span>{" "}
                question papers from top universities.{" "}
                <span className="block mt-1">Prepare smarter, perform better 🎯</span>
              </motion.p>

              {/* CTA Buttons */}
              <motion.div variants={fadeUp} className="flex flex-wrap justify-center md:justify-start gap-3 mb-7">
                <Link to="/departments">
                  <motion.button
                    whileHover={{ scale: 1.06 }}
                    whileTap={{ scale: 0.95 }}
                    className="flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-white rounded-xl"
                    style={{ background: "linear-gradient(135deg, #7c3aed, #9333ea)", boxShadow: "0 4px 18px rgba(124,58,237,0.4)" }}
                    onMouseEnter={(e) => (e.currentTarget.style.boxShadow = "0 0 28px 6px #7c3aed55")}
                    onMouseLeave={(e) => (e.currentTarget.style.boxShadow = "0 4px 18px rgba(124,58,237,0.4)")}
                  >
                    <Zap className="w-4 h-4" />
                    Explore Departments
                    <ArrowRight className="w-4 h-4" />
                  </motion.button>
                </Link>
                <Link to="/papers">
                  <motion.button
                    whileHover={{ scale: 1.06 }}
                    whileTap={{ scale: 0.95 }}
                    className="flex items-center gap-2 px-5 py-2.5 text-sm font-bold rounded-xl"
                    style={{ color: "#c4b5fd", background: "rgba(139,92,246,0.12)", border: "1px solid rgba(167,139,250,0.35)", backdropFilter: "blur(8px)" }}
                    onMouseEnter={(e) => (e.currentTarget.style.boxShadow = "0 0 18px 4px #8b5cf644")}
                    onMouseLeave={(e) => (e.currentTarget.style.boxShadow = "none")}
                  >
                    <BookOpen className="w-4 h-4" />
                    View All Papers
                  </motion.button>
                </Link>
              </motion.div>

              {/* Trust indicators */}
              <motion.div
                variants={fadeUp}
                className="flex flex-wrap justify-center md:justify-start gap-4"
                style={{ color: "rgba(196,181,253,0.65)" }}
              >
                {[
                  { icon: <CheckCircle className="w-3.5 h-3.5 text-violet-400" />, label: "100% Verified" },
                  { icon: <Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />, label: "4.9/5 Rating" },
                  { icon: <Users className="w-3.5 h-3.5 text-violet-400" />, label: "50k+ Students" },
                ].map(({ icon, label }) => (
                  <div key={label} className="flex items-center gap-1.5">
                    {icon}
                    <span className="text-xs font-medium">{label}</span>
                  </div>
                ))}
              </motion.div>
            </motion.div>

            {/* RIGHT — animated character */}
            <motion.div
              className="relative flex-shrink-0 flex items-center justify-center"
              style={{ width: 280, height: 300, x: charX, y: charY }}
              initial={{ opacity: 0, x: 60 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.7, delay: 0.3, ease: "easeOut" }}
            >
              {/* Glow ring behind character */}
              <motion.div
                animate={{ scale: [1, 1.08, 1], opacity: [0.45, 0.8, 0.45] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="absolute inset-0 rounded-full pointer-events-none"
                style={{
                  background: "radial-gradient(circle at 50% 60%, #9333ea55 0%, #7c3aed22 45%, transparent 70%)",
                  filter: "blur(28px)",
                }}
              />

              {/* Orbit ring */}
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
                className="absolute pointer-events-none"
                style={{
                  width: 260,
                  height: 260,
                  borderRadius: "50%",
                  border: "1px dashed rgba(167,139,250,0.25)",
                  top: "50%",
                  left: "50%",
                  transform: "translate(-50%, -50%)",
                }}
              >
                {/* Dot on orbit */}
                <div
                  style={{
                    position: "absolute",
                    top: -4,
                    left: "50%",
                    transform: "translateX(-50%)",
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    background: "#e879f9",
                    boxShadow: "0 0 8px #e879f9",
                  }}
                />
              </motion.div>

              {/* Second slower orbit */}
              <motion.div
                animate={{ rotate: -360 }}
                transition={{ duration: 26, repeat: Infinity, ease: "linear" }}
                className="absolute pointer-events-none"
                style={{
                  width: 230,
                  height: 230,
                  borderRadius: "50%",
                  border: "1px solid rgba(139,92,246,0.15)",
                  top: "50%",
                  left: "50%",
                  transform: "translate(-50%, -50%)",
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    bottom: -4,
                    left: "50%",
                    transform: "translateX(-50%)",
                    width: 6,
                    height: 6,
                    borderRadius: "50%",
                    background: "#a78bfa",
                    boxShadow: "0 0 6px #a78bfa",
                  }}
                />
              </motion.div>

              {/* Sparkles around character */}
              <div className="absolute inset-0">
                {charSparkles.map((s, i) => (
                  <CharSparkle key={i} {...s} />
                ))}
              </div>

              {/* Character image with float animation */}
              <motion.div
                animate={{ y: [0, -12, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="relative z-10"
              >
                {/* Soft glow under character */}
                <motion.div
                  animate={{ scaleX: [1, 1.1, 1], opacity: [0.4, 0.7, 0.4] }}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                  style={{
                    position: "absolute",
                    bottom: -16,
                    left: "50%",
                    transform: "translateX(-50%)",
                    width: 140,
                    height: 24,
                    borderRadius: "50%",
                    background: "radial-gradient(ellipse, #9333ea66 0%, transparent 70%)",
                    filter: "blur(10px)",
                  }}
                />
                <img
                  src="/character.png"
                  alt="Study character"
                  style={{
                    width: 210,
                    height: 230,
                    objectFit: "contain",
                    filter: "drop-shadow(0 0 24px rgba(147,51,234,0.6)) drop-shadow(0 0 8px rgba(232,121,249,0.4))",
                    mixBlendMode: "screen",
                  }}
                />
              </motion.div>

              {/* Floating stat chips */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.8, duration: 0.5 }}
                style={{
                  position: "absolute",
                  top: "10%",
                  left: "-16%",
                  background: "rgba(139,92,246,0.22)",
                  border: "1px solid rgba(167,139,250,0.35)",
                  backdropFilter: "blur(12px)",
                  borderRadius: 12,
                  padding: "6px 12px",
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  whiteSpace: "nowrap",
                }}
              >
                <motion.span
                  animate={{ rotate: [0, 15, -15, 0] }}
                  transition={{ duration: 2, repeat: Infinity, delay: 1 }}
                >
                  📚
                </motion.span>
                <span style={{ color: "#c4b5fd", fontSize: 11, fontWeight: 700 }}>10k+ Papers</span>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 1.0, duration: 0.5 }}
                style={{
                  position: "absolute",
                  bottom: "12%",
                  right: "-14%",
                  background: "rgba(139,92,246,0.22)",
                  border: "1px solid rgba(167,139,250,0.35)",
                  backdropFilter: "blur(12px)",
                  borderRadius: 12,
                  padding: "6px 12px",
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  whiteSpace: "nowrap",
                }}
              >
                <motion.span
                  animate={{ scale: [1, 1.3, 1] }}
                  transition={{ duration: 1.5, repeat: Infinity, delay: 0.5 }}
                >
                  ⭐
                </motion.span>
                <span style={{ color: "#c4b5fd", fontSize: 11, fontWeight: 700 }}>4.9 Rating</span>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default Hero;