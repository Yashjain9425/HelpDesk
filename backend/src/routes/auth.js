const express = require('express');
const db = require('../db');
const { v4: uuidv4 } = require('uuid');
const hash = require('../utils/hash');
const jwt = require('../utils/jwt');

const router = express.Router();

router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;
    if (!email) return res.status(400).json({ error: { code: 'FIELD_REQUIRED', field: 'email', message: 'Email is required' } });
    if (!password) return res.status(400).json({ error: { code: 'FIELD_REQUIRED', field: 'password', message: 'Password is required' } });
    const existing = await db('users').where({ email }).first();
    if (existing) return res.status(400).json({ error: { code: 'ALREADY_EXISTS', field: 'email', message: 'Email already registered' } });
    const password_hash = await hash.hash(password);
    const id = uuidv4();
    await db('users').insert({ id, name, email, password_hash, role: role || 'user' });
    res.status(201).json({ user: { id, name, email, role: role || 'user' } });
  } catch (e) { next(e); }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: { code: 'FIELD_REQUIRED', message: 'Email and password required' } });
    const user = await db('users').where({ email }).first();
    if (!user) return res.status(400).json({ error: { code: 'INVALID_CREDENTIALS', message: 'Invalid credentials' } });
    const ok = await hash.compare(password, user.password_hash);
    if (!ok) return res.status(400).json({ error: { code: 'INVALID_CREDENTIALS', message: 'Invalid credentials' } });
    const token = jwt.sign({ id: user.id });
    res.json({ token, user: { id: user.id, email: user.email, role: user.role, name: user.name } });
  } catch (e) { next(e); }
});

module.exports = router;