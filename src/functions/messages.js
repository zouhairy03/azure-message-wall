const { app } = require('@azure/functions');
const fs = require('fs/promises');
const path = require('path');

// Where we save the messages — a simple JSON file in a writable folder.
// On Azure, the app's own folder is read-only, but /home is a writable,
// persistent disk (HOME=/home there). On your Mac, HOME is your user folder.
// Same code, correct writable spot in both places.
const DATA_DIR = path.join(process.env.HOME || process.cwd(), 'wall-data');
const DATA_FILE = path.join(DATA_DIR, 'messages.json');

async function readMessages() {
  try {
    const raw = await fs.readFile(DATA_FILE, 'utf8');
    return JSON.parse(raw);
  } catch {
    return []; // no file yet → no messages yet
  }
}

async function writeMessages(messages) {
  await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(messages, null, 2));
}

// GET /api/messages → return all saved messages (newest first)
app.http('getMessages', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'messages',
  handler: async () => {
    const messages = await readMessages();
    return { jsonBody: messages.slice().reverse() };
  }
});

// POST /api/messages → save a new message
app.http('addMessage', {
  methods: ['POST'],
  authLevel: 'anonymous',
  route: 'messages',
  handler: async (request) => {
    const body = await request.json().catch(() => ({}));
    const name = (body.name || 'Anonymous').toString().slice(0, 40);
    const text = (body.text || '').toString().slice(0, 280);

    if (!text.trim()) {
      return { status: 400, jsonBody: { error: 'Message text is required.' } };
    }

    const messages = await readMessages();
    messages.push({ name, text, time: new Date().toISOString() });
    await writeMessages(messages);

    return { status: 201, jsonBody: { ok: true } };
  }
});
