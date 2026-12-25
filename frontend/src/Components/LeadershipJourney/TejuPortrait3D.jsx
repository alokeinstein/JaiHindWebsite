import React, { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * Identity-preserving 2.5D sculptural portrait of Teju Baghel.
 * Uses his verified studio cutout (teju_hero_cutout.webp) paired with a
 * smooth anatomical depth map (teju_hero_depth.png) in a custom GLSL shader
 * that renders subtle parallax, depth-normal rim lighting, and cinematic sheen
 * without distorting his facial likeness.
 */
export default function TejuPortrait3D({
  progressRef,
  webglOk,
  reducedMotion,
  className = "",
  variant = "hero",
}) {
  const containerRef = useRef(null);
  const pointerRef = useRef({ x: 0, y: 0, tx: 0, ty: 0 });

  useEffect(() => {
    if (!webglOk || reducedMotion) return;
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 440;
    const height = container.clientHeight || 550;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.className = "tj-portrait-canvas";
    renderer.domElement.setAttribute("aria-hidden", "true");
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 20);
    camera.position.set(0, 0.05, 3.05);

    const loader = new THREE.TextureLoader();
    const colorTex = loader.load("/leadership-journey/textures/teju_hero_cutout.webp");
    colorTex.colorSpace = THREE.SRGBColorSpace;
    colorTex.minFilter = THREE.LinearFilter;
    const depthTex = loader.load("/leadership-journey/textures/teju_hero_depth.png");
    depthTex.minFilter = THREE.LinearFilter;

    // Square aspect matching the user's exact cropped PNG (1:1) — zero cropping!
    const geo = new THREE.PlaneGeometry(2.02, 2.02, 1, 1);
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uColor: { value: colorTex },
        uDepth: { value: depthTex },
        uParallax: { value: new THREE.Vector2(0, 0) },
        uLightPos: { value: new THREE.Vector2(variant === "finale" ? -0.45 : 0.45, 0.35) },
        uTime: { value: 0 },
        uReveal: { value: 0.0 },
        uGoldTint: { value: variant === "finale" ? 0.22 : 0.14 },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D uColor;
        uniform sampler2D uDepth;
        uniform vec2 uParallax;
        uniform vec2 uLightPos;
        uniform float uTime;
        uniform float uReveal;
        uniform float uGoldTint;
        varying vec2 vUv;

        void main() {
          // Subtle parallax offset driven by anatomical depth map (never warps face!)
          float rawD = texture2D(uDepth, vUv).r;
          vec2 offset = uParallax * (rawD - 0.42) * 0.032;
          vec2 uv = clamp(vUv - offset, 0.002, 0.998);

          vec4 col = texture2D(uColor, uv);
          if (col.a < 0.02) discard;

          // Estimate gentle surface normal from depth gradients for cinematic rim light
          float eps = 0.008;
          float dL = texture2D(uDepth, clamp(uv + vec2(-eps, 0.0), 0.0, 1.0)).r;
          float dR = texture2D(uDepth, clamp(uv + vec2( eps, 0.0), 0.0, 1.0)).r;
          float dD = texture2D(uDepth, clamp(uv + vec2(0.0, -eps), 0.0, 1.0)).r;
          float dU = texture2D(uDepth, clamp(uv + vec2(0.0,  eps), 0.0, 1.0)).r;
          vec3 N = normalize(vec3((dL - dR) * 4.2, (dD - dU) * 4.2, 1.0));

          // Key warm gold light + restrained cobalt opposing rim
          vec3 Lkey = normalize(vec3(uLightPos.x, uLightPos.y, 0.72));
          vec3 Lrim = normalize(vec3(-uLightPos.x * 1.1, 0.25, 0.35));
          float diff = max(dot(N, Lkey), 0.0);
          float rim = pow(clamp(1.0 - N.z, 0.0, 1.0), 2.1);
          float keyRim = rim * max(dot(N.xy, normalize(uLightPos)), 0.0);
          float coolRim = rim * max(dot(N.xy, normalize(-uLightPos)), 0.0);

          // Base image kept faithful to Teju Baghel's real face & skin tone
          vec3 base = col.rgb * mix(0.32, 1.02, smoothstep(0.0, 1.0, uReveal));
          base *= mix(0.86, 1.08, diff);

          // Warm champagne gold edge polish + whisper of cool cobalt rim
          vec3 goldCol = vec3(0.95, 0.74, 0.36);
          vec3 coolCol = vec3(0.34, 0.62, 0.96);
          base += goldCol * keyRim * (0.48 + uGoldTint);
          base += coolCol * coolRim * 0.28;

          // Subtle soft bottom studio fade so portrait emerges seamlessly from charcoal stage
          float bottomFade = smoothstep(0.0, 0.16, vUv.y);
          float alpha = col.a * bottomFade * smoothstep(0.0, 0.35, uReveal);

          // Very restrained atmospheric sheen sweep
          float sweep = smoothstep(0.18, 0.0, abs((vUv.x * 0.7 + vUv.y * 0.3) - (0.5 + sin(uTime * 0.45) * 0.35)));
          base += goldCol * sweep * rim * 0.16;

          gl_FragColor = vec4(base, alpha);
        }
      `,
    });

    const plane = new THREE.Mesh(geo, mat);
    plane.position.y = -0.06;
    scene.add(plane);

    // Subtle floating gold rim ring behind portrait in 3D space
    const ringGeo = new THREE.RingGeometry(0.98, 1.005, 80);
    const ringMat = new THREE.MeshBasicMaterial({
      color: variant === "finale" ? 0xf0cf8b : 0xd8a855,
      transparent: true,
      opacity: 0.42,
      side: THREE.DoubleSide,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.set(-0.04, 0.14, -0.35);
    scene.add(ring);

    const handleMove = (e) => {
      const r = container.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / Math.max(1, r.width)) * 2 - 1;
      const ny = -(((e.clientY - r.top) / Math.max(1, r.height)) * 2 - 1);
      pointerRef.current.tx = Math.max(-1, Math.min(1, nx));
      pointerRef.current.ty = Math.max(-1, Math.min(1, ny));
    };
    window.addEventListener("pointermove", handleMove, { passive: true });

    const ro = new ResizeObserver(() => {
      const w = container.clientWidth || width;
      const h = container.clientHeight || height;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    let raf = 0;
    let start = performance.now();
    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      const t = (now - start) * 0.001;
      const p = pointerRef.current;
      p.x += (p.tx - p.x) * 0.06;
      p.y += (p.ty - p.y) * 0.06;

      const sp = progressRef?.current ?? 0;
      const scrollTilt = variant === "finale" ? (sp - 0.92) * 1.4 : sp * 1.8;

      mat.uniforms.uTime.value = t;
      mat.uniforms.uReveal.value = Math.min(1.0, t / 0.85);
      mat.uniforms.uParallax.value.set(
        p.x * 0.72 + Math.sin(t * 0.35) * 0.16,
        p.y * 0.45 + Math.cos(t * 0.28) * 0.10
      );
      mat.uniforms.uLightPos.value.set(
        (variant === "finale" ? -0.42 : 0.42) + p.x * 0.32 + Math.sin(t * 0.4) * 0.12,
        0.34 + p.y * 0.18
      );

      plane.rotation.y = p.x * 0.075 + Math.sin(t * 0.32) * 0.018 + scrollTilt * 0.04;
      plane.rotation.x = -p.y * 0.035;
      ring.rotation.z = t * 0.06;
      ring.position.x = -0.04 - p.x * 0.06;
      ring.position.y = 0.14 - p.y * 0.04;

      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", handleMove);
      ro.disconnect();
      geo.dispose();
      mat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      colorTex.dispose();
      depthTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [webglOk, reducedMotion, progressRef, variant]);

  return (
    <div ref={containerRef} className={`tj-portrait-frame ${className}`}>
      <div className="tj-portrait-halo" aria-hidden="true" />
      {(!webglOk || reducedMotion) && (
        <img
          src="/leadership-journey/textures/teju_hero_cutout.webp"
          alt="Teju Baghel, Managing Director of Jai Hind Group"
          className="tj-portrait-fallback"
        />
      )}
    </div>
  );
}
