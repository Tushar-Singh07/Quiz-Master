require('dotenv').config();
const mongoose = require('mongoose');

mongoose.connect(process.env.MONGO_URI).then(async () => {
    const User = require('./models/User.model');
    await User.updateOne({ email: 'shubh0@gmail.com' }, { $set: { role: 'admin' } });
    console.log('Test user elevated successfully.');
    process.exit(0);
}).catch(console.error);
