const otpAttempts = new Map();
const ATTEMPT_WINDOW_MS = 60 * 60 * 1000;

export const getOtpAttempts = (email) => {
  const record = otpAttempts.get(email);
  if (!record) return 0;

  if (Date.now() > record.expiry) {
    otpAttempts.delete(email);
    return 0;
  }
  return record.attempts;
};

export const incrementOtpAttempts = (email) => {
  const attempts = getOtpAttempts(email) + 1;
  otpAttempts.set(email, {
    attempts,
    expiry: Date.now() + ATTEMPT_WINDOW_MS,
  });
  return attempts;
};

export const resetOtpAttempts = (email) => {
  otpAttempts.delete(email);
};
