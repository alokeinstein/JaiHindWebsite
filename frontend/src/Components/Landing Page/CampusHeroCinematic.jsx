import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiArrowRight, FiArrowDown, FiBox, FiCompass } from "react-icons/fi";
import {
  getCampusState,
  getDecodedFrame,
  getDecodedStats,
  putDecodedFrame,
  selectQualityTier,
  trimDecodedFrames,
} from "../../Utility/mediaRegistry";
import { pose } from "./campusDrive";
import "./campusHero.css";

export const WAYPOINTS = [
  {
    id: "aerial",
    label: "Aerial",
    eyebrow: "Pantnagar Campus • Aerial View",
    title: "Precision Engineering",
    accent: "for Every Ride",
    desc: "Scroll to drive the Mercedes-Benz GLC through our Pantnagar campus.",
    cta: { text: "Explore Products", to: "/our-products" },
  },
  {
    id: "gate",
    label: "Gate 01",
    eyebrow: "01 / Drive Through Gate No. 01",
    title: "Plot No. 24C,",
    accent: "Gate No. 01",
    desc: "Entering through Gate No. 01 behind the wheel — passing the illuminated signboard, zebra crossing, and 24/7 security checkpoint.",
  },
  {
    id: "avenue",
    label: "Avenue",
    eyebrow: "02 / Campus Boulevard",
    title: "Driven by",
    accent: "200+ Engineers",
    desc: "Gliding east along the paved concrete avenue beside the royal palm lawn as the Jai Hind Auto Tech headquarters rises ahead.",
  },
  {
    id: "hq",
    label: "HQ & Logo",
    eyebrow: "03 / Corporate Headquarters",
    title: "Built for",
    accent: "OEM Excellence",
    desc: "Sweeping unobstructed along the front glass facade — showcasing the authentic 3D JH Autotech emblem and frosted reception canopy.",
  },
  {
    id: "canopy",
    label: "Showcase",
    eyebrow: "04 / Arrival at Reception",
    title: "Engineering Trust",
    accent: "Every Day",
    desc: "Gliding past the main canopy toward the East Parking Court where the Mahindra Thar, Land Rover Defender, and Harley-Davidson await.",
  },
  {
    id: "parking",
    label: "Parking",
    eyebrow: "05 / East Parking Court",
    title: "Parked Alongside",
    accent: "Icons",
    desc: "Arriving cleanly in the VIP bay beside the Thar (UK 04 AT 0002), Defender 110, and Harley-Davidson Fat Boy (T0526HR5756AX).",
  },
  {
    id: "overview",
    label: "Legacy",
    eyebrow: "06 / 31 Years Strong",
    title: "Smarter Solutions For",
    accent: "Industries & People",
    desc: "Jai Hind Auto Tech Industries continues to power commercial, passenger, and agro vehicle supply chains across India.",
    cta: { text: "Explore Our Core", to: "/our-core" },
  },
];

const MANIFEST_URL = "/cinematic/v1/manifest.json";

function frameUrl(basePath, idx) {
  return `${basePath}/f_${String(idx).padStart(4, "0")}.webp`;
}

async function fetchManifest(campusState) {
  if (campusState.preloadedManifest) return campusState.preloadedManifest;
  const res = await fetch(MANIFEST_URL);
  if (!res.ok) throw new Error(`Manifest HTTP ${res.status}`);
  const data = await res.json();
  campusState.preloadedManifest = data;
  return data;
}

/**
 * Draw an image or ImageBitmap to canvas with CSS `object-fit: cover` framing,
 * matching the live WebGL viewport seamlessly at any aspect ratio.
 */
function drawCover(ctx, source, cw, ch) {
  const sw = source.width || source.naturalWidth;
  const sh = source.height || source.naturalHeight;
  if (!sw || !sh) return;
  const scale = Math.max(cw / sw, ch / sh);
  const dw = sw * scale;
  const dh = sh * scale;
  const dx = (cw - dw) * 0.5;
  const dy = (ch - dh) * 0.5;
  ctx.drawImage(source, dx, dy, dw, dh);
}

