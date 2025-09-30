import { createServer } from 'node:http';

import { Server } from "socket.io";

import express from 'express';
// import { createServer } from 'node:http';

const app = express();
const server = createServer(app);
const io = new Server(server,{
    cors:{

        origin:'*',
    }
});


let onlineUsers = {};

io.on('connection', (socket) => {
  console.log('a user connected', socket.id);

  socket.on('login', (username) => {
    onlineUsers[socket.id] = username;
    io.emit('online users', Object.values(onlineUsers));
  });


  socket.on('chat message', (msg) => {
    io.emit('chat message', msg);
  });

  socket.on('typing', (username) => {
    socket.broadcast.emit('typing', username);
  });

  socket.on('disconnect', () => {
    delete onlineUsers[socket.id];
    io.emit('online users', Object.values(onlineUsers));
  });
});


app.get('/', (req, res) => {
  res.send('<h1>Hello world</h1>');
});

server.listen(4600, () => {
  console.log('server running at http://localhost:4600');
});