# Account schema

```
{
  _id: ObjectId,
  email: String,
  username: String,
  passwordHash: String,
  googleId: String,
  loginType: String<"email", "google">,
  role: String<"learner", "content", "admin", "support">,
  bio: String,
  dob: Date,
  active: Boolean,
  isEmailVerified: Boolean,
  emailVerificationOTP: String,
  resetPasswordOTP: String,
  otpExpiry: Date,
  avatar: {
      public_id: String,
      url: String,
    },
  profilePicture: String,
  refreshTokens: [String],
  recentStudySets: [StudySet<ObjectId>],
  createdAt: Date<ISODate>,
  updatedAt: Date<ISODate>
}
```

# StudySet Schema

```
{
  _id: ObjectId,
  ownerId: Account<ObjectId>,
  title: String,
  description: String,
  accessType: String,
  passwordHash: String,
  visibility: String,
  tags: [String],
  starredBy: Account<ObjectId>,
  createdAt: Date<ISODate>,
  updatedAt: Date<ISODate>
}
```

# Term Schema

```
{
  _id: ObjectId,
  setId: StudySet<ObjectId>,
  term: String,
  definition: String,
  langTerm: String,
  langDef: String,
  imageId: ObjectId,
  audioId: ObjectId,
  position: Number,
  version: Number,
  createdAt: Date<ISODate>,
  updatedAt: Date<ISODate>
}
```

# Folder Schema

```
{
  _id: ObjectId,
  createdBy: Account<ObjectId>,
  name: String,
  studySets: [StudySet<ObjectId>],
  createdAt: Date<ISODate>,
  updatedAt: Date<ISODate>
}
```

# SupportTicket Schema

```
{
  _id: ObjectId,
  senderId: Account<ObjectId>,
  subject: String,
  message: String,
  status: String<"pending", "in_progress", "resolved", "closed">,
  priority: String<"low", "medium", "high">,
  assignedTo: ObjectId,
  createdAt: Date<ISODate>,
  updatedAt: Date<ISODate>
}
```

# TicketReply Schema

```
{
  _id: ObjectId,
  ticketId: SupportTicket<ObjectId>,
  senderId: Account<ObjectId>,
  message: String,
  createdAt: Date<ISODate>,
  updatedAt: Date<ISODate>
}
```

# SupportArticle Schema

```
{
  _id: ObjectId,
  title: String,
  slug: String,
  content: String,
  categories: [SupportCategory<ObjectId>],
  authorId: Account<ObjectId>,
  createdAt: Date<ISODate>,
  updatedAt: Date<ISODate>
}
```

# SupportCategory Schema

```
{
  _id: ObjectId,
  title: String,
  slug: String,
  order: Number,
  createdAt: Date<ISODate>,
  updatedAt: Date<ISODate>
}
```

# Like Schema

```
{
  _id: ObjectId,
  setId: StudySet<ObjectId>,
  userId: Account<ObjectId>,
  createdAt: Date<ISODate>,
  updatedAt: Date<ISODate>
}
```

# StaticPage Schema

```
{
  _id: ObjectId,
  title: String,
  slug: String,
  content: String,
  lastEditedBy: Account<ObjectId>,
  createdAt: Date<ISODate>,
  updatedAt: Date<ISODate>
}
```

# Notification Schema

```
{
  _id: ObjectId,
  userId: Account<ObjectId>,
  message: String,
  link: String,
  read: Boolean,
  createdAt: Date<ISODate>,
  updatedAt: Date<ISODate>
}
```

# ActivityLog Schema

```
{
  _id: ObjectId,
  userId: Account<ObjectId>,
  action: String,
  targetId: ObjectId,
  meta: Object,
  createdAt: Date<ISODate>,
  updatedAt: Date<ISODate>
}
```

# SetAnalytics Schema

```
{
  _id: ObjectId,
  setId: StudySet<ObjectId>,
  plays: Number,
  avgScore: Number,
  heatmap: Object,
  createdAt: Date<ISODate>,
  updatedAt: Date<ISODate>
}
```

# StudySetAccess Schema

```
{
  _id: ObjectId,
  userId: Account<ObjectId>,
  setId: StudySet<ObjectId>,
  grantedAt: Date,
  createdAt: Date<ISODate>,
  updatedAt: Date<ISODate>
}
```

# UserSetProgress Schema

```
{
  _id: ObjectId,
  userId: Account<ObjectId>,
  setId: StudySet<ObjectId>,
  studiedCount: Number,
  currentIndex: Number,
  lastStudiedAt: Date,
  createdAt: Date<ISODate>,
  updatedAt: Date<ISODate>
}
```

# TermProgress Schema

```
{
  _id: ObjectId,
  userId: Account<ObjectId>,
  termId: Term<ObjectId>,
  setId: StudySet<ObjectId>,
  confidence: String<"new", "learning", "known">,
  lastAnswer: String,
  isCorrect: Boolean,
  lastReviewedAt: Date,
  easeFactor: Number,
  interval: Number,
  reps: Number,
  versionLearned: Number,
  nextReview: Date,
  createdAt: Date<ISODate>,
  updatedAt: Date<ISODate>
}
```

# StudySession Schema

```
{
  _id: ObjectId,
  userId: Account<ObjectId>,
  setId: StudySet<ObjectId>,
  startedAt: Date,
  endedAt: Date,
  cardsStudied: [Term<ObjectId>],
  currentPosition: Number,
  shuffleSeed: Number,
  createdAt: Date<ISODate>,
  updatedAt: Date<ISODate>
}
```

# TestResult Schema

```
{
  _id: ObjectId,
  userId: Account<ObjectId>,
  setId: StudySet<ObjectId>,
  questions: [Object],
  score: Number,
  total: Number,
  percentage: Number,
  finishedAt: Date,
  createdAt: Date<ISODate>,
  updatedAt: Date<ISODate>
}
```
