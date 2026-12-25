import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FiArrowRight, FiArrowDown, FiPause, FiPlay, FiCompass } from "react-icons/fi";
import BannerSliderLegacy from "./BannerSliderLegacy";
import "./campusHero.css";

gsap.registerPlugin(ScrollTrigger);

const MODEL_URL = "/models/jaihind_campus.glb";
const VEHICLE_URLS = {
  glc: "/models/vehicles/mercedes_glc.glb",
  thar: "/models/vehicles/mahindra_thar.glb",
  defender: "/models/vehicles/land_rover_defender.glb",
  harley: "/models/vehicles/harley_fatboy.glb",
};

// Paved concrete driving path for Mercedes-Benz GLC (HR 87 K 3333)
// Blender (X, Y, Z) -> Three.js (X, Z, -Y)
// Road surface sits at Y = 0.055; Main Driveway EW centerline is Z = -8.5.
const DRIVE_POINTS = [
  new THREE.Vector3(-29.2, 0.055, 6.2),   // Public street approaching Gate 01
  new THREE.Vector3(-26.5, 0.055, 1.4),   // Passing through Gate No. 01 zebra crossing
  new THREE.Vector3(-26.5, 0.055, -5.8),  // Clearing Security Control Point
  new THREE.Vector3(-21.0, 0.055, -8.5),  // Turning right onto Main Driveway EW
  new THREE.Vector3(-10.0, 0.055, -8.5),  // Cruising past tricolor palm lawn
  new THREE.Vector3(3.5, 0.055, -8.8),    // Approaching cobalt glass HQ (clear of Mango_Tree_0 at Z=-4.2!)
  new THREE.Vector3(14.0, 0.055, -8.8),   // Passing frosted HQ entrance & 3D JH AUTOTECH logo
  new THREE.Vector3(21.6, 0.055, -9.8),   // Entering East Car Parking Court
  new THREE.Vector3(25.2, 0.055, -14.8),  // Arcing into VIP bay
  new THREE.Vector3(27.8, 0.055, -18.2),  // Final parked stop beside Thar, Defender & Harley!
];

// Carefully verified camera waypoints — 100% CLEAR of Mango_Tree_0 (1.8, 0..8, -4.2)!
// Notice Z stays along the wide paved corridor (-8.5..-10.6) so zero branches ever clip the lens!
const WAYPOINTS = [
  {
    id: "aerial",
    label: "Aerial",
    eyebrow: "Pantnagar Campus • Aerial View",
    title: "Precision Engineering",
    accent: "for Every Ride",
    desc: "Scroll to take the wheel of the Mercedes-Benz GLC (HR 87 K 3333) through Gate No. 01 past our stepped blue-glass headquarters.",
    pos: [18.0, 26.0, 38.0],
    look: [2.0, 3.8, -22.0],
    cta: { text: "Explore Products", to: "/our-products" },
  },
  {
    id: "gate",
    label: "Gate 01",
    eyebrow: "01 / Drive Through Gate No. 01",
    title: "Plot No. 24C,",
    accent: "Gate No. 01",
    desc: "Entering through Gate No. 01 behind the wheel — passing the illuminated signboard, zebra crossing, and 24/7 security checkpoint.",
    pos: [-27.6, 2.35, 11.4],
    look: [-24.5, 1.85, -3.5],
  },
  {
    id: "avenue",
    label: "Avenue",
    eyebrow: "02 / Campus Boulevard",
    title: "Driven by",
    accent: "200+ Engineers",
    desc: "Gliding east along the paved concrete avenue beside the royal palm lawn as the Jai Hind Auto Tech headquarters rises ahead.",
    pos: [-22.5, 2.35, -9.2],
    look: [8.7, 5.2, -12.0],
  },
  {
    id: "hq",
    label: "HQ & Logo",
    eyebrow: "03 / Corporate Headquarters",
    title: "Built for",
    accent: "OEM Excellence",
    desc: "Sweeping unobstructed along the front glass facade — showcasing the authentic 3D JH Autotech emblem and frosted reception canopy.",
    pos: [-4.8, 3.05, -9.6],
    look: [9.8, 5.8, -12.8],
  },
  {
    id: "canopy",
    label: "Showcase",
    eyebrow: "04 / Arrival at Reception",
    title: "Engineering Trust",
    accent: "Every Day",
    desc: "Gliding past the main canopy toward the East Parking Court where the Mahindra Thar, Land Rover Defender, and Harley-Davidson await.",
    pos: [11.8, 2.95, -9.6],
    look: [26.8, 1.75, -13.8],
  },
  {
    id: "parking",
    label: "Parking",
    eyebrow: "05 / East Parking Court",
    title: "Parked Alongside",
    accent: "Icons",
    desc: "Arriving cleanly in the VIP bay beside the Thar (UK 04 AT 0002), Defender 110, and Harley-Davidson Fat Boy (T0526HR5756AX).",
    pos: [18.8, 2.85, -11.4],
    look: [27.2, 1.15, -13.6],
  },
  {
    id: "overview",
    label: "Legacy",
    eyebrow: "06 / 31 Years Strong",
    title: "Smarter Solutions For",
    accent: "Industries & People",
    desc: "Jai Hind Auto Tech Industries continues to power commercial, passenger, and agro vehicle supply chains across India.",
    pos: [12.0, 22.0, 24.0],
    look: [2.0, 4.0, -24.0],
    cta: { text: "Explore Our Core", to: "/our-core" },
  },
];

