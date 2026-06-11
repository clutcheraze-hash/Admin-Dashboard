const fs = require('fs');
const gvk = fs.readFileSync('public/blueprint.svg', 'utf8');
const old = fs.readFileSync('public/blueprint_old.svg', 'utf8');

const getStrokeWidths = (svg) => {
  const matches = [...svg.matchAll(/stroke-width=\"([^\"]+)\"/g)].map(m => parseFloat(m[1]));
  return {
    min: Math.min(...matches),
    max: Math.max(...matches),
    avg: matches.reduce((a, b) => a + b, 0) / matches.length
  };
};

console.log('GVK Enclave strokes:', getStrokeWidths(gvk));
console.log('Sri Lakshmi strokes:', getStrokeWidths(old));
