const fs = require('fs');
const file = 'src/app/engine.js';
let code = fs.readFileSync(file, 'utf8');

const markerStart = "//  VECTOR-CRISP SCENE RENDERING";
const markerEnd = "//  SELECTION & INTERACTION";

const startIndex = code.indexOf(markerStart);
const endIndex = code.indexOf(markerEnd);

if (startIndex === -1 || endIndex === -1) {
  console.error("Markers not found!");
  process.exit(1);
}

// Find the line that actually contains the start marker
const startBlock = code.lastIndexOf("// ════════════════════════════════════════════════════════", startIndex);
const endBlock = code.lastIndexOf("// ════════════════════════════════════════════════════════", endIndex);

const replacement = `// ════════════════════════════════════════════════════════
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
  // Ultra-HD resolution: bumped to 12K for maximum crispness
  const CW = 12288;
  const CH = Math.round(CW * (PLANE_H / PLANE_W)); // maintain correct map aspect ratio

  const canvas = document.createElement('canvas');
  canvas.width = CW;
  canvas.height = CH;
  const ctx = canvas.getContext('2d');

  // Clear background instead of filling it, so the layout has no rectangular box
  ctx.clearRect(0, 0, CW, CH);

  // Fixes the weird jagged spikes / overlays on corners
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  function drawPolyPath(coords) {
    ctx.beginPath();
    for (let i = 0; i < coords.length; i += 2) {
      const cx = coords[i] * CW;
      const cy = coords[i + 1] * CH;
      if (i === 0) ctx.moveTo(cx, cy);
      else ctx.lineTo(cx, cy);
    }
    ctx.closePath();
  }

  // PASS 1: FILLS ONLY (Prevents adjacent plot fills from covering half of each other's borders)
  for (const id of Object.keys(manualCoordinates)) {
    const coords = manualCoordinates[id];
    if (!coords) continue;
    const lowerId = id.toLowerCase();
    const p = plotData[id];

    let fill = null;
    if ((p && p.category === 'road') || lowerId.includes('road')) fill = CANVAS_COLORS.road;
    else if (lowerId.includes('park') || lowerId.includes('garden')) fill = CANVAS_COLORS.garden;
    else if (lowerId.includes('common')) fill = CANVAS_COLORS.common;
    else if (lowerId.includes('entrance') || lowerId.includes('exit')) fill = CANVAS_COLORS.entrance;
    else if (/^\\d+$/.test(id)) fill = CANVAS_COLORS.plot;

    if (fill) {
      drawPolyPath(coords);
      ctx.fillStyle = fill;
      ctx.fill();
    }
  }

  // PASS 2: STROKES ONLY (Guarantees crisp borders perfectly overlaying all fills)
  for (const id of Object.keys(manualCoordinates)) {
    const coords = manualCoordinates[id];
    if (!coords) continue;
    const lowerId = id.toLowerCase();
    
    let stroke = null;
    let lineW = 0;

    if (/^\\d+$/.test(id)) {
      stroke = CANVAS_COLORS.border;
      lineW = 2.0 * (CW/8192); // Scale line width consistently with resolution
    } else if (lowerId.includes('park') || lowerId.includes('garden') || lowerId.includes('common') || lowerId.includes('entrance') || lowerId.includes('exit')) {
      stroke = CANVAS_COLORS.border;
      lineW = 3.0 * (CW/8192); 
    }

    if (stroke) {
      drawPolyPath(coords);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lineW * 2;
      ctx.stroke();
    }
  }

  // ── Draw road & zone labels ──
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  // Scale font size up to match 12K canvas
  ctx.font = \`bold \${Math.round(56 * (CW/8192))}px Inter, Arial, sans-serif\`;

  for (const id of Object.keys(manualCoordinates)) {
    const p = plotData[id];
    const coords = manualCoordinates[id];
    if (!p || !coords) continue;
    
    // Check if it's a road
    if (p.category !== 'road' && !id.toLowerCase().includes('road')) continue;
    // Skip numbered plots
    if (/^\\d+$/.test(id)) continue;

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

  return canvas;
}

document.fonts.ready.then(() => {
  const layoutCanvas = buildLayoutTexture();
  const layoutTex = new THREE.CanvasTexture(layoutCanvas);
  layoutTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  layoutTex.minFilter = THREE.LinearFilter;
  layoutTex.magFilter = THREE.LinearFilter;
  layoutTex.generateMipmaps = false; // Prevents blur at extreme zoom levels
  
  // Apply the High-Res Canvas texture to the ground plane!
  const groundGeo = new THREE.PlaneGeometry(PLANE_W, PLANE_H);
  const groundMat = new THREE.MeshBasicMaterial({ map: layoutTex, color: 0xffffff, side: THREE.DoubleSide });
  groundMesh = new THREE.Mesh(groundGeo, groundMat);
  groundMesh.rotation.x = -Math.PI / 2;
  groundMesh.position.set(0, -0.05, 0);
  groundMesh.renderOrder = 0;
  scene.add(groundMesh);

  // ── TEXTURE ATLAS: all plot numbers on ONE shared canvas ──
  const numberedIds = Object.keys(manualCoordinates).filter(id => /^\\d+$/.test(id));

  const CELL = 256; 
  const COLS = 16;  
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
  aCtx.font = \`700 \${Math.round(CELL * 0.52)}px Inter, Arial, sans-serif\`;
  aCtx.fillStyle = '#000000';

  const cellMap = {};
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
    if(!p) continue;
    const { col, row } = cellMap[id];

    const plotSizeX = p.plotW;
    const plotSizeY = p.plotH;
    
    const finalSize = Math.min(plotSizeX * 0.45, plotSizeY * 0.45, 5.5);
    
    const geo = new THREE.PlaneGeometry(finalSize, finalSize);
    
    const uv = geo.attributes.uv;
    const u0 = col / COLS;
    const u1 = (col + 1) / COLS;
    const v0 = 1 - (row + 1) / ROWS;
    const v1 = 1 - row / ROWS;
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
    scene.add(labelMesh);
    plotLabelMeshMap[id] = labelMesh;
  }
});

// ── Invisible Plot Meshes (for hit detection only) ──
const plotMeshes = [];
const plotMeshMap = {};
const plotLabelMap = {};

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

  const isNumbered = /^\\d+$/.test(p.id);
  const mat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.0, // Invisible hitboxes
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(p.x, 0, p.z);
  mesh.renderOrder = 1;
  mesh.userData = { plotId: p.id, isNumbered };
  scene.add(mesh);
  plotMeshes.push(mesh);
  plotMeshMap[p.id] = mesh;
  plotLabelMap[p.id] = { element: { style: {} } };
}

`;

const newCode = code.substring(0, startBlock) + replacement + code.substring(endBlock);
fs.writeFileSync(file, newCode);
console.log("Reverted successfully!");
