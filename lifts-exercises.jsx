// Pulse Lifts · Exercises tab
// Searchable library, filter chips, grouped table with sparklines + PRs.

(() => {
const { useState, useMemo } = React;

const EXERCISES = [
  // Push
  { name:"Barbell Bench Press",   group:"Push", primary:"Chest",     secondary:"Triceps, Shoulders", equip:"Barbell",  last:{w:185,r:5,d:"Today"},    pr:{w:205,r:3,d:"May 13"}, sparkPts:[170,175,180,185,185,190,195,200,205,205,210,205], freq:[1,1,0,1,0,1,0,1,0,1,0,1] },
  { name:"Incline DB Press",      group:"Push", primary:"Chest",     secondary:"Shoulders",          equip:"Dumbbell", last:{w:65, r:10,d:"Today"},   pr:{w:80, r:6,d:"Apr 28"}, sparkPts:[60,60,65,65,70,70,75,75,75,80,75,75], freq:[1,1,0,1,0,1,0,0,0,1,0,1] },
  { name:"Overhead Press",        group:"Push", primary:"Shoulders", secondary:"Triceps",            equip:"Barbell",  last:{w:115,r:5,d:"Today"},    pr:{w:135,r:5,d:"May 2"},  sparkPts:[105,105,110,110,115,115,120,120,125,130,130,135], freq:[1,1,0,1,0,1,0,1,0,1,0,1] },
  { name:"Cable Fly",             group:"Push", primary:"Chest",     secondary:"",                   equip:"Cable",    last:{w:30, r:12,d:"Today"},   pr:{w:40, r:10,d:"Apr 18"}, sparkPts:[25,25,30,30,30,35,35,35,40,40,35,30], freq:[1,0,0,1,0,0,0,1,0,1,0,1] },
  { name:"Tricep Pushdown",       group:"Push", primary:"Triceps",   secondary:"",                   equip:"Cable",    last:{w:55, r:12,d:"Today"},   pr:{w:70, r:10,d:"Apr 22"}, sparkPts:[45,50,50,55,55,60,60,65,65,70,60,55], freq:[1,1,0,1,1,1,0,1,0,1,0,1] },
  { name:"Lateral Raise",         group:"Push", primary:"Shoulders", secondary:"",                   equip:"Dumbbell", last:{w:17.5,r:15,d:"Today"},  pr:{w:25, r:12,d:"Mar 31"}, sparkPts:[12.5,15,15,17.5,17.5,20,20,22.5,25,22.5,20,17.5], freq:[1,1,0,1,1,1,0,1,0,1,0,1] },

  // Pull
  { name:"Deadlift",              group:"Pull", primary:"Posterior chain", secondary:"Back, Glutes",    equip:"Barbell",  last:{w:315,r:5,d:"May 19"},  pr:{w:348,r:1,d:"May 16"}, sparkPts:[275,285,290,295,305,305,315,320,325,335,340,348], freq:[0,0,1,0,1,0,1,0,1,0,1,0] },
  { name:"Pull-up",               group:"Pull", primary:"Back",       secondary:"Biceps",           equip:"Body+",    last:{w:45, r:8, d:"May 19"}, pr:{w:55, r:6,d:"Apr 28"}, sparkPts:[25,30,30,35,35,40,45,45,50,50,45,45], freq:[0,1,1,0,1,0,1,0,1,0,1,0] },
  { name:"Barbell Row",           group:"Pull", primary:"Back",       secondary:"Biceps",           equip:"Barbell",  last:{w:155,r:8,d:"May 19"},  pr:{w:185,r:6,d:"May 6"},  sparkPts:[135,140,145,150,155,160,160,165,170,175,180,185], freq:[0,1,0,1,0,1,0,1,0,1,0,1] },
  { name:"Lat Pulldown",          group:"Pull", primary:"Back",       secondary:"Biceps",           equip:"Cable",    last:{w:140,r:10,d:"May 19"}, pr:{w:170,r:8,d:"May 13"}, sparkPts:[120,125,130,135,140,145,150,155,160,165,170,170], freq:[0,1,1,0,1,0,1,1,1,0,1,1] },
  { name:"Barbell Curl",          group:"Pull", primary:"Biceps",     secondary:"",                 equip:"Barbell",  last:{w:75, r:10,d:"May 19"}, pr:{w:95, r:8,d:"Apr 10"}, sparkPts:[55,60,60,65,70,75,75,80,80,85,90,95], freq:[0,1,0,1,0,1,0,1,0,1,0,1] },
  { name:"Face Pull",             group:"Pull", primary:"Rear delts", secondary:"Traps",            equip:"Cable",    last:{w:40, r:15,d:"May 19"}, pr:{w:55, r:12,d:"Apr 7"}, sparkPts:[30,30,35,35,40,40,45,45,50,50,55,55], freq:[0,1,1,1,1,1,0,1,1,1,1,1] },

  // Legs
  { name:"Back Squat",            group:"Legs", primary:"Quads",      secondary:"Glutes",           equip:"Barbell",  last:{w:255,r:5,d:"May 20"},  pr:{w:278,r:3,d:"May 17"}, sparkPts:[225,235,235,240,250,250,255,260,265,270,275,278], freq:[0,1,0,1,0,0,1,0,1,0,1,1] },
  { name:"Romanian DL",           group:"Legs", primary:"Hamstrings", secondary:"Glutes",           equip:"Barbell",  last:{w:185,r:8,d:"May 20"},  pr:{w:225,r:6,d:"Apr 25"}, sparkPts:[155,165,170,175,180,185,190,200,210,215,220,225], freq:[0,1,0,1,0,1,0,0,0,1,0,1] },
  { name:"Walking Lunge",         group:"Legs", primary:"Quads",      secondary:"Glutes",           equip:"Dumbbell", last:{w:35, r:12,d:"May 20"}, pr:{w:50, r:10,d:"Apr 14"}, sparkPts:[25,30,30,35,35,40,40,45,45,50,50,45], freq:[0,1,0,1,0,1,0,0,0,1,0,1] },
  { name:"Leg Press",             group:"Legs", primary:"Quads",      secondary:"Glutes",           equip:"Machine",  last:{w:360,r:10,d:"May 20"}, pr:{w:450,r:8,d:"Apr 30"}, sparkPts:[280,290,300,310,320,330,340,360,380,400,420,450], freq:[0,1,0,1,0,1,0,0,0,1,0,1] },
  { name:"Calf Raise",            group:"Legs", primary:"Calves",     secondary:"",                 equip:"Machine",  last:null,                    pr:{w:225,r:15,d:"Mar 20"},sparkPts:[180,180,190,195,195,200,210,210,220,220,225,225], freq:[0,1,0,0,0,1,0,0,0,1,0,0] },

  // Core
  { name:"Cable Crunch",          group:"Core", primary:"Abs",        secondary:"",                 equip:"Cable",    last:null,                    pr:null, sparkPts:[60,60,65,65,70,70,75,75,80,80,80,85], freq:[0,1,0,1,0,1,0,1,0,1,0,0] },
  { name:"Hanging Leg Raise",     group:"Core", primary:"Abs",        secondary:"Hip flexors",       equip:"Body",     last:null,                    pr:null, sparkPts:[6,8,8,10,10,12,12,15,15,15,18,20], freq:[0,1,0,1,0,1,0,1,0,1,0,0] },
];

function ExercisesTab(){
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("all");

  const filtered = useMemo(() => {
    return EXERCISES.filter(ex => {
      const matchQ = !q || ex.name.toLowerCase().includes(q.toLowerCase()) || ex.primary.toLowerCase().includes(q.toLowerCase());
      const matchF = filter === "all" || ex.group === filter || ex.equip.toLowerCase() === filter;
      return matchQ && matchF;
    });
  }, [q, filter]);

  // group filtered by .group
  const grouped = useMemo(() => {
    const g = {};
    filtered.forEach(ex => {
      if (!g[ex.group]) g[ex.group] = [];
      g[ex.group].push(ex);
    });
    return g;
  }, [filtered]);

  const totalPRs = EXERCISES.filter(e => e.pr).length;
  const neverDone = EXERCISES.filter(e => !e.last).length;
  return (
    <>
      <ExHero/>
      <ExStats totalPRs={totalPRs} neverDone={neverDone}/>
      <SearchRow q={q} setQ={setQ}/>
      <FilterChips active={filter} onChange={setFilter}/>

      <div className="ex-table fade-in" style={{animationDelay:".55s", marginBottom:32}}>
        <svg width="0" height="0" style={{position:"absolute"}}>
          <defs>
            <linearGradient id="exSparkGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--terra)" stopOpacity=".5"/>
              <stop offset="100%" stopColor="var(--terra)" stopOpacity="0"/>
            </linearGradient>
          </defs>
        </svg>
        <div className="ex-thead">
          <span>Exercise</span>
          <span>Primary muscle</span>
          <span className="h-last">Last logged</span>
          <span>Best · PR</span>
          <span className="h-spark">12-wk trend</span>
          <span className="h-freq">Frequency</span>
        </div>
        {Object.entries(grouped).map(([group, items]) => (
          <React.Fragment key={group}>
            <div className="ex-group-head">
              <span>{group}</span>
              <span className="count">{items.length} exercise{items.length !== 1 ? "s" : ""}</span>
            </div>
            {items.map(ex => <ExRow key={ex.name} ex={ex}/>)}
          </React.Fragment>
        ))}
        {filtered.length === 0 && (
          <div style={{padding:"40px 22px", textAlign:"center", fontFamily:"var(--ff-serif)", fontStyle:"italic", color:"var(--text-3)"}}>
            No exercises match that filter.
          </div>
        )}
      </div>
    </>
  );
}

function ExHero(){
  return (
    <div className="ex-hero">
      <div>
        <h1 className="reveal">Exercise <em>library</em></h1>
        <div className="sub fade-in" style={{animationDelay:".4s"}}>
          <b>{EXERCISES.length} exercises</b> · {EXERCISES.filter(e => e.last).length} logged in the last 12 weeks
        </div>
      </div>
      <button className="btn primary fade-in" style={{animationDelay:".5s"}}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M12 5v14M5 12h14"/></svg>
        Add exercise
      </button>
    </div>
  );
}

function ExStats({ totalPRs, neverDone }){
  return (
    <div className="ex-stats">
      <div className="ws-card fade-in" style={{animationDelay:".4s"}}>
        <div className="lbl">Total</div>
        <div className="v"><span className="big">{EXERCISES.length}</span></div>
        <div className="delta">in your library</div>
      </div>
      <div className="ws-card fade-in" style={{animationDelay:".48s"}}>
        <div className="lbl">PRs</div>
        <div className="v"><span className="big tnum" style={{color:"var(--amber)"}}>{totalPRs}</span></div>
        <div className="delta up">↑ 4 this month</div>
      </div>
      <div className="ws-card fade-in" style={{animationDelay:".56s"}}>
        <div className="lbl">Untouched</div>
        <div className="v"><span className="big" style={{color:"var(--text-2)"}}>{neverDone}</span></div>
        <div className="delta">no recent log</div>
      </div>
      <div className="ws-card fade-in" style={{animationDelay:".64s"}}>
        <div className="lbl">Favorite group</div>
        <div className="v"><span className="big" style={{fontSize:24}}>Push</span></div>
        <div className="delta">38% of volume</div>
      </div>
    </div>
  );
}

function SearchRow({ q, setQ }){
  return (
    <div className="search-row fade-in" style={{animationDelay:".48s"}}>
      <div className="search-input">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>
        <input
          placeholder="Search exercises, muscles, equipment…"
          value={q}
          onChange={e => setQ(e.target.value)}
        />
        {q && <button className="clear" onClick={() => setQ("")}>Clear</button>}
      </div>
      <button className="btn">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18M6 12h12M10 18h4"/></svg>
        Sort · Recent
      </button>
    </div>
  );
}

function FilterChips({ active, onChange }){
  const groups = ["all","Push","Pull","Legs","Core"];
  const equip  = ["barbell","dumbbell","cable","machine","body"];
  return (
    <div className="fade-in" style={{animationDelay:".52s"}}>
      <div className="filter-chips">
        {groups.map(g => (
          <span key={g} className={`fchip${active===g?" on":""}`} onClick={() => onChange(g)}>
            {g === "all" ? "All exercises" : g}
          </span>
        ))}
        <span style={{width:1, background:"var(--border)", margin:"0 6px"}}></span>
        {equip.map(e => (
          <span key={e} className={`fchip${active===e?" on":""}`} onClick={() => onChange(e)}>
            {e[0].toUpperCase() + e.slice(1)}
          </span>
        ))}
      </div>
    </div>
  );
}

function ExRow({ ex }){
  const initials = ex.name.split(" ").map(w => w[0]).slice(0,2).join("").toUpperCase();

  // sparkline
  const sparkPath = useMemo(() => {
    const W = 100, H = 28, pad = 2;
    const mn = Math.min(...ex.sparkPts);
    const mx = Math.max(...ex.sparkPts);
    const range = Math.max(1, mx - mn);
    const xs = ex.sparkPts.map((_, i) => pad + (i / (ex.sparkPts.length - 1)) * (W - pad*2));
    const ys = ex.sparkPts.map(v => pad + (1 - (v - mn) / range) * (H - pad*2));
    const line = ex.sparkPts.map((_, i) => `${i===0?"M":"L"} ${xs[i].toFixed(1)} ${ys[i].toFixed(2)}`).join(" ");
    const area = line + ` L ${xs[xs.length-1]} ${H} L ${xs[0]} ${H} Z`;
    return { line, area };
  }, [ex.sparkPts]);

  return (
    <div className="ex-row">
      <div className="nm">
        <div className="ico">{initials}</div>
        <div className="nm-l">
          <span className="n">{ex.name}</span>
          <span className="e">{ex.equip}</span>
        </div>
      </div>
      <div className="muscle">
        {ex.primary}
        {ex.secondary && <span className="sec">{ex.secondary}</span>}
      </div>
      <div className="last">
        {ex.last ? (
          <><b className="tnum">{ex.last.w}</b>×{ex.last.r}<div style={{fontSize:10, color:"var(--text-3)", marginTop:2}}>{ex.last.d}</div></>
        ) : (
          <span className="never">Not yet</span>
        )}
      </div>
      <div className="pr-cell">
        {ex.pr ? (
          <><b className="tnum" style={{color:"var(--amber)"}}>{ex.pr.w}</b>×{ex.pr.r}<span className="d">{ex.pr.d}</span></>
        ) : <span style={{color:"var(--text-3)"}}>—</span>}
      </div>
      <div className="spark">
        <svg viewBox="0 0 100 28" preserveAspectRatio="none">
          <path className="area" d={sparkPath.area}/>
          <path d={sparkPath.line}/>
        </svg>
      </div>
      <div className="freq">
        <div className="dots">
          {ex.freq.map((on, i) => <span key={i} className={`dot${on?" on":""}`}/>)}
        </div>
      </div>
    </div>
  );
}

window.ExercisesTab = ExercisesTab;
})();
