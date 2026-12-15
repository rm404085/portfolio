import { useEffect, useRef, useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'https://portfoliobackend-pied.vercel.app';

const QUICK_CATEGORIES = ['IT / Dev', 'Backend', 'Frontend', 'Security', 'IT Support'];
const HUES = [172, 258, 200, 330, 40, 140];

function hueFor(text) {
  let h = 0;
  for (const c of text || '') h = (h * 31 + c.charCodeAt(0)) % 997;
  return HUES[h % HUES.length];
}

function parseDate(v) {
  if (!v) return null;
  const d = new Date(String(v).slice(0, 10) + 'T00:00:00');
  return isNaN(d.getTime()) ? null : d;
}

/* ---------- hooks ---------- */

function useReveal(ref) {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: '0px 0px -8% 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
  return seen;
}

function useCountUp(target, duration = 900) {
  const [value, setValue] = useState(0);
  const prev = useRef(0);
  useEffect(() => {
    const from = prev.current;
    const start = performance.now();
    let raf;
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 4);
      setValue(Math.round(from + (target - from) * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
      else prev.current = target;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return value;
}

/* ---------- log card ---------- */

function LogRow({ item, index, isNew }) {
  const rowRef = useRef(null);
  const seen = useReveal(rowRef);
  const hue = hueFor(item.category);
  const date = parseDate(item.work_date);

  const canTilt =
    typeof window !== 'undefined' &&
    window.matchMedia('(hover: hover)').matches &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function onMove(e) {
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    el.style.setProperty('--mx', `${x}px`);
    el.style.setProperty('--my', `${y}px`);
    if (canTilt) {
      el.style.setProperty('--rx', `${((y / r.height) - 0.5) * -5}deg`);
      el.style.setProperty('--ry', `${((x / r.width) - 0.5) * 5}deg`);
    }
  }

  function onLeave(e) {
    e.currentTarget.style.setProperty('--rx', '0deg');
    e.currentTarget.style.setProperty('--ry', '0deg');
  }

  const dateBlock = date ? (
    <>
      <div className="dl-display dl-day">{String(date.getDate()).padStart(2, '0')}</div>
      <div className="dl-month">
        {date.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })}
      </div>
    </>
  ) : (
    <div className="dl-month">{item.work_date}</div>
  );

  return (
    <li
      ref={rowRef}
      className={`dl-row ${seen ? 'is-in' : ''}`}
      style={{ '--h': hue, '--d': `${(index % 4) * 70}ms` }}
    >
      <div className="dl-date-col">{dateBlock}</div>
      <span className="dl-node" aria-hidden="true" />

      <article
        className={`dl-card ${isNew ? 'dl-new' : ''}`}
        onMouseMove={onMove}
        onMouseLeave={onLeave}
      >
        <div className="dl-card-inner">
          <div className="dl-meta">
            <span className="dl-chip">{item.category}</span>
            <span className="dl-date-inline">
              {date
                ? date.toLocaleDateString('en-GB', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  })
                : item.work_date}
            </span>
          </div>
          <h3 className="dl-display dl-card-title">{item.title}</h3>
          <p className="dl-card-text">{item.summary}</p>
        </div>
      </article>
    </li>
  );
}

function SkeletonRows() {
  return (
    <div className="dl-skel-wrap" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <div key={i} className="dl-skel" style={{ animationDelay: `${i * 120}ms` }}>
          <span className="dl-skel-line w1" />
          <span className="dl-skel-line w2" />
          <span className="dl-skel-line w3" />
        </div>
      ))}
    </div>
  );
}

/* ---------- main ---------- */

