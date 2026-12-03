require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { testConnection } = require('./config/db');
const testRoutes = require('./routes/testRoutes');
const authRoutes = require('./routes/authRoutes');
const protectedRoutes = require('./routes/protectedRoutes');
const resultRoutes = require('./routes/resultRoutes');
const learningRoutes = require('./routes/learningRoutes');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api', testRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/user', protectedRoutes);
app.use('/api/results', resultRoutes);
app.use('/api/learning', learningRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, async () => {
  console.log(`Server running on port ${PORT}`);
  await testConnection();
});