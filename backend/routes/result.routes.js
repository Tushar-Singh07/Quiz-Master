const express = require('express');
const router = express.Router();
const { submitResult, getUserResults, getMyStats, getMyAnalytics, getLeaderboard } = require('../controllers/result.controller');
const { protect } = require('../middleware/auth.middleware');

router.get('/leaderboard', protect, getLeaderboard);
router.post('/submit', protect, submitResult);
router.get('/me/stats', protect, getMyStats);
router.get('/me/analytics', protect, getMyAnalytics);
router.get('/user/:userId', protect, getUserResults);

module.exports = router;

