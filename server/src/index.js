import express from 'express';
import { createServer } from 'node:http';
import { connectToSocket } from './controller.js/socketManager.js';

const app = express();
const server = createServer(app);

connectToSocket(server);


server.listen(5000, () => {
  console.log('server running at http://localhost:5000');
});