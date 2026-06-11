import fs from 'fs';

function readFile(path) {
  try {
    const bytes = fs.readFileSync(path);
    console.log(`--- ${path} ---`);
    let content = bytes.toString('utf16le');
    if (content.includes('\u0000') || content.length < 5) {
      content = bytes.toString('utf8');
    }
    console.log(content.slice(0, 1000));
  } catch (e) {
    console.error(e);
  }
}

readFile('C:/Users/clutc/OneDrive/Documents/Shri Lakshmi Garden CC/hc_result.txt');
