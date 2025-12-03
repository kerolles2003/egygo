import nodemailer from 'nodemailer';

let transporter = null;

/**
 * Initialize email transporter
 */
export const initializeMailer = () => {
  const emailConfig = {
    host: process.env.EMAIL_SMTP_HOST,
    port: parseInt(process.env.EMAIL_SMTP_PORT || '587'),
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS?.replace(/\s/g, ''), // Remove any spaces from password
    },
    tls: {
      rejectUnauthorized: false, // Accept self-signed certificates
    },
  };

  console.log('Initializing mailer with config:', {
    host: emailConfig.host,
    port: emailConfig.port,
    user: emailConfig.auth.user,
    passLength: emailConfig.auth.pass?.length || 0
  });

  transporter = nodemailer.createTransport(emailConfig);
};

/**
 * Send email
 * @param {Object} options - Email options
 * @param {string} options.to - Recipient email
 * @param {string} options.subject - Email subject
 * @param {string} options.text - Plain text body
 * @param {string} options.html - HTML body
 */
export const sendEmail = async ({ to, subject, text, html }) => {
  if (!transporter) {
    console.log('Transporter not initialized, initializing now...');
    initializeMailer();
  }

  try {
    // Verify transporter connection
    await transporter.verify();
    console.log('SMTP connection verified successfully');

    const info = await transporter.sendMail({
      from: `"LocalGuide" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      text,
      html,
    });

    console.log('Email sent successfully: %s', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Email sending failed with detailed error:');
    console.error('Error code:', error.code);
    console.error('Error message:', error.message);
    console.error('Error response:', error.response);
    console.error('Full error:', error);
    throw error;
  }
};

/**
 * Send OTP email
 */
export const sendOTPEmail = async (email, otp) => {
  const subject = 'Your LocalGuide Verification Code';
  const text = `Your verification code is: ${otp}. This code will expire in ${process.env.OTP_EXPIRES_MINUTES || 10} minutes.`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">LocalGuide Email Verification</h2>
      <p>Your verification code is:</p>
      <h1 style="background-color: #f4f4f4; padding: 20px; text-align: center; letter-spacing: 5px;">${otp}</h1>
      <p>This code will expire in ${process.env.OTP_EXPIRES_MINUTES || 10} minutes.</p>
      <p>If you didn't request this code, please ignore this email.</p>
    </div>
  `;

  return await sendEmail({ to: email, subject, text, html });
};

/**
 * Send welcome email
 */
export const sendWelcomeEmail = async (email, name) => {
  const subject = 'Welcome to LocalGuide!';
  const text = `Welcome ${name}! Your email has been verified successfully.`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">Welcome to LocalGuide, ${name}!</h2>
      <p>Your email has been verified successfully. You can now enjoy all features of our platform.</p>
      <p>Happy exploring!</p>
    </div>
  `;

  return await sendEmail({ to: email, subject, text, html });
};

/**
 * Send password reset email
 */
export const sendPasswordResetEmail = async (email, resetToken) => {
  const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;
  const subject = 'Password Reset Request';
  const text = `You requested a password reset. Click this link to reset your password: ${resetUrl}`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">Password Reset Request</h2>
      <p>You requested a password reset. Click the button below to reset your password:</p>
      <a href="${resetUrl}" style="display: inline-block; background-color: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; margin: 20px 0;">Reset Password</a>
      <p>This link will expire in 1 hour.</p>
      <p>If you didn't request this, please ignore this email.</p>
    </div>
  `;

  return await sendEmail({ to: email, subject, text, html });
};

/**
 * Send admin notification email
 */
export const sendAdminNotification = async (adminEmails, subject, message, htmlContent) => {
  const promises = adminEmails.map((email) =>
    sendEmail({
      to: email,
      subject,
      text: message,
      html: htmlContent || `<p>${message}</p>`,
    })
  );

  return await Promise.allSettled(promises);
};
