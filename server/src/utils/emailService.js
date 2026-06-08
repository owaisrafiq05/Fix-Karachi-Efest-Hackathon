const nodemailer = require('nodemailer');

// Create a test account if running in development
const createTestAccount = async () => {
  try {
    const testAccount = await nodemailer.createTestAccount();
    return {
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    };
  } catch (error) {
    console.error('Failed to create test email account:', error);
    return null;
  }
};

// Create mail transporter
const createTransporter = async () => {
  // Use environment variables for production
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT || 587,
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  } else {
    // Use test account for development
    const config = await createTestAccount();
    if (config) {
      return nodemailer.createTransport(config);
    }
    throw new Error('Email configuration not available');
  }
};

// Send bid accepted email
const sendBidAcceptedEmail = async (email, data) => {
  try {
    const transporter = await createTransporter();
    
    const mailOptions = {
      from: '"Kabari Wala" <noreply@kabariwala.com>',
      to: email,
      subject: 'Your Scrap Bid Has Been Accepted',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;">
          <div style="text-align: center; padding: 10px; background-color: #4caf50; color: white; border-radius: 5px; margin-bottom: 20px;">
            <h2>Bid Acceptance Confirmation</h2>
          </div>
          
          <p>Dear ${data.userName},</p>
          
          <p>We're pleased to inform you that your scrap has been successfully sold. Here are the details of the transaction:</p>
          
          <div style="background-color: #f9f9f9; padding: 15px; border-radius: 5px; margin: 15px 0;">
            <p><strong>Scrap Name:</strong> ${data.scrapName}</p>
            <p><strong>Sold To:</strong> ${data.collectionCenter}</p>
            <p><strong>Amount:</strong> ₹${data.amount}</p>
            <p><strong>Green Coins Earned:</strong> ${data.greenCoins}</p>
            <p><strong>Date:</strong> ${data.date}</p>
          </div>
          
          <p>Your green coins have been added to your account. You can use them to purchase items from our green store.</p>
          
          <p>Thank you for choosing Kabari Wala for your recycling needs!</p>
          
          <div style="margin-top: 20px; padding-top: 15px; border-top: 1px solid #e0e0e0;">
            <p style="font-size: 12px; color: #666;">This is an automated email. Please do not reply.</p>
          </div>
        </div>
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent: %s', info.messageId);
    
    // For development - log the test URL to view the email
    if (info.testMessageUrl) {
      console.log('Preview URL: %s', info.testMessageUrl);
    }
    
    return info;
  } catch (error) {
    console.error('Failed to send email:', error);
    throw error;
  }
};

module.exports = {
  sendBidAcceptedEmail
}; 