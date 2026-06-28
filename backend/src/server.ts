import http from 'http';
import { Server } from 'socket.io';
import dotenv from 'dotenv';
import { app, corsOptions } from './app';
import { connectDB } from './config/db';
import { setupSockets } from './sockets';
import { seedDatabase } from './config/seed';

dotenv.config();

const server = http.createServer(app);

// Setup Sockets
const io = new Server(server, {
  cors: corsOptions,
});
setupSockets(io);

// Start server
const PORT = process.env.PORT || 5000;

async function start() {
  await connectDB();
  await seedDatabase();
  
  server.listen(PORT, () => {
    console.log(`✨ EverAfter AI Server listening on http://localhost:${PORT}`);
  });
}

start();
