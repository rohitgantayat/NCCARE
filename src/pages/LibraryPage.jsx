import { useState, useMemo } from "react";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";

// ── Book Data ──────────────────────────────────────────────────────────────────
// ── Helper to transform Convex data to UI format ──────────────────────────────
const transformBook = (book) => {
  // Deterministic color/emoji based on title length
  const colors = ["#3b82f6", "#ef4444", "#f59e0b", "#8b5cf6", "#10b981", "#ec4899", "#06b6d4"];
  const emojis = ["📖", "📚", "🔖", "📐", "🧬", "🧠", "💡"];
  const index = (book.title?.length || 0) % colors.length;

  return {
    ...book,
    id: book._id,
    type: "Book", // Default type as schema doesn't have it
    year: new Date(book.createdAt).getFullYear(),
    rating: 4.5, // Default rating
    pages: "N/A",
    color: colors[index],
    emoji: emojis[index],
  };
};

const CATEGORIES = ["All","Engineering","Medical","Arts","Commerce","Novels","Competitive"];

const FILTERS = {
  type:   ["All Types","Textbook","Reference","Fiction","Guide"],
  year:   ["All Years","2023","2022","2021","2020","2019","2018"],
  rating: ["All Ratings","4.9+","4.7+","4.5+","4.0+"],
};

// ── Star Rating ───────────────────────────────────────────────────────────────
const Stars = ({ rating }) => {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5;
  return (
    <span className="stars">
      {[...Array(5)].map((_, i) => (
        <span key={i} style={{ color: i < full ? "#fbbf24" : i === full && half ? "#fbbf24" : "#374151", fontSize: 11 }}>
          {i < full ? "★" : i === full && half ? "⯨" : "★"}
        </span>
      ))}
      <span className="rating-num">{rating}</span>
    </span>
  );
};

