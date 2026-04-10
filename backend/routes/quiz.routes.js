const express = require('express');
const router = express.Router();
const { getQuizzes, getQuizById, createQuiz, generateQuizWithAI } = require('../controllers/quiz.controller');
const { protect, admin, facultyOrAdmin } = require('../middleware/auth.middleware');

router.post('/generate', protect, facultyOrAdmin, generateQuizWithAI);

router.route('/').get(getQuizzes).post(protect, facultyOrAdmin, createQuiz);
router.route('/:id').get(getQuizById);

module.exports = router;
