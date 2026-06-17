const fs = require('fs');
let code = fs.readFileSync('src/app/engine.js', 'utf8');

const regex = /\/\/ Rotate vertical roads 90A.*?ctx\.restore\(\);/s;

const replacement = `// Rotate vertical roads 90
    const isHorizontal = ['18 Meter Road', 'Middle Long Road', 'Road 1-114', 'Park T-L', 'Park T-R'].includes(id);
    if (!isHorizontal && id !== 'Entrance') {
      ctx.translate(cx3, cy3);
      ctx.rotate(-Math.PI / 2);
      ctx.fillText(labelText, 0, 0);
    } else {
      if (id === 'Entrance') {
        // Position ENTRY vertically to the right of the blue entrance area
        ctx.translate(maxX + (45 * (CW/8192)), cy3); 
        ctx.rotate(-Math.PI / 2); // Read from bottom to top
        ctx.fillStyle = '#cccccc'; // light grey text matching new screenshot
        ctx.fillText(labelText, 0, 0);
      } else {
        ctx.fillText(labelText, cx3, cy3);
      }
    }
    ctx.restore();`;

// The old text had a weird character: "Rotate vertical roads 90A\ufffd" or something similar.
// We will just replace from "    // Rotate vertical roads" up to "    ctx.restore();"
const regex2 = /    \/\/ Rotate vertical roads 90.*?    ctx\.restore\(\);/s;

code = code.replace(regex2, replacement);
fs.writeFileSync('src/app/engine.js', code);
console.log("Replaced!");