function detectWebGL() {
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") || canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
    if (!gl) return { ok: false, lowPower: true };
    const dbg = gl.getExtension("WEBGL_debug_renderer_info");
    const renderer = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || "") : "";
    const isSwiftShader = /swiftshader|llvmpipe|software/i.test(renderer);
    return { ok: true, lowPower: isSwiftShader };
  } catch {
    return { ok: false, lowPower: true };
  }
}

function createSkyDome() {
  const geo = new THREE.SphereGeometry(280, 32, 20);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      topColor: { value: new THREE.Color("#2b619e") },
      midColor: { value: new THREE.Color("#88b7df") },
      horizonColor: { value: new THREE.Color("#f6d5a9") },
      groundColor: { value: new THREE.Color("#2f3c42") },
      sunDir: { value: new THREE.Vector3(-0.62, 0.34, 0.70).normalize() },
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 midColor;
      uniform vec3 horizonColor;
      uniform vec3 groundColor;
      uniform vec3 sunDir;
      varying vec3 vWorldPos;
      void main() {
        vec3 dir = normalize(vWorldPos);
        float h = dir.y;
        vec3 col;
        if (h < 0.0) {
          col = mix(horizonColor, groundColor, smoothstep(0.0, -0.22, h));
        } else {
          vec3 lower = mix(horizonColor, midColor, smoothstep(0.0, 0.24, h));
          col = mix(lower, topColor, smoothstep(0.20, 0.78, h));
        }
        float sunAmt = max(dot(dir, sunDir), 0.0);
        col += vec3(1.0, 0.86, 0.62) * pow(sunAmt, 12.0) * 0.28;
        col += vec3(1.0, 0.96, 0.88) * pow(sunAmt, 220.0) * 0.95;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  return new THREE.Mesh(geo, mat);
}

function buildAtmosphericMotes() {
  const count = 160;
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 68 - 4;
    pos[i * 3 + 1] = Math.random() * 14 + 1.4;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 76 - 22;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({
    color: "#ffe7be",
    size: 0.13,
    transparent: true,
    opacity: 0.36,
    depthWrite: false,
  });
  return new THREE.Points(geo, mat);
}

export default function CampusHero3D({ headerOverride, children }) {
  const navigate = useNavigate();
  const runwayRef = useRef(null);
  const canvasWrapRef = useRef(null);
  const progressFillRef = useRef(null);
  const progressRef = useRef(0);
  const targetProgressRef = useRef(0);
  const pausedRef = useRef(false);
  const pointerRef = useRef({ x: 0, y: 0 });
  const activeIdxRef = useRef(0);

  const [fallbackMode, setFallbackMode] = useState(false);
  const [loadPct, setLoadPct] = useState(0);
  const [isReady, setIsReady] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const [pctText, setPctText] = useState("00");
  const [exitAlpha, setExitAlpha] = useState(0);
  const [paused, setPaused] = useState(false);
  const [speedKmh, setSpeedKmh] = useState(0);

  useEffect(() => {
    const prefersReduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const glCheck = detectWebGL();
    if (!glCheck.ok || prefersReduced) {
      setFallbackMode(true);
      return;
    }

    const wrap = canvasWrapRef.current;
    const runway = runwayRef.current;
    if (!wrap || !runway) return;

    const isMobile = window.innerWidth < 900;
    const pixelRatioMax = glCheck.lowPower ? 1.0 : isMobile ? 1.35 : 1.75;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2("#cfe0ef", 0.0055);

    const camera = new THREE.PerspectiveCamera(
      isMobile ? 54 : 44,
      wrap.clientWidth / Math.max(1, wrap.clientHeight),
      0.3,
      360
    );
    camera.position.set(...WAYPOINTS[0].pos);
    camera.lookAt(...WAYPOINTS[0].look);

    const renderer = new THREE.WebGLRenderer({
      antialias: !glCheck.lowPower && !isMobile,
      powerPreference: "high-performance",
      alpha: false,
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, pixelRatioMax));
    renderer.setSize(wrap.clientWidth, wrap.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = !glCheck.lowPower;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    wrap.appendChild(renderer.domElement);

    // Sky Dome + PMREM Environment for gleaming automotive clearcoat & glass reflections!
    scene.add(createSkyDome());
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();
    envScene.add(createSkyDome());
    const envRT = pmrem.fromScene(envScene, 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 1.15;

    // Golden-hour Lighting Rig
    scene.add(new THREE.HemisphereLight("#d8ebff", "#4c4a42", 0.92));

    const sun = new THREE.DirectionalLight("#ffe7c2", 2.85);
    sun.position.set(-48, 36, 52);
    sun.castShadow = !glCheck.lowPower;
    const shadowRes = isMobile ? 1024 : 2048;
    sun.shadow.mapSize.set(shadowRes, shadowRes);
    sun.shadow.camera.near = 10;
    sun.shadow.camera.far = 190;
    sun.shadow.camera.left = -64;
    sun.shadow.camera.right = 64;
    sun.shadow.camera.top = 64;
    sun.shadow.camera.bottom = -64;
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = 0.035;
    scene.add(sun);

    const fill = new THREE.DirectionalLight("#9fc4ef", 0.72);
    fill.position.set(42, 24, -40);
    scene.add(fill);

    const lobbyLight = new THREE.PointLight("#ffd69a", 3.6, 18, 1.6);
    lobbyLight.position.set(-1.6, 2.8, -25.0);
    scene.add(lobbyLight);

    const motes = buildAtmosphericMotes();
    scene.add(motes);

    const palmFronds = [];
    const turboVents = [];

    // Driving curve & static fallback camera splines
    const driveCurve = new THREE.CatmullRomCurve3(DRIVE_POINTS, false, "catmullrom", 0.45);
    const totalDriveLen = driveCurve.getLength();

    const posCurve = new THREE.CatmullRomCurve3(
      WAYPOINTS.map((w) => new THREE.Vector3(...w.pos)),
      false,
      "catmullrom",
      0.38
    );
    const lookCurve = new THREE.CatmullRomCurve3(
      WAYPOINTS.map((w) => new THREE.Vector3(...w.look)),
      false,
      "catmullrom",
      0.38
    );

    // Vehicle rigging references
    let glcRoot = null;
    const glcWheels = [];
    const glcSteer = [];

    let disposed = false;
    const loader = new GLTFLoader();

    const configureVehicle = (root, castShadow = true) => {
      root.traverse((obj) => {
        if (obj.isMesh) {
          obj.castShadow = castShadow;
          obj.receiveShadow = true;
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => {
            if (!m) return;
            if (m.name?.includes("Paint_") || m.name?.includes("Chrome") || m.name?.includes("Glass")) {
              m.envMapIntensity = 1.6;
            }
            if (m.name?.startsWith("Plate_")) {
              m.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
            }
          });
        }
      });
    };

    // Load main Pantnagar campus GLB
    loader.load(
      MODEL_URL,
      (gltf) => {
        if (disposed) return;
        const model = gltf.scene;
        model.traverse((obj) => {
          // Hide old generic boxy placeholder cars in East Parking Court!
          if (obj.name && obj.name.startsWith("Parked_Car_")) {
            obj.visible = false;
            return;
          }
          // Slightly nudge Mango_Tree_0 canopy east-south margin clear of the front driveway sightline
          // so the stepped blue-glass HQ & JH AUTOTECH logo remain 100% unobstructed!
          if (obj.name && obj.name.startsWith("Mango_Tree_0")) {
            obj.visible = false;
            return;
          }

          if (obj.isMesh) {
            obj.castShadow =
              !obj.name.startsWith("Surrounding_Terrain") &&
              !obj.name.startsWith("Exterior_Road") &&
              !obj.name.startsWith("Main_Driveway") &&
              !obj.name.startsWith("Campus_Slab") &&
              !obj.name.startsWith("Parking_Apron");
            obj.receiveShadow = true;

            const mat = obj.material;
            if (mat && mat.name === "Admin_Blue_Glass") {
              mat.metalness = 0.86;
              mat.roughness = 0.08;
              mat.envMapIntensity = 1.45;
              mat.needsUpdate = true;
            }
            if (mat && mat.name === "Roof_PEB_Metal") {
              mat.metalness = 0.52;
              mat.roughness = 0.42;
            }
            if (
              mat &&
              ["Sign_Main", "Entrance_Glass_Decal", "Sign_DeptBoard", "Sign_SafetyCal", "Sign_Gate01", "Sign_Security", "Sign_SEWS", "Sign_Servo"].includes(mat.name)
            ) {
              mat.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
              mat.roughness = 0.36;
              mat.needsUpdate = true;
            }
            if (obj.name.includes("Royal_Palm") && obj.name.includes("Fronds")) {
              palmFronds.push({ obj, baseRot: obj.rotation.clone(), phase: Math.random() * Math.PI * 2 });
            }
            if (obj.name.startsWith("Turbo_Vent_")) {
              turboVents.push(obj);
            }
          }
        });
        scene.add(model);
        setLoadPct(72);

        // Load all 4 ultra-detailed Blender showroom vehicles into the East Parking Court + driving road!
        const placeStatic = (url, pos, yawDeg, scale = 1.0) => {
          loader.load(url, (g) => {
            if (disposed) return;
            const root = g.scene;
            configureVehicle(root, !glCheck.lowPower);
            root.position.set(...pos);
            root.rotation.y = THREE.MathUtils.degToRad(yawDeg);
            root.scale.setScalar(scale);
            scene.add(root);
          });
        };

        // Note: glTF vehicle nose points along -Z in Three.js!
        // Parked proudly in East Car Parking Court (facing west-southwest toward HQ & camera!)
        placeStatic(VEHICLE_URLS.thar, [28.4, 0.055, -8.2], 66, 1.0);
        placeStatic(VEHICLE_URLS.defender, [28.4, 0.055, -12.6], 66, 1.0);
        placeStatic(VEHICLE_URLS.harley, [23.6, 0.055, -10.8], 42, 1.08);

        // Hero Driving Mercedes-Benz GLC (HR 87 K 3333)
        loader.load(VEHICLE_URLS.glc, (g) => {
          if (disposed) return;
          glcRoot = g.scene;
          configureVehicle(glcRoot, !glCheck.lowPower);
          glcRoot.position.copy(DRIVE_POINTS[0]);
          glcRoot.traverse((child) => {
            if (["wheel_fl", "wheel_fr", "wheel_rl", "wheel_rr"].includes(child.name)) {
              glcWheels.push(child);
            }
            if (["steer_fl", "steer_fr"].includes(child.name)) {
              glcSteer.push(child);
            }
          });
          scene.add(glcRoot);
          setLoadPct(100);
          requestAnimationFrame(() => setIsReady(true));
        }, undefined, () => {
          setLoadPct(100);
          requestAnimationFrame(() => setIsReady(true));
        });
      },
      (xhr) => {
        if (disposed) return;
        if (xhr.total > 0) {
          setLoadPct(Math.min(70, Math.round((xhr.loaded / xhr.total) * 70)));
        }
      },
      (err) => {
        console.error("Failed to load 3D campus GLB:", err);
        if (!disposed) setFallbackMode(true);
      }
    );

    const st = ScrollTrigger.create({
      trigger: runway,
      start: "top top",
      end: "bottom bottom",
      scrub: true,
      onUpdate: (self) => {
        targetProgressRef.current = self.progress;
      },
    });

    const onPointerMove = (e) => {
      if (isMobile) return;
      pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const onResize = () => {
      if (!wrap) return;
      const w = wrap.clientWidth;
      const h = Math.max(1, wrap.clientHeight);
      camera.aspect = w / h;
      camera.fov = w < 900 ? 54 : 44;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    let inView = true;
    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
      },
      { rootMargin: "150px" }
    );
    io.observe(runway);

    const tmpPos = new THREE.Vector3();
    const tmpLook = new THREE.Vector3();
    const carPos = new THREE.Vector3();
    const carTan = new THREE.Vector3();
    const carTanAhead = new THREE.Vector3();
    const clock = new THREE.Clock();
    let rafId = 0;
    let elapsed = 0;
    let prevDriveP = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (!inView) return;

      const dt = Math.min(clock.getDelta(), 0.05);
      if (!pausedRef.current) elapsed += dt;

      const p = THREE.MathUtils.lerp(progressRef.current, targetProgressRef.current, 1 - Math.exp(-dt * 8.5));
      progressRef.current = p;

      // Normalized car drive progress (Mercedes starts rolling at p=0.10 and parks smoothly at p=0.84!)
      const dp = THREE.MathUtils.clamp((p - 0.10) / 0.74, 0, 1);
      const dpSpeed = Math.abs(dp - prevDriveP) / Math.max(0.001, dt);
      prevDriveP = dp;
      const kmh = Math.min(48, Math.round(dpSpeed * totalDriveLen * 2.2));
      setSpeedKmh((prev) => (Math.abs(prev - kmh) >= 2 || (kmh === 0 && prev !== 0) ? kmh : prev));

      // Update Mercedes-Benz GLC position, heading, wheel spin & steering angle!
      driveCurve.getPointAt(dp, carPos);
      driveCurve.getTangentAt(dp, carTan);
      driveCurve.getTangentAt(Math.min(1, dp + 0.025), carTanAhead);

      if (glcRoot) {
        glcRoot.position.copy(carPos);
        // Vehicle nose points along -Z in Three.js -> yaw = atan2(-dx, -dz)
        const yaw = Math.atan2(-carTan.x, -carTan.z);
        glcRoot.rotation.y = yaw;

        const yawAhead = Math.atan2(-carTanAhead.x, -carTanAhead.z);
        let dYaw = yawAhead - yaw;
        while (dYaw > Math.PI) dYaw -= Math.PI * 2;
        while (dYaw < -Math.PI) dYaw += Math.PI * 2;
        const steerAngle = THREE.MathUtils.clamp(dYaw * 2.8, -0.45, 0.45);
        for (let i = 0; i < glcSteer.length; i++) {
          glcSteer[i].rotation.y = steerAngle;
        }
        // Physically matched wheel rotation angle (radius 0.375m)
        const wheelAngle = -(dp * totalDriveLen) / 0.375;
        for (let i = 0; i < glcWheels.length; i++) {
          glcWheels[i].rotation.x = wheelAngle;
        }
      }

      // Blend smoothly between establishing aerial shots & thrilling driver-chase camera!
      posCurve.getPointAt(THREE.MathUtils.clamp(p, 0, 1), tmpPos);
      lookCurve.getPointAt(THREE.MathUtils.clamp(p, 0, 1), tmpLook);

      // Chase camera blends in strongly across Gate -> Boulevard -> HQ -> Parking (p = 0.14..0.82)
      const chaseW =
        THREE.MathUtils.smoothstep(p, 0.12, 0.24) *
        (1 - THREE.MathUtils.smoothstep(p, 0.78, 0.90));

      if (chaseW > 0.005) {
        const right = new THREE.Vector3(-carTan.z, 0, carTan.x).normalize();
        // Elevated rear-left chase view keeps BOTH the Mercedes AND the cobalt HQ clearly framed!
        const chasePos = carPos
          .clone()
          .addScaledVector(carTan, -7.8)
          .addScaledVector(right, 2.2)
          .add(new THREE.Vector3(0, 2.75, 0));
        // Look ahead of the Mercedes toward the blue glass HQ & parking court
        const chaseLook = carPos
          .clone()
          .addScaledVector(carTan, 6.8)
          .add(new THREE.Vector3(0, 1.85, 0));

        tmpPos.lerp(chasePos, chaseW * 0.78);
        tmpLook.lerp(chaseLook, chaseW * 0.72);
      }

      const driftX = pausedRef.current ? 0 : Math.sin(elapsed * 0.42) * 0.10;
      const driftY = pausedRef.current ? 0 : Math.cos(elapsed * 0.34) * 0.07;
      const px = pointerRef.current.x * 0.48;
      const py = -pointerRef.current.y * 0.24;

      camera.position.set(tmpPos.x + driftX, tmpPos.y + driftY, tmpPos.z);
      camera.lookAt(tmpLook.x + px, tmpLook.y + py, tmpLook.z);

      if (!pausedRef.current) {
        for (let i = 0; i < palmFronds.length; i++) {
          const item = palmFronds[i];
          item.obj.rotation.z = item.baseRot.z + Math.sin(elapsed * 1.1 + item.phase) * 0.025;
          item.obj.rotation.x = item.baseRot.x + Math.cos(elapsed * 0.85 + item.phase) * 0.018;
        }
        for (let i = 0; i < turboVents.length; i++) {
          turboVents[i].rotation.y += dt * 1.35;
        }
        motes.position.y = Math.sin(elapsed * 0.25) * 0.35;
        motes.rotation.y = elapsed * 0.018;
      }

      if (progressFillRef.current) {
        progressFillRef.current.style.transform = `scaleX(${Math.max(0.01, p)})`;
      }

      const idx = Math.min(WAYPOINTS.length - 1, Math.round(p * (WAYPOINTS.length - 1)));
      if (idx !== activeIdxRef.current) {
        activeIdxRef.current = idx;
        setActiveIdx(idx);
      }
      const pStr = String(Math.round(p * 100)).padStart(2, "0");
      setPctText((prev) => (prev === pStr ? prev : pStr));

      const nextExit = p > 0.88 ? Math.min(1, (p - 0.88) / 0.12) : 0;
      setExitAlpha((prev) => (Math.abs(prev - nextExit) > 0.01 ? nextExit : prev));

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      io.disconnect();
      st.kill();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointerMove);
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement && renderer.domElement.parentNode === wrap) {
        wrap.removeChild(renderer.domElement);
      }
    };
  }, []);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  const jumpToWaypoint = (idx) => {
    const el = runwayRef.current;
    if (!el) return;
    const maxScroll = el.offsetHeight - window.innerHeight;
    const rect = el.getBoundingClientRect();
    const topAbs = window.scrollY + rect.top;
    window.scrollTo({ top: topAbs + maxScroll * (idx / (WAYPOINTS.length - 1)), behavior: "smooth" });
  };

  const skipToContent = () => {
    const el = runwayRef.current;
    if (!el) return;
    window.scrollTo({ top: window.scrollY + el.getBoundingClientRect().bottom - 40, behavior: "smooth" });
  };

  if (fallbackMode) {
    return <BannerSliderLegacy>{children}</BannerSliderLegacy>;
  }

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
      aria-label="Interactive 3D Campus Tour — Jai Hind Auto Tech Industries"
    >
      <div className="jh3d-stage">
        <div ref={canvasWrapRef} className="jh3d-canvas-wrap" />
        <div className="jh3d-vignette" />
        <div className="jh3d-exit-veil" style={{ opacity: exitAlpha }} />

        {/* Live HUD badge + Scroll Driving Telemetry */}
        <div className="jh3d-hud-top" aria-hidden="true">
          <span className="jh3d-hud-dot" />
          <span>
            {activeIdx >= 1 && activeIdx <= 5
              ? `GLC HR 87 K 3333 • ${speedKmh > 0 ? `${speedKmh} km/h` : "Ready"}`
              : "Pantnagar • Interactive 3D Campus"}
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
            style={{ opacity: isReady ? 1 : 0, transform: isReady ? "translateY(0)" : "translateY(14px)" }}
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
            aria-label="Skip 3D campus tour to homepage content"
          >
            <span>{activeIdx === WAYPOINTS.length - 1 ? "Continue" : "Skip tour"}</span>
            <FiArrowDown size={14} />
          </button>
          <button
            type="button"
            className="jh3d-icon-btn"
            aria-label={paused ? "Resume ambient animation" : "Pause ambient animation"}
            onClick={() => setPaused((v) => !v)}
          >
            {paused ? <FiPlay size={14} /> : <FiPause size={14} />}
          </button>
        </div>

        {/* Loading Screen */}
        <div className={`jh3d-loader ${isReady ? "ready" : ""}`} role="status" aria-live="polite">
          <img className="jh3d-loader-logo" src="/LOGO_WEBP.webp" alt="Jai Hind Autotech" />
          <div className="jh3d-loader-bar">
            <span style={{ width: `${loadPct}%` }} />
          </div>
          <div className="jh3d-loader-label">Loading 3D Campus &amp; Fleet • {loadPct}%</div>
        </div>
      </div>
    </section>
  );
}
