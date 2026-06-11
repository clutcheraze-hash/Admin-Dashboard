import fs from 'fs';
import readline from 'readline';

async function search() {
  const fileStream = fs.createReadStream('C:/Users/clutc/.gemini/antigravity/brain/c245ba33-b216-4da5-9e18-82a714864590/.system_generated/logs/transcript.jsonl');

  const rl = readline.createInterface({
    input: fileStream,
    crlfDelay: Infinity
  });

  for await (const line of rl) {
    try {
      const obj = JSON.parse(line);
      if (obj.content && obj.content.includes('0.31559')) {
        console.log(`--- Step ${obj.step_index} (${obj.source}) ---`);
        console.log('Type:', obj.type);
        console.log('Content snippet:', obj.content.slice(obj.content.indexOf('0.31559') - 50, obj.content.indexOf('0.31559') + 150));
      }
    } catch (e) {
      // Ignore
    }
  }
}

search();
