const fs = require('fs');
let code = fs.readFileSync('src/app/engine.js', 'utf8');

const targetStr = `const slug = pathSegments[pathSegments.length - 1] || 'sri-lakshmi';`;
const index = code.indexOf(targetStr);

const before = code.slice(0, index + targetStr.length);
const after = code.slice(code.indexOf('window.PLOT_IDS = fetchedPlotIds;'));

const injectStr = `
const { data: project, error: projError } = await supabase
  .from('projects')
  .select('*')
  .eq('slug', slug)
  .single();

if (projError) console.error("Error fetching project:", projError);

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
        img.src = \`\${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/project_media/\${project.id}/\${f.name}\`;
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
`;

fs.writeFileSync('src/app/engine.js', before + '\n' + injectStr + '\n' + after);
console.log('Fixed engine.js fetching block.');
