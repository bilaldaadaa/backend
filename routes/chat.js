const express = require('express');
const ChatRoom = require('../models/ChatRoom');
const chatController = require('../controllers/chatController');
const auth = require('../middleware/auth');

const router = express.Router();

// Initialize faculty community rooms
const initializeFacultyRooms = async () => {
  const faculties = [
    'Faculty of Engineering',
    'Faculty of Medicine',
    'Faculty of Science',
    'Faculty of Arts',
    'Faculty of Law',
    'Faculty of Business Administration',
    'Faculty of Education',
    'Faculty of Pharmacy',
    'Faculty of Dentistry',
    'Faculty of Agriculture'
  ];

  for (const faculty of faculties) {
    const existingRoom = await ChatRoom.findOne({
      name: `${faculty} Community`,
      type: 'faculty'
    });

    if (!existingRoom) {
      const room = new ChatRoom({
        name: `${faculty} Community`,
        type: 'faculty',
        description: `Official community for ${faculty} students`,
        participants: [],
        admins: []
      });
      await room.save();
      console.log(`Created community room for ${faculty}`);
    }
  }
};

// Call initialization
initializeFacultyRooms().catch(console.error);

// Get rooms
router.get('/rooms', auth, chatController.getRooms);

// Create room
router.post('/rooms', auth, chatController.createRoom);

// Get messages for a room
router.get('/rooms/:id/messages', auth, chatController.getMessages);

// Test endpoint to check faculty rooms
router.get('/test-faculty-rooms', chatController.testFacultyRooms);

// Send message
router.post('/messages', auth, chatController.sendMessage);

// Join room
router.post('/rooms/:id/join', auth, chatController.joinRoom);

// Send announcement
router.post('/announcements', auth, chatController.sendAnnouncement);

module.exports = router;