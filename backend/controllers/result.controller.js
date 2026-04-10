const Result = require('../models/Result.model');
const Quiz = require('../models/Quiz.model');

const getMyAnalytics = async (req, res) => {
  try {
    const userId = req.user._id;
    const results = await Result.find({ user: userId })
      .populate('quiz', 'title category')
      .sort({ createdAt: 1 });

    if (results.length === 0) {
      return res.json({
        avgScore: 0,
        improvement: 0,
        quizzesPassed: 0,
        totalAnswered: 0,
        dailyProgress: [],
        categoryData: []
      });
    }

    // --- Average Score ---
    const avgScore = Math.round(
      results.reduce((s, r) => s + (r.score / r.totalQuestions) * 100, 0) / results.length
    );

    // --- Improvement: compare avg of first half vs second half ---
    const half = Math.floor(results.length / 2);
    let improvement = 0;
    if (results.length >= 2) {
      const firstHalf = results.slice(0, half || 1);
      const secondHalf = results.slice(half);
      const avg1 = firstHalf.reduce((s, r) => s + (r.score / r.totalQuestions) * 100, 0) / firstHalf.length;
      const avg2 = secondHalf.reduce((s, r) => s + (r.score / r.totalQuestions) * 100, 0) / secondHalf.length;
      improvement = Math.round(avg2 - avg1);
    }

    // --- Quizzes passed (>=60%) ---
    const quizzesPassed = results.filter(r => (r.score / r.totalQuestions) >= 0.6).length;

    // --- Total answers submitted ---
    const totalAnswered = results.reduce((s, r) => s + r.totalQuestions, 0);

    // --- Daily Progress: last 7 days with a result ---
    // Group by date, average score per day
    const dayMap = {};
    results.forEach(r => {
      const d = new Date(r.createdAt);
      const key = `${d.getMonth() + 1}/${d.getDate()}`;
      if (!dayMap[key]) dayMap[key] = { total: 0, count: 0 };
      dayMap[key].total += Math.round((r.score / r.totalQuestions) * 100);
      dayMap[key].count += 1;
    });
    const allDays = Object.entries(dayMap)
      .map(([name, v]) => ({ name, score: Math.round(v.total / v.count) }));
    const dailyProgress = allDays.slice(-7); // last 7 activity days

    // --- Category Data: per category correct% and wrong% ---
    const catMap = {};
    results.forEach(r => {
      const cat = r.quiz?.category || 'Other';
      if (!catMap[cat]) catMap[cat] = { correct: 0, total: 0 };
      catMap[cat].correct += r.score;
      catMap[cat].total += r.totalQuestions;
    });
    const categoryData = Object.entries(catMap).map(([name, v]) => {
      const correctPct = Math.round((v.correct / v.total) * 100);
      return { name, correct: correctPct, wrong: 100 - correctPct };
    });

    res.json({ avgScore, improvement, quizzesPassed, totalAnswered, dailyProgress, categoryData });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};


const submitResult = async (req, res) => {
  try {
    const { quizId, answers } = req.body;
    
    const quiz = await Quiz.findById(quizId);
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });

    let score = 0;
    const processedAnswers = answers.map((ans) => {
      const question = quiz.questions.id(ans.questionId);
      const isCorrect = question && question.correctAnswer === ans.selectedAnswer;
      if (isCorrect) score++;
      return { questionId: ans.questionId, selectedAnswer: ans.selectedAnswer, isCorrect };
    });

    const result = await Result.create({
      user: req.user._id,
      quiz: quizId,
      score,
      totalQuestions: quiz.questions.length,
      answers: processedAnswers
    });

    res.status(201).json(result);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getUserResults = async (req, res) => {
  try {
    if (req.user._id.toString() !== req.params.userId) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    const results = await Result.find({ user: req.params.userId }).populate('quiz', 'title category');
    res.json(results);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getMyStats = async (req, res) => {
  try {
    const userId = req.user._id;

    // Fetch all results for this user, sorted newest first
    const results = await Result.find({ user: userId })
      .populate('quiz', 'title category')
      .sort({ createdAt: -1 });

    const totalQuizzes = results.length;
    const totalPoints = results.reduce((sum, r) => sum + r.score, 0);
    const bestScore = results.length
      ? Math.max(...results.map(r => Math.round((r.score / r.totalQuestions) * 100)))
      : 0;

    // Calculate streak: consecutive days with at least one quiz
    let streak = 0;
    if (results.length) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const days = new Set(results.map(r => {
        const d = new Date(r.createdAt);
        d.setHours(0, 0, 0, 0);
        return d.getTime();
      }));
      let current = today.getTime();
      while (days.has(current)) {
        streak++;
        current -= 86400000;
      }
    }

    // Recent 5 results with readable time
    const recentActivity = results.slice(0, 5).map(r => {
      const diff = Date.now() - new Date(r.createdAt).getTime();
      const diffMins = Math.floor(diff / 60000);
      const diffHrs = Math.floor(diffMins / 60);
      const diffDays = Math.floor(diffHrs / 24);
      let timeAgo = diffDays > 0
        ? `${diffDays} day${diffDays > 1 ? 's' : ''} ago`
        : diffHrs > 0
          ? `${diffHrs} hour${diffHrs > 1 ? 's' : ''} ago`
          : `${diffMins} minute${diffMins !== 1 ? 's' : ''} ago`;

      return {
        quiz: r.quiz?.title || 'Unknown Quiz',
        category: r.quiz?.category || '',
        score: `${r.score}/${r.totalQuestions}`,
        percentage: Math.round((r.score / r.totalQuestions) * 100),
        date: timeAgo,
        status: 'Completed'
      };
    });

    res.json({ totalPoints, totalQuizzes, bestScore, streak, recentActivity });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getLeaderboard = async (req, res) => {
  try {
    const leaderboard = await Result.aggregate([
      {
        $group: {
          _id: '$user',
          totalPoints: { $sum: '$score' },
          quizzesTaken: { $sum: 1 }
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'userInfo'
        }
      },
      {
        $unwind: '$userInfo'
      },
      {
        $project: {
          _id: 1,
          firstName: '$userInfo.firstName',
          lastName: '$userInfo.lastName',
          totalPoints: 1,
          quizzesTaken: 1
        }
      },
      {
        $sort: { totalPoints: -1 }
      },
      {
        $limit: 5
      }
    ]);

    res.json(leaderboard);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { submitResult, getUserResults, getMyStats, getMyAnalytics, getLeaderboard };

