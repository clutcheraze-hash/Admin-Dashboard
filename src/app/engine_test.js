import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';

// ════════════════════════════════════════════════════════
//  IMAGE-BASED SCENE
//  The actual render image is the ground texture.
//  Transparent clickable zones sit on top of each plot.
// ════════════════════════════════════════════════════════

// ─── Plot dimension data ───
const DIMS = {
  '9x18': { w: 9, d: 18 },
  '9x15': { w: 9, d: 15 },
  '9x12': { w: 9, d: 12 },
  '9xIrr': { w: 9, d: 15 },
  'irregular': { w: 9, d: 15 }
};

const dimGroupMap = {};
const groups = {
  '9x18': [13, 14, 15, 19, 20, 21, 24, 25, 26, 36, 37, 38, 48, 49, 50, 51, 55, 56, 57, 58],
  '9x15': [7, 8, 9, 10, 30, 31, 32, 33, 42, 43, 44, 45, 61, 62, 63, 64, 65, 66, 67, 68, 69],
  '9x12': [72, 73, 74, 75, 76, 77, 78, 79, 82, 83, 84, 85, 86, 87, 88, 89, 92, 93, 94, 95, 96, 97, 98, 99],
  '9xIrr': [2, 3, 102, 103, 104, 105, 106, 107, 108, 109],
  'irregular': [1, 4, 5, 6, 11, 12, 16, 17, 18, 22, 23, 27, 28, 29, 34, 35, 39, 40, 41, 46, 47, 52, 53, 54, 59, 60, 70, 71, 80, 81, 90, 91, 100, 101, 110, 111, 112, 113, 114]
};
for (const [type, ids] of Object.entries(groups)) {
  for (const id of ids) dimGroupMap[id] = type;
}



// Supabase data handles status and category dynamically

const STATUS_COLORS = {
  available: 0x5eba7d, sold: 0xff1744, not_for_sale: 0x3498db
};
const CATEGORY_COLORS = {
  commercial: 0xf59e0b, residential: 0x8ba1b5, amenity: 0x27ae60, road: 0x7f8c8d
};

let PLANE_W = 300;
let PLANE_H = 139;

const INTERNAL_ROAD_W = 6;
const BLOCK_ROAD_W = 6.5;
const PLOT_GAP = 0.3;

const plotData = {};
const plotLabelMeshMap = {};

// ─── Precise plot measurements from client ───
let PLOT_AREAS = {};
  let PLOT_DIMENSIONS = {};

  function createPlotData(id) {
  const isRoad = id.includes('Road') || id.includes('Meter');
  const isAmenity = isRoad || isNaN(parseInt(id));

  let displayName = id;
  if (id.startsWith('9 Meter Road')) displayName = '9 Meter Road';


  let cat = 'residential';
  if (isAmenity) {
    if (isRoad) cat = 'road';
    else if (id === 'ENTRANCE') cat = 'commercial';
    else if (id === 'Common Area') cat = 'common';
    else cat = 'amenity';
  } else {
    cat = getCategory(parseInt(id));
  }

  const idNum = parseInt(id);
  const area = PLOT_AREAS[idNum];
  plotData[id] = {
    id: id, displayName: displayName, x: 0, z: 0, plotW: 10, plotH: 10,
    area_sqm: area ? area.sqm : 0, area_sqft: area ? area.sqft : 0, dimLabel: null,
    irregular: isAmenity || cat === 'corner',
    status: isAmenity ? 'not_for_sale' : getStatus(parseInt(id)),
    category: cat
  };
}

import { supabase } from '@/lib/supabase';

// Extract slug from URL (e.g. /view/sri-lakshmi)
const pathSegments = window.location.pathname.split('/');
const slug = pathSegments[pathSegments.length - 1] || 'sri-lakshmi';

let project = null;
const { data: fetchedProject, error: projError } = await supabase
  .from('projects')
  .select('*')
  .eq('slug', slug)
  .single();

if (fetchedProject) {
  project = fetchedProject;
} else {
  // Ultra-robust multi-tenant fallback if projects table is empty or RLS is blocking
  if (slug === 'gvk-enclave' || slug === 'gvk') {
    project = {
      id: '22222222-2222-2222-2222-222222222222', // Unique ID for GVK Enclave
      slug: 'gvk-enclave',
      name: 'GVK Enclave',
      layout_image_url: '/blueprint.svg',
      plane_w: 300,
      plane_h: 139
    };
  } else {
    // Default to Sri Lakshmi
    project = {
      id: '13d58832-b884-470f-9b22-9fa72fdb59bf', // Correct project_id of Sri Lakshmi in Supabase
      slug: 'sri-lakshmi',
      name: 'Sri Lakshmi Anjaneya Gardens',
      layout_image_url: '/blueprint_old.svg',
      plane_w: 300,
      plane_h: 139
    };
  }
}

window.CURRENT_PROJECT_ID = project?.id;
window.CURRENT_PROJECT_NAME = project?.name;

