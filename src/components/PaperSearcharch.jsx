import { useState, useRef, useEffect, useCallback } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";

// ─── Icons ────────────────────────────────────────────────────────────────────
const SearchIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
  </svg>
);
const DownloadIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="7 10 12 15 17 10" />
    <line x1="12" y1="15" x2="12" y2="3" />
  </svg>
);
const FileIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
    <line x1="16" y1="13" x2="8" y2="13" />
    <line x1="16" y1="17" x2="8" y2="17" />
  </svg>
);
const CheckIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);
const ClearIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <path d="M18 6 6 18M6 6l12 12" />
  </svg>
);

// ─── Badge colors per semester ────────────────────────────────────────────────
const semColors = ["#f59e0b","#10b981","#3b82f6","#8b5cf6","#ec4899","#06b6d4","#f97316","#84cc16"];
const getSemColor = (sem) => semColors[(Number(sem) - 1) % semColors.length] || "#6366f1";

const examTypeLabel = {
  midterm: "Mid Term",
  final: "Final",
  supplementary: "Supplementary",
  internal: "Internal",
};

// ─── Single Paper Row ─────────────────────────────────────────────────────────
const PaperRow = ({ paper, index }) => {
  const [downloading, setDownloading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState(false);
  const getFileUrl = useMutation(api.papers.getFileUrl);

  const handleDownload = async () => {
    if (!paper.fileId) return;
    setDownloading(true);
    setError(false);
    try {
      const url = await getFileUrl({ fileId: paper.fileId });
      if (!url) throw new Error("No URL");

      const a = document.createElement("a");
      a.href = url;
      a.target = "_blank";
      a.download = `${paper.title || "paper"}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();

      setDone(true);
      setTimeout(() => setDone(false), 2500);
    } catch {
      setError(true);
      setTimeout(() => setError(false), 2500);
    } finally {
      setDownloading(false);
    }
  };

  const semColor = getSemColor(paper.semester);

  return (
    <div className="paper-row" style={{ animationDelay: `${index * 55}ms` }}>
      <div className="paper-icon"><FileIcon /></div>

      <div className="paper-info">
        <p className="paper-title">{paper.title || "Untitled Paper"}</p>
        <div className="paper-meta">
          {paper.subject   && <span className="badge badge-default">{paper.subject}</span>}
          {paper.department && <span className="badge badge-dept">{paper.department}</span>}
          {paper.semester  && <span className="badge badge-sem" style={{"--c": semColor}}>Sem {paper.semester}</span>}
          {paper.year      && <span className="badge badge-default">{paper.year}</span>}
          {paper.exam_type && <span className="badge badge-exam">{examTypeLabel[paper.exam_type] || paper.exam_type}</span>}
        </div>
      </div>

      <button
        className={`dl-btn${done ? " dl-done" : ""}${error ? " dl-error" : ""}${downloading ? " dl-loading" : ""}`}
        onClick={handleDownload}
        disabled={downloading || !paper.fileId}
        aria-label={`Download ${paper.title}`}
      >
        {done       ? <><CheckIcon /><span className="dl-label">Saved!</span></>      :
         downloading ? <><span className="spinner" /><span className="dl-label">...</span></> :
         error       ? <span className="dl-label">Failed</span>                                :
                       <><DownloadIcon /><span className="dl-label">Download</span></>}
      </button>
    </div>
  );
};

// ─── Skeleton loader ──────────────────────────────────────────────────────────
const SkeletonRow = () => (
  <div className="skeleton-row">
    <div className="skel skel-icon" />
    <div className="skel-body">
      <div className="skel skel-title" />
      <div className="skel-tags">
        <div className="skel skel-tag" />
        <div className="skel skel-tag" style={{width:55}} />
        <div className="skel skel-tag" style={{width:45}} />
      </div>
    </div>
    <div className="skel skel-btn" />
  </div>
);

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function PaperSearch() {
  const [inputVal, setInputVal]     = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [focused, setFocused]       = useState(false);
  const inputRef = useRef(null);

  // Convex real-time query — skips until user actually searches
  const results = useQuery(
    api.papers.searchPapers,
    searchQuery ? { searchQuery } : "skip"
  );

  const isLoading  = !!searchQuery && results === undefined;
  const hasResults = Array.isArray(results) && results.length > 0;
  const noResults  = Array.isArray(results) && results.length === 0 && !!searchQuery;

  const triggerSearch = useCallback(() => {
    const q = inputVal.trim();
    if (q) setSearchQuery(q);
  }, [inputVal]);

  const handleClear = () => {
    setInputVal("");
    setSearchQuery("");
    inputRef.current?.focus();
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter")  triggerSearch();
    if (e.key === "Escape") handleClear();
  };

  // Press "/" anywhere to focus search
  useEffect(() => {
    const fn = (e) => {
      if (e.key === "/" && document.activeElement !== inputRef.current) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, []);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');
        *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}

        .ps-root{
          font-family:'Sora',sans-serif;
          background:#07090f;
          min-height:100vh;
          color:#e2e8f0;
          padding:48px 16px 100px;
        }
        .ps-root::before{
          content:'';position:fixed;inset:0;pointer-events:none;z-index:0;
          background:
            radial-gradient(ellipse 80% 50% at 20% 10%,rgba(99,102,241,.07) 0%,transparent 60%),
            radial-gradient(ellipse 60% 40% at 80% 80%,rgba(124,58,237,.05) 0%,transparent 60%);
        }
        .ps-inner{position:relative;z-index:1;max-width:680px;margin:0 auto;}

        /* header */
        .ps-header{text-align:center;margin-bottom:40px;}
        .ps-eyebrow{font-family:'JetBrains Mono',monospace;font-size:11px;letter-spacing:.25em;text-transform:uppercase;color:#6366f1;margin-bottom:14px;}
        .ps-title{
          font-size:clamp(28px,7vw,46px);font-weight:700;line-height:1.1;margin-bottom:12px;letter-spacing:-.02em;
          background:linear-gradient(140deg,#e2e8f0 20%,#818cf8 100%);
          -webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;
        }
        .ps-subtitle{font-size:14px;color:rgba(148,163,184,.45);font-weight:300;}

        /* search pill */
        .ps-pill{
          display:flex;align-items:center;gap:10px;
          background:rgba(13,18,32,.92);
          border:1.5px solid rgba(99,102,241,.18);
          border-radius:18px;padding:6px 6px 6px 18px;
          transition:border-color .3s,box-shadow .3s;
          backdrop-filter:blur(20px);margin-bottom:10px;
        }
        .ps-pill.focused{border-color:rgba(99,102,241,.55);box-shadow:0 0 0 3px rgba(99,102,241,.07),0 0 40px rgba(99,102,241,.1);}
        .ps-search-icon{flex-shrink:0;color:rgba(148,163,184,.35);display:flex;transition:color .3s;}
        .ps-pill.focused .ps-search-icon{color:#818cf8;}

        .ps-input{
          flex:1;background:transparent;border:none;outline:none;
          font-family:'Sora',sans-serif;font-size:clamp(14px,3.5vw,16px);
          font-weight:400;color:#e2e8f0;caret-color:#818cf8;padding:11px 0;min-width:0;
        }
        .ps-input::placeholder{color:rgba(148,163,184,.28);font-weight:300;}

        .ps-clear{
          flex-shrink:0;background:rgba(148,163,184,.07);border:none;border-radius:50%;
          width:27px;height:27px;display:flex;align-items:center;justify-content:center;
          cursor:pointer;color:rgba(148,163,184,.45);transition:all .2s;opacity:0;pointer-events:none;
        }
        .ps-clear.show{opacity:1;pointer-events:auto;}
        .ps-clear:hover{background:rgba(239,68,68,.12);color:#f87171;transform:scale(1.1);}

        .ps-btn{
          flex-shrink:0;
          background:linear-gradient(135deg,#6366f1 0%,#7c3aed 100%);
          border:none;border-radius:13px;padding:11px 22px;
          font-family:'Sora',sans-serif;font-size:14px;font-weight:600;color:#fff;
          cursor:pointer;transition:all .2s;white-space:nowrap;
          display:flex;align-items:center;gap:7px;position:relative;overflow:hidden;
        }
        .ps-btn::before{content:'';position:absolute;inset:0;background:linear-gradient(135deg,rgba(255,255,255,.12) 0%,transparent 60%);}
        .ps-btn:hover:not(:disabled){transform:translateY(-1px);box-shadow:0 6px 22px rgba(99,102,241,.4);}
        .ps-btn:active:not(:disabled){transform:scale(.97);}
        .ps-btn:disabled{opacity:.45;cursor:not-allowed;}

        @media(max-width:400px){
          .ps-btn-label{display:none;}
          .ps-btn{padding:11px 13px;}
          .ps-pill{padding-left:14px;}
        }

        .ps-kbd-hint{
          text-align:center;font-family:'JetBrains Mono',monospace;
          font-size:10px;color:rgba(148,163,184,.2);margin-bottom:36px;letter-spacing:.05em;
        }
        .ps-kbd-hint kbd{background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);border-radius:4px;padding:1px 5px;font-size:9px;}

        /* results header */
        .results-header{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;padding:0 2px;}
        .results-count{font-family:'JetBrains Mono',monospace;font-size:11px;color:rgba(148,163,184,.4);letter-spacing:.06em;}
        .results-count strong{color:#818cf8;}

        /* paper row */
        .paper-row{
          display:flex;align-items:center;gap:14px;
          background:rgba(13,18,32,.75);border:1px solid rgba(255,255,255,.05);
          border-radius:14px;padding:14px 16px;margin-bottom:8px;
          animation:rowIn .35s ease both;
          transition:border-color .25s,background .25s,transform .15s;
        }
        .paper-row:hover{border-color:rgba(99,102,241,.2);background:rgba(99,102,241,.04);transform:translateX(2px);}
        @keyframes rowIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}

        .paper-icon{
          flex-shrink:0;width:40px;height:40px;
          background:rgba(99,102,241,.1);border:1px solid rgba(99,102,241,.15);
          border-radius:11px;display:flex;align-items:center;justify-content:center;color:#818cf8;
        }
        .paper-info{flex:1;min-width:0;}
        .paper-title{
          font-size:clamp(13px,3vw,15px);font-weight:600;color:#e2e8f0;
          white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-bottom:7px;
        }
        .paper-meta{display:flex;flex-wrap:wrap;gap:5px;}

        /* badges */
        .badge{font-family:'JetBrains Mono',monospace;font-size:10px;border-radius:6px;padding:2px 8px;white-space:nowrap;border:1px solid;}
        .badge-default{color:rgba(148,163,184,.7);background:rgba(255,255,255,.04);border-color:rgba(255,255,255,.08);}
        .badge-dept{color:#38bdf8;background:rgba(56,189,248,.06);border-color:rgba(56,189,248,.18);}
        .badge-sem{color:var(--c);background:color-mix(in srgb,var(--c) 8%,transparent);border-color:color-mix(in srgb,var(--c) 25%,transparent);}
        .badge-exam{color:#fb923c;background:rgba(251,146,60,.06);border-color:rgba(251,146,60,.18);}

        /* download button */
        .dl-btn{
          flex-shrink:0;display:flex;align-items:center;gap:7px;
          background:rgba(99,102,241,.1);border:1px solid rgba(99,102,241,.22);
          border-radius:10px;padding:9px 15px;cursor:pointer;
          color:#818cf8;font-family:'Sora',sans-serif;font-size:13px;font-weight:600;
          transition:all .2s;white-space:nowrap;
        }
        .dl-btn:hover:not(:disabled){background:rgba(99,102,241,.2);border-color:rgba(99,102,241,.45);transform:translateY(-1px);box-shadow:0 4px 14px rgba(99,102,241,.22);}
        .dl-btn:active:not(:disabled){transform:scale(.97);}
        .dl-btn:disabled{opacity:.4;cursor:not-allowed;}
        .dl-btn.dl-done{background:rgba(16,185,129,.1);border-color:rgba(16,185,129,.28);color:#10b981;}
        .dl-btn.dl-error{background:rgba(239,68,68,.1);border-color:rgba(239,68,68,.28);color:#f87171;}
        .dl-label{font-size:13px;}
        @media(max-width:480px){.dl-label{display:none;}.dl-btn{padding:9px 12px;}}

        .spinner{width:14px;height:14px;border-radius:50%;border:2px solid rgba(129,140,248,.25);border-top-color:#818cf8;animation:spin .7s linear infinite;display:inline-block;flex-shrink:0;}
        @keyframes spin{to{transform:rotate(360deg)}}

        /* skeleton */
        .skeleton-row{display:flex;align-items:center;gap:14px;background:rgba(13,18,32,.5);border:1px solid rgba(255,255,255,.03);border-radius:14px;padding:14px 16px;margin-bottom:8px;}
        .skel{background:linear-gradient(90deg,rgba(255,255,255,.04) 25%,rgba(255,255,255,.08) 50%,rgba(255,255,255,.04) 75%);background-size:200% 100%;animation:shimmer 1.5s infinite;border-radius:7px;}
        @keyframes shimmer{to{background-position:-200% 0}}
        .skel-icon{width:40px;height:40px;border-radius:11px;flex-shrink:0;}
        .skel-body{flex:1;}
        .skel-title{height:14px;width:60%;margin-bottom:10px;}
        .skel-tags{display:flex;gap:6px;}
        .skel-tag{height:18px;width:72px;border-radius:6px;}
        .skel-btn{width:95px;height:37px;border-radius:10px;flex-shrink:0;}

        /* empty / idle */
        .ps-state{text-align:center;padding:64px 20px;}
        .ps-state-icon{width:60px;height:60px;border-radius:18px;background:rgba(99,102,241,.07);border:1px solid rgba(99,102,241,.12);display:flex;align-items:center;justify-content:center;margin:0 auto 18px;color:rgba(99,102,241,.35);}
        .ps-state-title{font-size:16px;font-weight:600;color:rgba(226,232,240,.35);margin-bottom:7px;}
        .ps-state-sub{font-size:13px;color:rgba(148,163,184,.28);font-weight:300;line-height:1.6;}
      `}</style>

      <div className="ps-root">
        <div className="ps-inner">

          {/* Header */}
          <div className="ps-header">
            <p className="ps-eyebrow">// academic archive</p>
            <h1 className="ps-title">Find Your Paper</h1>
            <p className="ps-subtitle">Search by title, subject, department, semester or year</p>
          </div>

          {/* Search */}
          <div className={`ps-pill${focused ? " focused" : ""}`}>
            <div className="ps-search-icon"><SearchIcon /></div>

            <input
              ref={inputRef}
              className="ps-input"
              type="text"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              onKeyDown={handleKeyDown}
              placeholder="e.g. Mathematics, CSE, Sem 3, 2023, Final..."
              autoComplete="off"
              spellCheck="false"
            />

            <button className={`ps-clear${inputVal ? " show" : ""}`} onClick={handleClear} tabIndex={-1} aria-label="Clear">
              <ClearIcon />
            </button>

            <button className="ps-btn" onClick={triggerSearch} disabled={!inputVal.trim() || isLoading}>
              <span className="ps-btn-label">{isLoading ? "Searching..." : "Search"}</span>
              <SearchIcon size={14} />
            </button>
          </div>

          <p className="ps-kbd-hint">
            <kbd>/</kbd> focus &nbsp;·&nbsp; <kbd>Enter</kbd> search &nbsp;·&nbsp; <kbd>Esc</kbd> clear
          </p>

          {/* Loading */}
          {isLoading && [0,1,2].map(i => <SkeletonRow key={i} />)}

          {/* Results */}
          {hasResults && (
            <>
              <div className="results-header">
                <p className="results-count">
                  <strong>{results.length}</strong> paper{results.length !== 1 ? "s" : ""} found for &quot;{searchQuery}&quot;
                </p>
              </div>
              {results.map((paper, i) => (
                <PaperRow key={paper._id} paper={paper} index={i} />
              ))}
            </>
          )}

          {/* No results */}
          {noResults && (
            <div className="ps-state">
              <div className="ps-state-icon"><SearchIcon size={24} /></div>
              <p className="ps-state-title">No papers found</p>
              <p className="ps-state-sub">Try different keywords —<br />subject name, department, year or exam type</p>
            </div>
          )}

          {/* Idle */}
          {!searchQuery && !isLoading && (
            <div className="ps-state">
              <div className="ps-state-icon"><FileIcon /></div>
              <p className="ps-state-title">Search to find papers</p>
              <p className="ps-state-sub">Type anything above — title, subject,<br />department, semester or year</p>
            </div>
          )}

        </div>
      </div>
    </>
  );
}