// ── Book Card ─────────────────────────────────────────────────────────────────
const BookCard = ({ book, index }) => {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      className="book-card"
      style={{ animationDelay: `${(index % 8) * 60}ms` }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Cover */}
      <div className="book-cover" style={{ background: `linear-gradient(145deg, ${book.color}22, ${book.color}44)`, borderColor: `${book.color}33` }}>
        <div className="book-emoji">{book.emoji}</div>
        <div className="book-cover-glow" style={{ background: book.color }} />
        <span className="book-type-badge">{book.type}</span>
      </div>

      {/* Info */}
      <div className="book-body">
        <h3 className="book-title">{book.title}</h3>
        <p className="book-author">by {book.author}</p>

        <div className="book-meta-row">
          <Stars rating={book.rating} />
          <span className="book-pages">{book.pages}p</span>
        </div>

        <div className="book-tags">
          <span className="tag tag-cat" style={{ color: book.color, borderColor: `${book.color}44`, background: `${book.color}11` }}>
            {book.category}
          </span>
          <span className="tag tag-year">{book.year}</span>
        </div>

        <div className="book-actions">
          <a href={book.fileUrl} target="_blank" rel="noopener noreferrer" className="btn-view">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
            Preview
          </a>
          <a href={book.fileUrl} download className="btn-dl" style={{ background: `linear-gradient(135deg, ${book.color}cc, ${book.color})` }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            Download
          </a>
        </div>
      </div>
    </div>
  );
};

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function LibraryPage() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({ type: "All Types", year: "All Years", rating: "All Ratings" });
  const [showFilters, setShowFilters] = useState(false);

  /* ✅ Fetch books from Convex */
  const booksQuery = useQuery(api.books.getBooks);
  const isLoading = booksQuery === undefined;

  const filtered = useMemo(() => {
    if (!booksQuery) return [];
    
    // Transform backend data to UI format
    const allBooks = booksQuery.map(transformBook);

    return allBooks.filter((b) => {
      const matchCat    = activeCategory === "All" || b.category === activeCategory;
      const matchSearch = !search || b.title.toLowerCase().includes(search.toLowerCase()) || b.author.toLowerCase().includes(search.toLowerCase());
      const matchType   = filters.type === "All Types" || b.type === filters.type;
      const matchYear   = filters.year === "All Years" || String(b.year) === filters.year;
      const matchRating = filters.rating === "All Ratings" || b.rating >= parseFloat(filters.rating);
      return matchCat && matchSearch && matchType && matchYear && matchRating;
    });
  }, [booksQuery, activeCategory, search, filters]);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=Playfair+Display:wght@700;800&display=swap');
        *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}

        .lib-root {
          font-family: 'Outfit', sans-serif;
          background: #060814;
          min-height: 100vh;
          color: #e2e8f0;
          overflow-x: hidden;
        }

        /* ── Animated background ── */
        .lib-bg {
          position: fixed; inset: 0; z-index: 0; pointer-events: none;
          background:
            radial-gradient(ellipse 100% 60% at 10% 0%,  rgba(99,102,241,0.18) 0%, transparent 55%),
            radial-gradient(ellipse 80%  50% at 90% 10%, rgba(139,92,246,0.12) 0%, transparent 50%),
            radial-gradient(ellipse 60%  40% at 50% 80%, rgba(59,130,246,0.08) 0%, transparent 55%);
        }
        .lib-grid-overlay {
          position: fixed; inset: 0; z-index: 0; pointer-events: none;
          background-image:
            linear-gradient(rgba(99,102,241,0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(99,102,241,0.04) 1px, transparent 1px);
          background-size: 60px 60px;
          mask-image: radial-gradient(ellipse 80% 80% at 50% 50%, black 0%, transparent 100%);
        }

        .lib-inner { position: relative; z-index: 1; }

        /* ── HERO ── */
        .hero {
          text-align: center;
          padding: 72px 24px 52px;
          position: relative;
        }
        .hero-badge {
          display: inline-flex; align-items: center; gap: 8px;
          background: rgba(99,102,241,0.12);
          border: 1px solid rgba(99,102,241,0.25);
          border-radius: 100px;
          padding: 6px 16px;
          font-size: 12px; font-weight: 500;
          color: #a5b4fc;
          letter-spacing: 0.08em; text-transform: uppercase;
          margin-bottom: 24px;
          animation: fadeDown 0.6s ease both;
        }
        .hero-dot { width: 7px; height: 7px; border-radius: 50%; background: #6366f1; animation: pulse 2s infinite; }
        @keyframes pulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.5;transform:scale(0.8)} }

        .hero-title {
          font-family: 'Playfair Display', serif;
          font-size: clamp(38px, 8vw, 72px);
          font-weight: 800;
          line-height: 1.05;
          letter-spacing: -0.02em;
          margin-bottom: 18px;
          animation: fadeDown 0.6s 0.1s ease both;
          background: linear-gradient(135deg, #e2e8f0 0%, #a5b4fc 50%, #7c3aed 100%);
          -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
        }
        .hero-sub {
          font-size: clamp(15px, 3vw, 18px);
          color: rgba(148,163,184,0.65);
          font-weight: 300;
          max-width: 520px; margin: 0 auto 40px;
          animation: fadeDown 0.6s 0.2s ease both;
          line-height: 1.6;
        }

        /* hero stats */
        .hero-stats {
          display: flex; justify-content: center; gap: 40px;
          animation: fadeDown 0.6s 0.3s ease both;
          margin-bottom: 8px;
        }
        .hero-stat { text-align: center; }
        .hero-stat-val { font-size: 24px; font-weight: 800; color: #a5b4fc; }
        .hero-stat-lbl { font-size: 11px; color: rgba(148,163,184,0.45); letter-spacing: 0.1em; text-transform: uppercase; margin-top: 2px; }

        @keyframes fadeDown { from{opacity:0;transform:translateY(-16px)} to{opacity:1;transform:translateY(0)} }

        /* ── SEARCH BAR ── */
        .search-section {
          max-width: 820px; margin: 0 auto;
          padding: 0 20px 40px;
          animation: fadeUp 0.6s 0.35s ease both;
        }
        @keyframes fadeUp { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }

        .search-wrap {
          display: flex; align-items: center; gap: 10px;
          background: rgba(15,20,40,0.85);
          border: 1.5px solid rgba(99,102,241,0.2);
          border-radius: 16px;
          padding: 7px 7px 7px 20px;
          backdrop-filter: blur(20px);
          transition: border-color 0.3s, box-shadow 0.3s;
          margin-bottom: 12px;
        }
        .search-wrap:focus-within {
          border-color: rgba(99,102,241,0.55);
          box-shadow: 0 0 0 3px rgba(99,102,241,0.08), 0 0 30px rgba(99,102,241,0.1);
        }
        .search-icon { color: rgba(148,163,184,0.4); display: flex; flex-shrink: 0; }
        .search-wrap:focus-within .search-icon { color: #818cf8; }
        .search-input {
          flex: 1; background: transparent; border: none; outline: none;
          font-family: 'Outfit', sans-serif; font-size: 15px; color: #e2e8f0;
          caret-color: #818cf8; padding: 9px 0;
        }
        .search-input::placeholder { color: rgba(148,163,184,0.3); }
        .filter-toggle-btn {
          display: flex; align-items: center; gap: 6px;
          background: rgba(99,102,241,0.12); border: 1px solid rgba(99,102,241,0.2);
          border-radius: 10px; padding: 9px 14px;
          color: #a5b4fc; font-family: 'Outfit',sans-serif; font-size: 13px; font-weight: 500;
          cursor: pointer; transition: all 0.2s; white-space: nowrap;
        }
        .filter-toggle-btn:hover { background: rgba(99,102,241,0.2); }
        .filter-toggle-btn.active { background: rgba(99,102,241,0.25); border-color: rgba(99,102,241,0.5); }

        /* filter pills row */
        .filter-row {
          display: flex; gap: 10px; flex-wrap: wrap;
          overflow: hidden;
          max-height: 0; opacity: 0;
          transition: max-height 0.35s ease, opacity 0.3s ease;
        }
        .filter-row.open { max-height: 200px; opacity: 1; }
        .filter-select {
          background: rgba(15,20,40,0.85); border: 1px solid rgba(99,102,241,0.18);
          border-radius: 10px; padding: 8px 14px;
          color: #cbd5e1; font-family: 'Outfit',sans-serif; font-size: 13px;
          cursor: pointer; outline: none; transition: border-color 0.2s;
          backdrop-filter: blur(10px);
        }
        .filter-select:hover { border-color: rgba(99,102,241,0.4); }

        /* ── CATEGORY TABS ── */
        .cat-section {
          max-width: 1200px; margin: 0 auto;
          padding: 0 20px 32px;
          animation: fadeUp 0.6s 0.4s ease both;
        }
        .cat-tabs {
          display: flex; gap: 8px; overflow-x: auto;
          scrollbar-width: none; padding-bottom: 4px;
        }
        .cat-tabs::-webkit-scrollbar { display: none; }
        .cat-tab {
          flex-shrink: 0;
          background: rgba(15,20,40,0.7); border: 1px solid rgba(255,255,255,0.06);
          border-radius: 100px; padding: 8px 20px;
          color: rgba(148,163,184,0.6); font-family: 'Outfit',sans-serif;
          font-size: 13px; font-weight: 500;
          cursor: pointer; transition: all 0.2s; white-space: nowrap;
        }
        .cat-tab:hover { border-color: rgba(99,102,241,0.3); color: #a5b4fc; }
        .cat-tab.active {
          background: linear-gradient(135deg, rgba(99,102,241,0.3), rgba(139,92,246,0.25));
          border-color: rgba(99,102,241,0.5);
          color: #e2e8f0; font-weight: 600;
          box-shadow: 0 0 20px rgba(99,102,241,0.15);
        }

        /* ── RESULTS COUNT ── */
        .results-bar {
          max-width: 1200px; margin: 0 auto;
          padding: 0 20px 20px;
          display: flex; align-items: center; justify-content: space-between;
        }
        .results-txt {
          font-size: 13px; color: rgba(148,163,184,0.45);
          font-family: monospace; letter-spacing: 0.05em;
        }
        .results-txt strong { color: #818cf8; }

        /* ── BOOK GRID ── */
        .book-grid {
          max-width: 1200px; margin: 0 auto;
          padding: 0 20px 80px;
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
          gap: 20px;
        }
        @media(max-width:640px) {
          .book-grid { grid-template-columns: repeat(2, 1fr); gap: 12px; }
          .hero-stats { gap: 24px; }
        }
        @media(max-width:380px) {
          .book-grid { grid-template-columns: 1fr; }
        }

        /* ── BOOK CARD ── */
        .book-card {
          background: rgba(13,18,35,0.8);
          border: 1px solid rgba(255,255,255,0.06);
          border-radius: 18px; overflow: hidden;
          animation: cardIn 0.45s ease both;
          transition: transform 0.25s, border-color 0.25s, box-shadow 0.25s;
          display: flex; flex-direction: column;
        }
        .book-card:hover {
          transform: translateY(-6px);
          border-color: rgba(99,102,241,0.25);
          box-shadow: 0 20px 50px rgba(0,0,0,0.4), 0 0 0 1px rgba(99,102,241,0.1);
        }
        @keyframes cardIn { from{opacity:0;transform:translateY(18px)} to{opacity:1;transform:translateY(0)} }

        /* cover */
        .book-cover {
          position: relative; height: 160px;
          display: flex; align-items: center; justify-content: center;
          border-bottom: 1px solid rgba(255,255,255,0.05);
          overflow: hidden;
        }
        .book-emoji { font-size: 56px; position: relative; z-index: 1; filter: drop-shadow(0 4px 20px rgba(0,0,0,0.4)); }
        .book-cover-glow {
          position: absolute; width: 80px; height: 80px; border-radius: 50%;
          opacity: 0.2; filter: blur(30px);
          top: 50%; left: 50%; transform: translate(-50%,-50%);
          transition: opacity 0.3s;
        }
        .book-card:hover .book-cover-glow { opacity: 0.4; }
        .book-type-badge {
          position: absolute; top: 10px; right: 10px;
          background: rgba(0,0,0,0.5); border: 1px solid rgba(255,255,255,0.1);
          border-radius: 6px; padding: 2px 8px;
          font-size: 10px; font-weight: 600; letter-spacing: 0.05em;
          color: rgba(203,213,225,0.7); backdrop-filter: blur(8px);
        }

        /* body */
        .book-body { padding: 16px; display: flex; flex-direction: column; flex: 1; }
        .book-title {
          font-size: 14px; font-weight: 700; color: #e2e8f0;
          margin-bottom: 4px; line-height: 1.35;
          display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
        }
        .book-author { font-size: 12px; color: rgba(148,163,184,0.5); margin-bottom: 10px; }

        .book-meta-row { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }
        .stars { display: flex; align-items: center; gap: 2px; }
        .rating-num { font-size: 11px; color: rgba(148,163,184,0.5); margin-left: 4px; font-family: monospace; }
        .book-pages { font-size: 10px; color: rgba(148,163,184,0.35); font-family: monospace; }

        .book-tags { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 14px; }
        .tag { font-size: 10px; font-weight: 500; border-radius: 6px; padding: 2px 8px; border: 1px solid; }
        .tag-year { color: rgba(148,163,184,0.5); border-color: rgba(255,255,255,0.08); background: rgba(255,255,255,0.04); }

        /* actions */
        .book-actions { display: flex; gap: 7px; margin-top: auto; }
        .btn-view {
          flex: 1; display: flex; align-items: center; justify-content: center; gap: 5px;
          background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.08);
          border-radius: 9px; padding: 8px 0;
          color: rgba(203,213,225,0.7); font-family: 'Outfit',sans-serif;
          font-size: 12px; font-weight: 500; cursor: pointer;
          transition: all 0.2s;
          text-decoration: none;
        }
        .btn-view:hover { background: rgba(255,255,255,0.1); color: #e2e8f0; }
        .btn-dl {
          flex: 1.4; display: flex; align-items: center; justify-content: center; gap: 5px;
          border: none; border-radius: 9px; padding: 8px 0;
          color: #fff; font-family: 'Outfit',sans-serif;
          font-size: 12px; font-weight: 600; cursor: pointer;
          transition: all 0.2s; opacity: 0.9;
          text-decoration: none;
        }
        .btn-dl:hover { opacity: 1; transform: translateY(-1px); box-shadow: 0 6px 16px rgba(0,0,0,0.3); }

        /* ── EMPTY STATE ── */
        .empty-state {
          grid-column: 1 / -1; text-align: center; padding: 80px 20px;
          color: rgba(148,163,184,0.3);
        }
        .empty-icon { font-size: 56px; margin-bottom: 16px; opacity: 0.4; }
        .empty-title { font-size: 18px; font-weight: 600; color: rgba(226,232,240,0.3); margin-bottom: 8px; }
        .empty-sub { font-size: 13px; }
      `}</style>

      <div className="lib-root">
        <div className="lib-bg" />
        <div className="lib-grid-overlay" />

        <div className="lib-inner">

          {/* ── HERO ── */}
          <section className="hero">
            <div className="hero-badge">
              <span className="hero-dot" />
              Digital Library
            </div>
            <h1 className="hero-title">Explore. Learn. Grow.</h1>
            <p className="hero-sub">
              Explore thousands of books across all categories — academic, competitive, fiction &amp; more
            </p>
            <div className="hero-stats">
              <div className="hero-stat">
                <div className="hero-stat-val">1k+</div>
                <div className="hero-stat-lbl">Books</div>
              </div>
              <div className="hero-stat">
                <div className="hero-stat-val">24</div>
                <div className="hero-stat-lbl">Subjects</div>
              </div>
              <div className="hero-stat">
                <div className="hero-stat-val">Free</div>
                <div className="hero-stat-lbl">Access</div>
              </div>
            </div>
          </section>

          {/* ── SEARCH ── */}
          <section className="search-section">
            <div className="search-wrap">
              <div className="search-icon">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
              </div>
              <input
                className="search-input"
                type="text"
                placeholder="Search by title, author, subject..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <button
                className={`filter-toggle-btn${showFilters ? " active" : ""}`}
                onClick={() => setShowFilters(!showFilters)}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>
                Filters
              </button>
            </div>

            {/* filter dropdowns */}
            <div className={`filter-row${showFilters ? " open" : ""}`}>
              {Object.entries(FILTERS).map(([key, opts]) => (
                <select
                  key={key}
                  className="filter-select"
                  value={filters[key]}
                  onChange={(e) => setFilters((f) => ({ ...f, [key]: e.target.value }))}
                >
                  {opts.map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
              ))}
            </div>
          </section>

          {/* ── CATEGORY TABS ── */}
          <section className="cat-section">
            <div className="cat-tabs">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  className={`cat-tab${activeCategory === cat ? " active" : ""}`}
                  onClick={() => setActiveCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          </section>

          {/* ── RESULTS BAR ── */}
          <div className="results-bar">
            <p className="results-txt">
              {isLoading ? (
                <span>Loading books...</span>
              ) : (
                <>
                  Showing <strong>{filtered.length}</strong> of {booksQuery?.length || 0} books
                  {activeCategory !== "All" ? ` in ${activeCategory}` : ""}
                  {search ? ` for "${search}"` : ""}
                </>
              )}
            </p>
          </div>

          {/* ── BOOK GRID ── */}
          <div className="book-grid">
            {filtered.length > 0
              ? filtered.map((book, i) => <BookCard key={book.id} book={book} index={i} />)
              : (
                <div className="empty-state">
                  <div className="empty-icon">📭</div>
                  <p className="empty-title">No books found</p>
                  <p className="empty-sub">Try different keywords or change the filters</p>
                </div>
              )
            }
          </div>

        </div>
      </div>
    </>
  );
}