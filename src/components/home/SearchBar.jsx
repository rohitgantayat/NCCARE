import { useState, useRef, useEffect } from "react";

const suggestions = [
  "Mathematics Previous Papers",
  "Physics Question Bank",
  "Computer Science Notes",
  "Chemistry Lab Manual",
  "English Literature",
  "Civil Engineering",
  "Electronics Department",
  "MBA Finance Papers",
];

export default function SearchBar({ onSearch }) {
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);
  const [filtered, setFiltered] = useState([]);
  const [activeIdx, setActiveIdx] = useState(-1);
  const [submitted, setSubmitted] = useState(false);
  const inputRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    if (query.trim().length > 0) {
      setFiltered(
        suggestions.filter((s) =>
          s.toLowerCase().includes(query.toLowerCase())
        )
      );
    } else {
      setFiltered(focused ? suggestions.slice(0, 5) : []);
    }
    setActiveIdx(-1);
  }, [query, focused]);

  const handleSearch = (value) => {
    const q = (value ?? query).trim();
    if (!q) return;
    setSubmitted(true);
    setFocused(false);
    onSearch?.(q);
    setTimeout(() => setSubmitted(false), 1200);
  };

  const handleKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIdx((i) => Math.min(i + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIdx((i) => Math.max(i - 1, -1));
    } else if (e.key === "Enter") {
      if (activeIdx >= 0) {
        setQuery(filtered[activeIdx]);
        handleSearch(filtered[activeIdx]);
      } else {
        handleSearch();
      }
    } else if (e.key === "Escape") {
      setFocused(false);
      inputRef.current?.blur();
    }
  };

  const showDropdown = focused && filtered.length > 0;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');

        * { box-sizing: border-box; margin: 0; padding: 0; }

        .sb-scene {
          width: 100%;
          max-width: 680px;
          position: relative;
          font-family: 'Sora', sans-serif;
        }

        /* ambient glow bg */
        .sb-glow {
          position: absolute;
          inset: -60px;
          background: radial-gradient(ellipse 60% 40% at 50% 50%, rgba(99,102,241,0.18) 0%, transparent 70%);
          pointer-events: none;
          z-index: 0;
        }

        .sb-label {
          font-family: 'JetBrains Mono', monospace;
          font-size: 11px;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          color: rgba(148,163,184,0.6);
          margin-bottom: 14px;
          padding-left: 4px;
        }

        /* Main pill */
        .sb-pill {
          position: relative;
          z-index: 2;
          background: rgba(15,20,35,0.9);
          border: 1.5px solid rgba(99,102,241,0.25);
          border-radius: 20px;
          padding: 6px 6px 6px 20px;
          display: flex;
          align-items: center;
          gap: 10px;
          transition: border-color 0.3s, box-shadow 0.3s;
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
        }

        .sb-pill.focused {
          border-color: rgba(99,102,241,0.7);
          box-shadow:
            0 0 0 3px rgba(99,102,241,0.08),
            0 0 40px rgba(99,102,241,0.12),
            inset 0 1px 0 rgba(255,255,255,0.04);
          border-radius: 20px 20px 0 0;
        }

        .sb-pill.focused.no-drop {
          border-radius: 20px;
        }

        /* Icon */
        .sb-icon {
          flex-shrink: 0;
          color: rgba(148,163,184,0.5);
          transition: color 0.3s;
          display: flex;
        }
        .sb-pill.focused .sb-icon { color: #818cf8; }

        /* Input */
        .sb-input {
          flex: 1;
          background: transparent;
          border: none;
          outline: none;
          font-family: 'Sora', sans-serif;
          font-size: clamp(14px, 3.5vw, 17px);
          font-weight: 400;
          color: #e2e8f0;
          caret-color: #818cf8;
          min-width: 0;
          padding: 10px 0;
        }

        .sb-input::placeholder {
          color: rgba(148,163,184,0.35);
          font-weight: 300;
        }

        /* Clear btn */
        .sb-clear {
          flex-shrink: 0;
          background: rgba(148,163,184,0.08);
          border: none;
          border-radius: 50%;
          width: 26px; height: 26px;
          display: flex; align-items: center; justify-content: center;
          cursor: pointer;
          color: rgba(148,163,184,0.5);
          transition: background 0.2s, color 0.2s, transform 0.15s;
          opacity: 0;
          pointer-events: none;
        }
        .sb-clear.visible { opacity: 1; pointer-events: auto; }
        .sb-clear:hover { background: rgba(239,68,68,0.15); color: #f87171; transform: scale(1.1); }

        /* Submit button */
        .sb-btn {
          flex-shrink: 0;
          background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
          border: none;
          border-radius: 14px;
          padding: 10px 20px;
          font-family: 'Sora', sans-serif;
          font-size: 14px;
          font-weight: 600;
          color: #fff;
          cursor: pointer;
          transition: transform 0.15s, box-shadow 0.2s, opacity 0.2s;
          white-space: nowrap;
          position: relative;
          overflow: hidden;
        }

        .sb-btn::before {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(135deg, rgba(255,255,255,0.15) 0%, transparent 60%);
        }

        .sb-btn:hover {
          transform: translateY(-1px);
          box-shadow: 0 8px 25px rgba(99,102,241,0.45);
        }

        .sb-btn:active { transform: scale(0.97); }

        .sb-btn.submitted {
          background: linear-gradient(135deg, #10b981 0%, #059669 100%);
          box-shadow: 0 8px 25px rgba(16,185,129,0.4);
        }

        /* Mobile: icon-only button */
        @media (max-width: 420px) {
          .sb-pill { padding: 6px 6px 6px 16px; gap: 8px; }
          .sb-btn-text { display: none; }
          .sb-btn { padding: 10px 14px; border-radius: 12px; }
        }

        /* Dropdown */
        .sb-dropdown {
          position: absolute;
          top: 100%;
          left: 0; right: 0;
          z-index: 10;
          background: rgba(12,17,30,0.97);
          border: 1.5px solid rgba(99,102,241,0.4);
          border-top: none;
          border-radius: 0 0 20px 20px;
          overflow: hidden;
          backdrop-filter: blur(24px);
          -webkit-backdrop-filter: blur(24px);
          box-shadow: 0 24px 60px rgba(0,0,0,0.6), 0 0 40px rgba(99,102,241,0.08);
          animation: dropIn 0.18s ease;
        }

        @keyframes dropIn {
          from { opacity: 0; transform: translateY(-6px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        .sb-sep {
          height: 1px;
          background: linear-gradient(90deg, transparent, rgba(99,102,241,0.3), transparent);
          margin: 0 16px;
        }

        .sb-dropdown-header {
          padding: 10px 18px 6px;
          font-family: 'JetBrains Mono', monospace;
          font-size: 10px;
          letter-spacing: 0.15em;
          text-transform: uppercase;
          color: rgba(148,163,184,0.35);
        }

        .sb-option {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 18px;
          cursor: pointer;
          transition: background 0.15s;
          border: none;
          background: transparent;
          width: 100%;
          text-align: left;
          color: rgba(226,232,240,0.85);
          font-size: clamp(13px, 3vw, 15px);
          font-family: 'Sora', sans-serif;
        }

        .sb-option:hover,
        .sb-option.active {
          background: rgba(99,102,241,0.1);
          color: #e2e8f0;
        }

        .sb-option.active { background: rgba(99,102,241,0.15); }

        .sb-opt-icon {
          flex-shrink: 0;
          color: rgba(129,140,248,0.5);
          width: 16px; height: 16px;
        }

        .sb-opt-text { flex: 1; min-width: 0; }

        .sb-opt-mark {
          font-family: 'JetBrains Mono', monospace;
          font-size: 10px;
          color: rgba(99,102,241,0.5);
          flex-shrink: 0;
        }

        .sb-footer {
          padding: 10px 18px;
          display: flex;
          gap: 16px;
        }

        .sb-hint {
          font-family: 'JetBrains Mono', monospace;
          font-size: 10px;
          color: rgba(148,163,184,0.3);
          display: flex;
          align-items: center;
          gap: 5px;
        }

        .sb-kbd {
          background: rgba(255,255,255,0.06);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 4px;
          padding: 1px 5px;
          font-size: 9px;
        }

        /* Wrapper for relative positioning of dropdown */
        .sb-wrapper {
          position: relative;
        }

        /* Pulse ring on focus */
        .sb-ring {
          position: absolute;
          inset: -3px;
          border-radius: 22px;
          border: 1px solid rgba(99,102,241,0.0);
          pointer-events: none;
          transition: border-color 0.4s;
          z-index: 1;
        }
        .focused-ring {
          border-color: rgba(99,102,241,0.15);
          animation: ringPulse 2s infinite;
        }
        @keyframes ringPulse {
          0%,100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.4; transform: scale(1.01); }
        }

        /* Status bar below */
        .sb-status {
          margin-top: 12px;
          padding-left: 4px;
          font-family: 'JetBrains Mono', monospace;
          font-size: 11px;
          color: rgba(148,163,184,0.4);
          min-height: 18px;
          transition: color 0.3s;
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .sb-status.active { color: rgba(129,140,248,0.7); }
        .sb-dot {
          width: 5px; height: 5px;
          border-radius: 50%;
          background: #818cf8;
          animation: blink 1s infinite;
        }
        @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0.2} }
      `}</style>

      <div className="sb-scene">
        <div className="sb-glow" />
        <p className="sb-label">// academic paper search</p>

        <div className="sb-wrapper">
          <div className={`sb-ring ${focused ? "focused-ring" : ""}`} />

          <div className={`sb-pill ${focused ? "focused" : ""} ${focused && !showDropdown ? "no-drop" : ""}`}>
            {/* Search Icon */}
            <div className="sb-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
              </svg>
            </div>

            {/* Input */}
            <input
              ref={inputRef}
              className="sb-input"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => setFocused(true)}
              onBlur={() => setTimeout(() => setFocused(false), 150)}
              onKeyDown={handleKeyDown}
              placeholder="Search papers, subjects, departments..."
              autoComplete="off"
              spellCheck="false"
            />

            {/* Clear */}
            <button
              className={`sb-clear ${query ? "visible" : ""}`}
              onClick={() => { setQuery(""); inputRef.current?.focus(); }}
              aria-label="Clear"
              tabIndex={-1}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <path d="M18 6 6 18M6 6l12 12"/>
              </svg>
            </button>

            {/* Submit */}
            <button
              className={`sb-btn ${submitted ? "submitted" : ""}`}
              onClick={() => handleSearch()}
            >
              {submitted ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
              ) : (
                <>
                  <span className="sb-btn-text">Search</span>
                  <svg style={{display:'none'}} className="sb-btn-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
                  </svg>
                </>
              )}
            </button>
          </div>

          {/* Dropdown */}
          {showDropdown && (
            <div className="sb-dropdown">
              <div className="sb-sep" />
              <div className="sb-dropdown-header">
                {query.trim() ? "Suggestions" : "Popular searches"}
              </div>

              {filtered.map((item, i) => (
                <button
                  key={item}
                  className={`sb-option ${i === activeIdx ? "active" : ""}`}
                  onMouseDown={() => { setQuery(item); handleSearch(item); }}
                >
                  <svg className="sb-opt-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    {query.trim()
                      ? <><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></>
                      : <><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></>
                    }
                  </svg>
                  <span className="sb-opt-text">{item}</span>
                  {i === activeIdx && <span className="sb-opt-mark">↵ select</span>}
                </button>
              ))}

              <div className="sb-footer">
                <span className="sb-hint">
                  <span className="sb-kbd">↑↓</span> navigate
                </span>
                <span className="sb-hint">
                  <span className="sb-kbd">↵</span> select
                </span>
                <span className="sb-hint">
                  <span className="sb-kbd">esc</span> close
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Status line */}
        <div className={`sb-status ${focused ? "active" : ""}`}>
          {focused && <span className="sb-dot" />}
          {focused
            ? query.trim()
              ? `${filtered.length} results for "${query}"`
              : "Type to search academic papers..."
            : "Ready to search · Press / to focus"}
        </div>
      </div>
    </>
  );
}