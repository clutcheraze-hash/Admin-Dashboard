const fs = require('fs');

let svg = fs.readFileSync('public/blueprint.svg', 'utf8');

// Replace black strokes with cream color
svg = svg.replace(/stroke="#000"/g, 'stroke="#c1b59a"');
// Replace white fills with none (so dark background shows through)
svg = svg.replace(/fill="#fff"/g, 'fill="none"');
// Or maybe RGB(45,45,45) which is a dark grey? Let's leave it or replace it.
// svg = svg.replace(/fill="RGB\(45,45,45\)"/g, 'fill="none"');

fs.writeFileSync('public/blueprint.svg', svg);
console.log('blueprint.svg updated successfully!');
