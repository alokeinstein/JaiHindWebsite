/**
 * Shared persistent media resource & route-state registry.
 *
 * Keeps playback state, active scroll progress, quality selection, and
 * memory-bounded decoded assets alive across client-side navigation so
 * returning to Home / About Us / Core is instant with zero repeated loading
 * screens and zero unbounded RAM growth.
 */

const MEMORY_BUDGET_KEY = "jh_media_state_v1";

export const MEDIA_VERSION = "v1";

// Persistent per-route and per-experience state across SPA navigation.
const registry = {
  // Campus hero cinematic state
  campus: {
    mode: null, // 'cinematic' | 'webgl' | 'legacy'
    playback: null, // 'video' | 'sequence'
    tier: null, // '480p' | '720p' | '1080p'
    progress: 0,
    activeIdx: 0,
    scrollY: 0,
    ready: false,
    posterLoaded: false,
    framesReady: 0,
    lastVisitTs: 0,
    // Shared reusable DOM video element (when using video mode)
    videoEl: null,
    videoSrc: null,
    // Bounded LRU cache of decoded frames (when using image-sequence mode)
    frameCache: new Map(), // frameIndex -> { img, bitmap, lastUsed, approxBytes }
    frameOrder: [], // LRU list of indices (oldest first)
    frameMaxCount: 48,
    frameApproxBytes: 0,
    frameMaxBytes: 96 * 1024 * 1024, // default 96 MB decoded cap
    inFlight: new Map(), // frameIndex -> Promise
    preloadedManifest: null,
  },
  // Teju Baghel Leadership Journey state
  teju: {
    progress: 0,
    activeChapter: 0,
    scrollY: 0,
    ready: false,
    mode: "cinematic", // 'cinematic' | 'webgl'
  },
  // Our Core exhibition state
  core: {
    currentMachine: 0,
    scrollY: 0,
  },
  // Per-pathname scroll restoration map for POP (Back/Forward) navigation
  scrollByPath: new Map(),
};

function computeMemoryBudget() {
  if (typeof navigator === "undefined") {
    return { maxFrames: 48, maxBytes: 96 * 1024 * 1024 };
  }
  const mem = navigator.deviceMemory || 4; // GB
  const isMobile = typeof window !== "undefined" && window.innerWidth < 768;
  if (mem <= 2 || isMobile) {
    return { maxFrames: 24, maxBytes: 36 * 1024 * 1024 };
  }
  if (mem <= 4) {
    return { maxFrames: 36, maxBytes: 64 * 1024 * 1024 };
  }
  return { maxFrames: 64, maxBytes: 120 * 1024 * 1024 };
}

export function applyDeviceMemoryBudget() {
  const { maxFrames, maxBytes } = computeMemoryBudget();
  registry.campus.frameMaxCount = maxFrames;
  registry.campus.frameMaxBytes = maxBytes;
  evictFramesIfNeeded(-1);
}

/**
 * Determine optimal resolution tier based on viewport, DPR, hardware, and connection.
 * Never downloads multiple variants unnecessarily.
 */
export function selectQualityTier(manifest) {
  if (typeof window === "undefined") return "720p";

  // Allow explicit QA override: ?quality=480p|720p|1080p (persisted across SPA navigation)
  try {
    const q = new URLSearchParams(window.location.search).get("quality");
    if (q && manifest?.tiers?.[q]) {
      registry.campus.tier = q;
      return q;
    }
  } catch {
    // ignore
  }

  // Respect already-selected tier if still reasonable so navigating back never triggers a second download!
  if (registry.campus.tier && manifest?.tiers?.[registry.campus.tier]) {
    return registry.campus.tier;
  }

  const w = window.innerWidth || 1280;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const effW = w * dpr;
  const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  const saveData = !!conn?.saveData;
  const effType = conn?.effectiveType || "4g";
  const mem = navigator.deviceMemory || 8;
  const cores = navigator.hardwareConcurrency || 4;

  let chosen = "1080p";
  if (saveData || /^(slow-2g|2g|3g)$/.test(effType) || mem <= 2 || cores <= 2 || effW <= 640) {
    chosen = "480p";
  } else if (mem <= 4 || w < 1024 || effW <= 1400 || cores <= 4) {
    chosen = "720p";
  }

  if (manifest?.tiers && !manifest.tiers[chosen]) {
    const available = Object.keys(manifest.tiers);
    chosen = available.includes("720p") ? "720p" : available[0] || "720p";
  }
  registry.campus.tier = chosen;
  return chosen;
}

export function getMediaRegistry() {
  return registry;
}

export function getCampusState() {
  return registry.campus;
}

export function getTejuState() {
  return registry.teju;
}

export function getCoreState() {
  return registry.core;
}

export function saveScrollPosition(pathname, y) {
  registry.scrollByPath.set(pathname, y);
  try {
    sessionStorage.setItem(
      MEMORY_BUDGET_KEY,
      JSON.stringify({
        campusProgress: registry.campus.progress,
        campusActiveIdx: registry.campus.activeIdx,
        campusTier: registry.campus.tier,
        coreMachine: registry.core.currentMachine,
        tejuChapter: registry.teju.activeChapter,
      })
    );
  } catch {
    // ignore
  }
}

export function getSavedScrollPosition(pathname) {
  return registry.scrollByPath.get(pathname) ?? null;
}

