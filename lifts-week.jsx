// Pulse Lifts · Week tab
// Calendar strip of the week, summary cards, comparison vs last week,
// muscle-region distribution, history mini-cards.

(() => {
const { useState, useEffect, useMemo } = React;

function WeekTab(){
  return (
    <>
      <WeekHero/>
      <WeekSummary/>
      <div className="week-layout">
        <div className="day-stack">
          <div className="section-h" style={{margin:"4px 4px 8px"}}>
            <h2>Daily breakdown</h2>
            <a>Export week <span className="arr">→</span></a>
          </div>
          <DayCards/>
        </div>
        <div style={{display:"flex", flexDirection:"column", gap:18}}>
          <Compare/>
          <RegionList/>
        </div>
      </div>
      <HistoryStrip/>
    </>
  );
}

function WeekHero(){
  return (
    <div className="week-hero">
      <div>
        <h1 className="reveal">Week of <em>May 19</em></h1>
        <div className="sub fade-in" style={{animationDelay:".4s"}}>
          <span><b>3 of 4</b> sessions complete</span>
          <span className="sep">·</span>
          <span><b>24,400 lb</b> moved</span>
          <span className="sep">·</span>
          <span><b>+14%</b> on last week</span>
        </div>
      </div>
      <div className="week-nav fade-in" style={{animationDelay:".5s"}}>
        <button className="arrow" title="Previous week">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6"/></svg>
        </button>
        <button className="today">This week</button>
        <button className="arrow" title="Next week">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 6l6 6-6 6"/></svg>
        </button>
      </div>
    </div>
  );
}

function WeekSummary(){
  const stats = [
    { lbl:"Sessions",   v:3,      max:4,    u:"/4",   delta:"on track",         deltaUp:true,  sparkPts:[2,3,1,3,2,4,3] },
    { lbl:"Volume",     v:24400,  u:"lb",   delta:"↑ 14% vs last",              deltaUp:true,  fmt:n => n.toLocaleString(), sparkPts:[18,20,16,22,19,24,24] },
    { lbl:"Sets",       v:84,     u:"",     delta:"↑ 8 vs last",                deltaUp:true,  sparkPts:[60,70,55,72,65,80,84] },
    { lbl:"Duration",   v:178,    u:"min",  delta:"↓ 22 min vs last",           deltaUp:false, sparkPts:[200,210,180,220,195,210,178] },
  ];
  return (
    <div className="week-summary">
      {stats.map((s, i) => <WSCard key={s.lbl} s={s} delay={300 + i*120}/>)}
    </div>
  );
}

function WSCard({ s, delay }){
  const v = window.useCountUp(s.v, { duration: 1400, delay });
  const fmt = s.fmt || (n => n);
  const minV = Math.min(...s.sparkPts);
  const maxV = Math.max(...s.sparkPts);
  const path = s.sparkPts.map((p,i) => {
    const x = (i / (s.sparkPts.length - 1)) * 100;
    const y = 24 - ((p - minV) / Math.max(1, maxV - minV)) * 22;
    return `${i===0?"M":"L"} ${x.toFixed(1)} ${y.toFixed(2)}`;
  }).join(" ");
  return (
    <div className="ws-card fade-in" style={{animationDelay:`${delay/1000}s`}}>
      <div className="lbl">{s.lbl}</div>
      <div className="v"><span className="big">{fmt(v)}</span>{s.u && <span className="u">{s.u}</span>}</div>
      <div className={`delta ${s.deltaUp?"up":"down"}`}>{s.delta}</div>
      <svg className="spark" viewBox="0 0 100 26" preserveAspectRatio="none">
        <path d={path} style={{strokeDasharray:200, strokeDashoffset:200, animation:`draw 1.4s var(--ease-out) ${delay/1000 + .3}s forwards`}}/>
      </svg>
    </div>
  );
}

function DayCards(){
  const days = [
    {dow:"Mon", num:19, status:"done",   name:"Pull A — Back, Biceps",        vol:9200,  sets:24, dur:62, kind:"Pull"},
    {dow:"Tue", num:20, status:"done",   name:"Legs — Quad-focused",          vol:8400,  sets:22, dur:58, kind:"Legs"},
    {dow:"Wed", num:21, status:"rest",   name:"Rest day"},
    {dow:"Thu", num:22, status:"today",  name:"Push — Chest, Shoulders, Tri", vol:6800,  sets:18, dur:30, kind:"Push", inProgress:true},
    {dow:"Fri", num:23, status:"future", name:"Pull B — Back, Biceps",        sets:22, planned:true, kind:"Pull"},
    {dow:"Sat", num:24, status:"future", name:"Legs — Posterior",             sets:22, planned:true, kind:"Legs"},
    {dow:"Sun", num:25, status:"rest",   name:"Rest day"},
  ];
  return (
    <>
      {days.map((d, i) => <DayCard key={d.num} d={d} idx={i}/>)}
    </>
  );
}

function DayCard({ d, idx }){
  return (
    <div className={`day-card ${d.status} fade-in`} style={{animationDelay:`${.5 + idx*.06}s`}}>
      <span className="dc-strip"></span>
      <div className="dc-date">
        <span className="dow">{d.dow}</span>
        <span className="num">{d.num}</span>
      </div>
      <div className="dc-body">
        <div className="dc-name">
          {d.status === "rest" ? d.name : (
            <>{d.name.split(" — ")[0]}{d.name.includes(" — ") && <em> — {d.name.split(" — ")[1]}</em>}</>
          )}
        </div>
        {d.status !== "rest" && (
          <div className="dc-meta">
            <span className="chip">{d.kind}</span>
            <span className="dot"></span>
            <span><b>{d.sets}</b> sets</span>
            {d.dur && <><span className="dot"></span><span><b>{d.dur}</b> min</span></>}
            {d.planned && <><span className="dot"></span><span>Planned</span></>}
          </div>
        )}
      </div>
      <div className="dc-right">
        {d.vol && (
          <span className="dc-volume tnum">
            {(d.vol/1000).toFixed(1)}<span className="u">k lb</span>
          </span>
        )}
        <span className="dc-status">
          {d.status === "done" && "Complete"}
          {d.status === "today" && (d.inProgress ? "In progress" : "Today")}
          {d.status === "future" && "Scheduled"}
          {d.status === "rest" && "Rest"}
        </span>
      </div>
    </div>
  );
}

function Compare(){
  // 7 days, this week vs last
  const data = [
    {d:"M", t:9200, p:8400},
    {d:"T", t:8400, p:7800},
    {d:"W", t:0,    p:0},
    {d:"T", t:6800, p:5400},
    {d:"F", t:0,    p:6900},
    {d:"S", t:0,    p:5200},
    {d:"S", t:0,    p:0},
  ];
  const max = Math.max(...data.flatMap(d => [d.t, d.p]));
  return (
    <div className="card compare-card fade-in" style={{animationDelay:".6s"}}>
      <div className="head">
        <h3>This week vs last</h3>
        <span className="meta">Volume (lb)</span>
      </div>
      <div className="compare-bars">
        {data.map((d,i) => (
          <div key={i} className="cb-pair">
            <div className="cb-this" style={{height:`${(d.t/max)*100}%`, minHeight:d.t?2:0}}/>
            <div className="cb-prev" style={{height:`${(d.p/max)*100}%`, minHeight:d.p?2:0}}/>
          </div>
        ))}
      </div>
      <div className="compare-labels">
        {data.map((d,i) => <span key={i}>{d.d}</span>)}
      </div>
      <div className="compare-legend">
        <span className="l-this"><i></i>This week · <b style={{color:"var(--text)", fontWeight:500}}>24.4k</b></span>
        <span className="l-prev"><i></i>Last week · 33.7k</span>
        <span style={{marginLeft:"auto", color:"var(--sage)"}}>↑ on pace</span>
      </div>
    </div>
  );
}

function RegionList(){
  const regions = [
    { name:"Chest",      sets:12, sessions:1, lvl:4 },
    { name:"Back",       sets:14, sessions:1, lvl:4 },
    { name:"Shoulders",  sets:10, sessions:1, lvl:3 },
    { name:"Quads",      sets:10, sessions:1, lvl:3 },
    { name:"Triceps",    sets:9,  sessions:1, lvl:2 },
    { name:"Biceps",     sets:8,  sessions:1, lvl:2 },
    { name:"Hamstrings", sets:6,  sessions:1, lvl:2 },
    { name:"Calves",     sets:0,  sessions:0, lvl:0 },
  ];
  const max = 16;
  return (
    <div className="card region-list fade-in" style={{animationDelay:".7s"}}>
      <div className="head">
        <h3>Volume by region</h3>
        <span className="meta">Sets · this week</span>
      </div>
      {regions.map((r, i) => (
        <div key={r.name} className="region-row">
          <span className="name">{r.name}</span>
          <div className={`region-bar ${r.sets===0?"zero":""}`}>
            <div className="fill" style={{
              width:0,
              animation:`grow .9s var(--ease-out) ${.8 + i*.06}s forwards`,
              "--w":`${(r.sets/max)*100}%`
            }}/>
          </div>
          <span className="v"><b className="tnum">{r.sets}</b></span>
        </div>
      ))}
      <style>{`@keyframes grow{to{width:var(--w)}}`}</style>
    </div>
  );
}

function HistoryStrip(){
  const weeks = [
    { lbl:"W17", vol:18900, ses:3 },
    { lbl:"W18", vol:24100, ses:4 },
    { lbl:"W19", vol:28600, ses:4 },
    { lbl:"W20", vol:33700, ses:4 },
    { lbl:"W21", vol:24400, ses:3, current:true },
  ];
  return (
    <div className="card history-strip fade-in" style={{animationDelay:".75s", marginTop:24, marginBottom:32}}>
      <div className="head">
        <h3>Recent weeks</h3>
        <span style={{fontFamily:"var(--ff-mono)", fontSize:11, color:"var(--text-3)"}}>Last 5 weeks</span>
      </div>
      <div className="history-grid" style={{gridTemplateColumns:"repeat(5, 1fr)"}}>
        {weeks.map((w,i) => (
          <div key={w.lbl} className={`hist-card ${w.current?"current":""}`}>
            <div className="lbl">{w.lbl} {w.current && "· now"}</div>
            <div className="vol tnum">{(w.vol/1000).toFixed(1)}<span className="u">k lb</span></div>
            <div className="sub">{w.ses} sessions</div>
          </div>
        ))}
      </div>
    </div>
  );
}

window.WeekTab = WeekTab;
})();
