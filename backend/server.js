const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

// Load env vars
dotenv.config();

// Connect to database
connectDB();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Basic route to test the server
app.get('/', (req, res) => {
  res.json({ message: 'Welcome to the Online Quiz App API' });
});

// Define Routes
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/quizzes', require('./routes/quiz.routes'));
app.use('/api/results', require('./routes/result.routes'));
app.use('/api/admin', require('./routes/admin.routes'));
app.use('/api/user', require('./routes/user.routes'));

const PORT = process.env.PORT || 5000;

if (process.env.NODE_ENV !== 'production') {
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

module.exports = app;