if (project?.id) {
  if (project.plane_w) PLANE_W = Number(project.plane_w);
  if (project.plane_h) PLANE_H = Number(project.plane_h);

  const { data: files } = await supabase.storage.from('project_media').list(project.id);
  if (files && files.length > 0) {
    const validFiles = files.filter(f => !f.name.startsWith('.'));
    if (validFiles.length > 0) {
      const grid = document.getElementById('gallery-grid');
      grid.innerHTML = '';
      validFiles.forEach(f => {
        const img = document.createElement('img');
        img.src = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/project_media/${project.id}/${f.name}`;
        img.alt = f.name;
        img.loading = "lazy";
        img.decoding = "async";
        grid.appendChild(img);
      });
    }
  }
}

const { data: rawPlots, error } = await supabase
  .from('plots')
  .select('*')
  .eq('project_id', project?.id);
  
if (error) console.error("Error fetching plots:", error);

const manualCoordinates = {};
if (slug === 'gvk-enclave' || slug === 'gvk') {
  Object.assign(manualCoordinates, {
    "01": [0.31559,0.31959,0.32578,0.31963,0.32584,0.33457,0.31562,0.33461],
    "02": [0.31563,0.33465,0.32586,0.33465,0.32586,0.34478,0.31572,0.34475],
    "03": [0.31572,0.34478,0.32584,0.34483,0.32585,0.35486,0.31573,0.35483],
    "04": [0.31573,0.3549,0.32582,0.35491,0.32586,0.36499,0.31575,0.36493],
    "05": [0.31575,0.36496,0.32585,0.36502,0.32583,0.37511,0.31569,0.37514],
    "06": [0.31567,0.37517,0.32583,0.37511,0.32576,0.38527,0.31575,0.38525],
    "07": [0.31575,0.38531,0.32575,0.38532,0.3258,0.39545,0.3157,0.39541],
    "08": [0.31569,0.39544,0.32579,0.39551,0.32578,0.40554,0.31566,0.40557],
    "09": [0.31566,0.40562,0.32577,0.40558,0.32582,0.41571,0.31561,0.41581],
    "010": [0.32577,0.41581,0.31559,0.41583,0.31561,0.42592,0.3258,0.42585]
  });
}
const fetchedStatus = {};
const fetchedCategory = {};
const fetchedPlotIds = {};

if (rawPlots) {
  for (const row of rawPlots) {
    manualCoordinates[row.plot_number] = typeof row.coordinates === 'string' 
      ? JSON.parse(row.coordinates) 
      : row.coordinates;
    
    fetchedStatus[row.plot_number] = row.status;
    fetchedCategory[row.plot_number] = row.category;
    fetchedPlotIds[row.plot_number] = row.id;

    if (row.area_sqft || row.area_sqm) {
      PLOT_AREAS[row.plot_number] = { sqft: row.area_sqft, sqm: row.area_sqm };
    }
    
    if (row.edge_dimensions_json) {
      PLOT_DIMENSIONS[row.plot_number] = typeof row.edge_dimensions_json === 'string' 
        ? JSON.parse(row.edge_dimensions_json) 
        : row.edge_dimensions_json;
    }
  }
}

window.PLOT_IDS = fetchedPlotIds;

// Override the hardcoded functions to pull from our live Supabase DB state
function getStatus(id) {
  const stat = fetchedStatus[id.toString()];
  return stat === 'reserved' ? 'not_for_sale' : (stat || 'available');
}

function getCategory(id) {
  return fetchedCategory[id.toString()] || 'residential';
}

// Instantiate all plots directly from the mapped data
for (const id of Object.keys(manualCoordinates)) {
  createPlotData(id);
}

const allPlots = Object.values(plotData);

for (const p of allPlots) {
  const coords = manualCoordinates[p.id];
  if (coords) {
    let pts = [];
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;

    for (let i = 0; i < coords.length; i += 2) {
      const nx = coords[i];
      const ny = coords[i + 1];
      // Convert normalized (0..1) to 3D Plane coordinates
      const x3d = nx * PLANE_W - (PLANE_W / 2);
      const z3d = ny * PLANE_H - (PLANE_H / 2);

      pts.push(new THREE.Vector2(x3d, z3d));
      if (x3d < minX) minX = x3d;
      if (x3d > maxX) maxX = x3d;
      if (z3d < minZ) minZ = z3d;
      if (z3d > maxZ) maxZ = z3d;
    }

    // Find geometric center
    const cx = (minX + maxX) / 2;
    const cz = (minZ + maxZ) / 2;

    // Shift polygon points relative to center (invert Z for 3D geometric correctness during rotation)
    const localPts = pts.map(pt => new THREE.Vector2(pt.x - cx, -(pt.y - cz)));

    p.polygon = localPts;
    p.x = cx;
    p.z = cz;
    p.plotW = maxX - minX;
    p.plotH = maxZ - minZ;
  }
}


// ════════════════════════════════════════════════════════
//  THREE.JS SCENE
// ════════════════════════════════════════════════════════

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x3a5f0b); // dark green to match image edges

const W = window.innerWidth;
const H = window.innerHeight;
const aspect = W / H;

const perspCamera = new THREE.PerspectiveCamera(45, aspect, 0.1, 2000);
const startY = aspect < 1 ? 420 : 180;
const startZ = aspect < 1 ? PLANE_H * 2.4 : PLANE_H * 0.9;
perspCamera.position.set(PLANE_W * 0.3, startY, startZ);

const initFrustum = aspect < 1 ? PLANE_W * 0.85 : PLANE_W * 0.55;
const orthoCamera = new THREE.OrthographicCamera(
  -initFrustum * aspect / 2, initFrustum * aspect / 2,
  initFrustum / 2, -initFrustum / 2, 0.1, 2000
);
orthoCamera.position.set(0, 500, 0);
orthoCamera.lookAt(0, 0, 0);

let is3D = false;
let activeCamera = orthoCamera;

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: 'high-performance',
  alpha: false
});
renderer.setSize(W, H);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = false; // no shadows needed for image-based scene
document.getElementById('canvas-container').appendChild(renderer.domElement);

const labelRenderer = new CSS2DRenderer();
labelRenderer.setSize(W, H);
labelRenderer.domElement.style.position = 'absolute';
labelRenderer.domElement.style.top = '0';
labelRenderer.domElement.style.left = '0';
labelRenderer.domElement.style.pointerEvents = 'none';
document.getElementById('canvas-container').appendChild(labelRenderer.domElement);

const controls = new OrbitControls(activeCamera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.15;    // High = silky glide-to-stop
controls.panSpeed = 1.2;          // Snappy 1-finger panning
controls.zoomSpeed = 1.0;
controls.rotateSpeed = 0.5;
controls.maxPolarAngle = 0.01;    // Start in 2D: top-down
controls.enableRotate = true;     // Rotation always available
controls.minDistance = 50;
controls.maxDistance = 2500;
controls.target.set(0, 0, 0);

// OrbitControls handles 1-finger pan only
// 2-finger gestures are handled by our custom simultaneous pinch+twist system below
controls.touches.ONE = THREE.TOUCH.PAN;
controls.touches.TWO = -1;  // Disable OrbitControls 2-finger (we handle it)

// ═══════════════════════════════════════════════════════
//  CUSTOM SIMULTANEOUS PINCH-ZOOM + TWIST-ROTATE
//  (Google Maps / Spacer-style smooth mobile gestures)
// ═══════════════════════════════════════════════════════

let pinchState = null;
let zoomMomentum = 0;    // For inertia after release
let rotateMomentum = 0;  // For inertia after release

function getTwoFingerData(touches) {
  const dx = touches[1].clientX - touches[0].clientX;
  const dy = touches[1].clientY - touches[0].clientY;
  return {
    dist: Math.hypot(dx, dy),
    angle: Math.atan2(dy, dx)
  };
}

const domEl = renderer.domElement;
// CRITICAL: natively prevents browser scrolling/zooming while keeping PointerEvents alive for OrbitControls
domEl.style.touchAction = 'none'; 

domEl.addEventListener('touchstart', (e) => {
  if (e.touches.length === 2) {
    pinchState = getTwoFingerData(e.touches);
    zoomMomentum = 0;
    rotateMomentum = 0;
  }
}, { passive: true });

domEl.addEventListener('touchmove', (e) => {
  if (e.touches.length === 2 && pinchState) {
    const curr = getTwoFingerData(e.touches);

    // ── ZOOM: distance ratio between frames ──
    const zoomRatio = pinchState.dist / curr.dist;
    if (!is3D) {
      orthoCamera.zoom /= zoomRatio;
      orthoCamera.zoom = Math.max(0.25, orthoCamera.zoom); // no upper cap — zoom in as far as you want
      orthoCamera.updateProjectionMatrix();
    } else {
      const dist = perspCamera.position.distanceTo(controls.target);
      const newDist = Math.max(controls.minDistance, Math.min(controls.maxDistance, dist * zoomRatio));
      const dir = perspCamera.position.clone().sub(controls.target).normalize();
      perspCamera.position.copy(controls.target).addScaledVector(dir, newDist);
    }
    zoomMomentum = (zoomRatio - 1) * 0.5; // Inertia velocity

    // ── ROTATE: angle delta between frames ──
    let angleDelta = curr.angle - pinchState.angle;
    if (angleDelta > Math.PI) angleDelta -= 2 * Math.PI;
    if (angleDelta < -Math.PI) angleDelta += 2 * Math.PI;

    if (Math.abs(angleDelta) > 0.001) {
      const offset = activeCamera.position.clone().sub(controls.target);
      const spherical = new THREE.Spherical().setFromVector3(offset);
      // Flipped sign to match natural Spacer rotation mapping
      spherical.theta += angleDelta;
      offset.setFromSpherical(spherical);
      activeCamera.position.copy(controls.target).add(offset);
      activeCamera.lookAt(controls.target);
    }
    rotateMomentum = angleDelta * 0.5; // Inertia velocity

    pinchState = curr;
  }
}, { passive: true });

domEl.addEventListener('touchend', (e) => {
  if (e.touches.length < 2) {
    pinchState = null;
    // Momentum decays in the animate loop
  }
}, { passive: true });

// Lighting (subtle, mostly to light overlay zones)
scene.add(new THREE.AmbientLight(0xffffff, 1.0));
const dirLight = new THREE.DirectionalLight(0xffffff, 0.3);
dirLight.position.set(50, 100, 50);
scene.add(dirLight);


// ════════════════════════════════════════════════════════
//  HIGH-RES CANVAS LAYOUT TEXTURE (Master Plan Generator)
// ════════════════════════════════════════════════════════

scene.background = new THREE.Color('#1e1e1e');

// Spacer-matching colors
const CANVAS_COLORS = {
  ground: '#9c978b',  // warm earthy grey for the unmapped empty layout space
  road: '#4a4845',  // medium charcoal - clearly visible as road paths
  plot: '#e8e0c8',  // light creamy beige — matches Spacer
  garden: '#5f8c3a',  // vivid park green
  common: '#8b7a56',  // sandy brown (common plot)
  entrance: '#5ba8d4',  // sky blue
  border: '#1a1a1a',  // plot borders
};

let groundMesh = null; // store ref so we can rebuild if needed

function buildLayoutTexture() {
  // Ultra-HD resolution: blazing clarity at any zoom level
  const CW = 8192;
  const CH = Math.round(CW * (PLANE_H / PLANE_W)); // maintain correct map aspect ratio

  const canvas = document.createElement('canvas');
  canvas.width = CW;
  canvas.height = CH;
  const ctx = canvas.getContext('2d');

  // Clear background instead of filling it, so the layout has no rectangular box
  ctx.clearRect(0, 0, CW, CH);

  // Helper: draw a normalized-coord polygon onto the canvas
  function drawPoly(coords, fill, stroke, lineW) {
    ctx.beginPath();
    for (let i = 0; i < coords.length; i += 2) {
      const cx = coords[i] * CW;
      const cy = coords[i + 1] * CH;
      if (i === 0) ctx.moveTo(cx, cy);
      else ctx.lineTo(cx, cy);
    }
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = (lineW || 1.5) * 2; // scaled for 8K canvas
      ctx.stroke();
    }
  }

  // ── Drawing order: roads → amenities → plots (plots always on top) ──
  // First pass: roads & amenities (to fill background correctly)
  for (const id of Object.keys(manualCoordinates)) {
    const p = plotData[id];
    const coords = manualCoordinates[id];
    if (!p || !coords) continue;

    if (p.category === 'road') {
      drawPoly(coords, CANVAS_COLORS.road, null, 0);
    } else if (id === 'Garden Area') {
      drawPoly(coords, CANVAS_COLORS.garden, CANVAS_COLORS.border, 2);
    } else if (id === 'Common Area') {
      drawPoly(coords, CANVAS_COLORS.common, CANVAS_COLORS.border, 2);
    } else if (id === 'ENTRANCE') {
      drawPoly(coords, CANVAS_COLORS.entrance, CANVAS_COLORS.border, 2);
    }
  }

  // Numbered plots are now rendered as vector meshes, NOT on the canvas
  // This gives infinite zoom clarity like Spacer

  // ── Draw road & zone labels ──
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.font = 'bold 56px Inter, Arial, sans-serif';

  for (const id of Object.keys(manualCoordinates)) {
    const p = plotData[id];
    const coords = manualCoordinates[id];
    if (!p || !coords || p.category !== 'road') continue;

    const n = coords.length / 2;
    let sumX = 0, sumY = 0;
    for (let i = 0; i < coords.length; i += 2) {
      sumX += coords[i] * CW;
      sumY += coords[i + 1] * CH;
    }
    const cx3 = sumX / n;
    const cy3 = sumY / n;

    ctx.save();
    // Rotate vertical roads 90°
    if (p.id !== '18 Meter Road') {
      ctx.translate(cx3, cy3);
      ctx.rotate(-Math.PI / 2);
      ctx.fillText(p.displayName || p.id, 0, 0);
    } else {
      ctx.fillText(p.displayName || p.id, cx3, cy3);
    }
    ctx.restore();
  }

  // Garden Area label
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.font = 'bold 64px Inter, Arial, sans-serif';
  {
    const coords = manualCoordinates['Garden Area'];
    if (coords) {
      const n = coords.length / 2;
      let sumX = 0, sumY = 0;
      for (let i = 0; i < coords.length; i += 2) { sumX += coords[i] * CW; sumY += coords[i + 1] * CH; }
      ctx.fillText('Garden Area', sumX / n, sumY / n);
    }
  }

  return canvas;
}

// Remove SVG blueprint overlay (user explicitly requested to NOT show the raw CAD blueprint)
document.fonts.ready.then(() => {
  // We still create a solid ground plane to provide the exact background aesthetic
  const groundGeo = new THREE.PlaneGeometry(PLANE_W, PLANE_H);
  const groundMat = new THREE.MeshBasicMaterial({ color: 0x1B1E23, side: THREE.DoubleSide });
  groundMesh = new THREE.Mesh(groundGeo, groundMat);
  groundMesh.rotation.x = -Math.PI / 2;
  groundMesh.position.set(0, -0.05, 0);
  groundMesh.renderOrder = 0;
  scene.add(groundMesh);

  // ── Borders overlay: high-res canvas texture — thin clean lines like Spacer ──
  // Using 8K canvas so lines stay crisp even at deep zoom levels
  const BCW = 8192;
  const BCH = Math.round(BCW * (PLANE_H / PLANE_W));
  const bordersCanvas = document.createElement('canvas');
  bordersCanvas.width = BCW;
  bordersCanvas.height = BCH;
  const bCtx = bordersCanvas.getContext('2d');
  bCtx.clearRect(0, 0, BCW, BCH);
  bCtx.strokeStyle = '#111111';  // near-black borders like Spacer
  bCtx.lineWidth = 4;            // On 8K canvas: maps to ~0.5px at normal view — thin like Spacer
  bCtx.lineJoin = 'miter';
  bCtx.lineCap = 'square';

  for (const id of Object.keys(manualCoordinates)) {
    const p = plotData[id];
    const coords = manualCoordinates[id];
    if (!p || !coords || p.category === 'road' || isNaN(parseInt(id))) continue;

    bCtx.beginPath();
    for (let i = 0; i < coords.length; i += 2) {
      const bx = coords[i] * BCW;
      const by = coords[i + 1] * BCH;
      if (i === 0) bCtx.moveTo(bx, by);
      else bCtx.lineTo(bx, by);
    }
    bCtx.closePath();
    bCtx.stroke();
  }

  const bordersTex = new THREE.CanvasTexture(bordersCanvas);
  bordersTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  bordersTex.minFilter = THREE.LinearFilter;
  bordersTex.magFilter = THREE.LinearFilter;
  bordersTex.generateMipmaps = false;

  const bordersPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(PLANE_W, PLANE_H),
    new THREE.MeshBasicMaterial({
      map: bordersTex,
      transparent: true,
      alphaTest: 0.01,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  bordersPlane.rotation.x = -Math.PI / 2;
  bordersPlane.position.set(0, 0.03, 0);   // just above cream fills (y=0)
  bordersPlane.renderOrder = 3;
  scene.add(bordersPlane);


  // ── TEXTURE ATLAS: all plot numbers on ONE shared canvas ──
  // Instead of 114 separate canvases (wasteful), we pack all numbers into a single
  // atlas texture. Each number gets a 256x256 cell → crisp text + minimal GPU memory.
  const numberedIds = Object.keys(manualCoordinates).filter(id => {
    const p = plotData[id];
    return p && p.category !== 'road' && !isNaN(parseInt(id));
  });

  const CELL = 256;           // px per number cell — crisp at any zoom
  const COLS = 16;             // 16 columns × 256 = 4096px wide
  const ROWS = Math.ceil(numberedIds.length / COLS);
  const atlasW = COLS * CELL;
  const atlasH = ROWS * CELL;

  const atlasCanvas = document.createElement('canvas');
  atlasCanvas.width = atlasW;
  atlasCanvas.height = atlasH;
  const aCtx = atlasCanvas.getContext('2d');
  aCtx.clearRect(0, 0, atlasW, atlasH);
  aCtx.textAlign = 'center';
  aCtx.textBaseline = 'middle';
  aCtx.font = `700 ${Math.round(CELL * 0.52)}px Inter, Arial, sans-serif`;
  aCtx.fillStyle = '#000000';

  // Render each number into its grid cell
  const cellMap = {}; // id → { col, row }
  numberedIds.forEach((id, i) => {
    const col = i % COLS;
    const row = Math.floor(i / COLS);
    cellMap[id] = { col, row };
    const cx = col * CELL + CELL / 2;
    const cy = row * CELL + CELL / 2;
    aCtx.fillText(String(parseInt(id)), cx, cy);
  });

  const atlasTex = new THREE.CanvasTexture(atlasCanvas);
  atlasTex.minFilter = THREE.LinearFilter;
  atlasTex.magFilter = THREE.LinearFilter;
  atlasTex.generateMipmaps = false;

  for (const id of numberedIds) {
    const p = plotData[id];
    const { col, row } = cellMap[id];

    // Calculate dynamic size based on actual plot dimensions in 3D space
    // p.plotW and p.plotH are already in 3D world space coordinates
    const plotSizeX = p.plotW;
    const plotSizeY = p.plotH;
    
    // Scale label to fit comfortably inside the plot (80% of the smallest dimension)
    // Cap at 5.5 so it doesn't get ridiculously huge on massive plots
    const finalSize = Math.min(plotSizeX * 0.8, plotSizeY * 0.8, 5.5);
    
    // Create custom geometry for this specific label size
    const geo = new THREE.PlaneGeometry(finalSize, finalSize);
    
    const uv = geo.attributes.uv;
    const u0 = col / COLS;
    const u1 = (col + 1) / COLS;
    const v0 = 1 - (row + 1) / ROWS;
    const v1 = 1 - row / ROWS;
    // PlaneGeometry default UV order: [0,1], [1,1], [0,0], [1,0]
    uv.setXY(0, u0, v1);
    uv.setXY(1, u1, v1);
    uv.setXY(2, u0, v0);
    uv.setXY(3, u1, v0);
    uv.needsUpdate = true;

    const mat = new THREE.MeshBasicMaterial({
      map: atlasTex,
      transparent: true,
      alphaTest: 0.02,
      depthTest: false,
      side: THREE.DoubleSide,
    });
    const labelMesh = new THREE.Mesh(geo, mat);
    labelMesh.rotation.x = -Math.PI / 2;
    labelMesh.position.set(p.x, 0.06, p.z);
    labelMesh.renderOrder = 5;
    console.log('plot', id, 'w', p.plotW, 'h', p.plotH, 'finalSize', finalSize);scene.add(labelMesh);
    plotLabelMeshMap[id] = labelMesh;
  }
});

// ── Vector-crisp Plot Meshes (visible fills + borders for infinite zoom clarity) ──
const plotMeshes = [];
const plotMeshMap = {};
const plotLabelMap = {};
const CREAM_COLOR = 0xe8e0c8;

for (const p of allPlots) {
  let geo;
  if (p.polygon) {
    const shape = new THREE.Shape();
    const pts = p.polygon;
    for (let i = 0; i < pts.length; i++) {
      if (i === 0) shape.moveTo(pts[i].x, pts[i].y);
      else shape.lineTo(pts[i].x, pts[i].y);
    }
    geo = new THREE.ShapeGeometry(shape);
  } else {
    geo = new THREE.PlaneGeometry(p.plotW, p.plotH);
  }

  const isNumbered = /^\d+$/.test(p.id);

  // Numbered plots: visible cream fill. Non-numbered: transparent (canvas handles them)
  const mat = new THREE.MeshBasicMaterial({
    color: isNumbered ? CREAM_COLOR : 0x2ecc71,
    transparent: true,
    opacity: isNumbered ? 1.0 : 0,
    side: THREE.DoubleSide,
    depthWrite: false,
    depthTest: true,
    polygonOffset: true,
    polygonOffsetFactor: -4,
    polygonOffsetUnits: -4,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(p.x, 0, p.z);
  mesh.renderOrder = 1;
  mesh.userData = { plotId: p.id, baseColor: CREAM_COLOR, isNumbered };
  scene.add(mesh);
  plotMeshes.push(mesh);
  plotMeshMap[p.id] = mesh;
  plotLabelMap[p.id] = { element: { style: {} } };

}



// ════════════════════════════════════════════════════════
//  SELECTION & INTERACTION
// ════════════════════════════════════════════════════════

let selectedPlotId = null;
let selectionOutline = null;
let selectedInfoLabel = null;
let selectedDimensionLabels = []; // Tracker for 4 edge labels

const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();


// Creates an info canvas label that goes directly ON the selected plot
function createSelectedInfoLabel(p) {
  // Plane dims: 80% of actual plot — no minimum floor so short/small plots never overflow
  const pw = p.plotW * 0.80;
  const ph = p.plotH * 0.80;
  const aspect = pw / ph;

  // Canvas matches the plot's aspect ratio to avoid stretching text
  let canvasW, canvasH;
  if (aspect >= 1) {
    canvasH = 512;
    canvasW = Math.min(Math.round(512 * aspect), 2048);
  } else {
    canvasW = 512;
    canvasH = Math.min(Math.round(512 / aspect), 2048);
  }

  const canvas = document.createElement('canvas');
  canvas.width = canvasW;
  canvas.height = canvasH;
  const ctx = canvas.getContext('2d');
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const cx = canvasW / 2;

  // Font sizes scale with the SHORT side of the canvas so they always fit
  const shortSide = Math.min(canvasW, canvasH);
  const numSize = Math.round(shortSide * 0.42);
  const areaSize = Math.round(shortSide * 0.17);
  const ftSize = Math.round(shortSide * 0.15);

  ctx.font = `800 ${numSize}px Inter`;
  ctx.fillStyle = '#ffffff';
  ctx.fillText(String(p.id), cx, canvasH * 0.33);

  ctx.font = `700 ${areaSize}px Inter`;
  ctx.fillStyle = '#ffffff'; // increased opacity to robust white
  ctx.fillText(`${p.area_sqm} m\u00B2`, cx, canvasH * 0.65);

  ctx.font = `600 ${ftSize}px Inter`;
  ctx.fillStyle = 'rgba(255,255,255,0.95)'; // increased opacity
  ctx.fillText(`${Number(p.area_sqft).toLocaleString()} ft\u00B2`, cx, canvasH * 0.85);

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  tex.minFilter = THREE.LinearFilter; /* Crucial for sharp text clarity when zooming out */
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;

  const geo = new THREE.PlaneGeometry(pw, ph);
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.02, depthTest: false });
  const infoMesh = new THREE.Mesh(geo, mat);
  infoMesh.rotation.x = -Math.PI / 2;
  infoMesh.position.set(p.x, 0.03, p.z);
  infoMesh.renderOrder = 15;
  return infoMesh;
}

function createEdgeLabel(text, p0, p1) {
  const mid = new THREE.Vector3().addVectors(p0, p1).multiplyScalar(0.5);
  const dx = p1.x - p0.x;
  const dz = p1.z - p0.z;
  const dist = Math.sqrt(dx*dx + dz*dz);
  
  let angle = Math.atan2(dz, dx);
  // Guarantee text remains horizontally legible (flip if perfectly upside down)
  if (angle > Math.PI/2 + 0.01 || angle < -Math.PI/2 - 0.01) angle += Math.PI;
  
  // Use fixed resolution mapping to prevent text stretching on longer lines
  const tempCtx = document.createElement('canvas').getContext('2d');
  tempCtx.font = '600 34px Inter';
  const rawTxtWidth = tempCtx.measureText(text).width;
  const txtGap = rawTxtWidth + 18;
  
  const PPU = 60; // Higher PPU shrinks physical presence mapping
  const canvasH = 90; // 90 / 60 = 1.5 physical plane vertical space ceiling
  const optimalW = dist * PPU * 0.98;
  const canvasW = Math.max(Math.round(optimalW), Math.round(rawTxtWidth + 10));
  
  const canvas = document.createElement('canvas');
  canvas.width = canvasW;
  canvas.height = canvasH;
  const ctx = canvas.getContext('2d');
  
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  
  // Dense text shadow behind the number
  ctx.font = '600 34px Inter';
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = 'rgba(0,0,0,0.85)';
  ctx.strokeText(text, canvasW/2, canvasH/2);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(text, canvasW/2, canvasH/2);
  
  // Spacer Dashed Boundary Styling with end-ticks (hide dashes if text takes up the whole line)
  if (optimalW > txtGap) {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 5]); // sleek tight dashes
    ctx.beginPath(); ctx.moveTo(0, canvasH/2); ctx.lineTo((canvasW - txtGap)/2, canvasH/2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo((canvasW + txtGap)/2, canvasH/2); ctx.lineTo(canvasW, canvasH/2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath(); ctx.moveTo(2, canvasH/2 - 8); ctx.lineTo(2, canvasH/2 + 8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(canvasW-2, canvasH/2 - 8); ctx.lineTo(canvasW-2, canvasH/2 + 8); ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  tex.minFilter = THREE.LinearFilter;
  
  // Align physical 3D mesh precisely to the dynamic canvas scaling
  const planeWidth = canvasW / PPU;
  const planeHeight = canvasH / PPU;
  
  const geo = new THREE.PlaneGeometry(planeWidth, planeHeight);
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.05, depthTest: false, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(geo, mat);
  
  mesh.rotation.x = -Math.PI / 2;
  mesh.rotation.z = -angle;
  mesh.position.copy(mid);
  mesh.position.y = 0.09; // Superimpose clearly over line and base map
  mesh.renderOrder = 20; // Highest render order ensures visibility
  return mesh;
}

function selectPlot(id) {
  deselectPlot();
  selectedPlotId = id;
  const p = plotData[id];
  const mesh = plotMeshMap[id];

  // Overlay the plot with a vivid blue selection highlight
  mesh.material.color.set(0x1a7de8);
  mesh.material.opacity = 0.70;

  // ── Clean white dashed border — stacked for slight thickness (WebGL caps linewidth at 1px) ──
  const outGeo = new THREE.EdgesGeometry(mesh.geometry);
  // Stack 3 layers at tiny y offsets: gives a visually ~2-3px thick crisp border
  const selGroup = new THREE.Group();
  const yOffsets = [0.04, 0.05, 0.06, 0.07];
  for (const yOff of yOffsets) {
    const mat = new THREE.LineDashedMaterial({
      color: 0xffffff,
      dashSize: 0.8,
      gapSize: 0.4,
      linewidth: 1,
      transparent: true,
      opacity: 1.0,
    });
    const lines = new THREE.LineSegments(outGeo, mat);
    lines.computeLineDistances();
    lines.rotation.copy(mesh.rotation);
    lines.position.copy(mesh.position);
    lines.position.y += yOff;
    lines.renderOrder = 8;
    selGroup.add(lines);
  }
  selectionOutline = selGroup;
  scene.add(selectionOutline);


  // Show the detailed inline info label
  const isNumberedPlot = /^\d+$/.test(id);
  if (isNumberedPlot) {
    selectedInfoLabel = createSelectedInfoLabel(p);
    scene.add(selectedInfoLabel);
  }

  // Draw exactly-aligned edge dimension overlays (Spacer styling integration)
  if (PLOT_DIMENSIONS[id] && manualCoordinates[id]) {
    const d = PLOT_DIMENSIONS[id];
    const shapeArr = manualCoordinates[id];
    const pts = [];
    for(let i=0; i<8; i+=2) {
      pts.push(new THREE.Vector3(
        shapeArr[i] * PLANE_W - (PLANE_W / 2),
        0,
        shapeArr[i+1] * PLANE_H - (PLANE_H / 2)
      ));
    }
    const edges = [
      { p0: pts[0], p1: pts[1] },
      { p0: pts[1], p1: pts[2] },
      { p0: pts[2], p1: pts[3] },
      { p0: pts[3], p1: pts[0] }
    ];
    
    // Mathematically resolve topological directions independent of tracing path loops 
    const mappedEdges = edges.map(e => ({ ...e, midX: (e.p0.x + e.p1.x)/2, midZ: (e.p0.z + e.p1.z)/2 }));
    const topE = mappedEdges.reduce((prev, curr) => prev.midZ < curr.midZ ? prev : curr);
    const bottomE = mappedEdges.reduce((prev, curr) => prev.midZ > curr.midZ ? prev : curr);
    const leftE = mappedEdges.reduce((prev, curr) => prev.midX < curr.midX ? prev : curr);
    const rightE = mappedEdges.reduce((prev, curr) => prev.midX > curr.midX ? prev : curr);
    
    selectedDimensionLabels.push(createEdgeLabel(`${d.top} m`, topE.p0, topE.p1));
    selectedDimensionLabels.push(createEdgeLabel(`${d.bottom} m`, bottomE.p0, bottomE.p1));
    selectedDimensionLabels.push(createEdgeLabel(`${d.left} m`, leftE.p0, leftE.p1));
    selectedDimensionLabels.push(createEdgeLabel(`${d.right} m`, rightE.p0, rightE.p1));
    
    selectedDimensionLabels.forEach(lbl => scene.add(lbl));
  }

  flyToPlot(p);
  showPopup(p);
}

function deselectPlot(skipZoom = false) {
  hidePopup();
  if (selectedPlotId !== null) {
    const mesh = plotMeshMap[selectedPlotId];
    if (mesh) {
      if (statusMode) {
        mesh.material.color.set(STATUS_COLORS[plotData[selectedPlotId].status]);
        mesh.material.opacity = mesh.userData.isNumbered ? 0.90 : 0.90;
      } else if (categoryMode) {
        mesh.material.color.set(CATEGORY_COLORS[plotData[selectedPlotId].category]);
        mesh.material.opacity = mesh.userData.isNumbered ? 0.90 : 0.90;
      } else {
        // Numbered plots go back to cream, non-numbered go transparent
        if (mesh.userData.isNumbered) {
          mesh.material.color.setHex(CREAM_COLOR);
          mesh.material.opacity = 1.0;
        } else {
          mesh.material.opacity = 0;
        }
      }
    }
    if (selectionOutline) {
      scene.remove(selectionOutline);
      // Traverse group children and dispose each LineSegments
      selectionOutline.traverse(child => {
        if (child.geometry) child.geometry.dispose();
        if (child.material) child.material.dispose();
      });
      selectionOutline = null;
    }
    // Remove inline info label
    if (selectedInfoLabel) {
      scene.remove(selectedInfoLabel);
      selectedInfoLabel.geometry.dispose();
      selectedInfoLabel.material.map?.dispose();
      selectedInfoLabel.material.dispose();
      selectedInfoLabel = null;
    }
    
    // Remove outer boundary dimensions
    selectedDimensionLabels.forEach(lbl => {
      scene.remove(lbl);
      lbl.geometry.dispose();
      if(lbl.material.map) lbl.material.map.dispose();
      lbl.material.dispose();
    });
    selectedDimensionLabels = [];
    
    selectedPlotId = null;
    if (!is3D && !skipZoom) resetOrthoZoom();
  }
}

function showPopup(p) {
  const popup = document.getElementById('plot-popup');
  document.getElementById('popup-plot-number').textContent = p.id;
  if (p.dimLabel) {
    document.getElementById('popup-dimensions').textContent = p.dimLabel;
    document.getElementById('popup-dimensions').classList.remove('hidden');
  } else {
    document.getElementById('popup-dimensions').classList.add('hidden');
  }
  document.getElementById('popup-area-sqm').textContent = `${p.area_sqm} m²`;
  document.getElementById('popup-area-sqft').textContent = `${p.area_sqft} ft²`;
  document.getElementById('popup-badge').classList.toggle('hidden', !p.irregular);
  
  // Show Inquire button ONLY if plot is available
  const btnInquire = document.getElementById('btn-inquire');
  if (p.status === 'available') {
    btnInquire.classList.remove('hidden');
    btnInquire.onclick = () => openLeadModal(p.id);
  } else {
    btnInquire.classList.add('hidden');
  }
  
  popup.classList.remove('hidden');
}

// ─── LEAD CAPTURE SYSTEM ───
function openLeadModal(plotNumber) {
  document.getElementById('lead-plot-number').textContent = plotNumber;
  document.getElementById('lead-modal').classList.remove('hidden');
  document.getElementById('lead-success').classList.add('hidden');
  
  // Attach submit handler
  document.getElementById('lead-submit').onclick = async (e) => {
    const btn = e.target;
    if (btn.disabled) return;
    
    const name = document.getElementById('lead-name').value;
    const phone = document.getElementById('lead-phone').value;
    const email = document.getElementById('lead-email').value;
    
    if (!name || !phone) return alert("Please provide Name and Phone.");
    
    // Disable button to prevent multi-submit
    btn.disabled = true;
    const originalText = btn.textContent;
    btn.textContent = "Sending...";
    
    // Find the actual UUID for this plot
    const plotId = window.PLOT_IDS[plotNumber];
    
    // Submit to Supabase
    const { error } = await supabase.from('leads').insert({
      project_id: window.CURRENT_PROJECT_ID,
      plot_id: plotId,
      name,
      phone,
      email
    });
    
    if (error) {
      console.error("Failed to capture lead", error);
      alert("Error submitting inquiry.");
      btn.disabled = false;
      btn.textContent = originalText;
    } else {
      document.getElementById('lead-success').classList.remove('hidden');
      setTimeout(() => {
        closeLeadModal();
        btn.disabled = false;
        btn.textContent = originalText;
      }, 2500);
    }
  };
}

function closeLeadModal() {
  document.getElementById('lead-modal').classList.add('hidden');
  document.getElementById('lead-name').value = '';
  document.getElementById('lead-phone').value = '';
  document.getElementById('lead-email').value = '';
}

document.getElementById('lead-close').addEventListener('click', closeLeadModal);

function hidePopup() {
  document.getElementById('plot-popup').classList.add('hidden');
}

function flyToPlot(p) {
  const target = new THREE.Vector3(p.x, 0, p.z);
  const startPos = activeCamera.position.clone();
  const startTarget = controls.target.clone();

  const isMobile = (window.innerWidth / window.innerHeight) < 1;
  const isNumberedPlot = /^\d+$/.test(p.id);
  let camTo;

  if (is3D) {
    // Zoom straight in from the user's current viewing angle instead of a side angle
    const dir = new THREE.Vector3().subVectors(startPos, startTarget).normalize();
    // Maintain a slight downward tilt so extreme zoom doesn't clip underground
    dir.y = Math.max(dir.y, 0.4); 
    dir.normalize();
    // Relaxed zoom for non-plots, deep for numbered plots
    const dist = isNumberedPlot ? (isMobile ? 55 : 50) : (isMobile ? 180 : 200);
    camTo = new THREE.Vector3().copy(target).addScaledVector(dir, dist);
  } else {
    camTo = new THREE.Vector3(p.x, 500, p.z);
  }

  // In 2D mode, also zoom in towards the selected plot
  const startZoom = orthoCamera.zoom;
  // Subtle zoom for roads/garden, high-magnification for numbered plots
  const targetZoom = is3D ? startZoom : (isNumberedPlot ? (isMobile ? 18 : 8) : (isMobile ? 2.5 : 1.5));

  const t0 = performance.now();
  (function fly(now) {
    const t = Math.min((now - t0) / 800, 1);
    const e = 1 - Math.pow(1 - t, 3);
    activeCamera.position.lerpVectors(startPos, camTo, e);
    controls.target.lerpVectors(startTarget, target, e);
    if (!is3D) {
      orthoCamera.zoom = startZoom + (targetZoom - startZoom) * e;
      orthoCamera.updateProjectionMatrix();
    }
    controls.update();
    if (t < 1) requestAnimationFrame(fly);
  })(t0);
}

function resetOrthoZoom() {
  const startZoom = orthoCamera.zoom;
  const t0 = performance.now();
  (function zoom(now) {
    const t = Math.min((now - t0) / 500, 1);
    const e = 1 - Math.pow(1 - t, 3);
    orthoCamera.zoom = startZoom + (1 - startZoom) * e;
    orthoCamera.updateProjectionMatrix();
    controls.update();
    if (t < 1) requestAnimationFrame(zoom);
  })(t0);
}

// Click detection (with drag guard)
let pointerDownPos = null;
renderer.domElement.addEventListener('pointerdown', (e) => {
  pointerDownPos = { x: e.clientX, y: e.clientY };
});
renderer.domElement.addEventListener('pointerup', (e) => {
  if (!pointerDownPos) return;
  const dx = e.clientX - pointerDownPos.x;
  const dy = e.clientY - pointerDownPos.y;
  if (Math.sqrt(dx * dx + dy * dy) > 5) return; // drag, not click

  mouse.x = (e.clientX / renderer.domElement.clientWidth) * 2 - 1;
  mouse.y = -(e.clientY / renderer.domElement.clientHeight) * 2 + 1;
  raycaster.setFromCamera(mouse, activeCamera);
  const hits = raycaster.intersectObjects(plotMeshes);
  if (hits.length > 0) {
    const clickedId = hits[0].object.userData.plotId;
    // Only numbered plots (1-114) are selectable — roads/garden/common area are ignored
    if (/^\d+$/.test(clickedId)) {
      selectPlot(clickedId);
    }
    // Non-numbered areas: do nothing (don't select, don't deselect)
  } else {
    deselectPlot();
  }
});

document.getElementById('popup-close').addEventListener('click', (e) => {
  e.stopPropagation();
  deselectPlot();
});

// ════════════════════════════════════════════════════════
//  STATUS & CATEGORY TOGGLES
// ════════════════════════════════════════════════════════

let statusMode = false;
let categoryMode = false;

let cascadeQueue = [];
let inProgressFades = [];

function applyColors() {
  const turningOn = statusMode || categoryMode;

  const validMeshes = plotMeshes.filter(m => {
    const id = m.userData.plotId;
    const p = plotData[id];
    return p && p.category !== 'road' && !isNaN(parseInt(id));
  });

  // Spatial cascade order: numerically ascending if ON, descending if OFF
  validMeshes.sort((a,b) => {
    const idA = parseInt(a.userData.plotId);
    const idB = parseInt(b.userData.plotId);
    return turningOn ? idA - idB : idB - idA;
  });

  // Assign the target colours for smooth color lerp
  validMeshes.forEach(mesh => {
    const p = plotData[mesh.userData.plotId];
    let tColorHex = null;
    if (statusMode) tColorHex = STATUS_COLORS[p.status];
    else if (categoryMode) tColorHex = CATEGORY_COLORS[p.category];
    
    if (tColorHex !== null) {
      mesh.userData.targetColor = new THREE.Color(tColorHex);
    } else {
      // Revert to cream for numbered plots
      mesh.userData.targetColor = mesh.userData.isNumbered ? new THREE.Color(CREAM_COLOR) : null;
    }
  });

  // Clear any existing active fades to prevent ghosting or conflicts
  cascadeQueue = validMeshes.map(mesh => ({
    mesh: mesh,
    target: turningOn ? 0.90 : (mesh.userData.isNumbered ? 1.0 : 0.0)
  }));
  inProgressFades = [];

  // Handle legends
  const legendPanel = document.getElementById('legend-panel');
  const legendStatus = document.getElementById('legend-status');
  const legendCategories = document.getElementById('legend-categories');

  if (statusMode || categoryMode) {
    legendPanel.classList.remove('hidden');
    if (statusMode) {
      legendStatus.classList.remove('hidden');
      legendCategories.classList.add('hidden');
    } else {
      legendCategories.classList.remove('hidden');
      legendStatus.classList.add('hidden');
    }
  } else {
    legendPanel.classList.add('hidden');
    legendStatus.classList.add('hidden');
    legendCategories.classList.add('hidden');
  }
}

document.getElementById('toggle-status').addEventListener('change', (e) => {
  const wasCategoryOn = categoryMode;
  statusMode = e.target.checked;
  if (statusMode) {
    categoryMode = false;
    document.getElementById('toggle-categories').checked = false;
  }
  // If switching directly from category → status, reset colors so the cascade wave replays
  if (wasCategoryOn && statusMode) {
    plotMeshes.forEach(m => {
      if (m.userData.isNumbered) { m.material.color.setHex(CREAM_COLOR); m.material.opacity = 1.0; }
      else { m.material.opacity = 0; }
    });
  }
  deselectPlot(true); // clear blue selection so the plot gets its toggle color
  applyColors();
});

document.getElementById('toggle-categories').addEventListener('change', (e) => {
  const wasStatusOn = statusMode;
  categoryMode = e.target.checked;
  if (categoryMode) {
    statusMode = false;
    document.getElementById('toggle-status').checked = false;
  }
  // If switching directly from status → category, reset colors so the cascade wave replays
  if (wasStatusOn && categoryMode) {
    plotMeshes.forEach(m => {
      if (m.userData.isNumbered) { m.material.color.setHex(CREAM_COLOR); m.material.opacity = 1.0; }
      else { m.material.opacity = 0; }
    });
  }
  deselectPlot(true); // clear blue selection so the plot gets its toggle color
  applyColors();
});

// ════════════════════════════════════════════════════════
//  2D / 3D TOGGLE
// ════════════════════════════════════════════════════════

document.getElementById('btn-toggle-view').addEventListener('click', () => {
  is3D = !is3D;
  document.getElementById('btn-toggle-view').textContent = is3D ? '3D' : '2D';

  if (is3D) {
    const isMobile = (window.innerWidth / window.innerHeight) < 1;
    activeCamera = perspCamera;
    perspCamera.position.set(PLANE_W * 0.3, isMobile ? 420 : 180, isMobile ? PLANE_H * 2.4 : PLANE_H * 0.9);
    controls.object = perspCamera;
    controls.maxPolarAngle = Math.PI / 2.05;
    controls.minDistance = 30;
    controls.maxDistance = 2500;
  } else {
    activeCamera = orthoCamera;
    orthoCamera.position.set(0, 500, 0);
    orthoCamera.lookAt(0, 0, 0);
    controls.object = orthoCamera;
    controls.maxPolarAngle = 0.01;
    controls.minDistance = 50;
    controls.maxDistance = 2500;
  }
  controls.target.set(0, 0, 0);
  controls.update();
  // Reset ortho zoom when switching views
  if (!is3D) { orthoCamera.zoom = 1; orthoCamera.updateProjectionMatrix(); }
});

document.getElementById('btn-home').addEventListener('click', () => {
  const isMobile = (window.innerWidth / window.innerHeight) < 1;
  const targetCam = is3D
    ? new THREE.Vector3(PLANE_W * 0.3, isMobile ? 420 : 180, isMobile ? PLANE_H * 2.4 : PLANE_H * 0.9)
    : new THREE.Vector3(0, 500, 0.01);
  const targetLook = new THREE.Vector3(0, 0, 0);

  const startPos = activeCamera.position.clone();
  const startTarget = controls.target.clone();
  const startZoom = orthoCamera.zoom;

  // Deselect without kicking off the conflicting zoom reset
  deselectPlot(true);
  hidePopup();

  // If in 2D, we also need to cleanly orient back to North
  const startRot = controls.getAzimuthalAngle();

  const t0 = performance.now();
  (function fly(now) {
    const t = Math.min((now - t0) / 800, 1);
    const e = 1 - Math.pow(1 - t, 3);
    
    activeCamera.position.lerpVectors(startPos, targetCam, e);
    controls.target.lerpVectors(startTarget, targetLook, e);

    if (!is3D) {
      // Rotate seamlessly back to North
      const offset = activeCamera.position.clone().sub(controls.target);
      const spherical = new THREE.Spherical().setFromVector3(offset);
      spherical.theta = startRot * (1 - e);
      offset.setFromSpherical(spherical);
      activeCamera.position.copy(controls.target).add(offset);
      
      orthoCamera.zoom = startZoom + (1 - startZoom) * e;
      orthoCamera.updateProjectionMatrix();
    }
    
    controls.update();
    if (t < 1) requestAnimationFrame(fly);
  })(t0);
});

// ════════════════════════════════════════════════════════
//  COMPASS INTERACTION
// ════════════════════════════════════════════════════════

// Using pointerdown ensures instant response on PC even before a drag can initiate
document.getElementById('compass').addEventListener('pointerdown', (e) => {
  e.preventDefault(); // Prevents mouse selection
  const startRot = controls.getAzimuthalAngle();
  if (Math.abs(startRot) < 0.01) return; // Already North
  
  const t0 = performance.now();
  (function resetDir(now) {
    const t = Math.min((now - t0) / 400, 1);
    const ease = 1 - Math.pow(1 - t, 3); // Smooth ease-out
    
    const offset = activeCamera.position.clone().sub(controls.target);
    const spherical = new THREE.Spherical().setFromVector3(offset);
    
    // Smoothly decay theta towards 0
    spherical.theta = startRot * (1 - ease); 
    
    offset.setFromSpherical(spherical);
    activeCamera.position.copy(controls.target).add(offset);
    activeCamera.lookAt(controls.target);
    controls.update();

    if (t < 1) requestAnimationFrame(resetDir);
  })(t0);
});

// ════════════════════════════════════════════════════════
//  SEARCH
// ════════════════════════════════════════════════════════

function plotKey(val) {
  const n = parseInt(val, 10);
  if (isNaN(n)) return null;
  return n < 10 ? '0' + n : '' + n;
}

document.getElementById('search-input').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    const key = plotKey(e.target.value.trim());
    if (key && plotData[key]) { selectPlot(key); e.target.value = ''; e.target.blur(); }
  }
});

document.getElementById('search-input').addEventListener('input', (e) => {
  const val = e.target.value.trim();
  if (!val) { deselectPlot(); return; }
  const key = plotKey(val);
  if (key && plotData[key]) selectPlot(key);
});

// ════════════════════════════════════════════════════════
//  MAP / GALLERY / INFO / SHARE
// ════════════════════════════════════════════════════════

let mapVisible = false;
let leafletMap = null;
let leafletPolygonsLayer = null;
let calibMarkers = [];

// 4-Point Homography Map System
// Interpolate GPS based on normalized (0..1) x, y values
function interpolateGPS(corners, x, y) {
  const { nw, ne, sw, se } = corners;
  
  // Bilinear interpolation math
  const latTop = nw.lat + (ne.lat - nw.lat) * x;
  const lngTop = nw.lng + (ne.lng - nw.lng) * x;
  
  const latBot = sw.lat + (se.lat - sw.lat) * x;
  const lngBot = sw.lng + (se.lng - sw.lng) * x;
  
  const finalLat = latTop + (latBot - latTop) * y;
  const finalLng = lngTop + (lngBot - lngTop) * y;
  
  return [finalLat, finalLng];
}

// Generate native Leaflet polygons based on locked coordinates
function redrawNativePolygons() {
  if (!leafletMap || !leafletPolygonsLayer) return;
  
  leafletPolygonsLayer.clearLayers();
  
  // Final GPS locking coordinates
  const corners = {
    nw: { lat: 15.180339897040298, lng: 76.90851330757143 },
    ne: { lat: 15.180169053435206, lng: 76.91250443458557 },
    se: { lat: 15.177233499928514, lng: 76.91251516342165 },
    sw: { lat: 15.177181706049078, lng: 76.90836310386659 }
  };

  // Calculate dynamic line thickness based on zoom level to ensure clean gridlines everywhere
  const currentZoom = leafletMap.getZoom();
  const baseWeight = Math.max(0.3, (currentZoom - 15) * 1.5); // Zooms: 17=3px, 16=1.5px, 15=0.3px

  for (const [id, coords] of Object.entries(manualCoordinates)) {
    if (coords && coords.length >= 6) {
      let colorHex = '#EAE2CD';
      let alpha = 0.8;
      let strokeColor = '#ffffff';
      let strokeOpacity = 0.8;
      let strokeWeight = id.includes('Road') ? baseWeight * 0.7 : baseWeight;
      
      if (id.includes('Road') || id.includes('ENTRANCE')) {
        colorHex = '#A9A9A9'; 
        alpha = 0.8;
        strokeOpacity = 0.8;
      } else if (id.includes('Garden')) {
        colorHex = '#A1C181';
      } else if (id.includes('Common')) {
        colorHex = '#CDBDA4';
      } else if (!isNaN(parseInt(id))) {
        colorHex = '#EAE2CD'; 
      }

      // Convert 0..1 coordinates to GPS lat/lng
      const latlngs = [];
      for (let i = 0; i < coords.length; i += 2) {
        // manualCoordinates are normalized 0-1
        const pt = interpolateGPS(corners, coords[i], coords[i+1]);
        latlngs.push(pt);
      }

      const poly = L.polygon(latlngs, {
        color: strokeColor,
        opacity: strokeOpacity,
        weight: strokeWeight,
        fillColor: colorHex,
        fillOpacity: alpha
      });
      poly.addTo(leafletPolygonsLayer);

      // Add numbering to plots
      if (!id.includes('Road') && !id.includes('Garden') && !id.includes('Common') && !id.includes('ENTRANCE')) {
        // Only show labels when zoomed in enough that plots are visually large.
        // Default satellite zoom is 17 — labels stay hidden until user zooms in past 18.5.
        // From 18.5→21 they scale smoothly from 7px to 10px.
        if (currentZoom >= 18.5) {
          const fontSize = Math.floor(Math.min(10, Math.max(7, (currentZoom - 18.5) * 1.2 + 7)));
          
          const icon = L.divIcon({
            className: '', 
            html: `<div style="display: flex; justify-content: center; align-items: center; width: 0; height: 0;"><span style="font-size: ${fontSize}px; color: #1a1a1a; font-weight: 900; font-family: 'Inter', sans-serif; text-shadow: 0px 0px 2px rgba(255, 255, 255, 1.0), 0px 0px 4px rgba(255, 255, 255, 0.8); pointer-events: none; white-space: nowrap;">${id}</span></div>`,
            iconSize: [0, 0]
          });
          
          L.marker(poly.getBounds().getCenter(), { 
            icon: icon, 
            interactive: false 
          }).addTo(leafletPolygonsLayer);
        }
      }
    }
  }
}

document.getElementById('btn-map-view').addEventListener('click', () => {
  mapVisible = !mapVisible;
  const mc = document.getElementById('map-container');
  const cc = document.getElementById('canvas-container');
  
  if (mapVisible) {
    mc.classList.remove('hidden');
    cc.style.display = 'none';
    document.getElementById('branding').style.display = 'none';
    document.getElementById('compass').style.display = 'none';
    
    if (!leafletMap) {
      const centerLat = (15.180339897040298 + 15.177233499928514) / 2;
      const centerLng = (76.90851330757143 + 76.91251516342165) / 2;
      
      leafletMap = L.map('leaflet-map', { zoomControl: false }).setView([centerLat, centerLng], 17);
      
      // Keep boundaries dynamically scaled on zoom to avoid thick line clumping
      leafletMap.on('zoomend', redrawNativePolygons);
      
      L.control.zoom({ position: 'topright' }).addTo(leafletMap);
      
      L.tileLayer('http://{s}.google.com/vt/lyrs=y&x={x}&y={y}&z={z}', {
        maxZoom: 22,
        subdomains:['mt0','mt1','mt2','mt3']
      }).addTo(leafletMap);

      leafletPolygonsLayer = L.layerGroup().addTo(leafletMap);
      redrawNativePolygons();
    } else {
      redrawNativePolygons();
      leafletMap.invalidateSize();
    }
  } else {
    mc.classList.add('hidden');
    cc.style.display = '';
    document.getElementById('branding').style.display = '';
    document.getElementById('compass').style.display = '';
  }
});

document.getElementById('btn-locate').addEventListener('click', () => {
  window.open('https://maps.app.goo.gl/Q3nZAtnFWhMkbGUq7', '_blank');
});

document.getElementById('btn-gallery').addEventListener('click', () => document.getElementById('gallery-modal').classList.remove('hidden'));
document.getElementById('btn-info').addEventListener('click', () => document.getElementById('info-modal').classList.remove('hidden'));

document.querySelectorAll('.modal-overlay, .modal-close').forEach(el => {
  el.addEventListener('click', () => document.querySelectorAll('.modal').forEach(m => m.classList.add('hidden')));
});

document.getElementById('btn-share').addEventListener('click', async () => {
  const shareData = {
    title: 'Sri Lakshmi Anjaneya Gardens',
    text: 'Check out this premium gated plotting community!',
    url: 'https://shri-lakshmi-anjenaya-garden.vercel.app/'
  };

  // If the browser/OS supports native sharing (like iOS, Android, or Windows 11)
  if (navigator.share) {
    try {
      await navigator.share(shareData);
    } catch (err) {
      console.log('Share canceled or failed:', err);
    }
  } else {
    // Fallback for older browsers: show our custom modal
    const modal = document.getElementById('share-modal');
    const input = document.getElementById('share-link-input');
    const copyBtn = document.getElementById('btn-copy-link');

    input.value = shareData.url;
    modal.classList.remove('hidden');

    copyBtn.textContent = 'Copy';
    copyBtn.style.color = '#4facfe';
    copyBtn.style.borderColor = 'rgba(79,172,254,0.4)';
  }
});

// Copy Link Button Logic
document.getElementById('btn-copy-link').addEventListener('click', async () => {
  const input = document.getElementById('share-link-input');
  const copyBtn = document.getElementById('btn-copy-link');
  try {
    await navigator.clipboard.writeText(input.value);
    copyBtn.textContent = 'Copied!';
    copyBtn.style.color = '#2ecc71';
    copyBtn.style.borderColor = '#2ecc71';
  } catch (err) {
    // Select input as fallback for older devices
    input.select();
    document.execCommand('copy');
    copyBtn.textContent = 'Copied!';
    copyBtn.style.color = '#2ecc71';
    copyBtn.style.borderColor = '#2ecc71';
  }
});

// ════════════════════════════════════════════════════════
//  RESIZE & ANIMATE
// ════════════════════════════════════════════════════════

function handleResize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const a = w / h;
  renderer.setSize(w, h);
  labelRenderer.setSize(w, h);
  perspCamera.aspect = a;
  perspCamera.updateProjectionMatrix();

  // Smart-fit math: ensures entire plane is centered and visible
  const mapAspect = PLANE_W / PLANE_H;
  let fW, fH;
  if (a > mapAspect) {
    // Screen is ultra-wide: height is context (Desktop)
    fH = PLANE_H * 1.1; 
    fW = fH * a;
  } else {
    // Screen is portrait or narrower than map: width is context (Mobile)
    // 1.02 perfectly captures plots 1-4 on the right while still being highly zoomed in
    fW = PLANE_W * 1.02; 
    fH = fW / a;
  }
  
  orthoCamera.left = -fW / 2;
  orthoCamera.right = fW / 2;
  orthoCamera.top = fH / 2;
  orthoCamera.bottom = -fH / 2;
  orthoCamera.updateProjectionMatrix();
}

window.addEventListener('resize', handleResize);
handleResize();
requestAnimationFrame(handleResize);

function animate() {
  requestAnimationFrame(animate);
  controls.update();

  // ── Pinch/Twist Inertia: smooth glide-to-stop after finger release ──
  if (!pinchState) {
    // Apply remaining zoom momentum
    if (Math.abs(zoomMomentum) > 0.0001) {
      if (!is3D) {
        orthoCamera.zoom /= (1 + zoomMomentum);
        orthoCamera.zoom = Math.max(0.25, orthoCamera.zoom); // no upper cap
        orthoCamera.updateProjectionMatrix();
      } else {
        const dist = perspCamera.position.distanceTo(controls.target);
        const newDist = Math.max(controls.minDistance, Math.min(controls.maxDistance, dist * (1 + zoomMomentum)));
        const dir = perspCamera.position.clone().sub(controls.target).normalize();
        perspCamera.position.copy(controls.target).addScaledVector(dir, newDist);
      }
      zoomMomentum *= 0.92; // Decay
    }

    // Apply remaining rotation momentum
    if (Math.abs(rotateMomentum) > 0.0002) {
      const offset = activeCamera.position.clone().sub(controls.target);
      const spherical = new THREE.Spherical().setFromVector3(offset);
      // Flipped sign corresponds to touchmove match
      spherical.theta += rotateMomentum;
      offset.setFromSpherical(spherical);
      activeCamera.position.copy(controls.target).add(offset);
      activeCamera.lookAt(controls.target);
      rotateMomentum *= 0.92; // Decay
    }
  }

  // Process smooth color cascade fade sequence queue
  if (cascadeQueue.length > 0) {
    // Release 2 plots per frame — slower wave for a silky smooth feel
    inProgressFades.push(cascadeQueue.shift());
    if (cascadeQueue.length > 0) inProgressFades.push(cascadeQueue.shift());
  }

  // Actively lerp the currently fading objects toward their target opacity
  for (let i = inProgressFades.length - 1; i >= 0; i--) {
    const item = inProgressFades[i];
    
    // Guard against interpolating the physically selected plot to prevent visual clipping
    if (selectedPlotId === item.mesh.userData.plotId) {
      inProgressFades.splice(i, 1);
      continue;
    }

    const mat = item.mesh.material;
    const opacityDiff = item.target - mat.opacity;
    mat.opacity += opacityDiff * 0.08; // slower lerp for buttery smooth fade
    
    if (item.mesh.userData.targetColor) mat.color.lerp(item.mesh.userData.targetColor, 0.08);

    let cDist = 0;
    if (item.mesh.userData.targetColor) {
      cDist = Math.abs(mat.color.r - item.mesh.userData.targetColor.r) + 
              Math.abs(mat.color.g - item.mesh.userData.targetColor.g) + 
              Math.abs(mat.color.b - item.mesh.userData.targetColor.b);
    }

    // Snap to completion once incredibly close
    if (Math.abs(opacityDiff) < 0.01 && cDist < 0.001) {
      mat.opacity = item.target;
      if (item.mesh.userData.targetColor) mat.color.copy(item.mesh.userData.targetColor);
      inProgressFades.splice(i, 1);
    }
  }

  // Update Compass to track camera azimuth angle live
  const compassSvg = document.querySelector('#compass svg');
  if (compassSvg) {
    const azimuth = controls.getAzimuthalAngle();
    compassSvg.style.transform = `rotate(${azimuth}rad)`;
  }


  renderer.render(scene, activeCamera);
  labelRenderer.render(scene, activeCamera);
}

animate();

// Hide loader once initial textures and fonts are ready
requestAnimationFrame(() => {
  const loader = document.getElementById('preloader');
  if (loader) {
    loader.classList.add('fade-out');
    setTimeout(() => loader.style.display = 'none', 1000);
  }
});

console.log('Sri Lakshmi Anjaneya Gardens — Image-based viewer loaded:', Object.keys(plotData).length, 'plots');

// ════════════════════════════════════════════════════════
//  LIGHTBOX LOGIC
// ════════════════════════════════════════════════════════
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightbox-img');
const lightboxCloseBtn = document.getElementById('lightbox-close');
const lightboxPrevBtn = document.getElementById('lightbox-prev');
const lightboxNextBtn = document.getElementById('lightbox-next');
const lightboxOverlay = lightbox.querySelector('.lightbox-overlay');

let currentImageIndex = 0;
const galleryImages = Array.from(document.querySelectorAll('#gallery-grid img'));

// Preload the adjacent images in the background so there is zero lag when user clicks next
function preloadAdjacentImages() {
  const nextIdx = (currentImageIndex === galleryImages.length - 1) ? 0 : currentImageIndex + 1;
  const prevIdx = (currentImageIndex === 0) ? galleryImages.length - 1 : currentImageIndex - 1;
  
  const imgNext = new Image();
  imgNext.src = galleryImages[nextIdx].src;
  
  const imgPrev = new Image();
  imgPrev.src = galleryImages[prevIdx].src;
}

// Update the image with a buttery smooth fade transition
function updateLightboxImage(index) {
  if (index < 0 || index >= galleryImages.length) return;
  currentImageIndex = index;
  
  // Fade out current image
  lightboxImg.classList.remove('loaded');
  
  // Wait for fade out CSS animation, then swap src
  setTimeout(() => {
    lightboxImg.src = galleryImages[currentImageIndex].src;
    
    // When the new image is fully loaded into memory, fade it in
    lightboxImg.onload = () => {
      lightboxImg.classList.add('loaded');
      preloadAdjacentImages();
    };
  }, 250); // Matches CSS opacity transition
}

function openLightbox(index) {
  if (index < 0 || index >= galleryImages.length) return;
  lightbox.classList.remove('hidden');
  
  // Instantly load without fade-out delay since we are just opening
  currentImageIndex = index;
  lightboxImg.src = galleryImages[currentImageIndex].src;
  lightboxImg.onload = () => {
    lightboxImg.classList.add('loaded');
    preloadAdjacentImages();
  };
}

function closeLightbox() {
  lightbox.classList.add('hidden');
  lightboxImg.classList.remove('loaded');
  setTimeout(() => { if(lightbox.classList.contains('hidden')) lightboxImg.src = ''; }, 400);
}

function showPrevImage() {
  const newIdx = (currentImageIndex === 0) ? galleryImages.length - 1 : currentImageIndex - 1;
  updateLightboxImage(newIdx);
}

function showNextImage() {
  const newIdx = (currentImageIndex === galleryImages.length - 1) ? 0 : currentImageIndex + 1;
  updateLightboxImage(newIdx);
}

// Attach click events to all gallery images
galleryImages.forEach((img, index) => {
  img.addEventListener('click', () => openLightbox(index));
});

lightboxCloseBtn.addEventListener('click', closeLightbox);
lightboxOverlay.addEventListener('click', closeLightbox);
lightboxPrevBtn.addEventListener('click', showPrevImage);
lightboxNextBtn.addEventListener('click', showNextImage);

// Keyboard navigation
window.addEventListener('keydown', (e) => {
  if (lightbox.classList.contains('hidden')) return;
  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowLeft') showPrevImage();
  if (e.key === 'ArrowRight') showNextImage();
});
