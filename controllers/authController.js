const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ChatRoom = require('../models/ChatRoom');

const register = async (req, res) => {
  try {
    const { name, email, password, faculty, department, year } = req.body;

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = new User({
      name,
      email,
      password: hashedPassword,
      faculty,
      department,
      year
    });

    await user.save();

    // Add user to their faculty community room
    try {
      const facultyRoom = await ChatRoom.findOne({
        name: `${faculty} Community`,
        type: 'faculty'
      });

      if (facultyRoom) {
        facultyRoom.participants.push(user._id);
        await facultyRoom.save();
      }
    } catch (error) {
      console.log('Error adding to faculty room:', error);
      // Continue without failing registration
    }

    // Generate token
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);

    res.status(201).json({ user, token });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);

    res.json({ user, token });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const logout = (req, res) => {
  // In a stateless JWT system, logout is handled on client side
  res.json({ message: 'Logged out successfully' });
};

module.exports = {
  register,
  login,
  logout
};