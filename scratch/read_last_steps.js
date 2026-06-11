import fs from 'fs';
import readline from 'readline';

async function search() {
  const fileStream = fs.createReadStream('C:/Users/clutc/.gemini/antigravity/brain/c245ba33-b216-4da5-9e18-82a714864590/.system_generated/logs/transcript.jsonl');

  const rl = readline.createInterface({
    input: fileStream,
    crlfDelay: Infinity
  });

  const steps = [];
  for await (const line of rl) {
    try {
      const obj = JSON.parse(line);
      steps.push(obj);
    } catch (e) {
      // Ignore
    }
  }
  
  console.log('Total steps in transcript:', steps.length);
  const lastSteps = steps.slice(-15);
  for (const step of lastSteps) {
    console.log(`Step ${step.step_index} (${step.source}): ${step.type} - ${step.status}`);
    if (step.type === 'USER_INPUT' || step.source === 'USER_EXPLICIT') {
      console.log('Content:', step.content);
    }
  }
}

search();
