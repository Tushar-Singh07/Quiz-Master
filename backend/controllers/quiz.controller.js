const Quiz = require('../models/Quiz.model');
const { GoogleGenAI } = require('@google/genai');

const getQuizzes = async (req, res) => {
  try {
    const quizzes = await Quiz.find().select('-questions.correctAnswer -questions.explanation');
    res.json(quizzes);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getQuizById = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });
    res.json(quiz);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const createQuiz = async (req, res) => {
  try {
    const { title, description, category, difficulty, timeLimit, questions, subject, semester, degree } = req.body;
    
    const quiz = await Quiz.create({
      title, description, category, difficulty, timeLimit, questions, subject, semester, degree,
      creator: req.user._id
    });

    res.status(201).json(quiz);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const generateQuizWithAI = async (req, res) => {
  try {
    const { topic, difficulty, numQuestions } = req.body;
    if (!topic || !difficulty || !numQuestions) {
      return res.status(400).json({ message: 'Missing required parameters' });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ message: 'Gemini API key is missing from environment variables' });
    }

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    
    const prompt = `Generate a quiz about "${topic}" with ${numQuestions} questions at a "${difficulty}" difficulty level.
Return only valid JSON wrapping an array of questions. The JSON MUST exactly match this structure:
[
  {
    "questionText": "Question text here?",
    "options": ["Option 1", "Option 2", "Option 3", "Option 4"],
    "correctAnswer": "Exact matching string from options",
    "explanation": "Short explanation of the right answer."
  }
]
`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      }
    });

    const questions = JSON.parse(response.text);
    res.json({ questions });
  } catch (error) {
    console.error('Quiz AI Error:', error);
    res.status(500).json({ message: 'Error generating quiz', error: error.message });
  }
};

module.exports = { getQuizzes, getQuizById, createQuiz, generateQuizWithAI };
