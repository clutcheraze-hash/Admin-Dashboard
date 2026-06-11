import fs from 'fs';

function checkSvg(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  const widthMatch = content.match(/width="([^"]+)"/);
  const heightMatch = content.match(/height="([^"]+)"/);
  const viewBoxMatch = content.match(/viewBox="([^"]+)"/);
  
  console.log(`--- ${filePath} ---`);
  console.log('width:', widthMatch ? widthMatch[1] : 'not found');
  console.log('height:', heightMatch ? heightMatch[1] : 'not found');
  console.log('viewBox:', viewBoxMatch ? viewBoxMatch[1] : 'not found');
}

checkSvg('public/blueprint.svg');
checkSvg('public/blueprint_old.svg');
