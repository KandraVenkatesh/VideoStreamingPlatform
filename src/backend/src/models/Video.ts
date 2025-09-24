import mongoose, { Document, Schema } from 'mongoose'

export interface IVideo extends Document {
  title: string
  description: string
  duration: number
  genres: string[]
  rating: string
  releaseYear: number
  director: string
  cast: string[]
  thumbnailUrl: string
  videoUrl: string
  quality: string[]
  views: number
  likes: number
  language: string
  subtitles: string[]
  isPremium: boolean
  isActive: boolean
  uploadedBy: mongoose.Types.ObjectId
  createdAt: Date
  updatedAt: Date
}

const videoSchema = new Schema<IVideo>({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  description: {
    type: String,
    required: true,
    maxlength: 2000
  },
  duration: {
    type: Number,
    required: true,
    min: 1
  },
  genres: [{
    type: String,
    required: true,
    enum: [
      'Action', 'Adventure', 'Animation', 'Biography', 'Comedy', 'Crime',
      'Documentary', 'Drama', 'Family', 'Fantasy', 'History', 'Horror',
      'Music', 'Mystery', 'Romance', 'Sci-Fi', 'Sport', 'Thriller',
      'War', 'Western'
    ]
  }],
  rating: {
    type: String,
    required: true,
    enum: ['G', 'PG', 'PG-13', 'R', 'NC-17', 'TV-Y', 'TV-Y7', 'TV-G', 'TV-PG', 'TV-14', 'TV-MA']
  },
  releaseYear: {
    type: Number,
    required: true,
    min: 1900,
    max: new Date().getFullYear() + 5
  },
  director: {
    type: String,
    required: true,
    maxlength: 100
  },
  cast: [{
    type: String,
    maxlength: 100
  }],
  thumbnailUrl: {
    type: String,
    required: true
  },
  videoUrl: {
    type: String,
    required: true
  },
  quality: [{
    type: String,
    enum: ['480p', '720p', '1080p', '4K']
  }],
  views: {
    type: Number,
    default: 0,
    min: 0
  },
  likes: {
    type: Number,
    default: 0,
    min: 0
  },
  language: {
    type: String,
    default: 'English'
  },
  subtitles: [{
    type: String
  }],
  isPremium: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  uploadedBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
})

// Indexes for better performance
videoSchema.index({ title: 'text', description: 'text' })
videoSchema.index({ genres: 1 })
videoSchema.index({ rating: 1 })
videoSchema.index({ releaseYear: -1 })
videoSchema.index({ views: -1 })
videoSchema.index({ isPremium: 1 })
videoSchema.index({ isActive: 1 })
videoSchema.index({ createdAt: -1 })

// Virtual for formatted duration
videoSchema.virtual('formattedDuration').get(function() {
  const hours = Math.floor(this.duration / 3600)
  const minutes = Math.floor((this.duration % 3600) / 60)
  return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`
})

// Method to increment views
videoSchema.methods.incrementViews = function() {
  this.views += 1
  return this.save()
}

// Method to increment likes
videoSchema.methods.incrementLikes = function() {
  this.likes += 1
  return this.save()
}

export default mongoose.model<IVideo>('Video', videoSchema)