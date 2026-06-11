import fs from 'fs';
import path from 'path';

function scanDir(dir, fileList = []) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    if (file === 'node_modules' || file === '.git' || file === '.next') continue;
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      scanDir(fullPath, fileList);
    } else {
      fileList.push({ path: fullPath, mtime: stat.mtime });
    }
  }
  return fileList;
}

const list1 = scanDir('C:/Users/clutc/OneDrive/Documents/Shri Lakshmi Garden CC');
const list2 = scanDir('C:/Users/clutc/OneDrive/Documents/real-estate-saas');

const allFiles = [...list1, ...list2];
allFiles.sort((a, b) => b.mtime - a.mtime);

console.log('Top 30 recently modified files:');
for (const file of allFiles.slice(0, 30)) {
  console.log(`${file.mtime.toISOString()} - ${file.path}`);
}
