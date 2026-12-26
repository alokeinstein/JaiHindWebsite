import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import BannerSliderLegacy from "./BannerSliderLegacy";
import CampusHeroCinematic from "./CampusHeroCinematic";
import { getCampusState } from "../../Utility/mediaRegistry";

// Lazy-load the original real-time Three.js implementation ONLY when requested
// via ?render=webgl or the HUD "Live 3D" toggle — keeping Three.js and GLTFLoader
// completely out of the default homepage bundle!
const CampusHeroWebGL = lazy(() => import("./CampusHeroWebGL"));

// Default lightweight playback strategy chosen from real headless Edge benchmark:
// All-Intra H.264 MP4 video achieved 116.2 fps, 8.61 ms mean, 4.8 MB JS heap, 1.62 s CPU task time
// vs WebP image sequence (7.5 fps, 134 ms mean, 118.65 MB decoded bitmap memory, 5.76 s CPU task time)
// and real-time WebGL (41.8 fps, 23.91 ms mean, 65.2 MB JS heap, 9.51 s CPU task time).
const DEFAULT_PLAYBACK = "video";

function resolveInitialMode() {
  if (typeof window === "undefined") return { mode: "cinematic", playback: DEFAULT_PLAYBACK };
  const campusState = getCampusState();
  try {
    const params = new URLSearchParams(window.location.search);
    const render = params.get("render");
    const playbackParam = params.get("playback");
    const playback = playbackParam === "video" || playbackParam === "sequence"
      ? playbackParam
      : campusState.playback || DEFAULT_PLAYBACK;
    campusState.playback = playback;

    if (render === "legacy") return { mode: "legacy", playback };
    if (render === "webgl" || params.has("capture") || params.has("driveDebug")) {
      return { mode: "webgl", playback };
    }
    if (render === "cinematic") return { mode: "cinematic", playback };
  } catch {
    // ignore URL parse errors
  }
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) {
    return { mode: "legacy", playback: DEFAULT_PLAYBACK };
  }
  if (campusState.mode === "webgl") {
    return { mode: "webgl", playback: campusState.playback || DEFAULT_PLAYBACK };
  }
  return { mode: "cinematic", playback: campusState.playback || DEFAULT_PLAYBACK };
}

export default function CampusHero3D({ headerOverride, children }) {
  const [config, setConfig] = useState(resolveInitialMode);

  useEffect(() => {
    const campusState = getCampusState();
    if (config.mode === "webgl") campusState.mode = "webgl";
  }, [config.mode]);

  const switchToWebGL = useCallback(() => {
    getCampusState().mode = "webgl";
    setConfig((prev) => ({ ...prev, mode: "webgl" }));
  }, []);

  const handleFatal = useCallback(() => {
    getCampusState().mode = "legacy";
    setConfig((prev) => ({ ...prev, mode: "legacy" }));
  }, []);

  if (config.mode === "legacy") {
    return <BannerSliderLegacy>{children}</BannerSliderLegacy>;
  }

  if (config.mode === "webgl") {
    return (
      <Suspense
        fallback={
          <div className="jh3d-runway">
            <div className="jh3d-stage">
              <img
                src="/cinematic/v1/poster_720p.webp"
                alt=""
                aria-hidden="true"
                className="jh3d-poster"
              />
              <div className="jh3d-loader" role="status" aria-live="polite">
                <img className="jh3d-loader-logo" src="/LOGO_WEBP.webp" alt="Jai Hind Autotech" />
                <div className="jh3d-loader-label">Loading Interactive 3D Mode…</div>
              </div>
            </div>
          </div>
        }
      >
        <CampusHeroWebGL headerOverride={headerOverride}>{children}</CampusHeroWebGL>
      </Suspense>
    );
  }

  return (
    <CampusHeroCinematic
      headerOverride={headerOverride}
      playback={config.playback}
      onSwitchWebGL={switchToWebGL}
      onFatalError={handleFatal}
    />
  );
}
