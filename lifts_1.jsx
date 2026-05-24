// Pulse — Lifts page
// Same warm-editorial DNA. Carries forward heartbeat / reveal / ringFill / draw /
// shimmer / pip — adds plate-load, set-dot pop, row-flash, knurl-glow, live timer.

const { useState, useEffect, useRef, useMemo } = React;

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "motion": "lively",
  "accent": "terracotta",
  "showRestTimer": true,
  "unit": "lb"
}/*EDITMODE-END*/;

// ─── Helpers ──────────────────────────────────────────────────────────────

function useCountUp(target, { duration = 1400, decimals = 0, delay = 200 } = {}){
  const [v, setV] = useState(0);
  useEffect(() => {
    let raf;
    const t0 = performance.now() + delay;
    const tick = (now) => {
      if (now < t0) { raf = requestAnimationFrame(tick); return; }
      const p = Math.min(1, (now - t0) / duration);
      const e = 1 - Math.pow(1 - p, 3);
      setV(target * e);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration, delay]);
  return decimals ? v.toFixed(decimals) : Math.round(v);
}

function useElapsed(startedAt){
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const i = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(i);
  }, []);
  const s = Math.max(0, Math.floor((now - startedAt) / 1000));
  return { h: Math.floor(s/3600), m: Math.floor((s%3600)/60), s: s%60, total: s };
}

function fmtPad(n){ return String(n).padStart(2,"0"); }

// ─── Nav (mirrors Dashboard) ──────────────────────────────────────────────

function Nav({ activeIdx = 1 }){
  const items = ["Dashboard","Lifts","Cardio","Nutrition","Goals","Todo"];
  const hrefs  = ["Pulse Dashboard.html","Pulse Lifts.html","#","#","#","#"];
  const [hover, setHover] = useState(null);
  const refs = useRef([]);
  const [pill, setPill] = useState({ x:0, w:0, vis:false });

  useEffect(() => {
    const i = hover ?? activeIdx;
    const el = refs.current[i];
    if (!el) return;
    setPill({ x: el.offsetLeft, w: el.offsetWidth, vis:true });
  }, [hover, activeIdx]);

  return (
    <nav className="nav">
      <a className="brand" href="Pulse Dashboard.html" style={{textDecoration:"none"}}>
        <span className="heart"></span><span>Pulse</span>
      </a>
      <div className="nav-items" onMouseLeave={() => setHover(null)}>
        <span className="nav-pill" style={{
          transform:`translateX(${pill.x}px)`, width:pill.w, opacity:pill.vis?1:0
        }}/>
        {items.map((it,i) => (
          <a key={it} href={hrefs[i]}
             ref={el => refs.current[i] = el}
             className={`nav-item${i===activeIdx?" active":""}`}
             style={{textDecoration:"none"}}
             onMouseEnter={() => setHover(i)}>
            {it}
          </a>
        ))}
      </div>
      <div className="nav-end">
        <button className="icon-btn" title="Theme">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>
          </svg>
        </button>
        <span className="so">Sign out</span>
      </div>
    </nav>
  );
}

// ─── Session hero (with live timer) ────────────────────────────────────────

