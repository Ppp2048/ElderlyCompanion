const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const config = require('../config/default');
const fs = require('fs');
const path = require('path');

const USERS_FILE = path.join(config.memory.dataDir, 'users.json');

function ensureDataDir() {
  const dir = path.resolve(config.memory.dataDir);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

function loadUsers() {
  ensureDataDir();
  if (!fs.existsSync(USERS_FILE)) return {};
  return JSON.parse(fs.readFileSync(USERS_FILE, 'utf-8'));
}

function saveUsers(users) {
  ensureDataDir();
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
}

async function signup({ name, email, password, emergencyContact, preferredTime }) {
  const users = loadUsers();
  if (Object.values(users).find(u => u.email === email)) {
    throw new Error('Email already registered');
  }
  const id = uuidv4();
  const hashed = await bcrypt.hash(password, 10);
  users[id] = {
    id, name, email,
    password: hashed,
    emergencyContact: emergencyContact || { name: '', phone: '' },
    preferredTime: preferredTime || 'morning',
    createdAt: new Date().toISOString()
  };
  saveUsers(users);
  const token = jwt.sign({ id, email, name }, config.jwt.secret, { expiresIn: config.jwt.expiresIn });
  return { token, user: { id, name, email } };
}

async function login({ email, password }) {
  const users = loadUsers();
  const user = Object.values(users).find(u => u.email === email);
  if (!user) throw new Error('Invalid credentials');
  const valid = await bcrypt.compare(password, user.password);
  if (!valid) throw new Error('Invalid credentials');
  const token = jwt.sign({ id: user.id, email: user.email, name: user.name }, config.jwt.secret, { expiresIn: config.jwt.expiresIn });
  return { token, user: { id: user.id, name: user.name, email: user.email } };
}

function verifyToken(token) {
  return jwt.verify(token, config.jwt.secret);
}

function getUser(userId) {
  const users = loadUsers();
  const u = users[userId];
  if (!u) return null;
  const { password, ...safe } = u;
  return safe;
}

function getAllUsers() {
  const users = loadUsers();
  return Object.values(users).map(({ password, ...u }) => u);
}

module.exports = { signup, login, verifyToken, getUser, getAllUsers };
