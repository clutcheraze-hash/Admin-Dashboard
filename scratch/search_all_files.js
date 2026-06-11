import fs from 'fs';
import path from 'path';

function searchFile(filePath, query) {
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    if (content.toLowerCase().includes(query.toLowerCase())) {
      console.log(`Found "${query}" in: ${filePath}`);
      // Print context
      const idx = content.toLowerCase().indexOf(query.toLowerCase());
      console.log(content.slice(Math.max(0, idx - 100), Math.min(content.length, idx + 200)));
      console.log('\n----------------------------------------\n');
    }
  } catch (e) {
    // Ignore
  }
}

function scanDir(dir, query) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    if (file === 'node_modules' || file === '.git' || file === '.next') continue;
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      scanDir(fullPath, query);
    } else {
      searchFile(fullPath, query);
    }
  }
}

scanDir('C:/Users/clutc/OneDrive/Documents/Shri Lakshmi Garden CC', 'GVK');
scanDir('C:/Users/clutc/OneDrive/Documents/real-estate-saas', 'GVK');

scanDir('C:/Users/clutc/OneDrive/Documents/Shri Lakshmi Garden CC', 'manualCoordinates');
scanDir('C:/Users/clutc/OneDrive/Documents/real-estate-saas', 'manualCoordinates');
