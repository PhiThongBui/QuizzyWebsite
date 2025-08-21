import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const SALT_ROUNDS = 10;

const accountSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, 'Username is required'],
      unique: [true, 'Username already exists. Please choose another name.'],
      trim: true,
      minlength: [4, 'Username must be at least 4 characters'],
      validate: [
        {
          validator: function (v) {
            return this.loginType !== 'email' || v.length <= 20;
          },
          message: 'Username must not exceed 20 characters',
        },
        {
          validator: function (v) {
            return this.loginType !== 'email' || /^[a-zA-Z0-9_-]+$/.test(v);
          },
          message: 'Username format is invalid',
        },
      ],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      trim: true,
      unique: [true, 'Email already exists. Please choose another email.'],
      lowercase: true,
      validate: {
        validator: function (v) {
          return /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(v);
        },
        message: 'Email format is invalid',
      },
    },
    passwordHash: {
      type: String,
      required: [
        function () {
          return this.loginType === 'email';
        },
        'Password is required',
      ],
      minlength: [8, 'Password must be at least 8 characters'],
      maxlength: [64, 'Password must be at most 64 characters'],
      validate: {
        validator: function (v) {
          if (this.loginType !== 'email' || !(this.isNew || this.isModified('passwordHash'))) {
            return true;
          }

          return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,64}$/.test(v);
        },
        message: 'Password must contain: 8-64 chars, 1 uppercase, 1 lowercase, 1 number, 1 special char',
      },
      default: null,
    },
    googleId: { type: String },
    loginType: { type: String, enum: ['email', 'google'], default: 'email' },
    role: { type: String, enum: ['learner', 'admin', 'content', 'support'], default: 'learner' },
    bio: { type: String, default: '', maxlength: 300 },
    dob: {
      type: Date,
      required: [
        function () {
          return this.loginType === 'email';
        },
        'Date of birth is required',
      ],
      validate: {
        validator: function (value) {
          const today = new Date();
          const minAgeDate = new Date(today.getFullYear() - 13, today.getMonth(), today.getDate());
          const maxAgeDate = new Date(today.getFullYear() - 100, today.getMonth(), today.getDate());

          return value <= minAgeDate && value >= maxAgeDate;
        },
        message: 'You must be at least 13 years old to register',
      },
      set: function (value) {
        return typeof value === 'string' ? new Date(value + 'T00:00:00Z') : value;
      },
      default: null,
    },
    active: { type: Boolean, default: false },
    isEmailVerified: { type: Boolean, default: false },
    emailVerificationOTP: { type: String, maxlength: 6 },
    resetPasswordOTP: { type: String, maxlength: 6 },
    otpExpiry: { type: Date },
    avatar: {
      public_id: {
        type: String,
        default: null,
      },
      url: {
        type: String,
        default: null,
      },
    },
    refreshToken: { type: String },
    recentStudySets: [{ type: mongoose.Schema.Types.ObjectId, ref: 'StudySet' }],
    starredTerms: [
      {
        termId: { type: mongoose.Schema.Types.ObjectId, ref: 'Term', required: true },
        studySetId: { type: mongoose.Schema.Types.ObjectId, ref: 'StudySet', required: true },
        starredAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true },
);

accountSchema.pre('save', async function (next) {
  if (!this.isModified('passwordHash')) {
    return next();
  }
  try {
    const hashed = await bcrypt.hash(this.passwordHash, SALT_ROUNDS);
    this.passwordHash = hashed;
    next();
  } catch (err) {
    next(err);
  }
});

accountSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.passwordHash);
};

export default mongoose.model('Account', accountSchema);
