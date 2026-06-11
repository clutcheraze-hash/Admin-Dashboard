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
        console.log(`--- Step ${obj.step_index} (${obj.created_at}) ---`);
        console.log(obj.content);
      }
    } catch (e) {
      // Ignore parse errors
    }
  }
}

search();
