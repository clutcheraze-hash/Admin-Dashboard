const fs = require('fs');
let code = fs.readFileSync('src/app/engine.js', 'utf8');

// Inject parsing theme_config right after project fetching
const themeInjection = `
  let themeConfig = {};
  if (project?.theme_config) {
    try {
      themeConfig = typeof project.theme_config === 'string' ? JSON.parse(project.theme_config) : project.theme_config;
    } catch(e) {}
  }
  
  // Apply theme color dynamically via CSS variables
  if (themeConfig.theme_color) {
    document.documentElement.style.setProperty('--brand-color', themeConfig.theme_color);
    document.documentElement.style.setProperty('--accent-color', themeConfig.theme_color);
  }
`;

if (!code.includes('themeConfig = {}')) {
  code = code.replace(
    /if \(project\?\.id\) \{/g,
    themeInjection + '\n  if (project?.id) {'
  );
}

// Inject font size multiplier into createEdgeLabel
code = code.replace(
  /const fontSize = Math\.max\(0\.3, length \* 0\.12\);/g,
  `const fontSize = Math.max(0.3, length * 0.12) * (themeConfig?.font_size_multiplier || 1.0);`
);

// Inject plot boundary finishing
code = code.replace(
  /const lineMaterial = new LineMaterial\(\{\s*color: 0xffffff,\s*linewidth: 2,\s*resolution: new THREE\.Vector2\(window\.innerWidth \|\| 1920, window\.innerHeight \|\| 1080\)\s*\}\);/g,
  `const lineMaterial = new LineMaterial({
    color: themeConfig?.finishing_type === 'premium' ? (themeConfig.theme_color || '#ffffff') : 0xffffff,
    linewidth: themeConfig?.finishing_type === 'premium' ? 4 : 2,
    transparent: true,
    opacity: themeConfig?.finishing_type === 'premium' ? 0.8 : 1.0,
    resolution: new THREE.Vector2(window.innerWidth || 1920, window.innerHeight || 1080)
  });`
);

fs.writeFileSync('src/app/engine.js', code);
console.log('engine.js patched successfully for theme configurations.');
