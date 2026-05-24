// Pulse Lifts · Analytics tab
// Range picker, headline stats, volume area chart, strength curves,
// muscle-distribution donut, training-frequency heatmap, recent records.

(() => {
const { useState, useMemo, useEffect } = React;

function AnalyticsTab(){
  const [range, setRange] = useState("12w");
  return (
    <>
      <AnHero range={range} onRange={setRange}/>
      <AnStats/>
      <div className="an-row">
        <VolumeArea/>
        <Distribution/>
      </div>
      <div className="an-row equal">
        <StrengthLines/>
        <FrequencyHeatmap/>
      </div>
      <Records/>
    </>
  );
}

function AnHero({ range, onRange }){
  const ranges = [
    {id:"4w", lbl:"4w"},
    {id:"12w",lbl:"12w"},
    {id:"6m", lbl:"6m"},
    {id:"1y", lbl:"1y"},
    {id:"all",lbl:"All"},
  ];
  return (
    <div className="an-hero">
      <div>
        <h1 className="reveal">Lift <em>analytics</em></h1>
        <div className="sub fade-in" style={{animationDelay:".4s"}}>
          Trends across <b style={{color:"var(--text-1)"}}>{range === "all" ? "your entire history" : range}</b> · 21 weeks of data
        </div>
      </div>
      <div className="range-picker fade-in" style={{animationDelay:".5s"}}>
        {ranges.map(r => (
          <span key={r.id} className={range === r.id ? "on" : ""} onClick={() => onRange(r.id)}>{r.lbl}</span>
        ))}
      </div>
    </div>
  );
}

function AnStats(){
  const stats = [
    { lbl:"Total volume",     v:546000, u:"lb",   delta:"↑ 22% vs prev",     up:true,  fmt: n => n.toLocaleString() },
    { lbl:"Sessions",         v:48,                delta:"4.0/wk avg",         up:true },
    { lbl:"Total sets",       v:1240,              delta:"↑ 184 vs prev",      up:true },
    { lbl:"New PRs",          v:12,    u:"",      delta:"4 this month",       up:true, color:"var(--amber)" },
  ];
  return (
    <div className="an-grid">
      {stats.map((s, i) => <AnStatCard key={s.lbl} s={s} delay={300 + i*120}/>)}
    </div>
  );
}

function AnStatCard({ s, delay }){
  const v = window.useCountUp(s.v, { duration: 1500, delay });
  const fmt = s.fmt || (n => n);
  return (
    <div className="an-card fade-in" style={{animationDelay:`${delay/1000}s`}}>
      <div className="lbl">{s.lbl}</div>
      <div className="v">
        <span className="big" style={s.color ? {color:s.color} : null}>{fmt(v)}</span>
        {s.u && <span className="u">{s.u}</span>}
      </div>
      <div className={`delta ${s.up?"up":"down"}`}>{s.delta}</div>
    </div>
  );
}

// ─── Volume area chart ────────────────────────────────────────────────────

function VolumeArea(){
  // 12 weeks of volume data
  const weeks = [
    {lbl:"W10", v:14200}, {lbl:"W11", v:16800}, {lbl:"W12", v:18900},
    {lbl:"W13", v:21500}, {lbl:"W14", v:19200}, {lbl:"W15", v:22800},
    {lbl:"W16", v:24600}, {lbl:"W17", v:18900}, {lbl:"W18", v:24100},
    {lbl:"W19", v:28600}, {lbl:"W20", v:33700}, {lbl:"W21", v:24400, partial:true},
  ];

  const W = 720, H = 240, padL = 40, padR = 16, padT = 16, padB = 28;
  const innerW = W - padL - padR, innerH = H - padT - padB;
  const mn = 0;
  const mx = Math.max(...weeks.map(w => w.v));
  const yMax = Math.ceil(mx / 5000) * 5000;

  const xs = weeks.map((_, i) => padL + (i / (weeks.length - 1)) * innerW);
  const y = (v) => padT + (1 - (v - mn) / (yMax - mn)) * innerH;

  const line = weeks.map((w, i) => `${i===0?"M":"L"} ${xs[i].toFixed(1)} ${y(w.v).toFixed(2)}`).join(" ");
  const area = line + ` L ${xs[xs.length-1]} ${padT+innerH} L ${xs[0]} ${padT+innerH} Z`;

  const lenLine = useMemo(() => {
    let l = 0;
    for (let i = 1; i < xs.length; i++){
      l += Math.hypot(xs[i]-xs[i-1], y(weeks[i].v) - y(weeks[i-1].v));
    }
    return Math.ceil(l) + 20;
  }, []);

  return (
    <div className="module volume-area fade-in" style={{animationDelay:".5s"}}>
      <div className="head">
        <h3>Weekly volume</h3>
        <span className="meta">12 weeks · lb moved</span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" style={{"--len":lenLine}}>
        <defs>
          <linearGradient id="volGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--terra)" stopOpacity=".4"/>
            <stop offset="100%" stopColor="var(--terra)" stopOpacity="0"/>
          </linearGradient>
        </defs>
        {/* grid */}
        <g className="grid">
          {[0, .25, .5, .75, 1].map((p, i) => (
            <line key={i} x1={padL} x2={W-padR} y1={padT + p*innerH} y2={padT + p*innerH}/>
          ))}
        </g>
        {/* y labels */}
        <g className="axis">
          {[0, .25, .5, .75, 1].map((p, i) => (
            <text key={i} x={padL-6} y={padT + (1-p)*innerH + 3} textAnchor="end">
              {(yMax * p / 1000).toFixed(0)}k
            </text>
          ))}
        </g>
        {/* x labels - every other */}
        <g className="axis">
          {weeks.map((w, i) => (i % 2 === 0 || i === weeks.length - 1) && (
            <text key={i} x={xs[i]} y={H-8} textAnchor="middle">{w.lbl}</text>
          ))}
        </g>
        {/* area */}
        <path className="area" d={area} style={{opacity:0, animation:`fadeF 1.2s var(--ease-out) 1.3s forwards`}}/>
        {/* line */}
        <path className="line" d={line}
              style={{strokeDasharray:lenLine, strokeDashoffset:lenLine, animation:`draw 2s var(--ease-out) .35s forwards`}}/>
        {/* current marker */}
        <line className="marker" x1={xs[xs.length-1]} x2={xs[xs.length-1]} y1={padT} y2={padT+innerH}/>
        {/* dots on each */}
        <g>
          {weeks.map((w, i) => (
            <circle key={i} cx={xs[i]} cy={y(w.v)} r="3" fill="var(--bg)" stroke="var(--terra)" strokeWidth="1.5"
                    opacity="0" style={{animation:`fadeIn .5s var(--ease-out) ${2.3 + i*.04}s forwards`}}/>
          ))}
        </g>
      </svg>
    </div>
  );
}

// ─── Donut distribution ────────────────────────────────────────────────────

function Distribution(){
  const data = [
    { lab:"Push",  pct:38, sets:472, color:"oklch(0.74 0.135 42)"  },   // terra
    { lab:"Pull",  pct:32, sets:397, color:"oklch(0.79 0.115 150)" },   // sage
    { lab:"Legs",  pct:22, sets:273, color:"oklch(0.82 0.135 80)"  },   // amber
    { lab:"Core",  pct:5,  sets:62,  color:"oklch(0.65 0.13 270)"  },   // indigo
    { lab:"Acc.",  pct:3,  sets:36,  color:"oklch(0.50 0.020 55)"  },   // muted
  ];
  const total = data.reduce((s, d) => s + d.pct, 0);
  const C = 2 * Math.PI * 65;
  let offset = 0;
  const arcs = data.map(d => {
    const len = (d.pct / total) * C;
    const a = { ...d, len, offset, dash: `${len} ${C - len}` };
    offset += len;
    return a;
  });

  return (
    <div className="module fade-in" style={{animationDelay:".6s"}}>
      <div className="head">
        <h3>Volume distribution</h3>
        <span className="meta">12 weeks · by movement</span>
      </div>
      <div className="donut">
        <svg viewBox="0 0 170 170">
          <g transform="rotate(-90 85 85)">
            {arcs.map((a, i) => (
              <circle key={a.lab} cx="85" cy="85" r="65" fill="none"
                      stroke={a.color} strokeWidth="16"
                      strokeDasharray={a.dash}
                      strokeDashoffset={-a.offset}
                      style={{
                        opacity:0,
                        animation:`fadeIn .6s var(--ease-out) ${.7 + i*.12}s forwards`,
                      }}/>
            ))}
          </g>
          <text x="85" y="80" textAnchor="middle" fontFamily="var(--ff-serif)" fontSize="28" fontWeight="500" fill="var(--text)" letterSpacing="-.02em" style={{fontVariantNumeric:"tabular-nums"}}>1,240</text>
          <text x="85" y="98" textAnchor="middle" fontFamily="var(--ff-mono)" fontSize="9" letterSpacing="0.14em" fill="var(--text-3)">TOTAL SETS</text>
        </svg>
        <div className="lgd">
          {data.map(d => (
            <div key={d.lab} className="row">
              <span className="sw" style={{background:d.color}}></span>
              <span className="lab">{d.lab}</span>
              <span className="pct">{d.pct}%</span>
              <span className="sets">{d.sets} sets</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Strength curves (3 lines) ─────────────────────────────────────────────

function StrengthLines(){
  // 12 weeks
  const bench = [185,190,190,195,200,200,205,205,210,205,215,218];
  const squat = [225,235,235,240,250,250,255,260,265,270,275,278];
  const dead  = [275,285,290,295,305,305,315,320,325,335,340,348];

  const W = 460, H = 220, padL = 36, padR = 60, padT = 12, padB = 24;
  const innerW = W - padL - padR, innerH = H - padT - padB;
  const all = [...bench, ...squat, ...dead];
  const yMin = Math.floor(Math.min(...all) / 25) * 25;
  const yMax = Math.ceil(Math.max(...all) / 25) * 25;
  const xs = bench.map((_, i) => padL + (i / (bench.length - 1)) * innerW);
  const y = (v) => padT + (1 - (v - yMin) / (yMax - yMin)) * innerH;

  const toPath = (arr) => arr.map((v, i) => `${i===0?"M":"L"} ${xs[i].toFixed(1)} ${y(v).toFixed(2)}`).join(" ");

  const len = useMemo(() => {
    const calc = arr => {
      let l = 0;
      for (let i = 1; i < arr.length; i++) l += Math.hypot(xs[i]-xs[i-1], y(arr[i])-y(arr[i-1]));
      return Math.ceil(l) + 20;
    };
    return { b: calc(bench), s: calc(squat), d: calc(dead) };
  }, []);

  const lines = [
    { name:"Bench",    arr:bench, color:"var(--terra)", last:218, delay:.3, len:len.b },
    { name:"Squat",    arr:squat, color:"var(--sage)",  last:278, delay:.55, len:len.s },
    { name:"Deadlift", arr:dead,  color:"var(--amber)", last:348, delay:.8,  len:len.d },
  ];

  return (
    <div className="module fade-in" style={{animationDelay:".65s"}}>
      <div className="head">
        <h3>Strength curves</h3>
        <span className="meta">Big three · top working set</span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid meet">
        <g>
          {[0, .25, .5, .75, 1].map((p, i) => (
            <line key={i} x1={padL} x2={W-padR} y1={padT+p*innerH} y2={padT+p*innerH}
                  stroke="oklch(0.28 0.018 52)" strokeDasharray="2 4" strokeWidth=".5"/>
          ))}
        </g>
        <g>
          {[yMin, Math.round((yMin+yMax)/2/25)*25, yMax].map((v, i) => (
            <text key={i} x={padL-6} y={y(v)+3} textAnchor="end" fontFamily="var(--ff-mono)" fontSize="9.5" fill="var(--text-3)">{v}</text>
          ))}
        </g>
        {lines.map(l => (
          <g key={l.name}>
            <path d={toPath(l.arr)} fill="none" stroke={l.color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                  style={{
                    filter:`drop-shadow(0 2px 4px ${l.color === "var(--terra)" ? "var(--terra-glow)" : "oklch(0 0 0 / .4)"})`,
                    strokeDasharray:l.len, strokeDashoffset:l.len,
                    animation:`draw 2.2s var(--ease-out) ${l.delay}s forwards`
                  }}/>
            <text x={W-padR+8} y={y(l.last)+3} fontFamily="var(--ff-mono)" fontSize="10" fill={l.color} fontWeight="500"
                  style={{opacity:0, animation:`fadeIn .5s var(--ease-out) ${l.delay+1.8}s forwards`}}>
              <tspan fontWeight="700">{l.last}</tspan>
            </text>
            <text x={W-padR+8} y={y(l.last)+15} fontFamily="var(--ff-mono)" fontSize="8.5" fill="var(--text-3)"
                  style={{opacity:0, animation:`fadeIn .5s var(--ease-out) ${l.delay+1.8}s forwards`}}>
              {l.name}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

// ─── Frequency heatmap ─────────────────────────────────────────────────────

function FrequencyHeatmap(){
  const rows = [
    { lab:"Chest",     data:[3,2,4,3,2,4,3,3,4,3,4,2] },
    { lab:"Back",      data:[2,3,3,4,3,3,4,3,3,4,4,3] },
    { lab:"Shoulders", data:[2,2,3,2,3,3,2,3,3,3,3,2] },
    { lab:"Arms",      data:[3,2,3,3,2,3,3,2,3,3,3,2] },
    { lab:"Quads",     data:[1,2,1,2,2,1,2,1,2,2,2,1] },
    { lab:"Posterior", data:[1,2,1,1,2,2,1,2,1,1,2,1] },
    { lab:"Core",      data:[1,1,2,1,1,1,2,1,1,2,1,0] },
  ];
  const lvl = (n) => n <= 0 ? "" : n === 1 ? "l1" : n === 2 ? "l2" : n === 3 ? "l3" : "l4";
  const labels = ["W10","","","W13","","","W16","","","W19","","W21"];
  return (
    <div className="module fade-in" style={{animationDelay:".7s"}}>
      <div className="head">
        <h3>Training frequency</h3>
        <span className="meta">Sessions per region · 12 weeks</span>
      </div>
      <div className="freq-heat">
        {rows.map((r, ri) => (
          <div key={r.lab} className="fh-row">
            <span className="lbl">{r.lab}</span>
            <div className="fh-cells">
              {r.data.map((n, ci) => (
                <span key={ci} className={`fh-cell ${lvl(n)}`} title={`${r.lab}: ${n} sessions`}
                      style={{opacity:0, animation:`fadeIn .35s var(--ease-out) ${.7 + ri*.03 + ci*.012}s forwards`}}/>
              ))}
            </div>
          </div>
        ))}
        <div className="fh-axis">
          <span></span>
          <div className="lab">
            {labels.map((l, i) => <span key={i}>{l}</span>)}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Records timeline ──────────────────────────────────────────────────────

function Records(){
  const records = [
    { date:"May 13", lift:"Bench Press",    w:205, r:3, gain:"+5 lb" },
    { date:"May 9",  lift:"Squat",          w:275, r:5, gain:"+5 lb" },
    { date:"May 6",  lift:"Deadlift",       w:345, r:1, gain:"+10 lb" },
    { date:"May 2",  lift:"Overhead Press", w:135, r:5, gain:"+5 lb" },
    { date:"Apr 28", lift:"Pull-up",        w:45,  r:8, gain:"+5 lb" },
    { date:"Apr 24", lift:"Incline DB",     w:75,  r:10, gain:"+2.5 lb" },
  ];
  return (
    <div className="module fade-in" style={{animationDelay:".8s", marginBottom:32}}>
      <div className="head">
        <h3>Recent records</h3>
        <span className="meta">Last 30 days</span>
      </div>
      <div className="records">
        {records.map((r, i) => (
          <div key={i} className="rec-row" style={{
            opacity:0, animation:`fadeIn .4s var(--ease-out) ${.9 + i*.06}s forwards`
          }}>
            <span className="date">{r.date}</span>
            <div className="lift">
              <span className="n">{r.lift}</span>
              <span className="gain">{r.gain} from previous best</span>
            </div>
            <span className="w tnum">{r.w}<span className="u">lb × {r.r}</span></span>
          </div>
        ))}
      </div>
    </div>
  );
}

window.AnalyticsTab = AnalyticsTab;
})();
