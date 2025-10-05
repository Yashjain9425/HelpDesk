require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const db = require('./db');
const authRoutes = require('./routes/auth.js');
const ticketsRoutes = require('./routes/tickets.js');
const { auth } = require('./middlewares/auth');
const errorHandler = require('./middlewares/errorHandler');
const idempotency = require('./middlewares/idempotency');
const rateLimit = require('./middlewares/rateLimit');

const app = express();
app.use(helmet());
app.use(cors({ origin: '*' }));
app.use(express.json());
app.use(rateLimit);

app.use('/api/auth', authRoutes);

// protected tickets routes - auth required
app.use('/api/tickets', auth, idempotency, ticketsRoutes);

app.use(errorHandler);

const port = process.env.PORT || 4000;
app.listen(port, () => console.log('Server listening on port', port));