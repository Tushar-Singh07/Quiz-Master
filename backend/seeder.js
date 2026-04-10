const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Quiz = require('./models/Quiz.model');

// Load env vars
dotenv.config();

// Connect to DB
mongoose.connect(process.env.MONGO_URI);

const quizzes = [
    {
        title: 'JavaScript Quickfire',
        description: '10 rapid-fire questions on JS fundamentals.',
        category: 'quick-round',
        difficulty: 'Easy',
        timeLimit: 5,
        questions: [
            {
                questionText: "Which of the following is NOT a JavaScript data type?",
                options: ["Number", "Boolean", "Float", "Undefined"],
                correctAnswer: "Float" // Note: the frontend needs to handle string matches, but it's simpler
            },
            {
                questionText: "What keyword is used to declare a constant variable?",
                options: ["var", "let", "const", "static"],
                correctAnswer: "const"
            },
            {
                questionText: "What is the output of '2' + 2 in JavaScript?",
                options: ["4", "22", "NaN", "Error"],
                correctAnswer: "22"
            },
            {
                questionText: "Which method is used to add an element to the end of an array?",
                options: ["push()", "pop()", "shift()", "unshift()"],
                correctAnswer: "push()"
            },
            {
                questionText: "What does DOM stand for?",
                options: ["Data Object Model", "Document Object Model", "Digital Object Method", "Document Oriented Module"],
                correctAnswer: "Document Object Model"
            }
        ]
    },
    {
        title: 'CSS Selectors Speed Run',
        description: 'Test your knowledge of CSS selectors quickly.',
        category: 'quick-round',
        difficulty: 'Medium',
        timeLimit: 5,
        questions: [
            {
                questionText: "Which symbol targets an ID in CSS?",
                options: [".", "#", "*", "&"],
                correctAnswer: "#"
            },
            {
                questionText: "How do you select all elements with the class 'container'?",
                options: [".container", "#container", "container", "*container"],
                correctAnswer: ".container"
            }
        ]
    },
    {
        title: 'React Mastery Assessment',
        description: 'Deep dive into React hooks, context, and performance.',
        category: 'timed-test',
        difficulty: 'Hard',
        timeLimit: 60,
        questions: [
            {
                questionText: "Which hook is used for side effects in React?",
                options: ["useState", "useEffect", "useMemo", "useContext"],
                correctAnswer: "useEffect"
            },
            {
                questionText: "What does React use to increase performance?",
                options: ["Original DOM", "Virtual DOM", "Shadow DOM", "Real DOM"],
                correctAnswer: "Virtual DOM"
            }
        ]
    }
];

const importData = async () => {
  try {
    await Quiz.deleteMany();
    await Quiz.insertMany(quizzes);
    console.log('Data Imported successfully into MongoDB Atlas!');
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

importData();