export default function DailyLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [newId, setNewId] = useState(null);

  const [showForm, setShowForm] = useState(false);
  const [adminToken, setAdminToken] = useState('');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('IT / Dev');
  const [summary, setSummary] = useState('');
  const [workDate, setWorkDate] = useState(
    () => new Date().toISOString().split('T')[0]
  );
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [statusType, setStatusType] = useState('ok');

  const listRef = useRef(null);
  const count = useCountUp(logs.length);

  async function fetchLogs() {
    try {
      setLoading(true);
      setError('');
      const res = await fetch(`${API_URL}/api/logs`);
      if (!res.ok) throw new Error('Failed to load daily logs');
      const data = await res.json();
      setLogs(data);
    } catch (err) {
      setError(err.message || 'Error loading logs');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchLogs();
  }, []);

  // Timeline spine fills as you scroll
  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = (vh * 0.65 - r.top) / r.height;
      el.style.setProperty('--p', Math.min(1, Math.max(0, p)).toFixed(4));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [logs.length, loading]);

  async function handleCreateLog(e) {
    e.preventDefault();
    setStatusMsg('');

    if (!adminToken.trim()) {
      setStatusType('err');
      setStatusMsg('Admin token required to add a log.');
      return;
    }

    try {
      setSubmitting(true);
      const res = await fetch(`${API_URL}/api/logs`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-token': adminToken.trim(),
        },
        body: JSON.stringify({
          title,
          category,
          summary,
          work_date: workDate,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not create log');
      }

      setLogs((prev) => [data, ...prev]);
      setNewId(data._id);
      setTitle('');
      setSummary('');
      setStatusType('ok');
      setStatusMsg('Log saved to MongoDB!');
    } catch (err) {
      setStatusType('err');
      setStatusMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  const words = 'Daily IT & Dev Work Log'.split(' ');

  return (
    <section id="daily-logs" className="dl-root">
      <style>{CSS}</style>

      <div className="dl-bg" aria-hidden="true">
        <span className="dl-blob b1" />
        <span className="dl-blob b2" />
        <span className="dl-grid" />
      </div>

      <div className="mx-auto max-w-4xl px-4 py-16 relative">
        {/* header */}
        <header className="dl-header">
          <div>
            <h2 className="dl-display dl-title" aria-label="Daily IT & Dev Work Log">
              {words.map((w, i) => (
                <span className="dl-word" key={i} aria-hidden="true">
                  <span className="dl-word-in" style={{ animationDelay: `${120 + i * 90}ms` }}>
                    {w}
                  </span>
                  {i < words.length - 1 ? '\u00A0' : ''}
                </span>
              ))}
            </h2>
            <p className="dl-sub">
              Proof-of-work log backed by Express &amp; MongoDB Atlas.
            </p>
          </div>

          <div className="dl-actions">
            <div className="dl-stat" title="Total entries">
              <span className="dl-live" aria-hidden="true" />
              <span className="dl-display dl-stat-num">{count}</span>
              <span className="dl-stat-label">entries logged</span>
            </div>

            <button
              type="button"
              onClick={() => setShowForm((p) => !p)}
              aria-expanded={showForm}
              aria-controls="dl-form-panel"
              className={`dl-btn dl-btn-ghost ${showForm ? 'is-open' : ''}`}
            >
              <span className="dl-plus" aria-hidden="true" />
              {showForm ? 'Close form' : 'Add log'}
            </button>
          </div>
        </header>

        {/* form */}
        <div
          id="dl-form-panel"
          className={`dl-panel ${showForm ? 'open' : ''}`}
          aria-hidden={!showForm}
        >
          <div className="dl-panel-inner">
            <form onSubmit={handleCreateLog} className="dl-form">
              <div className="dl-form-grid">
                <label className="dl-field">
                  <span>Admin token</span>
                  <input
                    type="password"
                    value={adminToken}
                    onChange={(e) => setAdminToken(e.target.value)}
                    placeholder="Enter ADMIN_TOKEN"
                    className="dl-input"
                    autoComplete="off"
                  />
                </label>
                <label className="dl-field">
                  <span>Date</span>
                  <input
                    type="date"
                    value={workDate}
                    onChange={(e) => setWorkDate(e.target.value)}
                    className="dl-input"
                  />
                </label>
              </div>

              <div className="dl-form-grid">
                <label className="dl-field">
                  <span>Title</span>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g., Resolved DNS & firewall issue"
                    className="dl-input"
                  />
                </label>
                <div className="dl-field">
                  <span>Category</span>
                  <input
                    type="text"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="IT Support / Backend / Security"
                    className="dl-input"
                  />
                  <div className="dl-quick">
                    {QUICK_CATEGORIES.map((c) => (
                      <button
                        type="button"
                        key={c}
                        onClick={() => setCategory(c)}
                        className={`dl-quick-chip ${category === c ? 'active' : ''}`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <label className="dl-field">
                <span>Summary</span>
                <textarea
                  rows={3}
                  required
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="What was done, root cause, and outcome..."
                  className="dl-input"
                />
              </label>

              <div className="dl-form-foot">
                <button type="submit" disabled={submitting} className="dl-btn dl-btn-primary">
                  {submitting && <span className="dl-spin" aria-hidden="true" />}
                  {submitting ? 'Saving...' : 'Save log'}
                </button>
                {statusMsg && (
                  <span
                    key={statusMsg}
                    role="status"
                    className={`dl-status ${statusType === 'ok' ? 'ok' : 'err'}`}
                  >
                    {statusMsg}
                  </span>
                )}
              </div>
            </form>
          </div>
        </div>

        {/* states */}
        {loading && <SkeletonRows />}

        {error && (
          <div className="dl-error" role="alert">
            <span>{error}</span>
            <button type="button" className="dl-btn dl-btn-ghost" onClick={fetchLogs}>
              Try again
            </button>
          </div>
        )}

        {!loading && !error && logs.length === 0 && (
          <div className="dl-empty">
            <p className="dl-display">No work logs yet</p>
            <p>Add your first log and it starts the timeline.</p>
            <button type="button" className="dl-btn dl-btn-primary" onClick={() => setShowForm(true)}>
              Add the first log
            </button>
          </div>
        )}

        {/* timeline */}
        {!loading && logs.length > 0 && (
          <ol ref={listRef} className="dl-list">
            <span className="dl-spine" aria-hidden="true">
              <span className="dl-spine-fill" />
            </span>
            {logs.map((item, i) => (
              <LogRow key={item._id} item={item} index={i} isNew={item._id === newId} />
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}

/* ---------- styles ---------- */

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700;12..96,800&family=Instrument+Sans:wght@400;500;600&display=swap');

.dl-root{
  --ink:#0A0F22; --panel:#111838; --line:#232C58; --text:#E8ECFF; --muted:#8E98C4; --accent:#5EEAD4;
  position:relative; isolation:isolate; overflow:hidden; background:var(--ink); color:var(--text);
  font-family:'Instrument Sans',system-ui,sans-serif;
}
.dl-display{font-family:'Bricolage Grotesque','Instrument Sans',system-ui,sans-serif; letter-spacing:-0.02em}

/* background */
.dl-bg{position:absolute; inset:0; z-index:-1; pointer-events:none}
.dl-blob{position:absolute; width:46rem; height:46rem; border-radius:50%; filter:blur(110px); opacity:.35}
.dl-blob.b1{background:#2dd4bf; top:-22rem; left:-14rem; animation:dl-drift1 26s ease-in-out infinite alternate}
.dl-blob.b2{background:#7c5cff; bottom:-24rem; right:-16rem; animation:dl-drift2 32s ease-in-out infinite alternate}
.dl-grid{position:absolute; inset:0;
  background-image:linear-gradient(rgba(140,160,255,.06) 1px,transparent 1px),linear-gradient(90deg,rgba(140,160,255,.06) 1px,transparent 1px);
  background-size:44px 44px;
  -webkit-mask-image:radial-gradient(ellipse at 50% 20%,#000 0%,transparent 70%);
  mask-image:radial-gradient(ellipse at 50% 20%,#000 0%,transparent 70%)}
@keyframes dl-drift1{to{transform:translate(9rem,6rem) scale(1.15)}}
@keyframes dl-drift2{to{transform:translate(-8rem,-5rem) scale(1.1)}}

/* header */
.dl-header{display:flex; flex-wrap:wrap; align-items:flex-end; justify-content:space-between; gap:1.5rem; margin-bottom:2rem}
.dl-title{font-size:clamp(2rem,5vw,3.25rem); font-weight:800; line-height:1.05; margin:0}
.dl-word{display:inline-block; overflow:hidden; vertical-align:bottom; padding-bottom:.1em}
.dl-word-in{display:inline-block; transform:translateY(110%); animation:dl-word-up .9s cubic-bezier(.16,1,.3,1) forwards}
@keyframes dl-word-up{to{transform:translateY(0)}}
.dl-sub{margin:.75rem 0 0; color:var(--muted); font-size:.95rem; opacity:0; animation:dl-fade 1s .7s ease forwards}
@keyframes dl-fade{to{opacity:1}}

.dl-actions{display:flex; align-items:center; gap:.75rem; opacity:0; animation:dl-fade 1s .8s ease forwards}
.dl-stat{display:flex; align-items:center; gap:.5rem; padding:.55rem .9rem; border:1px solid var(--line); border-radius:999px; background:rgba(17,24,56,.6); backdrop-filter:blur(8px)}
.dl-stat-num{font-weight:700; font-size:1.05rem; font-variant-numeric:tabular-nums}
.dl-stat-label{color:var(--muted); font-size:.8rem}
.dl-live{width:8px; height:8px; border-radius:50%; background:var(--accent); position:relative}
.dl-live::after{content:''; position:absolute; inset:0; border-radius:50%; background:var(--accent); animation:dl-ping 1.8s cubic-bezier(0,0,.2,1) infinite}
@keyframes dl-ping{0%{transform:scale(1); opacity:.7}100%{transform:scale(3.2); opacity:0}}

/* buttons */
.dl-btn{position:relative; overflow:hidden; display:inline-flex; align-items:center; gap:.5rem; border-radius:12px; padding:.65rem 1.1rem; font-size:.875rem; font-weight:600; cursor:pointer; transition:transform .25s cubic-bezier(.16,1,.3,1), box-shadow .3s, border-color .3s, background .3s}
.dl-btn:focus-visible{outline:2px solid var(--accent); outline-offset:3px}
.dl-btn:active{transform:scale(.96)}
.dl-btn-ghost{border:1px solid var(--line); background:rgba(17,24,56,.6); color:var(--text)}
.dl-btn-ghost:hover{border-color:var(--accent); box-shadow:0 0 0 4px rgba(94,234,212,.1)}
.dl-btn-primary{border:0; background:var(--accent); color:#04211D}
.dl-btn-primary:hover{transform:translateY(-2px); box-shadow:0 10px 30px -8px rgba(94,234,212,.6)}
.dl-btn-primary:disabled{opacity:.6; cursor:not-allowed; transform:none; box-shadow:none}
.dl-btn-primary::after{content:''; position:absolute; top:0; left:-60%; width:40%; height:100%; background:linear-gradient(100deg,transparent,rgba(255,255,255,.55),transparent); transform:skewX(-20deg); transition:left .7s ease}
.dl-btn-primary:hover::after{left:130%}
.dl-plus{position:relative; width:12px; height:12px; transition:transform .5s cubic-bezier(.16,1,.3,1)}
.dl-plus::before,.dl-plus::after{content:''; position:absolute; background:currentColor; border-radius:2px}
.dl-plus::before{left:5px; top:0; width:2px; height:12px}
.dl-plus::after{top:5px; left:0; height:2px; width:12px}
.dl-btn.is-open .dl-plus{transform:rotate(135deg)}
.dl-spin{width:14px; height:14px; border-radius:50%; border:2px solid rgba(4,33,29,.3); border-top-color:#04211D; animation:dl-rot .7s linear infinite}
@keyframes dl-rot{to{transform:rotate(360deg)}}

/* form panel */
.dl-panel{display:grid; grid-template-rows:0fr; opacity:0; visibility:hidden; transition:grid-template-rows .7s cubic-bezier(.16,1,.3,1), opacity .5s ease, visibility 0s linear .7s}
.dl-panel.open{grid-template-rows:1fr; opacity:1; visibility:visible; transition-delay:0s}
.dl-panel-inner{min-height:0; overflow:hidden}
.dl-form{margin:0 0 2.5rem; padding:1.4rem; border:1px solid var(--line); border-radius:20px; background:linear-gradient(180deg,rgba(23,30,64,.8),rgba(14,20,48,.8)); backdrop-filter:blur(10px); display:grid; gap:1rem; transform:translateY(-12px); transition:transform .7s cubic-bezier(.16,1,.3,1)}
.dl-panel.open .dl-form{transform:none}
.dl-form-grid{display:grid; gap:1rem}
@media(min-width:640px){.dl-form-grid{grid-template-columns:1fr 1fr}}
.dl-field{display:grid; gap:.4rem; align-content:start}
.dl-field>span{font-size:.78rem; font-weight:500; color:var(--muted)}
.dl-input{width:100%; background:#0D1330; border:1px solid var(--line); border-radius:12px; padding:.7rem .85rem; color:var(--text); font:inherit; font-size:.9rem; color-scheme:dark; resize:vertical; transition:border-color .25s, box-shadow .25s, background .25s}
.dl-input::placeholder{color:#5B658F}
.dl-input:focus{outline:none; border-color:var(--accent); background:#0F1638; box-shadow:0 0 0 4px rgba(94,234,212,.12)}
.dl-quick{display:flex; flex-wrap:wrap; gap:.4rem; margin-top:.15rem}
.dl-quick-chip{border:1px solid var(--line); background:transparent; color:var(--muted); font-size:.72rem; padding:.25rem .6rem; border-radius:999px; cursor:pointer; transition:all .25s cubic-bezier(.16,1,.3,1)}
.dl-quick-chip:hover{color:var(--text); border-color:var(--muted); transform:translateY(-1px)}
.dl-quick-chip.active{color:#04211D; background:var(--accent); border-color:var(--accent)}
.dl-form-foot{display:flex; align-items:center; gap:1rem; flex-wrap:wrap}
.dl-status{font-size:.85rem; animation:dl-status-in .5s cubic-bezier(.2,.9,.3,1.3) both}
.dl-status.ok{color:#6ee7b7}
.dl-status.err{color:#fda4af}
@keyframes dl-status-in{from{opacity:0; transform:translateX(-10px)}to{opacity:1; transform:none}}

/* timeline */
.dl-list{--spine:7px; position:relative; list-style:none; margin:0; padding:0; display:grid; gap:1.5rem}
@media(min-width:768px){.dl-list{--spine:7.5rem}}
.dl-spine{position:absolute; top:0; bottom:0; left:calc(var(--spine) - 1px); width:2px; background:var(--line); border-radius:2px}
.dl-spine-fill{position:absolute; left:0; top:0; width:100%; height:calc(var(--p,0) * 100%); background:linear-gradient(180deg,#7c5cff,var(--accent)); border-radius:2px; transition:height .15s linear}
.dl-spine-fill::after{content:''; position:absolute; left:50%; bottom:-5px; width:10px; height:10px; margin-left:-5px; border-radius:50%; background:var(--accent); box-shadow:0 0 18px 4px rgba(94,234,212,.7)}

.dl-row{position:relative; padding-left:2rem; opacity:0; transform:translateY(28px); filter:blur(6px);
  transition:opacity .9s ease, transform .9s cubic-bezier(.16,1,.3,1), filter .9s ease; transition-delay:var(--d,0ms)}
.dl-row.is-in{opacity:1; transform:none; filter:none}
@media(min-width:768px){.dl-row{padding-left:8.5rem}}

.dl-date-col{display:none}
@media(min-width:768px){
  .dl-date-col{display:block; position:absolute; left:0; top:.9rem; width:6.25rem; text-align:right}
  .dl-date-inline{display:none}
}
.dl-day{font-size:2rem; font-weight:800; line-height:1}
.dl-month{margin-top:.2rem; font-size:.75rem; color:var(--muted)}

.dl-node{position:absolute; top:1.35rem; left:calc(var(--spine) - 7px); width:14px; height:14px; border-radius:50%; background:var(--ink); border:2px solid var(--line); transition:all .7s cubic-bezier(.16,1,.3,1) .25s}
.dl-row.is-in .dl-node{border-color:hsl(var(--h) 85% 65%); background:hsl(var(--h) 85% 65%); box-shadow:0 0 0 5px hsl(var(--h) 85% 65% / .15), 0 0 20px hsl(var(--h) 85% 65% / .6)}

/* card */
.dl-card{position:relative; border-radius:18px; border:1px solid var(--line);
  background:linear-gradient(180deg,rgba(23,30,64,.78),rgba(14,20,48,.78)); backdrop-filter:blur(8px);
  transform:perspective(900px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));
  transition:transform .3s ease-out, border-color .4s, box-shadow .4s}
.dl-card:hover{box-shadow:0 24px 50px -24px rgba(0,0,0,.8)}
.dl-card::before{content:''; position:absolute; inset:0; border-radius:inherit; pointer-events:none; opacity:0; transition:opacity .35s;
  background:radial-gradient(340px circle at var(--mx,50%) var(--my,50%), hsl(var(--h) 90% 65% / .13), transparent 60%)}
.dl-card::after{content:''; position:absolute; inset:-1px; border-radius:inherit; padding:1px; pointer-events:none; opacity:0; transition:opacity .35s;
  background:radial-gradient(240px circle at var(--mx,50%) var(--my,50%), hsl(var(--h) 90% 70% / .95), transparent 60%);
  -webkit-mask:linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite:xor;
  mask:linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)}
.dl-card:hover::before,.dl-card:hover::after{opacity:1}
.dl-card-inner{position:relative; padding:1.1rem 1.3rem 1.25rem}
.dl-meta{display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:.5rem; margin-bottom:.7rem}
.dl-chip{font-size:.74rem; font-weight:600; padding:.22rem .65rem; border-radius:999px; color:hsl(var(--h) 90% 76%); background:hsl(var(--h) 80% 60% / .12); border:1px solid hsl(var(--h) 80% 60% / .3)}
.dl-date-inline{font-size:.75rem; color:var(--muted)}
.dl-card-title{margin:0; font-size:1.2rem; font-weight:700; line-height:1.25}
.dl-card-text{margin:.5rem 0 0; color:#B8C0E6; font-size:.92rem; line-height:1.65; max-width:68ch}

/* new entry */
.dl-new{animation:dl-pop .8s cubic-bezier(.2,.9,.3,1.25) both, dl-flash 2.6s ease-out}
@keyframes dl-pop{from{opacity:0; transform:scale(.94) translateY(-16px)}to{opacity:1; transform:none}}
@keyframes dl-flash{0%{box-shadow:0 0 0 0 hsl(var(--h) 90% 65% / .7)}100%{box-shadow:0 0 0 22px hsl(var(--h) 90% 65% / 0)}}

/* skeleton */
.dl-skel-wrap{display:grid; gap:1.25rem}
.dl-skel{position:relative; overflow:hidden; border:1px solid var(--line); border-radius:18px; padding:1.2rem 1.3rem; background:rgba(17,24,56,.6); display:grid; gap:.7rem; animation:dl-fade-up .8s ease both}
.dl-skel::after{content:''; position:absolute; inset:0; background:linear-gradient(100deg,transparent 20%,rgba(140,160,255,.09) 50%,transparent 80%); transform:translateX(-100%); animation:dl-shimmer 1.6s infinite}
.dl-skel-line{height:12px; border-radius:6px; background:#1A2250}
.dl-skel-line.w1{width:28%}.dl-skel-line.w2{width:62%; height:16px}.dl-skel-line.w3{width:90%}
@keyframes dl-shimmer{to{transform:translateX(100%)}}
@keyframes dl-fade-up{from{opacity:0; transform:translateY(14px)}to{opacity:1; transform:none}}

/* empty + error */
.dl-empty{display:grid; justify-items:center; gap:.6rem; text-align:center; padding:3rem 1.5rem; border:1.5px dashed var(--line); border-radius:20px; color:var(--muted); animation:dl-fade-up .8s ease both}
.dl-empty .dl-display{margin:0; color:var(--text); font-size:1.4rem; font-weight:700}
.dl-empty p{margin:0}
.dl-empty .dl-btn{margin-top:.8rem}
.dl-error{display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:1rem; padding:1rem 1.2rem; border:1px solid rgba(253,164,175,.35); background:rgba(244,63,94,.08); color:#fda4af; border-radius:14px; font-size:.9rem; animation:dl-fade-up .6s ease both}

/* reduced motion */
@media (prefers-reduced-motion: reduce){
  .dl-root *,.dl-root *::before,.dl-root *::after{animation:none !important; transition:none !important}
  .dl-word-in{transform:none}
  .dl-sub,.dl-actions{opacity:1}
  .dl-row{opacity:1; transform:none; filter:none}
}
`;