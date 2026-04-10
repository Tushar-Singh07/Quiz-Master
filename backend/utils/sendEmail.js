const nodemailer = require('nodemailer');

const sendEmail = async (options) => {
  // Create a reusable transporter object using the default SMTP transport
  const transporter = nodemailer.createTransport({
    service: 'Gmail', // Using Gmail as requested
    auth: {
      user: process.env.EMAIL_USERNAME,
      pass: process.env.EMAIL_PASSWORD, // This must be an App Password, not the regular Gmail password
    },
  });

  // Setup email data
  const mailOptions = {
    from: `${process.env.FROM_NAME || 'QuizMaster'} <${process.env.EMAIL_USERNAME}>`,
    to: options.email,
    subject: options.subject,
    html: options.message,
  };

  // Send mail
  await transporter.sendMail(mailOptions);
};

module.exports = sendEmail;
