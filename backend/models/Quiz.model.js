const mongoose = require('mongoose');

const QuizSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  category: { type: String, required: true },
  difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], default: 'Medium' },
  subject: { type: String },
  semester: { type: Number },
  degree: { type: String },
  creator: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  timeLimit: { type: Number }, // in minutes, optional
  questions: [{
    questionText: { type: String, required: true },
    options: [{ type: String, required: true }],
    correctAnswer: { type: String, required: true },
    explanation: { type: String }
  }]
}, { timestamps: true });

module.exports = mongoose.model('Quiz', QuizSchema);
