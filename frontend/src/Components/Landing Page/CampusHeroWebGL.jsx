import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FiArrowRight, FiArrowDown, FiPause, FiPlay, FiCompass } from "react-icons/fi";
import BannerSliderLegacy from "./BannerSliderLegacy";
import { cameraAt, pose, parked, validate } from "./campusDrive";
import { batch, contact, landscape, debugDrive, release } from "./campusDaylight";
import "./campusHero.css";

gsap.registerPlugin(ScrollTrigger);

const MODEL_URL = "/models/jaihind_campus.glb";
const VEHICLE_URLS = {
  glc: "/models/vehicles/daylight/mercedes_glc.glb",
  thar: "/models/vehicles/daylight/mahindra_thar.glb",
  defender: "/models/vehicles/daylight/land_rover_defender.glb",
  harley: "/models/vehicles/daylight/harley_fatboy.glb",
};

const WAYPOINTS = [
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
      horizonColor: { value: new THREE.Color("#dfedfa") },
      groundColor: { value: new THREE.Color("#92978b") },
      sunDir: { value: new THREE.Vector3(-0.44, 0.83, 0.70).normalize() },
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
          col = mix(horizonColor, groundColor, smoothstep(0.0, 0.22, -h));
        } else {
          vec3 lower = mix(horizonColor, midColor, smoothstep(0.0, 0.24, h));
          col = mix(lower, topColor, smoothstep(0.20, 0.78, h));
        }
        float sunAmt = max(dot(dir, sunDir), 0.0);
        col += vec3(1.0, 0.86, 0.62) * pow(sunAmt, 12.0) * 0.28;
        col += vec3(1.0, 0.96, 0.88) * pow(sunAmt, 220.0) * 0.95;
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
  return new THREE.Mesh(geo, mat);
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
    if(fallbackMode)return;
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
    const local = ["127.0.0.1","localhost"].includes(location.hostname);
    const params = new URLSearchParams(location.search);
    const metrics = local && params.has("metrics");
    const captureMode = local && params.has("capture");
    const pixelRatioMax = captureMode ? 1.0 : glCheck.lowPower ? 1.0 : isMobile ? 1.35 : 1.75;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2("#cfe0ef", 0.0057);

    const camera = new THREE.PerspectiveCamera(
      isMobile ? 54 : 44,
      wrap.clientWidth / Math.max(1, wrap.clientHeight),
      0.22,
      360
    );


    const renderer = new THREE.WebGLRenderer({
      antialias: captureMode || (!glCheck.lowPower && !isMobile),
      powerPreference: "high-performance",
      alpha: false,
      preserveDrawingBuffer: captureMode,
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, pixelRatioMax));
    renderer.setSize(wrap.clientWidth, wrap.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    renderer.shadowMap.enabled = !glCheck.lowPower;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    wrap.appendChild(renderer.domElement);

    // Sky Dome + PMREM Environment for gleaming automotive clearcoat & glass reflections!
    scene.add(createSkyDome());
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();
    envScene.add(createSkyDome());
    const envRT = pmrem.fromScene(envScene, 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 1.15;

    // Warm daylight from the front of the site
    scene.add(new THREE.HemisphereLight("#d8ebff", "#4c4a42", 0.92));

    const sun = new THREE.DirectionalLight("#ffefda", 3.25);
    sun.position.set(-34, 64, 34);
    sun.castShadow = !glCheck.lowPower || captureMode;
    const shadowRes = captureMode ? 4096 : isMobile ? 1024 : 2048;
    sun.shadow.mapSize.set(shadowRes, shadowRes);
    sun.shadow.camera.near = 10;
    sun.shadow.camera.far = 190;
    sun.shadow.camera.left = -64;
    sun.shadow.camera.right = 64;
    sun.shadow.camera.top = 64;
    sun.shadow.camera.bottom = -64;
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = 0.035;
    sun.target.position.set(0,0,-20);
    scene.add(sun,sun.target);

    const fill = new THREE.DirectionalLight("#9fc4ef", 0.72);
    fill.position.set(42, 24, -40);
    scene.add(fill);

    const lobbyLight = new THREE.PointLight("#ffd69a", 3.6, 18, 1.6);
    lobbyLight.position.set(-1.6, 2.8, -25.0);
    scene.add(lobbyLight);

    const turboVents = [];
    const started = performance.now();
    let wind, reflection, brake, ready = false;
    const detailMeshes=[];
    let cachedShadows=isMobile;
    let shadowDistance=-1;
    const fail = () => { if (!disposed) setFallbackMode(true); };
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
              m.envMapIntensity = 1.12;
              if (m.name.startsWith("Paint_")) {
                m.roughness = .26;
                m.metalness = .32;
              }
            }
            if (m.name?.startsWith("Plate_")) {
              if(m.map)m.map.anisotropy = 8;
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
            if (
              mat &&
              ["Sign_Main", "Entrance_Glass_Decal", "Sign_DeptBoard", "Sign_SafetyCal", "Sign_Gate01", "Sign_Security", "Sign_SEWS", "Sign_Servo"].includes(mat.name)
            ) {
              if(mat.map) mat.map.anisotropy = 8;
              mat.roughness = 0.36;
              mat.needsUpdate = true;
            }
            if (obj.name.startsWith("Turbo_Vent_")) {
              turboVents.push(obj);
            }
          }
        });
        scene.add(model);
        const {boxes,time} = landscape(model, captureMode ? false : (isMobile || glCheck.lowPower));
        wind=time;
        const result=validate(boxes);
        if(!result.safe) return fail();
        setLoadPct(72);
        // Capture the real facade, sky and trees once for glossy paint and glazing.
        if((!glCheck.lowPower || captureMode) && renderer.extensions.has("EXT_color_buffer_float")) {
          reflection=new THREE.WebGLCubeRenderTarget(captureMode ? 512 : (isMobile?64:128),{type:THREE.HalfFloatType});
          const probe=new THREE.CubeCamera(.3,240,reflection);
          probe.position.set(5,2,-7);
          probe.update(renderer,scene);
          scene.environment=reflection.texture;
          scene.environmentIntensity=.82;
        }
        if(local && params.has("driveDebug"))debugDrive(scene,boxes,result);
        Promise.all(Object.entries(VEHICLE_URLS).map(async ([name,url])=>{
          const {scene:root}=await loader.loadAsync(url);
          if(disposed) return release(root);
          configureVehicle(root,!glCheck.lowPower);
          const bounds=new THREE.Box3().setFromObject(root,true);
          const size=bounds.getSize(new THREE.Vector3());
          const slot=parked.find(item=>item[0]===name);
          const [,x,z,yaw,w,l,height]=slot || ["glc",0,0,0,1.14,2.41,1.82];
          if(Math.max(-bounds.min.x,bounds.max.x)>w || Math.max(-bounds.min.z,bounds.max.z)>l || size.y+.055>height)
            throw Error("Unexpected vehicle dimensions: "+name);
          if(slot){
            root.position.set(x,.055-bounds.min.y,z);
            root.rotation.y=THREE.MathUtils.degToRad(yaw);
          }else{
            glcRoot=root;
            for(const suffix of ["fl","fr","rl","rr"])glcWheels.push(root.getObjectByName("wheel_"+suffix));
            for(const suffix of ["fl","fr"])glcSteer.push(root.getObjectByName("steer_"+suffix));
            root.traverse(o=>{if(o.material?.name==="LED_TailRed")brake=o.material});
          }
          // Batch small hardware separately for distance culling.
          const trim=new THREE.Group();
          root.add(trim);
          root.updateMatrixWorld(true);
          const hardware=[];
          root.traverse(part=>{
            if(part.isMesh && /^(tread|sidewall|lug|fin|seat_piping|rim|door_gap|header|wiper)/i.test(part.name))hardware.push(part);
          });
          for(const part of hardware) {
            if(slot || part.parent===root) trim.attach(part);
            else detailMeshes.push(part);
          }
          detailMeshes.push(trim);
          batch(root);
          contact(root,name==="harley"?.57:size.x,size.z);
          scene.add(root);
        })).then(()=>{
          if(disposed)return;
          renderer.shadowMap.autoUpdate=false;
          if(cachedShadows)glcRoot.traverse(o=>{o.castShadow=false});
          ready=true;
          setLoadPct(100);
          setIsReady(true);
          if(metrics)window.campusStats={result,ms:performance.now()-started};
          if(captureMode){
            renderer.setPixelRatio(1);
            renderer.shadowMap.autoUpdate=true;
            renderer.shadowMap.enabled=true;
            glcRoot.traverse(o=>{o.castShadow=true});
            window.__jhCapture={
              ready:true,
              renderAt(p, width, height){
                if(width && height && (renderer.domElement.width!==width || renderer.domElement.height!==height)){
                  renderer.setSize(width, height, false);
                  camera.aspect=width/Math.max(1,height);
                }
                const car=pose(p);
                glcRoot.position.set(car.x,car.y+.003,car.z);
                glcRoot.rotation.y=-car.angle;
                glcSteer.forEach((hub,i)=>{hub.rotation.y=car.steer[i]});
                glcWheels.forEach((wheel,i)=>{wheel.rotation.x=car.roll[i]});
                if(brake)brake.emissiveIntensity=.55+2.6*THREE.MathUtils.smoothstep(p,.68,.8);
                const [x,y,z,tx,ty,tz]=cameraAt(p,car);
                camera.position.set(x,y,z);
                camera.lookAt(tx,ty,tz);
                const w=width||wrap.clientWidth, h=height||wrap.clientHeight;
                const aerial=THREE.MathUtils.smoothstep(p,.84,.98);
                camera.fov=w<h ? 66+13*aerial : 49+4*aerial;
                camera.setViewOffset(w,h,w<h?0:-w*.126*THREE.MathUtils.smoothstep(p,0,.11),h*(w<h?.125:.035),w,h);
                camera.updateProjectionMatrix();
                for(const mesh of detailMeshes) mesh.visible=true;
                if(wind) wind.value=p*16;
                for(let i=0;i<turboVents.length;i++) turboVents[i].rotation.y=p*16*1.35;
                renderer.render(scene, camera);
                return renderer.domElement.toDataURL('image/png');
              }
            };
          }
        }).catch(err=>{console.error(err);fail()});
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

    let last = performance.now(), slowFrames=0, frames=0;
    const worldPoint=new THREE.Vector3();
    let rafId = 0;
    let elapsed = 0;
    let prevDriveP = 0;

    const animate = () => {
      if (captureMode) return;
      rafId = requestAnimationFrame(animate);
      if (!inView) return;

      const now=performance.now();
      const frameMs=now-last;
      if(!ready)return;
      const resting=Math.abs(targetProgressRef.current-progressRef.current)<.00001;
      if(resting && frameMs<1000/(isMobile?16:24))return;
      last=now;
      const dt=Math.min(frameMs/1000,.12);
      if (!pausedRef.current) elapsed += dt;
      const diff=targetProgressRef.current-progressRef.current;
      const p=progressRef.current+Math.sign(diff)*Math.min(.48*dt,Math.abs(diff)*(1-Math.exp(-dt*9)));
      progressRef.current=p;
      const car=pose(p);
      const kmh=Math.min(48,Math.round(3.6*Math.abs(car.d-prevDriveP)/Math.max(dt,.001)));
      prevDriveP=car.d;
      setSpeedKmh(prev=>Math.abs(prev-kmh)>=2 || !kmh ? kmh : prev);
      glcRoot.position.set(car.x,car.y+.003,car.z);
      glcRoot.rotation.y=-car.angle;
      glcSteer.forEach((hub,i)=>{hub.rotation.y=car.steer[i]});
      glcWheels.forEach((wheel,i)=>{wheel.rotation.x=car.roll[i]});
      if(brake)brake.emissiveIntensity=.55+2.6*THREE.MathUtils.smoothstep(p,.68,.8);
      const [x,y,z,tx,ty,tz]=cameraAt(p,car);
      camera.position.set(x,y,z);
      camera.lookAt(tx+pointerRef.current.x*.22,ty-pointerRef.current.y*.12,tz);
      const width=wrap.clientWidth, height=wrap.clientHeight;
      const aerial=THREE.MathUtils.smoothstep(p,.84,.98);
      camera.fov=width<height ? 66+13*aerial : 49+4*aerial;
      camera.setViewOffset(width,height,width<height?0:-width*.126*THREE.MathUtils.smoothstep(p,0,.11),height*(width<height?.125:.035),width,height);
      if(metrics && params.has("garden")){
        camera.clearViewOffset(); camera.position.set(-14,4,-7); camera.lookAt(-11,.5,-14.5); camera.updateProjectionMatrix();
      }
      if(metrics && params.has("baseline")){
        camera.clearViewOffset();
        camera.fov=44;
        camera.position.set(18,26.07,38);
        camera.lookAt(2,3.8,-22);
        camera.updateProjectionMatrix();
      }
      if(metrics && params.has("parkingMap")){
        camera.clearViewOffset();
        camera.fov=49;
        camera.position.set(26,32,-12);
        camera.lookAt(26,0,-12.01);
        camera.updateProjectionMatrix();
      }
      for(const mesh of detailMeshes){
        mesh.visible=mesh.getWorldPosition(worldPoint).distanceToSquared(camera.position)<(isMobile?110:360);
      }
      if (!pausedRef.current) {
        if(wind)wind.value=elapsed;
        for (let i = 0; i < turboVents.length; i++) {
          turboVents[i].rotation.y += dt * 1.35;
        }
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

      if(!resting)slowFrames=frameMs>34?slowFrames+1:Math.max(0,slowFrames-1);
      if(slowFrames>10 && !cachedShadows){
        cachedShadows=true;
        glcRoot.traverse(o=>{o.castShadow=false});
        shadowDistance=-1;
      }
      if(shadowDistance<0 || (!cachedShadows && Math.abs(shadowDistance-car.d)>.035)){
        renderer.shadowMap.needsUpdate=true;
        shadowDistance=car.d;
      }
      if(slowFrames>16 && renderer.getPixelRatio()>.85){
        renderer.setPixelRatio(Math.max(.8,renderer.getPixelRatio()*.8));
        slowFrames=0;
      }
      renderer.render(scene, camera);
      if(metrics && window.campusStats) Object.assign(window.campusStats,{
        p,frames:++frames,calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,
        textures:renderer.info.memory.textures,dpr:renderer.getPixelRatio()
      });
    };
    animate();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      io.disconnect();
      st.kill();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointerMove);
      release(scene);
      release(envScene);
      sun.shadow.dispose();
      reflection?.dispose();
      if(metrics)delete window.campusStats;
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement && renderer.domElement.parentNode === wrap) {
        wrap.removeChild(renderer.domElement);
      }
    };
  }, [fallbackMode]);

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
      className="jh3d-runway" data-stage={wp.id}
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
