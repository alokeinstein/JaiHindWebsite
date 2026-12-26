import { lazy, Suspense, useRef, useState } from "react";
import { FiArrowLeft, FiArrowRight, FiArrowDown, FiList, FiPlus } from "react-icons/fi";
import { ease, useScene } from "../useScene";
import { getCoreState } from "../../Utility/mediaRegistry";
import "./exhibition.css";

const Inspection = lazy(() => import("../Inspection"));

// Annotate only known photographs. Coordinates are percentages of the source,
// including its whitespace, so that a replacement never inherits a stale label.
const details = {
  hqkhz: [67, 20, "Feed hopper"],
  zyhen: [49, 50, "Tool carriage"],
  hvkbm: [74, 49, "Control panel"],
  ujgt9: [28, 46, "Worktable"],
  t794b: [43, 39, "Heating chamber"],
  fyqdq: [64, 26, "Control panel"],
  pvsli: [43, 68, "Mixing chamber"],
  q01e0: [70, 32, "Control display"],
  mcfqk: [37, 47, "Rollers"],
  zsz21: [64, 40, "Control cabinet"],
  tkyua: [41, 29, "Projection screen"],
  jsljs: [68, 49, "Control panel"],
  zomn1: [44, 33, "Test chamber"],
  bybo2: [31, 68, "Control panel"],
  abdyu: [47, 65, "Measuring stage"],
  csajx: [46, 49, "Probe"]
};
// Lowest visible point and usable height account for whitespace in the originals.
const framing = {
  hqkhz:[99,62], zyhen:[75,86], hvkbm:[99,69], ujgt9:[99,68],
  t794b:[94,72], fyqdq:[98,70], pvsli:[95,70], q01e0:[92,76],
  mcfqk:[93,70], zsz21:[82,82], tkyua:[84,81], jsljs:[90,77],
  zomn1:[99,68], bybo2:[98,68], abdyu:[96,69], csajx:[99,67]
};
const number = value => String(value).padStart(2,"0");

function Exhibit({ machine, backup, index, inspect }) {
  const [src, setSrc] = useState(machine.image || backup);
  const [ratio, setRatio] = useState(1);
  const key = src?.split("/").pop().slice(0,5);
  const [foot, height] = framing[key] || [95,68];
  const [x,y,label] = details[key] || [50,50,"Machine detail"];
  const style = {"--lens":key==="hqkhz"?"22%":"29%","--foot":foot+"%","--height":height+"cqh","--ratio":ratio,"--x":x+"%","--y":y+"%"};
  return <article className="exhibit" style={style} aria-labelledby={"equipment-"+index}>
    <div className="machine-copy">
      <small>Machine {number(index+1)}</small>
      <h2 id={"equipment-"+index}>{machine.name}</h2>
      <p>{machine.description}</p>
      <button onClick={()=>inspect({image:src,title:machine.name})}><FiPlus/> Inspect machine</button>
    </div>
    <div className="machine-bay">
      <div className="machine-floor" aria-hidden="true">
        <svg viewBox="0 0 500 500" preserveAspectRatio="none" fill="none" stroke="currentColor">
          <circle cx="250" cy="250" r="230" strokeWidth="1"/>
          <circle cx="250" cy="250" r="218" pathLength="180" strokeDasharray=".26 .74" strokeWidth="10"/>
          <circle cx="250" cy="250" r="206" strokeWidth=".7"/>
          <circle className="floor-progress" cx="250" cy="250" r="230" pathLength="1" strokeWidth="3" strokeDasharray="1"/>
          <path d="M0 250h48m404 0h48M250 0v48m0 404v48" strokeWidth="3"/>
        </svg>
      </div>
      <div className="machine-camera">
        <div className="machine-print">
          <img src={src} alt={machine.name} loading={index<2?"eager":"lazy"} decoding="async"
            onLoad={e=>setRatio(e.target.naturalWidth/e.target.naturalHeight)}
            onError={()=>{if(backup && backup!==src) setSrc(backup)}}/>
          <div className="sight" aria-hidden="true"/>
          <div className="instrument" aria-hidden="true">
            <svg viewBox="0 0 100 100" fill="none" stroke="currentColor">
              <circle cx="50" cy="50" r="48" strokeWidth="3" strokeDasharray="0.45 4.577"/>
              <path d="M50 0v7m0 86v7M0 50h7m86 0h7"/>
            </svg>
            <div className="magnifier">
              <img src={src} loading="lazy" alt=""/>
            </div>
          </div>
        </div>
      </div>
      <div className="machine-label"><span/> {label}</div>
    </div>
  </article>;
}

