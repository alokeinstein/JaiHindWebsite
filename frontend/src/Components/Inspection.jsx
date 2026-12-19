import { useLayoutEffect, useRef, useState } from "react";

export default function Inspection({ product, dismiss }) {
  const dialog = useRef(null);
  const viewport = useRef(null);
  const [zoom, setZoom] = useState(1);

  useLayoutEffect(() => {
    const node = dialog.current;
    node.showModal();
    return () => node.close();
  }, []);

  useLayoutEffect(() => {
    const area = viewport.current;
    area.scrollLeft = (area.scrollWidth - area.clientWidth) / 2;
    area.scrollTop = (area.scrollHeight - area.clientHeight) / 2;
  }, [zoom]);

  return <dialog ref={dialog} className="inspection-dialog" aria-label={product.title}
    onCancel={dismiss} onClick={e=>{if(e.target===dialog.current) dismiss()}}>
    <div>
      <header>
        <strong>{product.title}</strong>
        <button aria-label="Close product" onClick={dismiss}>×</button>
      </header>
      <div ref={viewport} className="lens" tabIndex={0} aria-label="Product photograph">
        <img src={product.image} alt={product.title} style={{width:zoom*100+"%",height:zoom*100+"%"}}/>
      </div>
      <div className="scale-controls">
        <button aria-label="Zoom out" disabled={zoom===1} onClick={()=>setZoom(zoom-.5)}>−</button>
        <output>{zoom*100}%</output>
        <button aria-label="Zoom in" disabled={zoom===3} onClick={()=>setZoom(zoom+.5)}>+</button>
      </div>
    </div>
  </dialog>;
}