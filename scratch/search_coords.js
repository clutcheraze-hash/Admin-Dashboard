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
      if (obj.source === 'USER_EXPLICIT' || obj.type === 'USER_INPUT') {
        const text = obj.content || '';
        // Look for arrays of numbers or coordinates
        if (text.includes('[') && (text.match(/0\.\d+/g) || []).length > 10) {
          console.log(`--- Found coordinates in Step ${obj.step_index} (${obj.created_at}) ---`);
          console.log(text.slice(0, 1000));
          console.log('\n=========================================\n');
        }
      }
    } catch (e) {
      // Ignore
    }
  }
}

search();
