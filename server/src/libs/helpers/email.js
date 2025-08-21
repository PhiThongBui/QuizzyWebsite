/* eslint-disable */
import nodemailer from 'nodemailer';
import ejs from 'ejs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
  tls: {
    rejectUnauthorized: false,
  },
  debug: true,
  logger: true,
});

export const sendVerificationEmail = async (to, username, otp, type = 'verification') => {
  try {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      console.error('Email configuration is missing. Check your .env file for EMAIL_USER and EMAIL_PASS.');
      return false;
    }

    try {
      const verifyResult = await transporter.verify();
      console.log('Transporter verification result:', verifyResult);
    } catch (verifyError) {
      console.error('Transporter verification failed:', verifyError);
      return false;
    }

    const templatePath = path.join(__dirname, '../../mails/index.ejs');
    console.log('Email template path:', templatePath);

    let emailSubject = 'Verify your Quizzy account';
    let emailTitle = 'Verify account';
    let emailBody =
      'Thank you for registering an account on Quizzy. To complete the registration process, please enter the following OTP:';
    let emailFooter = 'This OTP will expire in 5 minutes. If you did not request this, please ignore this email.';

    if (type === 'reset_password') {
      emailSubject = 'Reset your Quizzy password';
      emailTitle = 'Password reset';
      emailBody = 'We received a request to reset your password. To reset your password, please enter the following OTP:';
      emailFooter =
        'This OTP will expire in 5 minutes. If you did not request to reset your password, please ignore this email or contact support if you are concerned about your account security.';
    }

    const fallbackHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #1890FF;">Quizzy</h1>
        <h2>${emailTitle}</h2>
        <p>Hello ${username},</p>
        <p>${emailBody}</p>
        <div style="font-size: 24px; font-weight: bold; text-align: center; margin: 20px 0; letter-spacing: 5px; color: #1890FF;">
          ${otp}
        </div>
        <p>${emailFooter}</p>
      </div>
    `;

    let html;
    try {
      html = await ejs.renderFile(templatePath, {
        username,
        otp,
        title: emailTitle,
        body: emailBody,
        footer: emailFooter,
      });
      console.log('EJS template rendered successfully');
    } catch (renderError) {
      console.error('Error rendering EJS template:', renderError);
      html = fallbackHtml;
      console.log('Using fallback HTML template');
    }

    const mailOptions = {
      from: `"Quizzy" <${process.env.EMAIL_USER}>`,
      to,
      subject: emailSubject,
      html,
    };

    console.log('Sending email with options:', {
      to: mailOptions.to,
      from: mailOptions.from,
      subject: mailOptions.subject,
    });

    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent successfully:', info.messageId);
    return true;
  } catch (error) {
    console.error('Error sending email:', error.message);
    if (error.code) console.error('Error code:', error.code);
    if (error.command) console.error('Failed command:', error.command);
    return false;
  }
};

export const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};
