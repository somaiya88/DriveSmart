const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { createUser, findUserByPhone } = require('../models/userModel');

const isValidPhone = (phone) => {
  const regex = /^(\+?880|0)1[3-9]\d{8}$/;
  return regex.test(phone);
};

const generateToken = (userId, role) => {
  return jwt.sign({ id: userId, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

const registerUser = async (req, res) => {
  try {
    const { name, phone, password } = req.body;

    if (!name || !phone || !password) {
      return res.status(400).json({ message: 'Name, phone, and password are all required' });
    }

    if (!isValidPhone(phone)) {
      return res.status(400).json({ message: 'Please enter a valid Bangladeshi phone number' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long' });
    }

    const existingUser = await findUserByPhone(phone);
    if (existingUser) {
      return res.status(409).json({ message: 'An account with this phone number already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUserId = await createUser(name, phone, hashedPassword);

    return res.status(201).json({
      message: 'Registration successful',
      token: generateToken(newUserId, 'learner'),
      user: {
        id: newUserId,
        name,
        phone,
        role: 'learner',
      },
    });
  } catch (error) {
    console.error('Register error:', error.message);
    return res.status(500).json({ message: 'Server error during registration' });
  }
};

const loginUser = async (req, res) => {
  try {
    const { phone, password } = req.body;

    if (!phone || !password) {
      return res.status(400).json({ message: 'Phone and password are required' });
    }

    const user = await findUserByPhone(phone);
    if (!user) {
      return res.status(401).json({ message: 'Invalid phone number or password' });
    }

    const passwordMatches = await bcrypt.compare(password, user.password);
    if (!passwordMatches) {
      return res.status(401).json({ message: 'Invalid phone number or password' });
    }

    return res.status(200).json({
      message: 'Login successful',
      token: generateToken(user.id, user.role),
      user: {
        id: user.id,
        name: user.name,
        phone: user.phone,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Login error:', error.message);
    return res.status(500).json({ message: 'Server error during login' });
  }
};

module.exports = { registerUser, loginUser };