/**
 * Bounded LRU frame storage for image-sequence mode.
 * Releases bitmap memory for frames farthest from `keepAroundIdx` first.
 */
export function putDecodedFrame(idx, entry) {
  const campus = registry.campus;
  const prev = campus.frameCache.get(idx);
  if (prev) {
    campus.frameApproxBytes -= prev.approxBytes || 0;
    if (prev.bitmap && prev.bitmap !== entry.bitmap) {
      try {
        prev.bitmap.close?.();
      } catch {
        // ignore
      }
    }
  }
  campus.frameCache.set(idx, { ...entry, lastUsed: performance.now() });
  campus.frameApproxBytes += entry.approxBytes || 0;
  campus.frameOrder = campus.frameOrder.filter((i) => i !== idx);
  campus.frameOrder.push(idx);
  evictFramesIfNeeded(idx);
}

export function getDecodedFrame(idx) {
  const campus = registry.campus;
  const entry = campus.frameCache.get(idx);
  if (!entry) return null;
  entry.lastUsed = performance.now();
  const pos = campus.frameOrder.indexOf(idx);
  if (pos >= 0 && pos !== campus.frameOrder.length - 1) {
    campus.frameOrder.splice(pos, 1);
    campus.frameOrder.push(idx);
  }
  return entry;
}

export function evictFramesIfNeeded(protectIdx = -1) {
  const campus = registry.campus;
  while (
    campus.frameCache.size > 0 &&
    (campus.frameCache.size > campus.frameMaxCount || campus.frameApproxBytes > campus.frameMaxBytes)
  ) {
    // Pick the entry farthest from protectIdx (preferring older entries as tie-breaker)
    let victimIdx = -1;
    let bestScore = -1;
    for (let i = 0; i < campus.frameOrder.length; i++) {
      const idx = campus.frameOrder[i];
      if (idx === protectIdx || idx === 0) continue; // always keep frame 0 (instant hero paint!)
      const dist = protectIdx >= 0 ? Math.abs(idx - protectIdx) : 1;
      const ageRank = campus.frameOrder.length - i;
      const score = dist * 2 + ageRank;
      if (score > bestScore) {
        bestScore = score;
        victimIdx = idx;
      }
    }
    if (victimIdx === -1) break;
    const entry = campus.frameCache.get(victimIdx);
    if (entry) {
      campus.frameApproxBytes -= entry.approxBytes || 0;
      try {
        entry.bitmap?.close?.();
      } catch {
        // ignore
      }
      campus.frameCache.delete(victimIdx);
    }
    campus.frameOrder = campus.frameOrder.filter((i) => i !== victimIdx);
  }
  campus.frameApproxBytes = Math.max(0, campus.frameApproxBytes);
}

/**
 * Trim decoded memory when leaving the homepage or when the browser signals
 * low memory / backgrounded tab. Compressed HTTP-cached assets remain intact
 * in the browser cache so restoring is fast with zero network transfer.
 */
export function trimDecodedFrames(keepCount = 8, protectIdx = 0) {
  const campus = registry.campus;
  if (campus.frameCache.size <= keepCount) return;
  const keepSet = new Set([0, protectIdx]);
  const sorted = [...campus.frameCache.keys()].sort(
    (a, b) => Math.abs(a - protectIdx) - Math.abs(b - protectIdx)
  );
  for (const idx of sorted) {
    if (keepSet.size >= keepCount) break;
    keepSet.add(idx);
  }
  for (const [idx, entry] of [...campus.frameCache.entries()]) {
    if (!keepSet.has(idx)) {
      campus.frameApproxBytes -= entry.approxBytes || 0;
      try {
        entry.bitmap?.close?.();
      } catch {
        // ignore
      }
      campus.frameCache.delete(idx);
    }
  }
  campus.frameOrder = campus.frameOrder.filter((i) => campus.frameCache.has(i));
  campus.frameApproxBytes = Math.max(0, campus.frameApproxBytes);
}

export function getDecodedStats() {
  const campus = registry.campus;
  return {
    cachedFrames: campus.frameCache.size,
    maxFrames: campus.frameMaxCount,
    approxDecodedMB: +(campus.frameApproxBytes / 1048576).toFixed(2),
    maxMB: +(campus.frameMaxBytes / 1048576).toFixed(2),
    tier: campus.tier,
    mode: campus.mode,
    ready: campus.ready,
    hasSharedVideo: !!campus.videoEl,
  };
}

// Hydrate minimal non-heavy scalar metadata from sessionStorage on startup
try {
  const saved = JSON.parse(sessionStorage.getItem(MEMORY_BUDGET_KEY) || "null");
  if (saved && typeof saved === "object") {
    if (typeof saved.campusProgress === "number") registry.campus.progress = saved.campusProgress;
    if (typeof saved.campusActiveIdx === "number") registry.campus.activeIdx = saved.campusActiveIdx;
    if (typeof saved.campusTier === "string") registry.campus.tier = saved.campusTier;
    if (typeof saved.coreMachine === "number") registry.core.currentMachine = saved.coreMachine;
    if (typeof saved.tejuChapter === "number") registry.teju.activeChapter = saved.tejuChapter;
  }
} catch {
  // ignore
}

applyDeviceMemoryBudget();
