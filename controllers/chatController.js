const ChatRoom = require('../models/ChatRoom');
const Message = require('../models/Message');

// Get rooms
const getRooms = async (req, res) => {
  try {
    // Get user's faculty room separately
    const facultyRoom = await ChatRoom.findOne({
      name: `${req.user.faculty} Community`,
      type: 'faculty'
    });

    // Get other rooms
    const otherRooms = await ChatRoom.find({
      $and: [
        {
          $or: [
            { type: 'general' },
            { participants: req.user._id }
          ]
        },
        { type: { $ne: 'faculty' } }
      ]
    }).populate('participants', 'name avatar').populate('admins', 'name');

    // Combine and return
    const allRooms = [];
    if (facultyRoom) {
      await facultyRoom.populate('participants', 'name avatar');
      await facultyRoom.populate('admins', 'name');
      allRooms.push(facultyRoom);
    }
    allRooms.push(...otherRooms);

    res.json(allRooms);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Create room
const createRoom = async (req, res) => {
  try {
    const { name, type, description } = req.body;
    const room = new ChatRoom({
      name,
      type,
      description,
      participants: [req.user._id],
      admins: [req.user._id]
    });
    await room.save();
    await room.populate('participants', 'name avatar');
    res.status(201).json(room);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Get messages for a room
const getMessages = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const skip = (page - 1) * limit;

    const messages = await Message.find({ roomId: req.params.id })
      .populate('sender', 'name avatar')
      .sort({ createdAt: 1 })
      .skip(skip)
      .limit(limit);

    const total = await Message.countDocuments({ roomId: req.params.id });

    res.json({ messages, total, page, limit });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Test endpoint to check faculty rooms
const testFacultyRooms = async (req, res) => {
  try {
    const rooms = await ChatRoom.find({ type: 'faculty' });
    res.json({ count: rooms.length, rooms: rooms.map(r => ({ name: r.name, participants: r.participants.length })) });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Join room
const joinRoom = async (req, res) => {
  try {
    const room = await ChatRoom.findById(req.params.id);
    if (!room) {
      return res.status(404).json({ error: 'Room not found' });
    }

    // Check if user is already a participant
    if (room.participants.includes(req.user._id)) {
      return res.status(400).json({ error: 'Already a member of this room' });
    }

    room.participants.push(req.user._id);
    await room.save();
    await room.populate('participants', 'name avatar');
    res.json(room);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Send message
const sendMessage = async (req, res) => {
  try {
    const { roomId, content, type = 'text' } = req.body;
    const message = new Message({
      roomId,
      sender: req.user._id,
      content,
      type
    });
    await message.save();
    await message.populate('sender', 'name avatar');
    res.status(201).json(message);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Send announcement (admin only)
const sendAnnouncement = async (req, res) => {
  try {
    const { roomId, content } = req.body;
    const room = await ChatRoom.findById(roomId);

    if (!room) {
      return res.status(404).json({ error: 'Room not found' });
    }

    // Check if user is admin of the room
    if (!room.admins.includes(req.user._id)) {
      return res.status(403).json({ error: 'Only admins can send announcements' });
    }

    const announcement = new Message({
      roomId,
      sender: req.user._id,
      content,
      type: 'announcement'
    });
    await announcement.save();
    await announcement.populate('sender', 'name avatar');
    res.status(201).json(announcement);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

module.exports = {
  getRooms,
  createRoom,
  getMessages,
  testFacultyRooms,
  sendMessage,
  joinRoom,
  sendAnnouncement
};