import { useState } from "react";
import { Link } from "react-router-dom";
import { useScene, ease } from "./useScene";

export default function Factory({ cards: source, fallback }) {
  const cards = [...source].sort((a,b)=>Number(b.title.toLowerCase().includes("infrastructure"))-Number(a.title.toLowerCase().includes("infrastructure")));
  const [active, select] = useState(0);
  const root = useScene((p, stage) => {
    const time = p * (cards.length - 1);
    select(Math.round(time));
    stage.style.setProperty("--progress", p);
    Array.from(stage.children).forEach((panel, i) => {
      const reveal = ease((time - i + .85) / .7);
      panel.style.setProperty("--wipe", i ? reveal : 1);

      panel.style.setProperty("--pan", time - i);
      panel.inert = i !== Math.round(time);
    });
  });
  function jump(i) {
    const node = root.current;
    const travel = node.offsetHeight - node.firstElementChild.offsetHeight;
    window.scrollBy({top: node.getBoundingClientRect().top - 80 + travel * i / (cards.length - 1), behavior:"smooth"});
  }
  return <div className="factory" ref={root} style={{"--steps":cards.length-1}}>
    <div className="factory-stage">
      {cards.map((item,i)=><article key={item.id} className={item.title.toLowerCase().includes("products") ? "parts-plate" : ""}>
        <figure>
          <img loading="lazy" src={item.image} alt={item.title}
            onError={e=>{const url=fallback(item.id); if(url && !e.currentTarget.src.endsWith(url)) e.currentTarget.src=url;}}/>
        </figure>
        <div>
          <small>0{i+1} / 0{cards.length}　 Manufacturing</small>
          <h3>{item.title.toLowerCase()}</h3>
          <p>{item.description}</p>
          <Link to={item.link}>Explore more ↗</Link>
        </div>
      </article>)}
    </div>
    <nav aria-label="Manufacturing chapters">
      {cards.map((item,i)=><button key={item.id} aria-label={item.title} aria-current={i===active?"step":undefined} onClick={()=>jump(i)}>0{i+1}</button>)}
    </nav>
  </div>;
}