import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { FaQuoteLeft } from "react-icons/fa";

import { fetchCachedContent, getCachedContent } from "../../Utility/contentCache";
const BASE_URL = import.meta.env.VITE_BASE_URL;

// Fallback data in case API fails
const FALLBACK_DATA = {
  header: {
    title: "Our Testimonials",
  },
  testimonials: [
    {
      id: 1,
      name: "Mr. Rakesh Gupta",
      text: "Jai Hind Auto Tech Industries is India's leading automobile manufacturing company. Its diverse portfolio includes commercial and passenger vehicles.",
    },
    {
      id: 2,
      name: "Mr. K.P.S Raghuwanshi (ACMA UNIDO INDIA)",
      text: "Jai Hind Auto Tech Industries is breaking gender barriers by empowering women across roles — from front office to manufacturing. The company's dedication to women's empowerment and skill upgradation has been recognized by the United Nations in India.",
    },
    {
      id: 3,
      name: "Mr. Anal Vijay (Plant Head, TML-Pantnagar)",
      text: "Jai Hind focuses on skill development through structured training programs across production, assembly, and quality departments — empowering its workforce with modern industrial capabilities.",
    },
    {
      id: 4,
      name: "Mr. Anurag Varma (SQA, TML-Pantnagar)",
      text: "Jai Hind Auto Tech has earned several awards for outstanding performance in ACMA cluster programs and quality circle presentations, proving their commitment to excellence and innovation.",
    },
    {
      id: 5,
      name: "Mr. Vikrant (TML Pune)",
      text: "Jai Hind nurtures a culture that blends teamwork with youthful vibrancy. Weekly sports and fun activities foster a stress-free environment and boost productivity.",
    },
    {
      id: 6,
      name: "Mr. Neeraj  (V Guard)",
      text: "It was a great expenditure to see the process, very well visualisation perfect.",
    },
    {
      id: 7,
      name: "Mr. Virendra Singh Mehra",
      text: "Nice plant visit, lots of engagement activities by the plant team. It's really great. Thank you for your nice hospitality.",
    },
    {
      id: 8,
      name: "Mr. Neeraj  (V Guard)",
      text: "It was a great expenditure to see the process, very well visualisation perfect.",
    },
    {
      id: 9,
      name: "Ashutosh Sharma",
      text: "Dear Tejram Singh, M.D., Jai Hind Auto Tech, You are a wonderful person and great leader. I wish you great success.",
    },
    {
      id: 10,
      name: "Parikshit Yadav (Epack Durable Ltd.)",
      text: "Good to see your production process & the organization's positive approach towards continuous improvement.",
    },
    {
      id: 11,
      name: "Apex Group of Institutions",
      text: "Thank you for encouraging our students. This was the best experience staff  is co operating. All the best for the future.",
    },
  ],
};

export default function Testimonials() {
  const apiUrl = `${BASE_URL}/api/v1/content/testimonials/public`;
  const cachedInit = getCachedContent(apiUrl)?.data;

  // Data states
  const [header, setHeader] = useState(() => cachedInit?.header ? {
    title: cachedInit.header.title || FALLBACK_DATA.header.title,
  } : FALLBACK_DATA.header);
  const [testimonials, setTestimonials] = useState(() => cachedInit?.testimonials?.length > 0 ? cachedInit.testimonials : FALLBACK_DATA.testimonials);
  const [loading, setLoading] = useState(() => !cachedInit);

  // UI states
  const [index, setIndex] = useState(0);

  // Fetch data from API (cached across route changes)
  useEffect(() => {
    let active = true;
    fetchCachedContent(apiUrl).then((data) => {
      if (!active) return;
      if (data) {
        if (data.header) {
          setHeader({ title: data.header.title || FALLBACK_DATA.header.title });
        }
        if (data.testimonials?.length > 0) setTestimonials(data.testimonials);
      }
      setLoading(false);
    });
    return () => { active = false; };
  }, [apiUrl]);

  useEffect(() => {
    if (loading || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => setIndex(i => (i+1)%testimonials.length), 9000);
    return () => clearInterval(timer);
  }, [loading, testimonials.length]);

  if (loading || !testimonials.length) return null;
  const quote = testimonials[index];
  return <section className="quotes">
    <h2>{header.title}</h2>
    <motion.blockquote key={quote.id} initial={{opacity:0}} animate={{opacity:1}}>
      <FaQuoteLeft aria-hidden="true"/>
      {quote.text}
      <cite>{quote.name}</cite>
    </motion.blockquote>
    <div>{testimonials.map((item,i)=>
      <button key={item.id} aria-label={"Testimonial "+(i+1)} aria-pressed={index===i} onClick={()=>setIndex(i)}/>
    )}</div>
  </section>;
}
