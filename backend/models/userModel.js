const { pool } = require('../config/db');

const createUser = async (name, phone, hashedPassword) => {
  const [result] = await pool.query(
    'INSERT INTO users (name, phone, password, role) VALUES (?, ?, ?, ?)',
    [name, phone, hashedPassword, 'learner']
  );
  return result.insertId;
};

const findUserByPhone = async (phone) => {
  const [rows] = await pool.query('SELECT * FROM users WHERE phone = ?', [phone]);
  return rows[0];
};

const findUserById = async (id) => {
  const [rows] = await pool.query(
    'SELECT id, name, phone, role, created_at FROM users WHERE id = ?',
    [id]
  );
  return rows[0];
};

module.exports = { createUser, findUserByPhone, findUserById };