const fs = require('fs');
const file = 'src/app/engine.js';
let code = fs.readFileSync(file, 'utf8');

const markerStart = "//  HIGH-RES CANVAS LAYOUT TEXTURE";
const markerEnd = "//  SELECTION & INTERACTION";

const startIndex = code.indexOf(markerStart);
const endIndex = code.indexOf(markerEnd);

if (startIndex === -1 || endIndex === -1) {
  console.error("Markers not found!");
  process.exit(1);
}

// Find the line that actually contains the start marker (search backwards for the previous comment block start)
const startBlock = code.lastIndexOf("// ════════════════════════════════════════════════════════", startIndex);
const endBlock = code.lastIndexOf("// ════════════════════════════════════════════════════════", endIndex);

const replacement = `// ════════════════════════════════════════════════════════
//  VECTOR-CRISP SCENE RENDERING
// ════════════════════════════════════════════════════════

scene.background = new THREE.Color('#9c978b'); // warm earthy grey ground

const CANVAS_COLORS = {
  ground: 0x9c978b,
  road: 0x4a4845,
  plot: 0xe8e0c8,
  garden: 0x5f8c3a,
  common: 0x8b7a56,
  entrance: 0x5ba8d4,
  border: 0x1a1a1a,
};

const plotMeshes = [];
const plotMeshMap = {};
const plotLabelMap = {};

// We use THREE.EdgesGeometry per-mesh to guarantee perfectly straight, 
// ultra-crisp 1-pixel lines regardless of project scale or zoom level.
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
  const lowerId = p.id.toLowerCase();
  
  let fillColor = CANVAS_COLORS.plot;
  if (!isNumbered) {
    if (lowerId.includes('road') || lowerId.includes('meter')) fillColor = CANVAS_COLORS.road;
    else if (lowerId.includes('park') || lowerId.includes('garden')) fillColor = CANVAS_COLORS.garden;
    else if (lowerId.includes('common')) fillColor = CANVAS_COLORS.common;
    else if (lowerId.includes('entrance') || lowerId.includes('exit')) fillColor = CANVAS_COLORS.entrance;
    else fillColor = CANVAS_COLORS.garden; // fallback
  }

  // Opaque colored mesh for every entity prevents any background gaps
  const mat = new THREE.MeshBasicMaterial({
    color: fillColor,
    side: THREE.DoubleSide,
    depthWrite: true,
    depthTest: true,
    polygonOffset: true,
    polygonOffsetFactor: 1, // push fills slightly back to prevent z-fighting with edges
    polygonOffsetUnits: 1,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(p.x, 0, p.z);
  mesh.renderOrder = 1;
  mesh.userData = { plotId: p.id, baseColor: fillColor, isNumbered };
  scene.add(mesh);
  plotMeshes.push(mesh);
  plotMeshMap[p.id] = mesh;
  plotLabelMap[p.id] = { element: { style: {} } };

  // Vector Edge lines (Crisp at infinite zoom)
  const edgesGeo = new THREE.EdgesGeometry(geo);
  const lineMat = new THREE.LineBasicMaterial({ color: CANVAS_COLORS.border });
  const lineMesh = new THREE.LineSegments(edgesGeo, lineMat);
  lineMesh.rotation.x = -Math.PI / 2;
  // Offset by tiny amount in Y to prevent any seam Z-fighting
  lineMesh.position.set(p.x, 0.02, p.z);
  lineMesh.renderOrder = 2; // draw over fills
  scene.add(lineMesh);
}

document.fonts.ready.then(() => {
  // ── TEXTURE ATLAS: all text labels on ONE shared canvas ──
  const idsToLabel = Object.keys(manualCoordinates);
  const CELL = 256;
  const COLS = 16;
  const ROWS = Math.ceil(idsToLabel.length / COLS);
  const atlasW = COLS * CELL;
  const atlasH = ROWS * CELL;

  const atlasCanvas = document.createElement('canvas');
  atlasCanvas.width = atlasW;
  atlasCanvas.height = atlasH;
  const aCtx = atlasCanvas.getContext('2d');
  aCtx.clearRect(0, 0, atlasW, atlasH);
  aCtx.textAlign = 'center';
  aCtx.textBaseline = 'middle';
  aCtx.fillStyle = '#000000';

  const cellMap = {};
  idsToLabel.forEach((id, i) => {
    const col = i % COLS;
    const row = Math.floor(i / COLS);
    cellMap[id] = { col, row };
    const cx = col * CELL + CELL / 2;
    const cy = row * CELL + CELL / 2;
    
    const isNumbered = /^\\d+$/.test(id);
    const p = plotData[id];
    
    if (isNumbered) {
      aCtx.font = \`700 \${Math.round(CELL * 0.52)}px Inter, Arial, sans-serif\`;
      aCtx.fillStyle = '#000000';
      aCtx.fillText(String(parseInt(id)), cx, cy);
    } else if (p && p.category === 'road' || id.toLowerCase().includes('road') || id.toLowerCase().includes('garden') || id.toLowerCase().includes('park') || id.toLowerCase().includes('common') || id.toLowerCase().includes('entrance') || id.toLowerCase().includes('area')) {
      aCtx.font = \`800 \${Math.round(CELL * 0.15)}px Inter, Arial, sans-serif\`;
      aCtx.fillStyle = 'rgba(255,255,255,0.95)';
      
      let text = p ? (p.displayName || p.id) : id;
      
      // Rotate roads 90 degrees if they are generic roads, but not "18 Meter Road"
      aCtx.save();
      aCtx.translate(cx, cy);
      if (text.toLowerCase().includes('road') && text !== '18 Meter Road') {
        aCtx.rotate(-Math.PI / 2);
      }
      
      aCtx.fillText(text, 0, 0);
      aCtx.restore();
    }
  });

  const atlasTex = new THREE.CanvasTexture(atlasCanvas);
  atlasTex.minFilter = THREE.LinearFilter;
  atlasTex.magFilter = THREE.LinearFilter;
  atlasTex.generateMipmaps = false;

  for (const id of idsToLabel) {
    const p = plotData[id];
    if (!p) continue;
    
    const isNumbered = /^\\d+$/.test(id);
    const lowerId = id.toLowerCase();
    const isLabelable = isNumbered || lowerId.includes('road') || lowerId.includes('garden') || lowerId.includes('park') || lowerId.includes('common') || lowerId.includes('entrance') || lowerId.includes('area');
    if (!isLabelable) continue;

    const { col, row } = cellMap[id];

    let finalSizeX, finalSizeY;
    if (isNumbered) {
      const size = Math.min(p.plotW * 0.45, p.plotH * 0.45, 5.5);
      finalSizeX = size;
      finalSizeY = size;
    } else {
      // Roads/Gardens can have much larger text
      const maxDim = Math.max(p.plotW, p.plotH);
      const minDim = Math.min(p.plotW, p.plotH);
      
      const size = Math.min(minDim * 0.8, maxDim * 0.4, 20.0);
      finalSizeX = size;
      finalSizeY = size;
    }
    
    const geo = new THREE.PlaneGeometry(finalSizeX, finalSizeY);
    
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
    
    if (isNumbered) {
      plotLabelMeshMap[id] = labelMesh;
    }
  }
});

`;

const newCode = code.substring(0, startBlock) + replacement + code.substring(endBlock);
fs.writeFileSync(file, newCode);
console.log("Replaced successfully!");
