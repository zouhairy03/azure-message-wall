const { app } = require('@azure/functions');

// This defines an HTTP-triggered Azure Function.
// When someone visits the URL, this code runs in the cloud — no server to manage.
app.http('hello', {
  methods: ['GET'],
  authLevel: 'anonymous', // anyone can call it (no key needed)
  handler: async (request, context) => {
    const name = request.query.get('name') || 'world';
    context.log(`Hello function was called with name="${name}"`);

    return {
      status: 200,
      jsonBody: {
        message: `Hello, ${name}! This response came from an Azure Function.`,
        time: new Date().toISOString()
      }
    };
  }
});
