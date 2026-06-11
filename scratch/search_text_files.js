import fs from 'fs';
import path from 'path';

function searchFile(filePath, query) {
  const ext = path.extname(filePath).toLowerCase();
  const allowedExts = ['.js', '.json', '.html', '.md', '.txt', '.css'];
  if (!allowedExts.includes(ext)) return;

  try {
    const content = fs.readFileSync(filePath, 'utf8');
    if (content.toLowerCase().includes(query.toLowerCase())) {
      console.log(`Found "${query}" in: ${filePath}`);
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
    if (file === 'node_modules' || file === '.git' || file === '.next' || file === 'dist') continue;
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      scanDir(fullPath, query);
    } else {
      searchFile(fullPath, query);
    }
  }
}

console.log('Searching for "GVK Enclave"...');
scanDir('C:/Users/clutc/OneDrive/Documents/Shri Lakshmi Garden CC', 'GVK Enclave');
scanDir('C:/Users/clutc/OneDrive/Documents/real-estate-saas', 'GVK Enclave');

console.log('Searching for "GVK"...');
scanDir('C:/Users/clutc/OneDrive/Documents/Shri Lakshmi Garden CC', 'GVK');
scanDir('C:/Users/clutc/OneDrive/Documents/real-estate-saas', 'GVK');

console.log('Done searching.');
