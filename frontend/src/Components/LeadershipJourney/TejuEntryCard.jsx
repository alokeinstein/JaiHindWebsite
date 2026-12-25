import React, { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FiArrowRight } from "react-icons/fi";
import "./leadershipJourney.css";

/**
 * Interactive hover portrait card for Teju Baghel (Managing Director).
 * Features subtle 3D cursor tilt, warm champagne-gold spotlight tracking,
 * animated gradient border, "Discover His Journey" call to action, and a
 * seamless shared-element portrait expansion transition into /about/teju-baghel.
 */
export default function TejuEntryCard({ src, alt, className = "", onError }) {
  const navigate = useNavigate();
  const innerRef = useRef(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, mx: 50, my: 38 });
  const [launching, setLaunching] = useState(null);

  const handleMove = (e) => {
    const el = innerRef.current;
    if (!el || launching) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / Math.max(1, rect.width);
    const y = (e.clientY - rect.top) / Math.max(1, rect.height);
    setTilt({
      rx: (0.5 - y) * 7.5,
      ry: (x - 0.5) * 9.0,
      mx: Math.round(x * 100),
      my: Math.round(y * 100),
    });
  };

  const handleLeave = () => {
    setTilt({ rx: 0, ry: 0, mx: 50, my: 38 });
  };

  const handleLaunch = () => {
    if (launching) return;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (reduced || !innerRef.current) {
      navigate("/about/teju-baghel");
      return;
    }
    const rect = innerRef.current.getBoundingClientRect();
    setLaunching({
      top: rect.top,
      left: rect.left,
      width: rect.width,
      height: rect.height,
    });
    window.setTimeout(() => {
      navigate("/about/teju-baghel");
    }, 620);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleLaunch}
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        className={`tj-entry-card ${className}`}
        aria-label="Discover Teju Baghel's Leadership Journey"
      >
        <div
          ref={innerRef}
          className="tj-entry-inner"
          style={{
            transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateZ(0)`,
            "--tj-mx": `${tilt.mx}%`,
            "--tj-my": `${tilt.my}%`,
          }}
        >
          <img
            src={src}
            alt={alt}
            onError={onError}
            className="tj-entry-img object-cover"
          />

          <div className="tj-entry-spotlight" aria-hidden="true" />
          <div className="tj-entry-border" aria-hidden="true" />

          <div className="tj-entry-cta">
            <div>
              <span className="tj-entry-cta-title">3D Leadership Story</span>
              <span className="tj-entry-cta-sub">Discover His Journey</span>
            </div>
            <span className="tj-entry-cta-arrow" aria-hidden="true">
              <FiArrowRight size={18} />
            </span>
          </div>
        </div>
      </button>

      <AnimatePresence>
        {launching && (
          <motion.div
            className="tj-portal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
            aria-hidden="true"
          >
            <motion.img
              src={src}
              alt=""
              initial={{
                position: "fixed",
                top: launching.top,
                left: launching.left,
                width: launching.width,
                height: launching.height,
                borderRadius: 14,
                objectFit: "cover",
                filter: "brightness(1)",
              }}
              animate={{
                top: 0,
                left: 0,
                width: "100vw",
                height: "100vh",
                borderRadius: 0,
                scale: 1.08,
                opacity: 0.16,
                filter: "brightness(0.45) blur(4px)",
              }}
              transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
