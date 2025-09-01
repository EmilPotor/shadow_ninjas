const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

let gameState = {
  board: Array(5).fill().map(() => Array(5).fill('empty')),
  players: {}
};

io.on('connection', (socket) => {
  console.log(`Player connected: ${socket.id}`);

  socket.on('join', (role) => {
    if (role === 'ninja' || role === 'samurai') {
      gameState.players[socket.id] = { role, x: -1, y: -1 };
      socket.emit('role-assigned', role);
      io.emit('update-state', gameState);
    }
  });

  socket.on('move', ({ x, y, role }) => {
    if (role === 'ninja' || role === 'samurai') {
      // Clear previous position
      Object.values(gameState.players).forEach(player => {
        if (player.x >= 0 && player.y >= 0) {
          gameState.board[player.y][player.x] = 'empty';
        }
      });
      // Update new position
      gameState.players[socket.id] = { role, x, y };
      gameState.board[y][x] = role;
      io.emit('update-state', gameState);
    }
  });

  socket.on('disconnect', () => {
    delete gameState.players[socket.id];
    io.emit('update-state', gameState);
  });
});

server.listen(3000, () => console.log('Server running on port 3000'));