const fs = require('fs');
const content = fs.readFileSync('src/app/engine.js', 'utf8');

const areasMatch = content.match(/const PLOT_AREAS = (\{[\s\S]*?\});/);
let areas = {};
if (areasMatch) areas = eval('(' + areasMatch[1] + ')');

const dimsMatch = content.match(/const PLOT_DIMENSIONS = (\{[\s\S]*?\});/);
let dims = {};
if (dimsMatch) dims = eval('(' + dimsMatch[1] + ')');

let sql = '';
for (const id in areas) {
  const sqft = areas[id].sqft;
  const sqm = areas[id].sqm;
  const dim = dims[id] ? JSON.stringify(dims[id]) : 'null';
  
  sql += `UPDATE public.plots SET area_sqft = ${sqft}, area_sqm = ${sqm}, edge_dimensions_json = '${dim}' WHERE plot_number = '${id}' AND project_id = (SELECT id FROM projects WHERE slug = 'sri-lakshmi');\n`;
}

fs.appendFileSync('C:/Users/clutc/.gemini/antigravity/brain/c245ba33-b216-4da5-9e18-82a714864590/scratch/phase4_db_upgrade.sql', '\n\n-- 4. Inject existing Sri Lakshmi hardcoded measurements\n' + sql);
console.log('SQL generated successfully.');
