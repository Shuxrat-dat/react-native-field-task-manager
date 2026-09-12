const jsonServer = require('json-server');
const path = require('path');

const server = jsonServer.create();
const router = jsonServer.router(path.join(__dirname, 'db.json'));
const middlewares = jsonServer.defaults({
  logger: true,
});

const PORT = process.env.PORT || 3000;

server.use(middlewares);
server.use(jsonServer.bodyParser);

// Health check endpoint
server.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Custom logger middleware for debugging sync
server.use((req, res, next) => {
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
    console.log(`[MockServer] ${req.method} ${req.url} - Payload:`, JSON.stringify(req.body));
  }
  next();
});

server.use(router);

server.listen(PORT, '0.0.0.0', () => {
  console.log(`=============================================`);
  console.log(`🚀 Mock REST API Server running on port ${PORT}`);
  console.log(`- Local Access:     http://localhost:${PORT}/tasks`);
  console.log(`- Android Emulator: http://10.0.2.2:${PORT}/tasks`);
  console.log(`- Health Check:     http://localhost:${PORT}/health`);
  console.log(`=============================================`);
});