function SessionHero({ startedAt, totalSets, doneSets }){
  const e = useElapsed(startedAt);
  return (
    <div className="session-hero">
      <div className="l">
        <div className="eye-row">
          <span className="live"><i></i>Live · Session 28</span>
          <span className="eyebrow">Thursday · May 21</span>
        </div>
        <h1 className="reveal">Push — <em>Chest, Shoulders, Tri</em></h1>
        <div className="sub fade-in" style={{animationDelay:".5s"}}>
          <span><b>{doneSets}/{totalSets}</b> sets logged</span>
          <span className="sep">·</span>
          <span>~58 min planned</span>
          <span className="sep">·</span>
          <span>last did <b>May 13</b></span>
        </div>
      </div>
      <div className="r fade-in" style={{animationDelay:".4s"}}>
        <div className="session-clock tnum">
          {e.h > 0 && <>{fmtPad(e.h)}<span className="colon">:</span></>}
          {fmtPad(e.m)}<span className="colon">:</span>{fmtPad(e.s)}
        </div>
        <div className="session-actions">
          <button className="btn ghost">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>
            Pause
          </button>
          <button className="btn primary">
            Finish session
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Set dots indicator ────────────────────────────────────────────────────

function SetDots({ sets, currentIdx }){
  return (
    <div className="dots-row">
      {sets.map((s, i) => (
        <span key={i} className={[
          "dot",
          s.type === "warmup" ? "warmup" : "",
          s.logged ? "done" : "",
          i === currentIdx ? "current" : ""
        ].filter(Boolean).join(" ")}/>
      ))}
    </div>
  );
}

// ─── Exercise card ─────────────────────────────────────────────────────────

function ExerciseCard({ ex, idx, expanded, onToggle, onLogSet }){
  const doneCount = ex.sets.filter(s => s.logged).length;
  const total = ex.sets.length;
  const currentIdx = ex.sets.findIndex(s => !s.logged);
  const allDone = currentIdx === -1;

  return (
    <div className={`ex-card ${allDone ? "done" : (expanded ? "active" : "")}`}>
      <div className="ex-head" onClick={onToggle}>
        <span className="num">{String(idx+1).padStart(2,"0")}</span>
        <div>
          <span className="name">{ex.name}{ex.kind && <em>{ex.kind}</em>}</span>
        </div>
        <SetDots sets={ex.sets} currentIdx={expanded && !allDone ? currentIdx : -1}/>
        <span className="target">
          {ex.pr && <span className="pr">PR</span>}
          {!ex.pr && <><b className="tnum">{ex.topWeight}</b>×{ex.targetReps}</>}
        </span>
      </div>
      {expanded && (
        <div className="ex-sets">
          {ex.sets.map((s, i) => (
            <SetRow
              key={i}
              idx={i}
              set={s}
              isCurrent={i === currentIdx}
              onLog={(payload) => onLogSet(i, payload)}
            />
          ))}
          <div className="ex-foot">
            <span className="note">{ex.note || "—"}</span>
            <a>History →</a>
          </div>
        </div>
      )}
    </div>
  );
}

function SetRow({ idx, set, isCurrent, onLog }){
  const [flash, setFlash] = useState(false);
  const [w, setW] = useState(set.weight ?? set.targetWeight ?? "");
  const [r, setR] = useState(set.reps ?? "");

  useEffect(() => {
    if (set.logged){
      setW(set.weight);
      setR(set.reps);
    }
  }, [set.logged, set.weight, set.reps]);

  const log = () => {
    setFlash(true);
    setTimeout(() => setFlash(false), 1100);
    onLog({ weight: parseFloat(w) || set.targetWeight, reps: parseInt(r) || set.targetReps });
  };

  const label = set.type === "warmup" ? `W${idx+1}` : `Set ${idx + (set.warmupCount ?? 0) > 0 ? "" : ""}${idx+1}`;
  const numCls = set.type === "warmup" ? "num warm" : "num";

  return (
    <div className={[
      "set-row",
      set.logged ? "logged" : "",
      isCurrent ? "current" : "",
      flash ? "flash" : ""
    ].filter(Boolean).join(" ")}>
      <span className={numCls}>{set.type === "warmup" ? `W${idx+1}` : `S${idx+1}`}</span>

      <div className="field">
        <span className="lab">Weight</span>
        <input
          className={`val tnum ${set.logged ? "locked" : ""}`}
          value={w}
          placeholder={set.targetWeight}
          onChange={e => setW(e.target.value)}
          disabled={set.logged}
        />
      </div>

      <div className="field">
        <span className="lab">Reps</span>
        <input
          className={`val tnum ${set.logged ? "locked" : ""}`}
          value={r}
          placeholder={set.targetReps}
          onChange={e => setR(e.target.value)}
          disabled={set.logged}
        />
      </div>

      <div className="field target">
        <span className="lab">Target</span>
        <span className="val tnum" style={{color:"var(--text-3)", fontWeight:400, fontSize:13}}>
          {set.targetWeight}×{set.targetReps}
        </span>
      </div>

      <button className="log-btn" onClick={log} title={set.logged ? "Logged" : "Log set"}>
        {set.logged ? (
          <svg className="check" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M3.5 8.5l3 3 6-7"/></svg>
        ) : "✓"}
      </button>
    </div>
  );
}

// ─── 1RM Ring (estimated) ──────────────────────────────────────────────────

function OneRMRing(){
  const pct = 78;
  const count = useCountUp(pct, { duration: 1500, delay: 350 });
  const C = 2 * Math.PI * 70;
  const target = C * (1 - pct/100);
  return (
    <div className="card onerm fade-in" style={{animationDelay:".4s"}}>
      <div className="ring" style={{"--ring-target": target}}>
        <svg viewBox="0 0 160 160">
          <defs>
            <linearGradient id="rmgrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="oklch(0.82 0.115 50)"/>
              <stop offset="100%" stopColor="oklch(0.58 0.15 30)"/>
            </linearGradient>
          </defs>
          <circle className="track" cx="80" cy="80" r="70"/>
          <circle className="prog" cx="80" cy="80" r="70" stroke="url(#rmgrad)"
            style={{strokeDasharray:C, strokeDashoffset:C, animation:`ringFill 1.7s var(--ease-out) .4s forwards`}}/>
        </svg>
        <div className="ctr">
          <div>
            <div className="pct tnum">{count}<sup>%</sup></div>
            <div className="lbl">To Goal</div>
          </div>
        </div>
      </div>
      <div className="onerm-info">
        <div className="lbl">Bench · estimated 1RM</div>
        <div className="lift serif-italic">Working toward 245</div>
        <div className="delta">
          <span className="now tnum">
            <CountFloat target={218} delay={500}/>
            <span className="u">lb</span>
          </span>
          <span className="change">↑ 12 lb · last 6 weeks</span>
        </div>
        <div className="note">
          Hit <em style={{color:"var(--terra-2)", fontStyle:"italic"}}>205 × 3</em> on May 13 — your projected max ticked up two points.
        </div>
      </div>
    </div>
  );
}

function CountFloat({ target, decimals = 0, delay = 0 }){
  const v = useCountUp(target, { duration: 1400, decimals, delay });
  return <span>{v}</span>;
}

// ─── Barbell viz ───────────────────────────────────────────────────────────

function Barbell({ weight = 185, bar = 45 }){
  // calculate plate config per side
  const perSide = (weight - bar) / 2;
  const sizes = [45, 25, 10, 5, 2.5];
  const config = useMemo(() => {
    let rem = perSide;
    const out = [];
    for (const s of sizes){
      while (rem >= s - .01){
        out.push(s);
        rem -= s;
      }
    }
    return out;
  }, [perSide]);

  // layout: from collar outward (largest plates innermost)
  const containerW = 100; // percentage relative to bar
  const startInside = 25;  // collar x %
  const plateWidth = 2.0;  // average plate width %
  const gap = 0.5;

  return (
    <div className="card barbell fade-in" style={{animationDelay:".5s"}}>
      <div className="head">
        <span className="eye">Working set</span>
        <span className="total tnum">{weight}<span className="u">lb</span></span>
      </div>
      <div className="bar-stage">
        <div className="shaft"/>
        <div className="collar l"/>
        <div className="collar r"/>
        <div className="pulse"/>
        {config.map((p, i) => {
          const offset = startInside - 2 - (i * (plateWidth + gap));
          const cls = p === 45 ? "p45" : p === 25 ? "p25" : p === 10 ? "p10" : p === 5 ? "p5" : "p2";
          return (
            <React.Fragment key={`pair-${i}`}>
              <div className={`plate ${cls}`} style={{
                left:`${offset}%`,
                animationDelay:`${0.4 + i * 0.08}s`
              }}>{p}</div>
              <div className={`plate ${cls}`} style={{
                right:`${offset}%`,
                animationDelay:`${0.4 + i * 0.08}s`
              }}>{p}</div>
            </React.Fragment>
          );
        })}
      </div>
      <div className="plate-legend">
        <span className="item"><i className="swatch" style={{background:"linear-gradient(180deg, oklch(0.50 0.16 30), oklch(0.40 0.18 30))"}}></i>45</span>
        <span className="item"><i className="swatch" style={{background:"linear-gradient(180deg, oklch(0.55 0.11 230), oklch(0.42 0.12 230))"}}></i>25</span>
        <span className="item"><i className="swatch" style={{background:"linear-gradient(180deg, oklch(0.65 0.16 90), oklch(0.50 0.15 90))"}}></i>10</span>
        <span className="item"><i className="swatch" style={{background:"linear-gradient(180deg, oklch(0.50 0.018 55), oklch(0.36 0.015 55))"}}></i>5</span>
      </div>
    </div>
  );
}

// ─── Strength chart (3 lines) ──────────────────────────────────────────────

function StrengthChart(){
  const W = 720, H = 240, padL = 36, padR = 16, padT = 16, padB = 28;
  const innerW = W - padL - padR, innerH = H - padT - padB;

  // 12 weeks
  const bench = [185,190,190,195,200,200,205,205,210,205,215,218];
  const squat = [225,235,235,240,250,250,255,260,265,270,275,278];
  const dead  = [275,285,290,295,305,305,315,320,325,335,340,348];

  const all = [...bench, ...squat, ...dead];
  const yMin = Math.floor(Math.min(...all) / 25) * 25;
  const yMax = Math.ceil(Math.max(...all) / 25) * 25;

  const xs = bench.map((_, i) => padL + (i/(bench.length-1)) * innerW);
  const y = (v) => padT + (1 - (v - yMin) / (yMax - yMin)) * innerH;

  const toPath = (arr) => arr.map((v,i) => `${i===0?"M":"L"} ${xs[i].toFixed(1)} ${y(v).toFixed(2)}`).join(" ");

  const lenBench = useMemo(() => pathLen(bench, xs, y), []);
  const lenSquat = useMemo(() => pathLen(squat, xs, y), []);
  const lenDead  = useMemo(() => pathLen(dead, xs, y), []);

  const labels = ["W1","","W3","","W5","","W7","","W9","","W11","Now"];

  return (
    <div className="card strength fade-in" style={{animationDelay:".55s"}}>
      <div className="head">
        <h3>Strength progression</h3>
        <div className="range">
          <span>6w</span>
          <span className="on">12w</span>
          <span>6m</span>
          <span>1y</span>
        </div>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
        <g className="grid">
          {[0,.25,.5,.75,1].map((p,i) => (
            <line key={i} x1={padL} x2={W-padR} y1={padT+p*innerH} y2={padT+p*innerH}
                  stroke="oklch(0.28 0.018 52)" strokeDasharray="2 4" strokeWidth=".5"/>
          ))}
        </g>
        <g className="axis">
          {[yMin, yMin+(yMax-yMin)*.5, yMax].map((v,i) => (
            <text key={i} x={padL-6} y={y(v)+3} textAnchor="end"
                  fontFamily="var(--ff-mono)" fontSize="9.5" fill="var(--text-3)">{v}</text>
          ))}
          {labels.map((l,i) => l && (
            <text key={i} x={xs[i]} y={H-8} textAnchor="middle"
                  fontFamily="var(--ff-mono)" fontSize="9.5" fill="var(--text-3)">{l}</text>
          ))}
        </g>
        <path className="s-line dead"  d={toPath(dead)}  style={{"--len":lenDead}}/>
        <path className="s-line squat" d={toPath(squat)} style={{"--len":lenSquat}}/>
        <path className="s-line bench" d={toPath(bench)} style={{"--len":lenBench}}/>
        {/* End-of-line labels */}
        <g>
          <circle cx={xs[xs.length-1]} cy={y(dead[dead.length-1])}  r="3" fill="var(--amber)" opacity="0" style={{animation:"fadeIn .5s var(--ease-out) 2.4s forwards"}}/>
          <circle cx={xs[xs.length-1]} cy={y(squat[squat.length-1])} r="3" fill="var(--sage)"  opacity="0" style={{animation:"fadeIn .5s var(--ease-out) 2.4s forwards"}}/>
          <circle cx={xs[xs.length-1]} cy={y(bench[bench.length-1])} r="3" fill="var(--terra)" opacity="0" style={{animation:"fadeIn .5s var(--ease-out) 2.4s forwards"}}/>
        </g>
      </svg>
      <div className="legend">
        <span className="ll-b"><i></i>Bench<b className="tnum">218</b></span>
        <span className="ll-s"><i></i>Squat<b className="tnum">278</b></span>
        <span className="ll-d"><i></i>Deadlift<b className="tnum">348</b></span>
        <span style={{marginLeft:"auto", color:"var(--text-3)"}}>+9% vs 12w ago</span>
      </div>
    </div>
  );
}

function pathLen(arr, xs, y){
  let l = 0;
  for (let i = 1; i < arr.length; i++){
    l += Math.hypot(xs[i]-xs[i-1], y(arr[i]) - y(arr[i-1]));
  }
  return Math.ceil(l) + 20;
}

// ─── PR ribbon ─────────────────────────────────────────────────────────────

function PRRibbon(){
  const prs = [
    { lift:"Bench",          v:"205×3",  date:"May 13", fresh:true },
    { lift:"Squat",          v:"275×5",  date:"May 9" },
    { lift:"Deadlift",       v:"345×1",  date:"May 6" },
    { lift:"Overhead",       v:"135×5",  date:"May 2" },
    { lift:"Pull-up",        v:"+45×8",  date:"Apr 28" },
    { lift:"Incline DB",     v:"75×10",  date:"Apr 24" },
  ];
  return (
    <div className="card pr-ribbon fade-in" style={{animationDelay:".65s"}}>
      <div className="head">
        <h3>Personal records</h3>
        <span className="eye" style={{fontFamily:"var(--ff-mono)", fontSize:11, color:"var(--text-3)"}}>last 30 days</span>
      </div>
      <div className="pr-track">
        {prs.map((pr,i) => (
          <div key={pr.lift} className={`pr-chip ${pr.fresh?"fresh":""}`} style={{
            opacity:0,
            animation:`fadeIn .5s var(--ease-out) ${.8 + i*.08}s forwards`
          }}>
            {pr.fresh && <span className="badge"></span>}
            <span className="lift">{pr.lift}</span>
            <span className="v tnum">{pr.v.split("×")[0]}<span className="u">×{pr.v.split("×")[1]}</span></span>
            <span className="d">{pr.date}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Muscle heatmap ────────────────────────────────────────────────────────

function MuscleHeatmap(){
  // weekly volume per muscle group
  const M = {
    chest:4, shoulder:3, biceps:1, forearm:1, abs:2, quads:0, calves:0,
    delts:3, traps:2, lats:2, triceps:3, glutes:0, hamstrings:0, calvesB:0
  };
  const lvl = (n) => n <= 0 ? "" : n === 1 ? "lvl1" : n === 2 ? "lvl2" : n === 3 ? "lvl3" : "lvl4";

  return (
    <div className="card muscles fade-in" style={{animationDelay:".7s"}}>
      <div className="head">
        <h3>Volume by region</h3>
        <span className="cycle">This week · 14 sets</span>
      </div>
      <div className="body-grid">
        {/* FRONT */}
        <svg className="body-svg" viewBox="0 0 110 200" xmlns="http://www.w3.org/2000/svg">
          <g className="silhouette">
            {/* head */}
            <ellipse cx="55" cy="15" rx="10" ry="12" className="silhouette"/>
            {/* neck */}
            <rect x="51" y="25" width="8" height="6" className="silhouette"/>
            {/* torso outline */}
            <path d="M30 35 L80 35 L82 60 L78 95 L75 125 L72 135 L38 135 L35 125 L32 95 L28 60 Z" className="silhouette"/>
            {/* arms */}
            <path d="M30 36 L24 50 L18 80 L20 110 L25 115 L30 110 L32 80 L33 60 Z" className="silhouette"/>
            <path d="M80 36 L86 50 L92 80 L90 110 L85 115 L80 110 L78 80 L77 60 Z" className="silhouette"/>
            {/* legs */}
            <path d="M38 135 L36 170 L42 195 L52 195 L54 170 L54 140 Z" className="silhouette"/>
            <path d="M72 135 L74 170 L68 195 L58 195 L56 170 L56 140 Z" className="silhouette"/>
          </g>
          {/* Chest */}
          <path className={`region ${lvl(M.chest)}`} d="M38 40 L72 40 L74 60 L66 68 L55 70 L44 68 L36 60 Z"/>
          <text className="lbl" x="55" y="56">Chest</text>
          {/* Shoulders (delts front) */}
          <path className={`region ${lvl(M.shoulder)}`} d="M30 37 L38 38 L40 55 L32 55 Z"/>
          <path className={`region ${lvl(M.shoulder)}`} d="M80 37 L72 38 L70 55 L78 55 Z"/>
          {/* Biceps */}
          <path className={`region ${lvl(M.biceps)}`} d="M20 60 L30 60 L30 88 L22 88 Z"/>
          <path className={`region ${lvl(M.biceps)}`} d="M90 60 L80 60 L80 88 L88 88 Z"/>
          <text className="lbl" x="25" y="76">Bi</text>
          <text className="lbl" x="85" y="76">Bi</text>
          {/* Forearms */}
          <path className={`region ${lvl(M.forearm)}`} d="M21 92 L29 92 L28 110 L23 110 Z"/>
          <path className={`region ${lvl(M.forearm)}`} d="M89 92 L81 92 L82 110 L87 110 Z"/>
          {/* Abs */}
          <path className={`region ${lvl(M.abs)}`} d="M44 75 L66 75 L66 122 L44 122 Z"/>
          <text className="lbl" x="55" y="100">Abs</text>
          {/* Quads */}
          <path className={`region ${lvl(M.quads)}`} d="M39 140 L52 140 L50 175 L40 175 Z"/>
          <path className={`region ${lvl(M.quads)}`} d="M71 140 L58 140 L60 175 L70 175 Z"/>
          <text className="lbl" x="45" y="160">Q</text>
          <text className="lbl" x="65" y="160">Q</text>
        </svg>

        {/* BACK */}
        <svg className="body-svg" viewBox="0 0 110 200" xmlns="http://www.w3.org/2000/svg">
          <g className="silhouette">
            <ellipse cx="55" cy="15" rx="10" ry="12" className="silhouette"/>
            <rect x="51" y="25" width="8" height="6" className="silhouette"/>
            <path d="M30 35 L80 35 L82 60 L78 95 L75 125 L72 135 L38 135 L35 125 L32 95 L28 60 Z" className="silhouette"/>
            <path d="M30 36 L24 50 L18 80 L20 110 L25 115 L30 110 L32 80 L33 60 Z" className="silhouette"/>
            <path d="M80 36 L86 50 L92 80 L90 110 L85 115 L80 110 L78 80 L77 60 Z" className="silhouette"/>
            <path d="M38 135 L36 170 L42 195 L52 195 L54 170 L54 140 Z" className="silhouette"/>
            <path d="M72 135 L74 170 L68 195 L58 195 L56 170 L56 140 Z" className="silhouette"/>
          </g>
          {/* Traps */}
          <path className={`region ${lvl(M.traps)}`} d="M42 32 L68 32 L66 50 L55 56 L44 50 Z"/>
          <text className="lbl" x="55" y="46">Traps</text>
          {/* Rear delts */}
          <path className={`region ${lvl(M.delts)}`} d="M30 37 L40 38 L40 55 L32 55 Z"/>
          <path className={`region ${lvl(M.delts)}`} d="M80 37 L70 38 L70 55 L78 55 Z"/>
          {/* Lats */}
          <path className={`region ${lvl(M.lats)}`} d="M36 56 L46 60 L46 92 L36 92 Z"/>
          <path className={`region ${lvl(M.lats)}`} d="M74 56 L64 60 L64 92 L74 92 Z"/>
          <text className="lbl" x="41" y="78">Lat</text>
          <text className="lbl" x="69" y="78">Lat</text>
          {/* Triceps */}
          <path className={`region ${lvl(M.triceps)}`} d="M20 60 L30 60 L30 88 L22 88 Z"/>
          <path className={`region ${lvl(M.triceps)}`} d="M90 60 L80 60 L80 88 L88 88 Z"/>
          <text className="lbl" x="25" y="76">Tri</text>
          <text className="lbl" x="85" y="76">Tri</text>
          {/* Glutes */}
          <path className={`region ${lvl(M.glutes)}`} d="M40 125 L55 125 L55 145 L40 142 Z"/>
          <path className={`region ${lvl(M.glutes)}`} d="M70 125 L55 125 L55 145 L70 142 Z"/>
          {/* Hamstrings */}
          <path className={`region ${lvl(M.hamstrings)}`} d="M40 148 L52 148 L50 175 L40 175 Z"/>
          <path className={`region ${lvl(M.hamstrings)}`} d="M70 148 L58 148 L60 175 L70 175 Z"/>
        </svg>
      </div>
      <div className="muscles-legend">
        <span>Front · Back</span>
        <div className="scale">
          <span>less</span>
          <i className="sw"></i>
          <i className="sw l1"></i>
          <i className="sw l2"></i>
          <i className="sw l3"></i>
          <i className="sw l4"></i>
          <span>more</span>
        </div>
      </div>
    </div>
  );
}

// ─── Weekly volume ─────────────────────────────────────────────────────────

function VolumeBars(){
  const days = [
    { d:"Mon", v:8400,  rest:false },
    { d:"Tue", v:9200,  rest:false },
    { d:"Wed", v:0,     rest:true  },
    { d:"Thu", v:6800,  rest:false, today:true },
    { d:"Fri", v:0,     rest:false, future:true },
    { d:"Sat", v:0,     rest:false, future:true },
    { d:"Sun", v:0,     rest:true,  future:true },
  ];
  const max = Math.max(...days.map(d => d.v), 10000);
  const total = days.reduce((s,d) => s + d.v, 0);
  const totalShown = useCountUp(total, { duration: 1500, delay: 700 });

  return (
    <div className="card volume fade-in" style={{animationDelay:".75s"}}>
      <div className="head">
        <h3>Volume this week</h3>
        <span className="v tnum">
          {totalShown.toLocaleString()}<span className="u">lb</span>
          <span className="change">↑ 14% vs last</span>
        </span>
      </div>
      <div className="vol-bars">
        {days.map((d, i) => {
          const px = d.rest ? 12 : (d.v / max) * 96;
          return (
            <div key={d.d} className={[
              "vol-bar",
              d.rest ? "rest" : "",
              d.today ? "today" : "",
              d.future ? "future" : ""
            ].filter(Boolean).join(" ")} style={{opacity: d.future ? .4 : 1}}>
              <span className="val">{d.v ? (d.v/1000).toFixed(1)+"k" : "—"}</span>
              <div className="bar-fill" style={{ height: `${px}px` }}/>
              <span className="lbl">{d.d}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Rest timer (floating) ─────────────────────────────────────────────────

function RestTimer({ visible, onSkip }){
  const totalSec = 90;
  const [left, setLeft] = useState(totalSec);
  useEffect(() => {
    if (!visible) return;
    setLeft(totalSec);
    const i = setInterval(() => setLeft(l => Math.max(0, l-1)), 1000);
    return () => clearInterval(i);
  }, [visible]);
  if (!visible) return null;

  const C = 2 * Math.PI * 20;
  const off = C * (1 - left/totalSec);
  return (
    <div className="rest-timer">
      <div className="ring-mini">
        <svg viewBox="0 0 48 48">
          <circle className="tr" cx="24" cy="24" r="20"/>
          <circle className="pr" cx="24" cy="24" r="20"
            strokeDasharray={C}
            strokeDashoffset={off}/>
        </svg>
        <div className="ctr tnum">{Math.floor(left/60)}:{String(left%60).padStart(2,"0")}</div>
      </div>
      <div className="meta">
        <span className="lbl">Rest</span>
        <span className="time tnum">0:{String(left).padStart(2,"0")}</span>
        <span className="next">Next · Bench 185 × 5</span>
      </div>
      <button className="skip" onClick={onSkip}>Skip</button>
    </div>
  );
}

// ─── App ───────────────────────────────────────────────────────────────────

const INITIAL_EXERCISES = [
  {
    name:"Barbell Bench Press", kind:"4 working sets · 5 reps", topWeight:205, targetReps:5,
    pr:true,
    note:"Pause on chest. Drive feet.",
    sets:[
      { type:"warmup",  targetWeight:45,  targetReps:10, logged:true,  weight:45,  reps:10 },
      { type:"warmup",  targetWeight:95,  targetReps:8,  logged:true,  weight:95,  reps:8  },
      { type:"warmup",  targetWeight:135, targetReps:5,  logged:true,  weight:135, reps:5  },
      { type:"working", targetWeight:185, targetReps:5,  logged:true,  weight:185, reps:5  },
      { type:"working", targetWeight:185, targetReps:5,  logged:false },
      { type:"working", targetWeight:185, targetReps:5,  logged:false },
      { type:"working", targetWeight:185, targetReps:5,  logged:false },
    ],
  },
  {
    name:"Incline DB Press", kind:"3 × 8-10", topWeight:75, targetReps:10,
    sets:[
      { type:"working", targetWeight:65, targetReps:10, logged:false },
      { type:"working", targetWeight:65, targetReps:10, logged:false },
      { type:"working", targetWeight:65, targetReps:10, logged:false },
    ],
  },
  {
    name:"Overhead Press", kind:"3 × 5", topWeight:135, targetReps:5,
    sets:[
      { type:"warmup",  targetWeight:45,  targetReps:8, logged:false },
      { type:"working", targetWeight:115, targetReps:5, logged:false },
      { type:"working", targetWeight:115, targetReps:5, logged:false },
      { type:"working", targetWeight:115, targetReps:5, logged:false },
    ],
  },
  {
    name:"Cable Fly", kind:"3 × 12", topWeight:35, targetReps:12,
    sets:[
      { type:"working", targetWeight:30, targetReps:12, logged:false },
      { type:"working", targetWeight:30, targetReps:12, logged:false },
      { type:"working", targetWeight:30, targetReps:12, logged:false },
    ],
  },
  {
    name:"Lateral Raise", kind:"3 × 15", topWeight:20, targetReps:15,
    sets:[
      { type:"working", targetWeight:17.5, targetReps:15, logged:false },
      { type:"working", targetWeight:17.5, targetReps:15, logged:false },
      { type:"working", targetWeight:17.5, targetReps:15, logged:false },
    ],
  },
  {
    name:"Tricep Pushdown", kind:"3 × 12", topWeight:60, targetReps:12,
    sets:[
      { type:"working", targetWeight:55, targetReps:12, logged:false },
      { type:"working", targetWeight:55, targetReps:12, logged:false },
      { type:"working", targetWeight:55, targetReps:12, logged:false },
    ],
  },
];

// ─── Today tab (plan view · recovery-driven) ───────────────────────────────

const TODAY_WORKOUT = {
  title: "Chest and Back",
  exercises: [
    { name:"Barbell Bench Press",   sets:2, reps:"6-10" },
    { name:"Incline Dumbbell Press",sets:2, reps:"6-10" },
    { name:"Cable Fly",             sets:2, reps:"8-12" },
    { name:"Lat Pulldown",          sets:2, reps:"8-12" },
    { name:"Seated Cable Row",      sets:2, reps:"8-12" },
    { name:"Single-Arm Cable Row",  sets:2, reps:"8-12" },
  ],
  completed: true,
};

const WEEK = [
  {dow:"Mon", num:18, state:""},
  {dow:"Tue", num:19, state:""},
  {dow:"Wed", num:20, state:"rest", wo:"Rest"},
  {dow:"Thu", num:21, state:""},
  {dow:"Fri", num:22, state:"completed", wo:"Legs"},
  {dow:"Sat", num:23, state:"today",     wo:"Chest and back"},
  {dow:"Sun", num:24, state:"future"},
];

const RECOVERY_NOW = { pct: 60, hrv: 85.8, rhr: 61, sleep: { h:7, m:12 } };

function TodayHero(){
  const now = new Date(2026, 4, 23); // May 23 — matches the mock
  const day = now.toLocaleDateString(undefined, { weekday: "long" });
  const md  = now.toLocaleDateString(undefined, { month: "long", day: "numeric" });
  return (
    <div className="today-hero">
      <div>
        <h1 className="reveal"><span className="nm">Today,</span> {md}</h1>
        <div className="day fade-in" style={{animationDelay:".4s"}}>{day}</div>
      </div>
      <div className="actions fade-in" style={{animationDelay:".5s"}}>
        <button className="btn-action">Week</button>
        <button className="btn-action">Routines</button>
      </div>
    </div>
  );
}

function EffortCallout({ recov }){
  // Tier the callout based on recovery
  let head, body, kind;
  if (recov >= 80){
    kind = "good";
    head = "Push it";
    body = `Recovery at ${recov}%. Green light to chase top sets — go for your planned PRs.`;
  } else if (recov >= 50){
    kind = "";
    head = "Moderate effort";
    body = `Recovery at ${recov}%. Work through the session but cut a set if form breaks. Skip PRs today.`;
  } else {
    kind = "low";
    head = "Light day";
    body = `Recovery at ${recov}%. Stick to easy volume — drop intensity 10-15% or swap for mobility.`;
  }
  return (
    <div className={`effort-callout ${kind} fade-in`} style={{animationDelay:".45s"}}>
      <div className="head"><span className="ico"></span>{head}</div>
      <div className="body">{body}</div>
    </div>
  );
}

function RecoveryStrip({ data }){
  const pct = useCountUp(data.pct, { duration: 1400, delay: 500 });
  const tier = data.pct >= 80 ? "high" : data.pct >= 50 ? "" : "low";
  return (
    <div className="recov-strip fade-in" style={{animationDelay:".55s"}}>
      <div className={`rs-cell recov ${tier}`}>
        <span className="lbl">Recovery</span>
        <span className="v tnum">{pct}<span className="u">%</span></span>
      </div>
      <div className="rs-cell stat">
        <span className="lbl">HRV</span>
        <span className="v"><CountFloat target={data.hrv} decimals={1} delay={600}/><span className="u">ms</span></span>
      </div>
      <div className="rs-cell stat">
        <span className="lbl">RHR</span>
        <span className="v"><CountFloat target={data.rhr} delay={700}/><span className="u">bpm</span></span>
      </div>
      <div className="rs-sleep">
        <span>Sleep · last night</span>
        <span className="v">{data.sleep.h}h {String(data.sleep.m).padStart(2,"0")}m</span>
      </div>
    </div>
  );
}

function WorkoutPlanCard({ workout }){
  return (
    <div className={`plan-card fade-in ${workout.completed?"completed":""}`} style={{animationDelay:".65s"}}>
      <div className="plan-head">
        <span>{workout.title}</span>
        <span className="meta">{workout.exercises.length} exercises · ~{Math.round(workout.exercises.length * 9)} min</span>
      </div>
      <div className="plan-list">
        {workout.exercises.map((ex, i) => (
          <div key={ex.name} className={`plan-row ${workout.completed?"done":""}`} style={{
            opacity:0,
            animation:`fadeIn .45s var(--ease-out) ${.8 + i*.06}s forwards`
          }}>
            <span className="nm">{ex.name}</span>
            <span className="sr tnum">
              {workout.completed ? <b>{ex.sets}</b> : ex.sets}
              <span className="x">×</span>
              {ex.reps}
            </span>
          </div>
        ))}
      </div>
      <div className="plan-foot">
        {workout.completed ? (
          <>
            <span className="status completed">Session completed</span>
            <a>View log</a>
          </>
        ) : (
          <>
            <span className="status pending">Not started</span>
            <span className="actions-r">
              <a>Edit plan</a>
              <button className="start-btn">
                <svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7L8 5z"/></svg>
                Start session
              </button>
            </span>
          </>
        )}
      </div>
    </div>
  );
}

function ThisWeek({ week }){
  return (
    <div className="this-week fade-in" style={{animationDelay:".75s"}}>
      <span className="tw-head">This week</span>
      <div className="tw-grid">
        {week.map((d, i) => (
          <div key={d.num} className={`tw-day ${d.state}`} style={{
            opacity:0,
            animation:`fadeIn .5s var(--ease-out) ${.85 + i*.05}s forwards`
          }}>
            <span className="dow">{d.dow}</span>
            <span className="num">{d.num}</span>
            {d.wo && <span className="wo">{d.wo}</span>}
          </div>
        ))}
      </div>
    </div>
  );
}

function TodayTab({ tweaks }){
  return (
    <>
      <TodayHero/>
      <div style={{display:"flex", flexDirection:"column", gap:18, paddingBottom:8}}>
        <EffortCallout recov={RECOVERY_NOW.pct}/>
        <RecoveryStrip data={RECOVERY_NOW}/>
        <WorkoutPlanCard workout={TODAY_WORKOUT}/>
      </div>
      <ThisWeek week={WEEK}/>
    </>
  );
}

// ─── Sub-nav ───────────────────────────────────────────────────────────────

function SubNav({ active, onChange, sessionLive }){
  const tabs = [
    { id:"today",     label:"Today",     badge:"Live" },
    { id:"week",      label:"Week",      badge:"21" },
    { id:"routines",  label:"Routines",  badge:"6" },
    { id:"exercises", label:"Exercises", badge:"148" },
    { id:"analytics", label:"Analytics" },
  ];
  const refs = useRef([]);
  const [hover, setHover] = useState(null);
  const [pill, setPill] = useState({ x:0, w:0 });
  const activeIdx = tabs.findIndex(t => t.id === active);

  useEffect(() => {
    const i = hover ?? activeIdx;
    const el = refs.current[i];
    if (el) setPill({ x: el.offsetLeft, w: el.offsetWidth });
  }, [hover, activeIdx]);

  return (
    <div className="subnav">
      <div className="subnav-items" onMouseLeave={() => setHover(null)}>
        <span className="subnav-pill" style={{transform:`translateX(${pill.x}px)`, width:pill.w}}/>
        {tabs.map((t, i) => (
          <span key={t.id}
                ref={el => refs.current[i] = el}
                className={`subnav-item${i===activeIdx?" active":""}`}
                onMouseEnter={() => setHover(i)}
                onClick={() => onChange(t.id)}>
            <span>{t.label}</span>
            {t.badge && <span className="count">{t.badge}</span>}
          </span>
        ))}
      </div>
      <div className="subnav-right">
        {sessionLive && active !== "today" && (
          <span className="live-mini"><i></i>Session in progress · 30:12</span>
        )}
        <span>Week 21 · May 2026</span>
      </div>
    </div>
  );
}

function App(){
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);
  const [tab, setTab] = useState("today");

  // accent palette swap
  useEffect(() => {
    const palettes = {
      terracotta: { terra:"oklch(0.745 0.135 42)", "terra-1":"oklch(0.66 0.145 38)", "terra-2":"oklch(0.82 0.115 50)", glow:"oklch(0.78 0.16 40 / .35)" },
      ember:      { terra:"oklch(0.70 0.165 30)",  "terra-1":"oklch(0.62 0.18  25)", "terra-2":"oklch(0.80 0.135 35)", glow:"oklch(0.72 0.18 28 / .40)" },
      moss:       { terra:"oklch(0.70 0.105 145)", "terra-1":"oklch(0.62 0.115 140)","terra-2":"oklch(0.80 0.10 150)", glow:"oklch(0.70 0.12 145 / .35)" },
      indigo:     { terra:"oklch(0.66 0.13 270)",  "terra-1":"oklch(0.58 0.14 265)", "terra-2":"oklch(0.78 0.115 275)","glow":"oklch(0.68 0.14 270 / .35)" },
    };
    const p = palettes[t.accent] || palettes.terracotta;
    const r = document.documentElement.style;
    r.setProperty("--terra", p.terra);
    r.setProperty("--terra-1", p["terra-1"]);
    r.setProperty("--terra-2", p["terra-2"]);
    r.setProperty("--terra-glow", p.glow);
  }, [t.accent]);

  // Scroll to top when switching tabs
  useEffect(() => { window.scrollTo({ top:0, behavior:"smooth" }); }, [tab]);

  // Tab views — read from window after Babel transpile of other files
  const TabView = ({
    today: TodayTab,
    week: window.WeekTab,
    routines: window.RoutinesTab,
    exercises: window.ExercisesTab,
    analytics: window.AnalyticsTab,
  })[tab] || TodayTab;

  return (
    <>
      <Nav activeIdx={1}/>
      <SubNav active={tab} onChange={setTab} sessionLive={true}/>

      <div className="tab-shell" key={tab}>
        <TabView tweaks={t}/>
      </div>

      <TweaksPanel>
        <TweakSection label="Motion"/>
        <TweakRadio label="Animation" value={t.motion}
          options={["subtle","medium","lively"]}
          onChange={v => setTweak("motion", v)}/>
        <TweakSection label="Palette"/>
        <TweakRadio label="Accent" value={t.accent}
          options={["terracotta","ember","moss","indigo"]}
          onChange={v => setTweak("accent", v)}/>
        <TweakSection label="Modules"/>
        <TweakToggle label="Rest timer (floating)" value={t.showRestTimer}
          onChange={v => setTweak("showRestTimer", v)}/>
        <TweakRadio label="Unit" value={t.unit}
          options={["lb","kg"]}
          onChange={v => setTweak("unit", v)}/>
      </TweaksPanel>
    </>
  );
}

// Expose helpers for tab files (separate Babel scope)
Object.assign(window, { useCountUp, useElapsed, CountFloat, fmtPad });

// ExerciseCard receives onLogSet(setIdx, payload). SetRow passes payload up.

ReactDOM.createRoot(document.getElementById("root")).render(<App/>);
