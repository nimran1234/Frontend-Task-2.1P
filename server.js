// Load environment variables
require('dotenv').config();

const express = require('express');
const path = require('path');
const sendGridMail = require('@sendgrid/mail');

const application = express();
const SERVER_PORT = process.env.PORT || 3000;

// Configure SendGrid
sendGridMail.setApiKey(process.env.SENDGRID_API_KEY);

// Middleware
application.use(express.json());
application.use(express.urlencoded({ extended: false }));
application.use(express.static(path.resolve(__dirname, 'public')));

// Subscription route
application.post('/subscribe', async (req, res) => {
  const subscriberEmail = (req.body.email || '').trim();

  if (!subscriberEmail) {
    return res.status(400).json({
      success: false,
      message: 'Please provide a valid email address'
    });
  }

  const welcomeMessage = {
    to: subscriberEmail,
    from: process.env.SENDER_EMAIL,
    subject: 'Welcome to DEV@Deakin!',
    html: `
      <h2>Welcome to DEV@Deakin</h2>
      <p>We’re thrilled to have you as part of our community.</p>
    `
  };

  try {
    await sendGridMail.send(welcomeMessage);
    res.json({
      success: true,
      message: 'Welcome email has been sent successfully!'
    });
  } catch (err) {
    console.error('Email send error:', err.response?.body || err);
    res.status(500).json({
      success: false,
      message: 'Unable to send welcome email at this moment'
    });
  }
});

// Start server
application.listen(SERVER_PORT, () => {
  console.log(`Server is running on port ${SERVER_PORT}`);
});
