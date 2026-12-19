import {useScene, ease} from "../useScene";
import { useEffect, useState, useRef } from "react";
import { FiArrowRight, FiArrowLeft, FiPause, FiPlay } from "react-icons/fi";
import { useNavigate } from "react-router-dom";

const BASE_URL = import.meta.env.VITE_BASE_URL;

const LOCAL_VIDEO_URL = "/IntroFinal.mp4";

// Fallback data in case API fails
const FALLBACK_DATA = {
  heroTexts: [
    { id: 1, text: "Precision Engineering for Every Ride" },
    { id: 2, text: "Drive with Power and Passion" },
    { id: 3, text: "Where Technology Meets Performance" },
    { id: 4, text: "Engineered for Indian Roads" },
    { id: 5, text: "Your Partner in Automotive Excellence" },
  ],
};

const BannerSlider = ({children}) => {
  // Data states
  const [heroTexts, setHeroTexts] = useState(FALLBACK_DATA.heroTexts);

  // Slider state
  const [textIndex, setTextIndex] = useState(0);

  const navigate = useNavigate();

  // Fetch data from API
  useEffect(() => {
    const fetchBannerData = async () => {
      try {
        const res = await fetch(`${BASE_URL}/api/v1/content/banner/public`);
        const result = await res.json();

        if (result.success && result.data) {
          setHeroTexts(
            result.data.heroTexts?.length > 0
              ? result.data.heroTexts
              : FALLBACK_DATA.heroTexts
          );
        }
      } catch (err) {
        console.error("Failed to fetch banner data, using fallback:", err);
        // Fallback data is already set as initial state
      }
    };

    fetchBannerData();
  }, []);

  const video = useRef(null);
  const [paused, pause] = useState(()=>matchMedia("(prefers-reduced-motion: reduce)").matches);
  const count = heroTexts.length;
  useEffect(()=>{
    if(paused) return;
    const timer = setInterval(()=>setTextIndex(i=>(i+1)%count),10000);
    return ()=>clearInterval(timer);
  },[paused,count]);

  const scene = useScene((p, stage) => {
    stage.style.setProperty("--open", ease(p));
    stage.style.setProperty("--out", ease(p * 2.6));
    stage.style.setProperty("--in", ease((p - .22) / .52));
    stage.querySelector(".film").inert = p > .45;
    stage.querySelector(".intro-copy").inert = p < .45;
  }, 0);

  useEffect(() => {
    const player = video.current;
    if (!window.IntersectionObserver) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !paused) player.play().catch(()=>pause(true));
      else player.pause();
    });
    observer.observe(player);
    return () => observer.disconnect();
  }, [paused]);

  return <div className="opening" ref={scene}><div>
    <section className="film">
    <video ref={video} autoPlay={!paused} muted loop playsInline src={LOCAL_VIDEO_URL+"#t=2"} />
    <div>
      <small>Jai Hind Autotech</small>
      <h1 key={textIndex}>{heroTexts[textIndex%count].text}</h1>
      <button className="action" onClick={()=>navigate("/our-products")}>Explore products <FiArrowRight/></button>
    </div>
    <aside>
      <button aria-label="Previous headline" onClick={()=>setTextIndex((textIndex+count-1)%count)}><FiArrowLeft/></button>
      <button aria-label="Next headline" onClick={()=>setTextIndex((textIndex+1)%count)}><FiArrowRight/></button>
      {String(textIndex+1).padStart(2,"0")}
      <progress max={count} value={textIndex+1}/>
      {String(count).padStart(2,"0")}
      <button aria-label={paused?"Play":"Pause"} onClick={()=>pause(!paused)}>{paused?<FiPlay/>:<FiPause/>}</button>
    </aside>
    <button className="scroll-cue" onClick={()=>scene.current.scrollIntoView({block:"end",behavior:"smooth"})}>Scroll to explore ↓</button>
  </section>
  {children}
  </div></div>;
};
export default BannerSlider;
