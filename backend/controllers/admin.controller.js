const User = require('../models/User.model');
const Quiz = require('../models/Quiz.model');
const Result = require('../models/Result.model');

const getAdminStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalQuizzes = await Quiz.countDocuments();
    const totalResults = await Result.countDocuments();
    
    res.json({ totalUsers, totalQuizzes, totalResults });
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching stats', error: error.message });
  }
};

const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({}).select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching users', error: error.message });
  }
};

const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    
    if (user.role === 'admin') return res.status(400).json({ message: 'Cannot delete an admin user' });
    
    await User.findByIdAndDelete(req.params.id);
    await Result.deleteMany({ user: req.params.id });

    res.json({ message: 'User and their results deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error deleting user', error: error.message });
  }
};

// Fetch quizzes with result count optionally, but simple find works
const getAllQuizzes = async (req, res) => {
  try {
    const quizzes = await Quiz.find({}).sort({ createdAt: -1 });
    res.json(quizzes);
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching quizzes', error: error.message });
  }
};

const deleteQuiz = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });
    
    await Quiz.findByIdAndDelete(req.params.id);
    await Result.deleteMany({ quiz: req.params.id });
    res.json({ message: 'Quiz and associated results deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error deleting quiz', error: error.message });
  }
};

module.exports = { getAdminStats, getAllUsers, deleteUser, getAllQuizzes, deleteQuiz };
