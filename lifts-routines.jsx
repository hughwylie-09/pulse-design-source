// Pulse Lifts · Routines tab
// Featured active routine + saved routines grid + starter templates.

(() => {
const { useState, useEffect, useMemo } = React;

function RoutinesTab(){
  return (
    <>
      <RoutinesHero/>
      <ActiveRoutine/>
      <div className="section-h" style={{margin:"4px 4px 12px"}}>
        <h2>Your routines</h2>
        <a>Sort by recent <span className="arr">→</span></a>
      </div>
      <RoutinesGrid/>
      <Templates/>
    </>
  );
}

function RoutinesHero(){
  return (
    <div className="routines-hero">
      <div>
        <h1 className="reveal">Your <em>routines</em></h1>
        <div className="sub fade-in" style={{animationDelay:".4s"}}>
          <b>6 saved</b> · <b>1 running</b> · last edited 2 days ago
        </div>
      </div>
      <button className="btn primary fade-in" style={{animationDelay:".5s"}}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M12 5v14M5 12h14"/></svg>
        New routine
      </button>
    </div>
  );
}

function ActiveRoutine(){
  const pct = window.useCountUp(34, { duration: 1500, delay: 600 });
  const [fill, setFill] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setFill(34), 500);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="card active-routine fade-in" style={{animationDelay:".35s"}}>
      <div className="ar-grid">
        <div className="ar-l">
          <span className="eye"><i></i>Currently running</span>
          <h2>Push · Pull · Legs <em>— hypertrophy</em></h2>
          <p className="desc">
            6-day rotation prioritizing compound lifts with progressive overload. Week 2 of an 8-week mesocycle aimed at 245 lb bench.
          </p>
          <div className="stats">
            <div className="stat">
              <span className="v tnum">6</span>
              <span className="lbl">Days/wk</span>
            </div>
            <div className="stat">
              <span className="v tnum">8</span>
              <span className="lbl">Wk cycle</span>
            </div>
            <div className="stat">
              <span className="v tnum">14</span>
              <span className="lbl">Exercises</span>
            </div>
            <div className="stat">
              <span className="v tnum">~60</span>
              <span className="lbl">Min/sess</span>
            </div>
          </div>
          <div className="actions">
            <button className="btn primary">
              <svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7L8 5z"/></svg>
              Start today's session
            </button>
            <button className="btn ghost">Edit routine</button>
          </div>
        </div>
        <div className="ar-r">
          <span className="lbl">This week</span>
          <div className="ar-schedule">
            {[
              {d:"Mon", w:"Pull A",    state:"completed"},
              {d:"Tue", w:"Legs Q",    state:"completed"},
              {d:"Wed", w:"Rest",      state:"rest"},
              {d:"Thu", w:"Push",      state:"today"},
              {d:"Fri", w:"Pull B",    state:""},
              {d:"Sat", w:"Legs H",    state:""},
              {d:"Sun", w:"Rest",      state:"rest"},
            ].map((s,i) => (
              <div key={i} className={`sch-day ${s.state}`}>
                <span className="d">{s.d}</span>
                <span className="w">{s.w}</span>
              </div>
            ))}
          </div>
          <div className="ar-progress">
            <span className="lbl" style={{fontFamily:"var(--ff-mono)", fontSize:10, color:"var(--text-3)", letterSpacing:".14em", textTransform:"uppercase"}}>Mesocycle progress</span>
            <div className="bar">
              <div className="fill" style={{width:`${fill}%`}}/>
            </div>
            <div className="meta">
              <span><b className="tnum" style={{color:"var(--text-1)", fontWeight:500}}>Week 2.5</b> of 8</span>
              <span className="tnum">{pct}% · 5.5 weeks left</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const ROUTINES = [
  {
    name:"Push · Pull · Legs", subtitle:"Hypertrophy",
    freq:"6 days/wk", icon:"PPL",
    exercises:14, sessions:48, dur:60,
    tags:["Hypertrophy","6-day","Intermediate"],
    last:"Today", iconColor:"terra"
  },
  {
    name:"Upper / Lower", subtitle:"Strength",
    freq:"4 days/wk", icon:"UL",
    exercises:10, sessions:24, dur:75,
    tags:["Strength","4-day","Powerlifting"],
    last:"3 weeks ago", iconColor:"sage"
  },
  {
    name:"Full body", subtitle:"Beginner",
    freq:"3 days/wk", icon:"FB",
    exercises:8, sessions:36, dur:50,
    tags:["Full-body","3-day","Beginner"],
    last:"2 months ago", iconColor:"amber"
  },
  {
    name:"Wendler 5/3/1", subtitle:"Big lifts",
    freq:"4 days/wk", icon:"531",
    exercises:8, sessions:16, dur:65,
    tags:["Strength","Periodized","Linear"],
    last:"Last month", iconColor:"indigo"
  },
  {
    name:"Bro split", subtitle:"Body-part",
    freq:"5 days/wk", icon:"BRO",
    exercises:18, sessions:20, dur:55,
    tags:["Hypertrophy","5-day","Volume"],
    last:"Last year", iconColor:"rose"
  },
];

function RoutinesGrid(){
  return (
    <div className="routines-grid">
      {ROUTINES.map((r, i) => (
        <div key={r.name} className="routine-card fade-in" style={{animationDelay:`${.55 + i*.08}s`}}>
          <div className="rc-head">
            <div>
              <div className="rc-name">{r.name}{r.subtitle && <em> · {r.subtitle}</em>}</div>
              <div className="rc-freq">{r.freq}</div>
            </div>
            <div className="rc-icon" data-color={r.iconColor}>
              <span style={{fontFamily:"var(--ff-mono)", fontSize:10, fontWeight:500}}>{r.icon}</span>
            </div>
          </div>
          <div className="rc-stats">
            <div className="rc-stat">
              <span className="v tnum">{r.exercises}</span>
              <span className="l">Exer.</span>
            </div>
            <div className="rc-stat">
              <span className="v tnum">{r.sessions}</span>
              <span className="l">Done</span>
            </div>
            <div className="rc-stat">
              <span className="v tnum">{r.dur}m</span>
              <span className="l">Avg</span>
            </div>
          </div>
          <div className="rc-tags">
            {r.tags.map(t => <span key={t} className="rc-tag">{t}</span>)}
          </div>
          <div className="rc-foot">
            <span>Last · {r.last}</span>
            <a>Open →</a>
          </div>
        </div>
      ))}
      <div className="routine-card new fade-in" style={{animationDelay:`${.55 + ROUTINES.length*.08}s`}}>
        <div>
          <div className="plus">+</div>
          <div className="label">New routine</div>
        </div>
      </div>
    </div>
  );
}

function Templates(){
  const tpls = [
    { name:"GZCLP",       by:"Cody Lefever",      meta:"4-day · Linear · Beginner" },
    { name:"Stronglifts", by:"Mehdi",             meta:"3-day · 5×5 · Beginner" },
    { name:"PHUL",        by:"Layne Norton",      meta:"4-day · Power-hypertrophy" },
    { name:"nSuns 531",   by:"r/Fitness",         meta:"4-day · High volume" },
    { name:"Texas Method",by:"Mark Rippetoe",     meta:"3-day · Intermediate" },
    { name:"Greyskull LP",by:"John Sheaffer",     meta:"3-day · Beginner" },
    { name:"Smolov Jr",   by:"Sergey Smolov",     meta:"3-wk · Bench specialization" },
    { name:"Hepburn",     by:"Doug Hepburn",      meta:"3-day · 8×3 ramping" },
  ];
  return (
    <div className="card templates fade-in" style={{animationDelay:".95s"}}>
      <div className="head">
        <h3>Starter templates</h3>
        <span style={{fontFamily:"var(--ff-mono)", fontSize:11, color:"var(--text-3)"}}>Curated · Tap to fork</span>
      </div>
      <div className="tpl-list">
        {tpls.map(t => (
          <div key={t.name} className="tpl">
            <span className="name serif-italic">{t.name}</span>
            <span className="by">by {t.by}</span>
            <span className="meta">{t.meta}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

window.RoutinesTab = RoutinesTab;
})();
