const fs = require('fs');
const svg = fs.readFileSync('C:/Users/clutc/OneDrive/Documents/Shri Lakshmi Garden CC/blueprint.svg', 'utf8');

const pathRegex = /<path[^>]*>/g;
const polygonRegex = /<polygon[^>]*>/g;
const textRegex = /<text[^>]*>.*?<\/text>/g;

const paths = svg.match(pathRegex) || [];
const polygons = svg.match(polygonRegex) || [];
const texts = svg.match(textRegex) || [];

console.log(`Found ${paths.length} paths, ${polygons.length} polygons, ${texts.length} text elements.`);

// Sample some elements with ids or classes to see if they correspond to plots
const idMatch = svg.match(/<[^>]+id="([^"]+)"[^>]*>/g) || [];
console.log(`Elements with id:`, idMatch.slice(0, 10));
