const fs = require('fs');
let svg = fs.readFileSync('public/blueprint.svg', 'utf8');
const strokes = new Set();
const fills = new Set();

const strokeRegex = /stroke="([^"]+)"/g;
let match;
while ((match = strokeRegex.exec(svg)) !== null) strokes.add(match[1]);

const fillRegex = /fill="([^"]+)"/g;
while ((match = fillRegex.exec(svg)) !== null) fills.add(match[1]);

console.log('Strokes:', [...strokes]);
console.log('Fills:', [...fills]);
