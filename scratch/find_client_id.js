import fs from 'fs';
import path from 'path';

const searchDir = './';
const excludeDirs = ['node_modules', '.git', '.next', 'dist'];

function search(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      if (!excludeDirs.includes(file)) {
        search(fullPath);
      }
    } else {
      if (file.endsWith('.js') || file.endsWith('.json') || file.endsWith('.sql') || file.endsWith('.md')) {
        const content = fs.readFileSync(fullPath, 'utf8');
        if (content.includes('client_id')) {
          console.log(`Found 'client_id' in: ${fullPath}`);
        }
      }
    }
  }
}

search(searchDir);
