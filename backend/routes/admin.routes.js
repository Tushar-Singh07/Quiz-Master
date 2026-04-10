const express = require('express');
const router = express.Router();
const { getAdminStats, getAllUsers, deleteUser, getAllQuizzes, deleteQuiz } = require('../controllers/admin.controller');
const { protect, admin, facultyOrAdmin } = require('../middleware/auth.middleware');

router.get('/stats', protect, facultyOrAdmin, getAdminStats);
router.get('/users', protect, admin, getAllUsers);
router.delete('/users/:id', protect, admin, deleteUser);
router.get('/quizzes', protect, facultyOrAdmin, getAllQuizzes);
router.delete('/quizzes/:id', protect, facultyOrAdmin, deleteQuiz);

module.exports = router;
