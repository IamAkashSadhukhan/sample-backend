// server.js
const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');

const app = express();
const server = http.createServer(app);

const io = new socketIo.Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

app.use(cors());

const PORT = 3000;

app.get('/', (req, res) => {
    res.send('VC Backend is running!');
});

io.on('connection', (socket) => {
    console.log(`User connected: ${socket.id}`);

    socket.on('join-room', (roomId, userId) => {
        socket.join(roomId);
        console.log(`User ${userId} joined room: ${roomId}`);
        socket.to(roomId).emit('user-joined', userId);

        socket.on('offer', (offer) => {
            socket.to(roomId).emit('offer', offer, socket.id);
        });

        socket.on('answer', (answer) => {
            socket.to(roomId).emit('answer', answer, socket.id);
        });

        socket.on('ice-candidate', (candidate) => {
            socket.to(roomId).emit('ice-candidate', candidate, socket.id);
        });

        socket.on('sign-language-message', (data) => {
            socket.to(roomId).emit('sign-language-message', {
                senderId: socket.id,
                sign: data.sign
            });
        });

        socket.on('disconnect', () => {
            console.log(`User disconnected: ${socket.id}`);
            socket.to(roomId).emit('user-left', socket.id);
        });
    });
});

server.listen(PORT, () => {
    console.log(`Signaling server listening on port ${PORT}`);
});