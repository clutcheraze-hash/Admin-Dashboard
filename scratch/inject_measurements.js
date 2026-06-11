const fs = require('fs');

const csv = fs.readFileSync('scratch/measurements.csv', 'utf8');
const lines = csv.split(/\r?\n/).filter(line => line.trim() !== '');

const dimensions = {};
const areas = {};

for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  if (line.includes(',') && !line.includes('Note:') && !line.includes('Left Side') && !line.startsWith(',')) {
    const parts = line.split(',');
    if (parts.length >= 5) {
      const plotNo = parts[0].trim();
      const left = parseFloat(parts[1]);
      const right = parseFloat(parts[2]);
      const top = parseFloat(parts[3]);
      const bottom = parseFloat(parts[4]);

      if (!isNaN(left) && !isNaN(right) && !isNaN(top) && !isNaN(bottom)) {
        dimensions[plotNo] = { left, right, top, bottom };
        
        // Calculate Area
        const avgHeight = (left + right) / 2;
        const avgWidth = (top + bottom) / 2;
        const areaSqm = +(avgHeight * avgWidth).toFixed(2);
        const areaSqft = +(areaSqm * 10.7639).toFixed(2);
        
        areas[plotNo] = { sqft: areaSqft, sqm: areaSqm };
      }
    }
  }
}

const engineJs = fs.readFileSync('src/app/engine.js', 'utf8');
const dimensionsStr = JSON.stringify(dimensions, null, 2);
const areasStr = JSON.stringify(areas, null, 2);

const replacement = `let PLOT_AREAS = ${areasStr};\n  let PLOT_DIMENSIONS = ${dimensionsStr};`;

// Replace in engine.js
const regex = /let PLOT_AREAS = \{\};\s*let PLOT_DIMENSIONS = \{\};/g;

if (regex.test(engineJs)) {
  const newEngineJs = engineJs.replace(regex, replacement);
  fs.writeFileSync('src/app/engine.js', newEngineJs);
  console.log('Successfully injected PLOT_AREAS and PLOT_DIMENSIONS.');
} else {
  console.log('Regex match failed. Target lines not found.');
}