export default function Exhibition({header,equipment,fallback}) {
  const coreState = getCoreState();
  const [current,setCurrent] = useState(() => coreState.currentMachine || 0);
  const [focused, setFocused] = useState(false);
  const [inspection,inspect] = useState(null);
  const count = equipment.length;
  const last = count-1;
  const visible = useRef([]);
  const root = useScene((progress,stage)=>{
    const time = progress*(last+.72);
    const base = Math.min(last,Math.floor(time));
    const phase = time-base;
    const mix = base===last ? 0 : ease((phase-.68)/.32);
    const active = base + Number(mix>=.5);
    coreState.currentMachine = active;
    setCurrent(active);
    setFocused(phase>=.4 && phase<.73);
    const panels = stage.querySelector(".machine-track").children;
    const next = [base,base+1].filter(i=>i<count);
    for(const i of visible.current) {
      if (!next.includes(i)) panels[i].removeAttribute("data-near");
    }
    visible.current = next;
    for (const i of next) {
      const panel = panels[i];
      const offset = i-base-mix;
      const focus = i===base ? ease((phase-.12)/.4)*(1-ease((phase-.61)/.22)) : 0;
      if (!panel.hasAttribute("data-near")) panel.dataset.near = "";
      if (panel.inert !== (i!==active)) panel.inert = i!==active;
      panel.style.setProperty("--offset",offset);
      panel.style.setProperty("--distance",Math.abs(offset));
      panel.style.setProperty("--focus",focus);
      panel.style.setProperty("--detail",ease((focus-.3)/.7));
      panel.style.setProperty("--sweep",i===base ? Math.min(1, phase/.72) : 0);
    }
    stage.style.setProperty("--travel",(time+1)/(last+1.72));
    stage.style.setProperty("--rail",time);
  });
  function go(i, detail=false) {
    const el = root.current;
    if (!el.classList.contains("directed")) {
      el.querySelectorAll(".exhibit")[i].scrollIntoView();
      return;
    }
    const travel = el.offsetHeight - el.firstElementChild.offsetHeight;
    const top = el.getBoundingClientRect().top + window.scrollY - 80;
    const position = (i+(detail ? .55 : 0))/(last+.72);
    window.scrollTo({top:top+position*travel,behavior:Math.abs(i-current)>1?"instant":"smooth"});
  }
  return <main className="exhibition">
    <div className="machine-run" ref={root} style={{"--length":last+.72}}>
      <div className="machine-stage">
        <header className="machine-strip">
          <h1>{header.title}</h1>
          <label><FiList/> Machine index
            <select aria-label="Machine index" value="" onChange={e=>go(Number(e.target.value))}>
              <option value="" disabled>Choose a machine</option>
              {equipment.map((m,i)=><option key={m.id} value={i}>{number(i+1)}　{m.name}</option>)}
            </select>
          </label>
        </header>
        <div className="machine-track">
          {equipment.map((m,i)=><Exhibit key={m.id} index={i} machine={m} inspect={inspect}
            backup={fallback.find(f=>f.id===m.id)?.image}/>)}
        </div>
        <nav className="machine-nav" aria-label="Exhibition">
          <button aria-label="Previous machine" disabled={!current} onClick={()=>go(current-1)}><FiArrowLeft/></button>
          <button aria-label="Next machine" disabled={current===last} onClick={()=>go(current+1)}><FiArrowRight/></button>
          <output aria-label="Current machine">{number(current+1)} <span>/ {number(count)}</span></output>
          <div className="machine-rule"/>
          <button onClick={()=>go(current,!focused)}>{focused?"Overview":"View detail"} <FiArrowDown style={{transform:focused?"rotate(180deg)":"none"}}/></button>
          <a href="#core-summary">Skip tour</a>
        </nav>
      </div>
    </div>
    <div id="core-summary"><p>{header.description}</p><button onClick={()=>go(0)}>Back to start ↑</button></div>
    {inspection && <Suspense fallback={<p role="status">Loading image…</p>}><Inspection product={inspection} dismiss={()=>inspect(null)}/></Suspense>}
  </main>;
}