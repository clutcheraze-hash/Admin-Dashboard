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
      if (obj.step_index >= 6810 && obj.step_index <= 6850) {
        console.log(`--- Step ${obj.step_index} (${obj.source}) ---`);
        console.log('Type:', obj.type);
        if (obj.content) console.log('Content (first 500 chars):', obj.content.slice(0, 500));
        if (obj.tool_calls) console.log('Tool calls:', JSON.stringify(obj.tool_calls, null, 2));
      }
    } catch (e) {
      // Ignore
    }
  }
}

search();
