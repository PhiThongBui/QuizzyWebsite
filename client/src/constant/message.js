export const MESSAGE = {
  REGISTER: {
    STATUS: {
      SUCCESS: 'Registration successful! Please check your email to verify your account.',
      ERROR: 'Registration failed! Please try again.',
    },
    VALIDATE: {
      USERNAME: {
        REQUIRED: 'Please enter a username',
        PATTERN: 'Username can only contain letters (a-z, A-Z), numbers (0-9), hyphens (-), and underscores (_)',
        MIN: 'Username must be 4-20 characters long',
      },
      EMAIL: {
        REQUIRED: 'Please enter your email',
        INVALID: 'Please enter a valid email',
      },
      DOB: {
        REQUIRED: 'Please select your date of birth',
        INVALID: 'You must be at least 13 years old to register',
      },
      PASSWORD: {
        REQUIRED: 'Please enter a password',
        MIN: 'Minimum 8 characters',
        MAX: 'Maximum 64 characters',
        PATTERN: 'Requires: 1 uppercase, 1 lowercase, 1 number, 1 special character',
      },
      CONFIRM_PASSWORD: {
        REQUIRED: 'Please confirm your password',
        MISMATCH: 'Passwords do not match!',
      },
      AGREEMENT: {
        REQUIRED: 'You must accept the terms',
      },
    },
  },
  OTP_VERIFICATION: {
    STATUS: {
      SUCCESS: 'Email verification successful! Welcome to Quizzy.',
      ERROR: 'OTP verification failed. Please try again.',
    },
    RESEND: {
      SUCCESS: 'A new OTP has been sent to your email.',
      ERROR: 'Failed to resend OTP. Please try again.',
    },
  },
};
