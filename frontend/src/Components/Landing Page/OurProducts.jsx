import { lazy, Suspense } from "react";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { HiArrowRight } from "react-icons/hi";

const Inspection = lazy(() => import("../Inspection"));
import { fetchCachedContent, getCachedContent } from "../../Utility/contentCache";
const BASE_URL = import.meta.env.VITE_BASE_URL;

// Fallback data in case API fails
const FALLBACK_DATA = {
    header: {
        subtitle: "Find your way to our",
        title: "Products & Solutions",
    },
    divisions: [
        {
            id: 1,
            title: "Engine Parts Division",
            description:
                "Jai Hind Auto Tech's Engine Parts Division specializes in precision-engineered components that ensure optimal engine performance, durability, and efficiency. With state-of-the-art machining and quality systems, we deliver critical parts that meet the highest OEM standards for both two-wheeler and four-wheeler segments.",
            images: [
                "https://ik.imagekit.io/jaihind/Products%20Home/enrpc0glj2kfvdbg3ozm.webp",
                "https://ik.imagekit.io/jaihind/Products%20Home/xw2uu30bjtpyyld3oddi.webp",
                "https://ik.imagekit.io/jaihind/Products%20Home/x1nnwiciz9fzwkw7u11c.webp",
                "https://ik.imagekit.io/jaihind/Products%20Home/ai4cstuitm2sashenc3e.webp",
                "https://ik.imagekit.io/jaihind/Products%20Home/vyo4r7ru0nvubq0r4ngk.webp",
            ],
            link: "our-products/commercial-vehicles",
        },
        {
            id: 2,
            title: "Interior Division",
            description:
                "Our Exterior & Interior Division delivers innovative and aesthetically superior components that enhance both the design and functionality of vehicles. From precision exterior trims to ergonomic interior parts, Jai Hind Auto Tech ensures world-class quality and seamless integration across all vehicle platforms.",
            images: [
                "https://ik.imagekit.io/jaihind/Products%20Home/ourrxizxpi6ytoxzxgx8.webp",
                "https://ik.imagekit.io/jaihind/Products%20Home/kyrm0gfgloyggttyoxze.webp",
                "https://ik.imagekit.io/jaihind/Products%20Home/ef1blswgxnagnyo3vyvf.webp",
                "https://ik.imagekit.io/jaihind/Products%20Home/hnbuv4hq5p5sbamlja8g.webp",
                "https://ik.imagekit.io/jaihind/Products%20Home/aywt2cyqkutrhz8id8pv.webp",
            ],
            link: "our-products/commercial-vehicles",
        },
        {
            id: 3,
            title: "Exterior Division",
            description:
                "The Injection Moulding Division at Jai Hind Auto Tech is equipped with advanced molding technology to produce high-precision plastic components for diverse automotive applications. Our focus on quality, consistency, and lightweight engineering helps OEMs achieve superior performance and sustainability.",
            images: [
                "https://ik.imagekit.io/jaihind/Products%20Home/xznaryyckjo4tog3jxwh.webp",
                "https://ik.imagekit.io/jaihind/Products%20Home/y4vvpwmjgpati58kqbts.webp",
                "https://ik.imagekit.io/jaihind/Products%20Home/ey87g7prrvtnzhyo8ebb.webp",
                "https://ik.imagekit.io/jaihind/Products%20Home/r5tzjgu7xlwe5j9vz7kn.webp",
                "https://ik.imagekit.io/jaihind/Products%20Home/ohcsyuavwrk7fvqchluv.webp",
            ],
            link: "our-products/commercial-vehicles",
        },
        {
            id: 4,
            title: "Rubber Moulding Division",
            description:
                "Jai Hind Auto Tech's Rubber Moulding Division manufactures durable and high-performance rubber components that provide vibration damping, sealing, and noise reduction across automotive systems. Our precision moulding processes ensure consistent quality and superior mechanical strength.",
            images: [
                "https://ik.imagekit.io/jaihind/Products%20Home/sepsflpghj02ffnmg8ho.webp",
                "https://ik.imagekit.io/jaihind/Products%20Home/cjxeo7kzbslqooaljsan.webp",
            ],
            link: "our-products/commercial-vehicles",
        },
    ],
};

export default function ProductsSection() {
    const apiUrl = `${BASE_URL}/api/v1/content/landing-products/public`;
    const cachedInit = getCachedContent(apiUrl)?.data;

    // Data states
    const [header, setHeader] = useState(() => cachedInit?.header ? {
        subtitle: cachedInit.header.subtitle || FALLBACK_DATA.header.subtitle,
        title: cachedInit.header.title || FALLBACK_DATA.header.title,
    } : FALLBACK_DATA.header);
    const [divisions, setDivisions] = useState(() => cachedInit?.divisions?.length > 0 ? cachedInit.divisions : FALLBACK_DATA.divisions);

    // UI states
    const [activeTab, setActiveTab] = useState(() => (cachedInit?.divisions?.[0]?.id) ?? FALLBACK_DATA.divisions[0].id);

    const Navigate = useNavigate();

    // Fetch data from API (cached across route changes)
    useEffect(() => {
        let active = true;
        fetchCachedContent(apiUrl).then((data) => {
            if (!active || !data) return;
            if (data.header) {
                setHeader({
                    subtitle: data.header.subtitle || FALLBACK_DATA.header.subtitle,
                    title: data.header.title || FALLBACK_DATA.header.title,
                });
            }
            if (data.divisions?.length > 0) {
                setDivisions(data.divisions);
                setActiveTab((prev) => data.divisions.some(d => d.id === prev) ? prev : data.divisions[0].id);
            }
        });
        return () => { active = false; };
    }, [apiUrl]);

    const [index, select] = useState(0);
    const [open, show] = useState(false);
    const current = divisions.find(d=>d.id===activeTab) || divisions[0];
    const images = current.images || [];
    return <section id="showcase">
        <div className="choices">
            <small>{header.subtitle}</small>
            <h2>{header.title}</h2>
            {divisions.map(d=><button key={d.id} aria-pressed={d.id===current.id}
                onClick={()=>{select(0);setActiveTab(d.id)}}>{d.title}<HiArrowRight/></button>)}
            <p>{current.description}</p>
            <button className="action" onClick={()=>Navigate(current.link)}>View products <HiArrowRight/></button>
        </div>
        {images.length>0 && <div className="stage">
            <button aria-label="Enlarge product" onClick={()=>show(true)}>
                <img key={images[index]} loading="lazy" src={images[index]} alt={current.title}/>
                <span>＋</span>
            </button>
            <div>{images.map((url,i)=><button key={url} aria-pressed={index===i} onClick={()=>select(i)}>
                <img loading="lazy" src={url} alt={current.title+" "+(i+1)}/>
            </button>)}</div>

        </div>}
        {open && <Suspense fallback={<p role="status">Loading image…</p>}><Inspection product={{title:current.title,image:images[index]}} dismiss={()=>show(false)}/></Suspense>}
    </section>
}
