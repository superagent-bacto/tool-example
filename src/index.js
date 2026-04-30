import fs from 'fs';
import path from 'path';
import readline from 'readline';

const DATA_DIR = '/data';

async function readStdin() {
  return new Promise((resolve, reject) => {
    const rl = readline.createInterface({ input: process.stdin });
    let raw = '';
    rl.on('line', (line) => (raw += line));
    rl.on('close', () => {
      try {
        resolve(JSON.parse(raw || '{}'));
      } catch (e) {
        reject(new Error(`Invalid JSON on stdin: ${e.message}`));
      }
    });
  });
}

async function run() {
  const input = await readStdin();
  const { action = 'default', params = {} } = input;

  // Ensure data dir exists
  fs.mkdirSync(DATA_DIR, { recursive: true });

  if (action === 'createFiles') {
    const count = params.count ?? 3;
    const created = [];

    for (let i = 1; i <= count; i++) {
      const filename = `test-file-${i}.json`;
      const filepath = path.join(DATA_DIR, filename);
      const content = {
        createdAt: new Date().toISOString(),
        index: i,
        secret_present: !!process.env.EXAMPLE_SECRET,
        params,
      };
      fs.writeFileSync(filepath, JSON.stringify(content, null, 2));
      created.push(filename);
    }

    console.log(
      `Created ${created.length} test file(s): ${created.join(', ')}. ` +
      `Secret injected: ${!!process.env.EXAMPLE_SECRET}.`
    );
    process.exit(0);
  }

  if (action === 'listFiles') {
    const files = fs.existsSync(DATA_DIR)
      ? fs.readdirSync(DATA_DIR)
      : [];
    console.log(
      `Found ${files.length} file(s) in /data: ${files.join(', ') || '(none)'}.`
    );
    process.exit(0);
  }

  process.stderr.write(`Unknown action: "${action}". Supported: createFiles, listFiles\n`);
  process.exit(1);
}

run().catch((err) => {
  process.stderr.write(`Fatal error: ${err.message}\n`);
  process.exit(1);
});
