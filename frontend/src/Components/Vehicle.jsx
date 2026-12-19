import { useState } from "react";
import { useScene, ease } from "./useScene";

const number = i => String(i).padStart(2,"0");
const stops = [0, .31, .56, .81, 1];

export default function Vehicle({ image, fallback, texts, markers, groups, inspect }) {
  const products = groups.flatMap(g=>g.products);
  const points = markers.map(m=>({...m, part:products.find(p=>p.title.toLowerCase()===m.product.toLowerCase())})).filter(m=>m.part);
  const tour = [1, 4, 6].map(i=>points[i % points.length]);
  const [step, setStep] = useState(0);
  const [manual, setManual] = useState(null);
  const [failed, fail] = useState(false);
  const source = failed ? fallback : image;
  const active = manual ?? tour[step-1];
  const root = useScene((p, stage) => {
    if (!points.length) return;
    const next = stops.findIndex(stop=>stop>=p);
    const b = Math.max(1,next);
    const from = tour[b-2], to = tour[b-1];
    const t = b===1 ? ease((p-.16)/.15) : ease(((p-stops[b-1])/(stops[b]-stops[b-1])-.17)/.66);
    const blend = (x,y)=>x+(y-x)*t;
    const zoom = blend(from?1.72:1,to?1.72:1);
    const move = key=>blend(from?50-from[key]:0,to?50-to[key]:0)*1.25;
    const style = stage.style;
    style.setProperty("--camera", "translate("+move("x")+"%,"+move("y")+"%) scale("+zoom+")");
    style.setProperty("--inverse", 1/zoom);
    style.setProperty("--scan", ease(p/.16));
    style.setProperty("--detail", Math.abs(2*t-1));
    style.setProperty("--progress", p);
    style.setProperty("--closeup", ease((p-.73)/.07) * (1-ease((p-.84)/.06)));
    setStep(t<.5?b-1:b);
  });
  function choose(i) {
    setManual(points[(i+points.length)%points.length]);
  }
  const index = points.findIndex(m=>m.id===active?.id);
  if (!points.length) return <div ref={root}><img src={source} alt="Vehicle cutaway"/></div>;
  return <div ref={root} className="journey">
    <div className={"bench"+(manual?" manual":"")}>
      <div className="bench-head">
        <small>{active?"Component focus":step===4?"Catalogue":"Vehicle overview"}</small>
        <button onClick={()=>{
          const target = document.getElementById("catalogue");
          target.focus({preventScroll:true});
          target.scrollIntoView();
        }}>Skip to catalogue ↓</button>
      </div>
      <div className="drawing">
        <div className="camera">
          <img src={source} alt="Vehicle cutaway with mapped components" fetchPriority="high"
            onError={()=>fail(true)}/>
          <div className="negative" style={{backgroundImage:'url("'+source+'")'}}/>
          <div className="laser"/>
          {active && <svg className="leader" aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">
            <path d={`M${active.x} ${active.y} l8 -14 H106`} vectorEffect="non-scaling-stroke"/>
          </svg>}
          {points.map(m=><button key={m.id} aria-label={m.part.title}
            tabIndex={active && !manual && m.id!==active.id ? -1 : 0}
            className={m.id===active?.id?"pin targeted":"pin"}
            style={{left:m.x+"%",top:m.y+"%"}} onClick={()=>inspect(m.part)}/>)}
        </div>
        {step===3 && !manual && <button className="inspection" tabIndex={-1} aria-label={"Inspect "+active.part.title} onClick={()=>inspect(active.part)}>
          <svg viewBox="0 0 400 400" fill="none" stroke="currentColor">
            <circle cx="200" cy="200" r="182" strokeDasharray="1 5.35" strokeWidth="7"/>
            <circle cx="200" cy="200" r="170" strokeWidth=".5"/>
            <path d="M200 0v40m0 320v40M0 200h40m320 0h40" strokeWidth="2"/>
          </svg>
          <img src={active.part.image} alt=""/>
        </button>}
      </div>
      <aside>
        {active ? <div className={step===3 && !manual?"part-focus isolated":"part-focus"}>
          <button onClick={()=>inspect(active.part)} aria-label={"Enlarge "+active.part.title}>
            <img src={active.part.image} alt={active.part.title}/>
            <span>＋</span><strong>Inspect part</strong>
          </button>
          <h2>{active.part.title}</h2>
          {step===2 && !manual && <p>{texts[1]}</p>}
        </div> : <div className="overview-title">
          <h2>{texts[step===4?texts.length-1:0]}</h2>
          <p>Scroll through the cutaway or select a marker to inspect a component.</p>
        </div>}
        <div className="dial">
          <button aria-label="Previous component" onClick={()=>choose(index<0?-1:index-1)}>←</button>
          <button aria-label="Next component" onClick={()=>choose(index+1)}>→</button>
          <output>{number(index+1)} / {number(points.length)}</output>
          {manual && <button onClick={()=>setManual(null)}>Resume</button>}
        </div>
      </aside>
      <div className="track" aria-hidden="true"/>
    </div>
  </div>;
}