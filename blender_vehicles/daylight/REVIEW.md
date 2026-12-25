# Pantnagar homepage review

The running preview is [the existing local homepage](http://127.0.0.1:5173/). The [diagnostic view](http://127.0.0.1:5173/?driveDebug&metrics) draws parked and campus bounds, the swept envelope and the camera path. Clearance values appear in the browser console. This switch is restricted to localhost and 127.0.0.1.

## Comparison

| Original | Updated at original opening pose |
| --- | --- |
| ![Original](review/before0.jpg) | ![Same nominal camera](review/baseline0.jpg) |

The comparison reproduces the original 44-degree lens, nominal position and look target. The old camera had a small time-dependent drift, so this is not a pixel-registered pair. The new tour starts at [Gate 01](review/final0.jpg).

[Old intersection](review/before.76.jpg) · [Passing the parked cars](review/final.65.jpg) · [Parking](review/final.81.jpg) · [Overhead](review/parkingMap.83.jpg) · [Swept path](route.svg) · [Aerial](review/final1.jpg) · [Portrait](review/finalphone1.jpg)

![Driving sequence](review/journey.jpg)

## Vehicle checks

![Cycles renders, detail, front and rear](vehicles.jpg)

Open each vehicle's full-size front, rear and detail WebP renders alongside its Blender master in this folder. These are refinements of the supplied models. The geometry, tint, body seams, wheel detail and trim are approximate. Cabins remain opaque, the motorcycle and body panels remain stylized, and no third-party mesh or HDRI was imported. The generated surface noise, foliage masks and contact shadows are created at runtime. The camera uses one local reflection capture. It cannot represent changing reflections exactly. Mobile and sustained slow frames use cached sun shadows plus a moving contact patch. On software graphics the sun shadow map is disabled.

The original photos and existing rig guided model selection. The views do not establish exact trim or model year. Reference checks included the [Mercedes X253 manual](https://static.oneweb.mercedes-benz.com/css-oom-assets/en-ng/pdf/mercedes-glc-suv-2019-march-x253-mbux-owners-manual-1.pdf#page=546), [Mahindra Thar brochure](https://auto.mahindra.com/on/demandware.static/-/Sites-amc-Library/default/dw946efac1/brochure/Mahindra-3-Door-Thar-Brochure-Vertical-Low-Res.pdf), [Defender 110 gallery](https://www.landrover.com/defender/defender-110/gallery.html) and [Fat Boy gallery and specifications](https://www.harley-davidson.com/us/en/motorcycles/2026/fat-boy.html). The intro film shows the facade and front aerial approach at roughly 1–14 seconds. For a verified rear orbit, supply rear elevation, both rear corners, the west service lane and the far end of the east side, ideally as one continuous drone pass. For vehicle close-ups, supply matched side and rear views, exact trims or licensed CAD/meshes with web distribution rights.

## Validation

Run `node frontend/check-campus.mjs` from the repository root. It reads the GLBs, checks the steering envelope through ±0.6 radians and writes route.svg. The same clearance test runs before the interactive tour appears. The route uses a 2.873 m wheelbase, 2 cm integration steps, ramped curvature and per-wheel rolling distance. Distance peaks at about 1.77 cm between validation samples. The final GLC centre is near x 28, z −20. The Thar and Defender retain their original positions. The Harley moved from (23.6, −10.8) to (25.6, −5.9) and uses its original model scale.

| 6,401 scroll samples over 73.88 m | Minimum sampled separating gap |
| --- | --- |
| GLC to Defender, closest obstacle | 0.437 m |
| GLC to Harley | 2.344 m |
| Camera centre to gate leaf, closest obstacle | 0.851 m |
| Parked vehicles to other parked vehicles or fixed obstacles | 0.973 m |

These are conservative box gaps in the model. The test uses campus mesh bounds, vehicle oriented rectangles and vertical limits. Road paint, decorative leaf movement, camera sightlines and real-world survey accuracy are outside that check. Rapid scrolling compresses journey time and the speed display is capped. The route is a scroll animation, with no independent suspension simulation.

## Local performance

Final headless Edge runs on Intel Arc 140V, DPR 1, localhost, one five-second forward/backward sweep per size. Timing counts renderer submissions during the sweep. The loader measurement runs from scene setup after renderer creation to vehicle readiness, before first presentation.

| Viewport | Ready | Frames/s | Mean interval | 95th percentile | Sampled calls at rest | Sampled triangles |
| --- | --- | --- | --- | --- | --- | --- |
| 1000 × 600 | 421 ms | 120.2 | 8.32 ms | 8.4 ms | 93–185 | 179k–231k |
| 390 × 844 | 520 ms | 120.2 | 8.32 ms | 8.4 ms | 92–179 | 143k–192k |

These are short desktop measurements. The portrait viewport used the same PC. A pre-optimization portrait test fell to 4.5 fps and a desktop retest also slowed. Performance varies with machine load. Shadow passes can add draw calls while driving. At rest the loop limits ambient rendering to 24 fps on desktop and 16 on mobile. Texture count reached 37, GPU bytes were unavailable. Initial campus GLB is 2,877,116 bytes. Total five GLBs are 6,083,716 bytes including embedded textures. This excludes the application bundle and other homepage media.

The local build, component lint, route test, forward and backward scrolling, repeated jumps, four viewport widths, waypoint selection, ambient pause, skip, reduced-motion legacy fallback and debug loading were checked. No hero exception was observed. The existing snapshot server blocks the analytics POST with HTTP 403. Vite warned about bundle size and stale browser data.

## Source and recovery

- `frontend/src/Components/Landing Page/CampusHero3D.jsx` and `campusHero.css` integrate the changes. The pre-edit JSX is saved in `review/original.jsx`. CSS additions follow the central driving view comment.
- `campusDrive.js` holds the route, parking transforms, camera keys and checks. `campusDaylight.js` holds scene materials, vegetation, batching and debug visuals in the same directory.
- `frontend/check-campus.mjs` provides the offline test.
- `blender_vehicles/refine.py` reads the original four masters in `blender_vehicles/blend`. Run Blender 5.3 in background mode with `-b -t 8 -P blender_vehicles/refine.py` to regenerate this directory's masters and renders and the four runtime GLBs in `frontend/public/models/vehicles/daylight`.
- The campus master at `blender_campus/jaihind_campus.blend`, its texture folder and the campus GLB were unchanged. The original vehicle GLBs remain one directory above the new ones.
- The existing local workflow uses `node build-local.mjs` followed by `node local.mjs --snapshot`. The build regenerates the ignored local-ui mirror. Browser QA scratch files and logs are in `.local/hero`. No production files were published.
