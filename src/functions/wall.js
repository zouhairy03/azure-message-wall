const { app } = require('@azure/functions');

// GET /api/wall → serves the web page (the actual UI people see in the browser).
const PAGE = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Message Wall</title>
<style>
  body { font-family: system-ui, sans-serif; max-width: 640px; margin: 40px auto; padding: 0 16px; color: #1b1b1f; background: #fafafa; }
  h1 { margin-bottom: 4px; }
  .sub { color: #666; margin-top: 0; }
  form { display: grid; gap: 8px; background: #fff; padding: 16px; border: 1px solid #e3e3e8; border-radius: 12px; }
  input, textarea { font: inherit; padding: 10px; border: 1px solid #ccc; border-radius: 8px; }
  button { font: inherit; font-weight: 600; padding: 10px; border: 0; border-radius: 8px; background: #0078d4; color: #fff; cursor: pointer; }
  button:hover { background: #006cbe; }
  .msg { background: #fff; border: 1px solid #e3e3e8; border-radius: 12px; padding: 12px 16px; margin: 10px 0; }
  .msg .who { font-weight: 600; }
  .msg .when { color: #999; font-size: 12px; }
  .empty { color: #999; }
</style>
</head>
<body>
  <h1>Message Wall</h1>
  <p class="sub">Leave a message — it gets saved on Azure.</p>

  <form id="form">
    <input id="name" placeholder="Your name" maxlength="40">
    <textarea id="text" placeholder="Say something..." maxlength="280" rows="3" required></textarea>
    <button type="submit">Post message</button>
  </form>

  <div id="list"></div>

<script>
  const list = document.getElementById('list');

  async function load() {
    const res = await fetch('/api/messages');
    const messages = await res.json();
    if (messages.length === 0) {
      list.innerHTML = '<p class="empty">No messages yet. Be the first!</p>';
      return;
    }
    list.innerHTML = messages.map(m =>
      '<div class="msg"><div class="who">' + escape(m.name) + '</div>' +
      '<div>' + escape(m.text) + '</div>' +
      '<div class="when">' + new Date(m.time).toLocaleString() + '</div></div>'
    ).join('');
  }

  function escape(s) {
    return String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  }

  document.getElementById('form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('name').value;
    const text = document.getElementById('text').value;
    await fetch('/api/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, text })
    });
    document.getElementById('text').value = '';
    load();
  });

  load();
</script>
</body>
</html>`;

app.http('wall', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'wall',
  handler: async () => ({
    status: 200,
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
    body: PAGE
  })
});
