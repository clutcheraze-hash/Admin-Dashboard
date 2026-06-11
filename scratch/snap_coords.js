const fs = require('fs');

const rawData = JSON.parse(fs.readFileSync('scratch/new_plots.json', 'utf8'));
const coords = rawData.coordinates;

const TOLERANCE = 0.0002;

// Extract all points
let pts = [];
for (const id in coords) {
  const c = coords[id];
  for(let i=0; i<c.length; i+=2) {
    pts.push({id, idx: i, x: c[i], y: c[i+1]});
  }
}

// Group by proximity
let groups = [];
for (let i = 0; i < pts.length; i++) {
  let p = pts[i];
  let foundGroup = null;
  for (let g of groups) {
    for (let member of g) {
      const dx = p.x - member.x;
      const dy = p.y - member.y;
      if (Math.sqrt(dx*dx + dy*dy) < TOLERANCE) {
        foundGroup = g;
        break;
      }
    }
    if (foundGroup) break;
  }
  if (foundGroup) {
    foundGroup.push(p);
  } else {
    groups.push([p]);
  }
}

// Average each group and assign back
for (let g of groups) {
  if (g.length > 1) {
    let sumX = 0, sumY = 0;
    for (let p of g) {
      sumX += p.x;
      sumY += p.y;
    }
    const avgX = Number((sumX / g.length).toFixed(5));
    const avgY = Number((sumY / g.length).toFixed(5));
    
    for (let p of g) {
      coords[p.id][p.idx] = avgX;
      coords[p.id][p.idx+1] = avgY;
    }
  }
}

const newCoordsStr = JSON.stringify(coords, null, 4).replace(/"/g, '"');

// Inject into engine.js
const engineCode = fs.readFileSync('src/app/engine.js', 'utf8');
const engineMatch = engineCode.match(/Object\.assign\(\s*manualCoordinates,\s*(\{[\s\S]*?\})\s*\);/);
if (engineMatch) {
    const newEngineCode = engineCode.replace(engineMatch[1], newCoordsStr);
    fs.writeFileSync('src/app/engine.js', newEngineCode);
    console.log("Snapping complete and written to engine.js!");
} else {
    console.error("Could not find manualCoordinates block in engine.js.");
}

// Inject into mapper.html
try {
    let mapper = fs.readFileSync('public/mapper.html', 'utf8');
    const mapperMatch = mapper.match(/let mappedData = (\{[\s\S]*?\});/);
    if (mapperMatch) {
        let md = eval('(' + mapperMatch[1] + ')');
        md.coordinates = coords;
        const newMdStr = JSON.stringify(md, null, 4);
        mapper = mapper.replace(mapperMatch[1], newMdStr);
        fs.writeFileSync('public/mapper.html', mapper);
        console.log("Updated mapper.html defaults.");
    }
} catch (e) {
    console.error("Failed to update mapper.html", e);
}
