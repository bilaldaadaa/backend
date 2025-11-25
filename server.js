const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const http = require('http');
const socketIo = require('socket.io');
const jwt = require('jsonwebtoken');
const Message = require('./models/Message');
const User = require('./models/User');
const connectDB = require('./db/connection');

dotenv.config();

connectDB();

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
  }
});

app.use(cors({
  origin: "*",
  credentials: true
}));
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/chat', require('./routes/chat'));
app.use('/api/notifications', require('./routes/notifications'));

// Basic route
app.get('/api/test', (req, res) => {
  res.json({ message: 'Server is running' });
});

// Socket.io authentication middleware
io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth.token;
    if (!token) {
      return next(new Error('Authentication error'));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);

    if (!user) {
      return next(new Error('Authentication error'));
    }

    socket.user = user;
    next();
  } catch (error) {
    next(new Error('Authentication error'));
  }
});

// Socket.io
io.on('connection', async (socket) => {
  console.log('User connected:', socket.user.name);

  // Update online status
  await User.findByIdAndUpdate(socket.user._id, { isOnline: true });

  // Join room
  socket.on('join_room', (roomId) => {
    socket.join(roomId);
    console.log(`User ${socket.user.name} joined room ${roomId}`);
  });

  // Leave room
  socket.on('leave_room', (roomId) => {
    socket.leave(roomId);
    console.log(`User ${socket.user.name} left room ${roomId}`);
  });

  // Send message
  socket.on('send_message', async (data) => {
    const { roomId, content } = data;
    const message = new Message({
      roomId,
      sender: socket.user._id,
      content
    });
    await message.save();
    await message.populate('sender', 'name avatar');

    io.to(roomId).emit('receive_message', message);
  });

  // User typing
  socket.on('typing', (data) => {
    socket.to(data.roomId).emit('user_typing', {
      userId: socket.user._id,
      userName: socket.user.name,
      isTyping: data.isTyping
    });
  });

  socket.on('disconnect', async () => {
    await User.findByIdAndUpdate(socket.user._id, { isOnline: false, lastSeen: new Date() });
    console.log('User disconnected:', socket.user.name);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT} and accessible from all interfaces`);
});