/**
 * Lightweight pre-rendered cinematic hero (zero WebGL!).
 * Supports both:
 *   - playback="sequence": Progressive WebP frame sequence on HTML5 Canvas with bounded LRU memory
 *   - playback="video":    Shared hardware-accelerated MP4/WebM video synced to scroll position
 */
export default function CampusHeroCinematic({
  headerOverride,
  playback = "sequence",
  onSwitchWebGL,
  onFatalError,
}) {
  const navigate = useNavigate();
  const campusState = getCampusState();
  const runwayRef = useRef(null);
  const canvasRef = useRef(null);
  const videoHostRef = useRef(null);
  const progressFillRef = useRef(null);

  const progressRef = useRef(campusState.progress || 0);
  const targetProgressRef = useRef(campusState.progress || 0);
  const activeIdxRef = useRef(campusState.activeIdx || 0);
  const lastFrameRef = useRef(-1);
  const prevDriveRef = useRef(pose(campusState.progress || 0).d);

  // Immediately ready on returning visits (zero repeated loading screen!)
  const [isReady, setIsReady] = useState(() => !!campusState.ready);
  const [loadPct, setLoadPct] = useState(() => (campusState.ready ? 100 : 12));
  const [activeIdx, setActiveIdx] = useState(() => campusState.activeIdx || 0);
  const [pctText, setPctText] = useState(() =>
    String(Math.round((campusState.progress || 0) * 100)).padStart(2, "0")
  );
  const [exitAlpha, setExitAlpha] = useState(() => {
    const p = campusState.progress || 0;
    return p > 0.88 ? Math.min(1, (p - 0.88) / 0.12) : 0;
  });
  const [speedKmh, setSpeedKmh] = useState(0);
  const [posterSrc, setPosterSrc] = useState(() =>
    campusState.preloadedManifest?.poster || "/cinematic/v1/poster_720p.webp"
  );
  const [tierLabel, setTierLabel] = useState(() => campusState.tier || "720p");

  useEffect(() => {
    const runway = runwayRef.current;
    if (!runway) return;

    let disposed = false;
    let rafId = 0;
    let inView = true;
    let lastDrawTs = performance.now();
    let seeking = false;
    let seekTimer = 0;
    let seekStartedAt = 0;
    let seekCount = 0;
    let totalSeekMs = 0;
    let lastSeekMs = 0;
    let maxSeekMs = 0;
    let presentedVideoFrames = 0;
    let rvfcId = 0;
    let pendingSeekTime = null;
    let videoWaiting = false;
    let firstFrameShown = false;
    let lastLoadedImg = null;
    let manifest = campusState.preloadedManifest;
    let activeTier = null;
    let videoEl = null;
    let totalFrames = 180;
    let seqBasePath = "";
    let durationSec = 6.0;
    let lastPaintedSource = null;

    const isLocal = ["127.0.0.1", "localhost"].includes(location.hostname);
    const params = new URLSearchParams(location.search);
    const showMetrics = isLocal && params.has("metrics");

    const canvas = canvasRef.current;
    const ctx = canvas ? canvas.getContext("2d", { alpha: false }) : null;

    const resizeCanvas = () => {
      if (!canvas || !ctx) return;
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        if (lastPaintedSource) drawCover(ctx, lastPaintedSource, w, h);
      }
    };

    const paintFrame = (source) => {
      if (!canvas || !ctx || !source) return;
      lastPaintedSource = source;
      drawCover(ctx, source, canvas.width, canvas.height);
    };

    const findNearestCachedFrame = (targetIdx) => {
      const exact = getDecodedFrame(targetIdx);
      if (exact) return { idx: targetIdx, entry: exact };
      const cache = campusState.frameCache;
      let bestIdx = -1;
      let bestDist = Infinity;
      for (const idx of cache.keys()) {
        const d = Math.abs(idx - targetIdx);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = idx;
        }
      }
      if (bestIdx >= 0) return { idx: bestIdx, entry: cache.get(bestIdx) };
      return null;
    };

    const loadFrame = (idx) => {
      if (disposed || idx < 0 || idx >= totalFrames || !seqBasePath) return Promise.resolve(null);
      const hit = getDecodedFrame(idx);
      if (hit) return Promise.resolve(hit);
      if (campusState.inFlight.has(idx)) return campusState.inFlight.get(idx);

      const url = frameUrl(seqBasePath, idx);
      const promise = (async () => {
        try {
          const img = new Image();
          img.decoding = "async";
          img.src = url;
          await (img.decode ? img.decode() : new Promise((res, rej) => {
            img.onload = res;
            img.onerror = rej;
          }));
          if (disposed) return null;
          let bitmap = null;
          if (typeof createImageBitmap === "function") {
            try {
              bitmap = await createImageBitmap(img);
            } catch {
              bitmap = null;
            }
          }
          const w = bitmap?.width || img.naturalWidth || 1280;
          const h = bitmap?.height || img.naturalHeight || 720;
          const entry = {
            img: bitmap ? null : img,
            bitmap,
            approxBytes: w * h * 4,
          };
          putDecodedFrame(idx, entry);
          lastLoadedImg = bitmap || img;
          campusState.framesReady = campusState.frameCache.size;
          return entry;
        } catch {
          return null;
        } finally {
          campusState.inFlight.delete(idx);
        }
      })();

      campusState.inFlight.set(idx, promise);
      return promise;
    };

    // Prioritized progressive prefetch around the current scroll playhead.
    let lastPrefetchCenter = -999;
    const schedulePrefetch = (centerIdx) => {
      if (Math.abs(centerIdx - lastPrefetchCenter) < 2) return;
      lastPrefetchCenter = centerIdx;
      const radius = campusState.frameMaxCount <= 24 ? 6 : 12;
      const queue = [];
      for (let d = 0; d <= radius; d++) {
        if (centerIdx + d < totalFrames) queue.push(centerIdx + d);
        if (d > 0 && centerIdx - d >= 0) queue.push(centerIdx - d);
      }
      // Keep max 4 concurrent requests to avoid saturating slow connections.
      let inPipe = 0;
      const pump = () => {
        if (disposed || !inView) return;
        while (inPipe < 4 && queue.length) {
          const idx = queue.shift();
          if (getDecodedFrame(idx) || campusState.inFlight.has(idx)) continue;
          inPipe++;
          loadFrame(idx).finally(() => {
            inPipe--;
            pump();
          });
        }
      };
      pump();
    };

    // Background coarse preload (every 10th frame) once interactive, so long jumps always have a sharp frame immediately.
    const preloadCoarse = () => {
      if (disposed || !inView) return;
      const coarse = [];
      for (let i = 0; i < totalFrames; i += 10) coarse.push(i);
      if (!coarse.includes(totalFrames - 1)) coarse.push(totalFrames - 1);
      let idx = 0;
      const step = () => {
        if (disposed || !inView || idx >= coarse.length) return;
        const target = coarse[idx++];
        if (getDecodedFrame(target)) {
          step();
          return;
        }
        loadFrame(target).finally(() => {
          if (typeof requestIdleCallback === "function") requestIdleCallback(step, { timeout: 600 });
          else setTimeout(step, 80);
        });
      };
      if (typeof requestIdleCallback === "function") requestIdleCallback(step, { timeout: 500 });
      else setTimeout(step, 120);
    };

    const revealVideo = (el) => {
      if (!el || firstFrameShown) return;
      firstFrameShown = true;
      el.classList.add("is-visible");
    };

    const scheduleRvfc = (el) => {
      if (!el || typeof el.requestVideoFrameCallback !== "function") return;
      const onFrame = () => {
        if (disposed || el !== videoEl) return;
        presentedVideoFrames++;
        revealVideo(el);
        rvfcId = el.requestVideoFrameCallback(onFrame);
      };
      rvfcId = el.requestVideoFrameCallback(onFrame);
    };

    const clearSeekTimer = () => {
      if (seekTimer) {
        clearTimeout(seekTimer);
        seekTimer = 0;
      }
    };

    const syncVideoTime = (timeSec) => {
      if (!videoEl || !Number.isFinite(timeSec) || videoEl.readyState < 1) return;
      const maxTime = Math.max(0, (videoEl.duration || durationSec) - 0.004);
      const clamped = Math.max(0, Math.min(maxTime, timeSec));
      if (Math.abs(videoEl.currentTime - clamped) < 0.012) return;
      if (seeking || videoEl.seeking) {
        pendingSeekTime = clamped;
        return;
      }
      seeking = true;
      seekStartedAt = performance.now();
      clearSeekTimer();
      // Safety guard in case a browser drops a seeked event during backgrounding/tab switch
      seekTimer = window.setTimeout(() => {
        seeking = false;
        seekTimer = 0;
        if (pendingSeekTime !== null) {
          const next = pendingSeekTime;
          pendingSeekTime = null;
          syncVideoTime(next);
        }
      }, 280);
      try {
        videoEl.currentTime = clamped;
      } catch {
        clearSeekTimer();
        seeking = false;
      }
    };

    const onSeeked = () => {
      clearSeekTimer();
      if (seekStartedAt > 0) {
        const ms = performance.now() - seekStartedAt;
        seekStartedAt = 0;
        seekCount++;
        lastSeekMs = +ms.toFixed(2);
        totalSeekMs += ms;
        if (ms > maxSeekMs) maxSeekMs = ms;
      }
      if (videoEl && typeof videoEl.requestVideoFrameCallback !== "function") {
        presentedVideoFrames++;
      }
      revealVideo(videoEl);
      seeking = false;
      if (pendingSeekTime !== null) {
        const next = pendingSeekTime;
        pendingSeekTime = null;
        syncVideoTime(next);
      }
    };

    const onWaiting = () => { videoWaiting = true; };
    const onCanPlay = () => { videoWaiting = false; };
    const onLoadedMeta = () => {
      if (videoEl && !videoEl.paused) videoEl.pause();
    };

    const onVisibilityChange = () => {
      if (document.hidden && videoEl) {
        videoEl.pause();
        pendingSeekTime = null;
      }
    };

    const computeScrollProgress = () => {
      const rect = runway.getBoundingClientRect();
      const maxScroll = Math.max(1, runway.offsetHeight - window.innerHeight);
      return Math.max(0, Math.min(1, -rect.top / maxScroll));
    };

    const onScroll = () => {
      if (!inView || document.hidden) return;
      targetProgressRef.current = computeScrollProgress();
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (!inView && videoEl) {
          videoEl.pause();
          pendingSeekTime = null;
        }
      },
      { rootMargin: "150px" }
    );
    io.observe(runway);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", resizeCanvas);
    document.addEventListener("visibilitychange", onVisibilityChange);

    // Re-attach any already-initialized shared video element synchronously to avoid flicker!
    if (playback === "video" && campusState.videoEl && videoHostRef.current) {
      videoEl = campusState.videoEl;
      if (videoEl.parentNode !== videoHostRef.current) {
        videoHostRef.current.appendChild(videoEl);
      }
      if (videoEl.readyState >= 2) {
        revealVideo(videoEl);
        setIsReady(true);
        setLoadPct(100);
      }
    }

    // Initialize either Sequence (Method B) or Video (Method A)
    const init = async () => {
      try {
        manifest = await fetchManifest(campusState);
        if (disposed) return;

        totalFrames = manifest.frames || 180;
        durationSec = manifest.durationSec || totalFrames / (manifest.fps || 30);
        activeTier = selectQualityTier(manifest);
        setTierLabel(activeTier);
        setPosterSrc(manifest.poster || "/cinematic/v1/poster_720p.webp");

        const tierInfo = manifest.tiers?.[activeTier] || manifest.tiers?.["720p"];
        if (!tierInfo) throw new Error("No cinematic tier available in manifest");

        // Ensure canvas starts sized right away
        resizeCanvas();

        if (playback === "video") {
          const canMp4 = (() => {
            const test = document.createElement("video");
            return Boolean(tierInfo.mp4 && test.canPlayType?.('video/mp4; codecs="avc1.42E01E"'));
          })();
          const chosenSrc = (canMp4 && tierInfo.mp4) || tierInfo.webm || tierInfo.mp4;

          // Reuse the shared persistent <video> element across route navigation!
          if (campusState.videoEl && campusState.videoSrc === chosenSrc) {
            videoEl = campusState.videoEl;
          } else {
            if (campusState.videoEl) {
              try {
                campusState.videoEl.pause();
                campusState.videoEl.remove();
              } catch {}
            }
            videoEl = document.createElement("video");
            videoEl.muted = true;
            videoEl.defaultMuted = true;
            videoEl.playsInline = true;
            videoEl.controls = false;
            videoEl.autoplay = false;
            videoEl.disableRemotePlayback = true;
            videoEl.setAttribute("muted", "");
            videoEl.setAttribute("playsinline", "");
            videoEl.setAttribute("webkit-playsinline", "");
            videoEl.preload = "auto";
            videoEl.className = "jh3d-cinematic-video";
            // Deliberately do NOT set videoEl.poster to avoid a duplicate network request;
            // the visible <img className="jh3d-poster" /> sits directly behind the video until frame 0 fades in.
            videoEl.src = chosenSrc;
            videoEl.load();
            campusState.videoEl = videoEl;
            campusState.videoSrc = chosenSrc;
          }

          videoEl.addEventListener("seeked", onSeeked);
          videoEl.addEventListener("waiting", onWaiting);
          videoEl.addEventListener("canplay", onCanPlay);
          videoEl.addEventListener("loadedmetadata", onLoadedMeta);
          if (videoHostRef.current && videoEl.parentNode !== videoHostRef.current) {
            videoHostRef.current.appendChild(videoEl);
          }
          scheduleRvfc(videoEl);

          const markVideoReady = () => {
            if (disposed) return;
            if (!videoEl.paused) videoEl.pause();
            const initialP = computeScrollProgress();
            targetProgressRef.current = initialP;
            progressRef.current = initialP;
            syncVideoTime(initialP * durationSec);
            revealVideo(videoEl);
            campusState.ready = true;
            campusState.mode = "cinematic-video";
            setLoadPct(100);
            setIsReady(true);
          };

          if (videoEl.readyState >= 2) {
            markVideoReady();
          } else {
            setLoadPct(45);
            videoEl.addEventListener("loadeddata", markVideoReady, { once: true });
            videoEl.addEventListener("error", () => {
              if (!disposed) onFatalError?.();
            }, { once: true });
          }
        } else {
          // Method B: Progressive WebP sequence on HTML5 Canvas
          seqBasePath = tierInfo.seqPath;
          const startIdx = Math.min(
            totalFrames - 1,
            Math.max(0, Math.round((campusState.progress || 0) * (totalFrames - 1)))
          );

          // If we already have a cached frame, paint it IMMEDIATELY at 0 ms!
          const immediate = findNearestCachedFrame(startIdx) || findNearestCachedFrame(0);
          if (immediate) {
            paintFrame(immediate.entry.bitmap || immediate.entry.img);
            campusState.ready = true;
            campusState.mode = "cinematic-sequence";
            setLoadPct(100);
            setIsReady(true);
          } else {
            setLoadPct(38);
          }

          const first = await loadFrame(startIdx);
          if (disposed) return;
          if (first) {
            paintFrame(first.bitmap || first.img);
          } else if (startIdx !== 0) {
            const f0 = await loadFrame(0);
            if (disposed) return;
            if (f0) paintFrame(f0.bitmap || f0.img);
          }
          if (!lastPaintedSource && lastLoadedImg) paintFrame(lastLoadedImg);

          campusState.ready = true;
          campusState.mode = "cinematic-sequence";
          setLoadPct(100);
          setIsReady(true);

          // Progressive nearby + coarse background loading
          schedulePrefetch(startIdx);
          preloadCoarse();
        }
      } catch (err) {
        console.error("Cinematic hero init failed:", err);
        if (!disposed) onFatalError?.();
      }
    };

    init();

    // Lightweight RAF scroll sync — zero WebGL work, stops doing work when idle!
    let framesDrawn = 0;
    const tick = () => {
      rafId = requestAnimationFrame(tick);
      if (!inView) return;

      const now = performance.now();
      const dt = Math.min((now - lastDrawTs) / 1000, 0.12);
      lastDrawTs = now;

      const diff = targetProgressRef.current - progressRef.current;
      const resting = Math.abs(diff) < 0.0001;
      if (!resting) {
        // Responsive smooth easing that stops cleanly when scrolling stops
        const nextP = progressRef.current + diff * Math.min(1, 1 - Math.exp(-dt * 16));
        progressRef.current = Math.abs(targetProgressRef.current - nextP) < 0.0002
          ? targetProgressRef.current
          : nextP;
      }

      const p = Math.max(0, Math.min(1, progressRef.current));
      campusState.progress = p;

      const fIdx = Math.min(totalFrames - 1, Math.max(0, Math.round(p * (totalFrames - 1))));

      if (playback === "video") {
        if (fIdx !== lastFrameRef.current || (!resting && Math.abs(targetProgressRef.current - progressRef.current) > 0.002)) {
          lastFrameRef.current = fIdx;
          syncVideoTime(p * durationSec);
          framesDrawn++;
        }
      } else if (fIdx !== lastFrameRef.current && seqBasePath) {
        lastFrameRef.current = fIdx;
        const hit = getDecodedFrame(fIdx);
        if (hit) {
          paintFrame(hit.bitmap || hit.img);
          framesDrawn++;
        } else {
          // Display nearest sharp cached frame instantly, fetch exact frame right away
          const near = findNearestCachedFrame(fIdx);
          if (near) paintFrame(near.entry.bitmap || near.entry.img);
          loadFrame(fIdx).then((loaded) => {
            if (!disposed && loaded && Math.abs(lastFrameRef.current - fIdx) <= 2) {
              paintFrame(loaded.bitmap || loaded.img);
              framesDrawn++;
            }
          });
        }
        schedulePrefetch(fIdx);
      }

      if (!resting || framesDrawn === 0) {
        const car = pose(p);
        const kmh = resting ? 0 : Math.min(48, Math.round((3.6 * Math.abs(car.d - prevDriveRef.current)) / Math.max(dt, 0.001)));
        prevDriveRef.current = car.d;
        setSpeedKmh((prev) => (Math.abs(prev - kmh) >= 2 || kmh === 0 ? kmh : prev));

        if (progressFillRef.current) {
          progressFillRef.current.style.transform = `scaleX(${Math.max(0.01, p)})`;
        }
        const wpIdx = Math.min(WAYPOINTS.length - 1, Math.round(p * (WAYPOINTS.length - 1)));
        if (wpIdx !== activeIdxRef.current) {
          activeIdxRef.current = wpIdx;
          campusState.activeIdx = wpIdx;
          setActiveIdx(wpIdx);
        }
        const pStr = String(Math.round(p * 100)).padStart(2, "0");
        setPctText((prev) => (prev === pStr ? prev : pStr));
        const nextExit = p > 0.88 ? Math.min(1, (p - 0.88) / 0.12) : 0;
        setExitAlpha((prev) => (Math.abs(prev - nextExit) > 0.01 ? nextExit : prev));
      }

      if (showMetrics) {
        let bufferedPct = 0;
        let droppedFrames = 0;
        if (videoEl) {
          const dur = videoEl.duration || durationSec;
          if (dur > 0 && videoEl.buffered?.length) {
            bufferedPct = +(Math.min(1, videoEl.buffered.end(videoEl.buffered.length - 1) / dur) * 100).toFixed(1);
          }
          if (typeof videoEl.getVideoPlaybackQuality === "function") {
            droppedFrames = videoEl.getVideoPlaybackQuality().droppedVideoFrames || 0;
          }
        }
        window.cinematicStats = {
          mode: playback === "video" ? "cinematic-video" : "cinematic-sequence",
          tier: activeTier || campusState.tier,
          p: +p.toFixed(4),
          frameIdx: fIdx,
          presentedVideoFrames,
          seekCount,
          lastSeekMs,
          avgSeekMs: seekCount ? +(totalSeekMs / seekCount).toFixed(2) : 0,
          maxSeekMs: +maxSeekMs.toFixed(2),
          bufferedPct,
          videoWaiting,
          droppedFrames,
          videoPaused: videoEl ? videoEl.paused : null,
          videoTime: videoEl ? +videoEl.currentTime.toFixed(3) : null,
          videoReadyState: videoEl ? videoEl.readyState : null,
          videoResolution: videoEl ? `${videoEl.videoWidth}x${videoEl.videoHeight}` : null,
          videoSrc: videoEl ? videoEl.currentSrc : null,
          ...getDecodedStats(),
        };
      }
    };

    const initialScrollP = computeScrollProgress();
    targetProgressRef.current = initialScrollP;
    progressRef.current = initialScrollP;
    rafId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      clearSeekTimer();
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", resizeCanvas);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      if (videoEl) {
        if (rvfcId && typeof videoEl.cancelVideoFrameCallback === "function") {
          try { videoEl.cancelVideoFrameCallback(rvfcId); } catch {}
        }
        videoEl.removeEventListener("seeked", onSeeked);
        videoEl.removeEventListener("waiting", onWaiting);
        videoEl.removeEventListener("canplay", onCanPlay);
        videoEl.removeEventListener("loadedmetadata", onLoadedMeta);
        videoEl.pause();
        // Keep shared videoEl detached in registry for zero-reload reuse across navigation!
        if (videoHostRef.current && videoEl.parentNode === videoHostRef.current) {
          videoHostRef.current.removeChild(videoEl);
        }
      } else {
        // Trim excess decoded frames on unmount while keeping compressed files in HTTP cache
        trimDecodedFrames(12, Math.max(0, lastFrameRef.current));
      }
      if (showMetrics) delete window.cinematicStats;
    };
  }, [playback, campusState, onFatalError]);

  const jumpToWaypoint = useCallback((idx) => {
    const el = runwayRef.current;
    if (!el) return;
    const maxScroll = el.offsetHeight - window.innerHeight;
    const rect = el.getBoundingClientRect();
    const topAbs = window.scrollY + rect.top;
    window.scrollTo({ top: topAbs + maxScroll * (idx / (WAYPOINTS.length - 1)), behavior: "smooth" });
  }, []);

  const skipToContent = useCallback(() => {
    const el = runwayRef.current;
    if (!el) return;
    window.scrollTo({ top: window.scrollY + el.getBoundingClientRect().bottom - 40, behavior: "smooth" });
  }, []);

  const wp = WAYPOINTS[activeIdx] || WAYPOINTS[0];
  const isFinal = activeIdx === WAYPOINTS.length - 1 && headerOverride;
  const displayTitle = isFinal ? headerOverride.title : wp.title;
  const displayAccent = isFinal ? headerOverride.highlightedTitle : wp.accent;
  const displayDesc = isFinal ? headerOverride.description : wp.desc;
  const displayCta = isFinal
    ? { text: headerOverride.buttonText || "Explore More", to: "/our-core" }
    : wp.cta;

  return (
    <section
      ref={runwayRef}
      className="jh3d-runway"
      data-stage={wp.id}
      data-render-mode={playback === "video" ? "cinematic-video" : "cinematic-sequence"}
      aria-label="Interactive Cinematic Campus Tour — Jai Hind Auto Tech Industries"
    >
      <div className="jh3d-stage">
        {/* Instant first-frame poster behind canvas/video so there is NEVER a blank screen */}
        <img
          src={posterSrc}
          alt=""
          aria-hidden="true"
          className="jh3d-poster"
          decoding="async"
          fetchPriority="high"
        />

        {playback === "video" ? (
          <div ref={videoHostRef} className="jh3d-canvas-wrap jh3d-video-host" />
        ) : (
          <div className="jh3d-canvas-wrap">
            <canvas ref={canvasRef} className="jh3d-cinematic-canvas" />
          </div>
        )}

        <div className="jh3d-vignette" />
        <div className="jh3d-exit-veil" style={{ opacity: exitAlpha }} />

        {/* Live HUD badge + Scroll Driving Telemetry */}
        <div className="jh3d-hud-top" aria-hidden="true">
          <span className="jh3d-hud-dot" />
          <span>
            {activeIdx >= 1 && activeIdx <= 5
              ? `GLC HR 87 K 3333 • ${speedKmh > 0 ? `${speedKmh} km/h` : "Ready"}`
              : `Pantnagar • Cinematic ${tierLabel}`}
          </span>
        </div>

        {/* Waypoint navigation rail */}
        <nav className="jh3d-rail" aria-label="Campus tour waypoints">
          {WAYPOINTS.map((item, i) => (
            <button
              key={item.id}
              type="button"
              aria-current={i === activeIdx ? "true" : undefined}
              onClick={() => jumpToWaypoint(i)}
            >
              <span className="label">{item.label}</span>
              <span className="pip" />
            </button>
          ))}
        </nav>

        {/* Storytelling overlay */}
        <div className="jh3d-overlay">
          <div
            key={wp.id}
            className="jh3d-card"
            style={{ opacity: 1, transform: "translateY(0)" }}
          >
            <div className="jh3d-eyebrow">
              <FiCompass size={13} />
              <span>{wp.eyebrow}</span>
            </div>
            {activeIdx === 0 ? (
              <h1 className="jh3d-title">
                {displayTitle} <span className="accent">{displayAccent}</span>
              </h1>
            ) : (
              <h2 className="jh3d-title">
                {displayTitle} <span className="accent">{displayAccent}</span>
              </h2>
            )}
            <p className="jh3d-desc">{displayDesc}</p>
            <div className="jh3d-actions">
              {displayCta && (
                <button type="button" className="jh3d-btn-primary" onClick={() => navigate(displayCta.to)}>
                  {displayCta.text}
                  <FiArrowRight size={17} />
                </button>
              )}
              {activeIdx < WAYPOINTS.length - 1 ? (
                <button type="button" className="jh3d-btn-ghost" onClick={() => jumpToWaypoint(activeIdx + 1)}>
                  Next Stop
                  <FiArrowDown size={15} />
                </button>
              ) : null}
            </div>
          </div>
        </div>

        {/* Bottom HUD progress track */}
        <div className="jh3d-footer-hud">
          <span>
            {String(activeIdx + 1).padStart(2, "0")} / {String(WAYPOINTS.length).padStart(2, "0")}
          </span>
          <div className="jh3d-track">
            <div ref={progressFillRef} className="jh3d-track-fill" style={{ transform: "scaleX(0.01)" }} />
          </div>
          <span>{pctText}%</span>
          <button
            type="button"
            className="jh3d-scroll-hint"
            onClick={skipToContent}
            aria-label="Skip campus tour to homepage content"
          >
            <span>{activeIdx === WAYPOINTS.length - 1 ? "Continue" : "Skip tour"}</span>
            <FiArrowDown size={14} />
          </button>
          {onSwitchWebGL && (
            <button
              type="button"
              className="jh3d-icon-btn"
              title="Switch to interactive WebGL 3D mode"
              aria-label="Switch to interactive WebGL 3D mode"
              onClick={onSwitchWebGL}
            >
              <FiBox size={14} />
            </button>
          )}
        </div>

        {/* Loading overlay — only shown on true cold load before first frame is available */}
        {!isReady && (
          <div className={`jh3d-loader ${isReady ? "ready" : ""}`} role="status" aria-live="polite">
            <img className="jh3d-loader-logo" src="/LOGO_WEBP.webp" alt="Jai Hind Autotech" />
            <div className="jh3d-loader-bar">
              <span style={{ width: `${loadPct}%` }} />
            </div>
            <div className="jh3d-loader-label">Preparing Campus Tour • {loadPct}%</div>
          </div>
        )}
      </div>
    </section>
  );
}
