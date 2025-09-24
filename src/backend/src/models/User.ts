import mongoose, { Document, Schema } from 'mongoose'
import bcrypt from 'bcryptjs'

export interface IUser extends Document {
  email: string
  password: string
  name: string
  isAdmin: boolean
  subscription: 'free' | 'premium' | 'pro'
  avatar?: string
  watchlist: mongoose.Types.ObjectId[]
  viewingHistory: Array<{
    videoId: mongoose.Types.ObjectId
    watchTime: number
    completed: boolean
    timestamp: Date
  }>
  parentalControls: {
    enabled: boolean
    maxRating: string
    blockedContent: string[]
  }
  preferences: {
    autoplay: boolean
    quality: string
    notifications: boolean
  }
  lastLogin: Date
  createdAt: Date
  updatedAt: Date
  comparePassword(candidatePassword: string): Promise<boolean>
}

const userSchema = new Schema<IUser>({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 50
  },
  isAdmin: {
    type: Boolean,
    default: false
  },
  subscription: {
    type: String,
    enum: ['free', 'premium', 'pro'],
    default: 'free'
  },
  avatar: {
    type: String,
    default: null
  },
  watchlist: [{
    type: Schema.Types.ObjectId,
    ref: 'Video'
  }],
  viewingHistory: [{
    videoId: {
      type: Schema.Types.ObjectId,
      ref: 'Video',
      required: true
    },
    watchTime: {
      type: Number,
      default: 0
    },
    completed: {
      type: Boolean,
      default: false
    },
    timestamp: {
      type: Date,
      default: Date.now
    }
  }],
  parentalControls: {
    enabled: {
      type: Boolean,
      default: false
    },
    maxRating: {
      type: String,
      enum: ['G', 'PG', 'PG-13', 'R', 'NC-17'],
      default: 'PG-13'
    },
    blockedContent: [{
      type: String
    }]
  },
  preferences: {
    autoplay: {
      type: Boolean,
      default: true
    },
    quality: {
      type: String,
      enum: ['auto', '480p', '720p', '1080p', '4K'],
      default: 'auto'
    },
    notifications: {
      type: Boolean,
      default: true
    }
  },
  lastLogin: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
})

// Index for better performance
userSchema.index({ email: 1 })
userSchema.index({ subscription: 1 })
userSchema.index({ 'viewingHistory.videoId': 1 })

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next()
  
  try {
    const salt = await bcrypt.genSalt(12)
    this.password = await bcrypt.hash(this.password, salt)
    next()
  } catch (error) {
    next(error as Error)
  }
})

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword: string): Promise<boolean> {
  return bcrypt.compare(candidatePassword, this.password)
}

// Remove password from JSON output
userSchema.methods.toJSON = function() {
  const userObject = this.toObject()
  delete userObject.password
  return userObject
}

export default mongoose.model<IUser>('User', userSchema)