import express from 'express'
import { body, query, validationResult } from 'express-validator'
import multer from 'multer'
import path from 'path'
import Video from '../models/Video'
import User from '../models/User'
import { authMiddleware, adminMiddleware } from '../middleware/auth'

const router = express.Router()

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = file.fieldname === 'video' ? 'uploads/videos/' : 'uploads/thumbnails/'
    cb(null, uploadPath)
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname))
  }
})

const upload = multer({
  storage,
  limits: {
    fileSize: 500 * 1024 * 1024, // 500MB limit for videos
  },
  fileFilter: (req, file, cb) => {
    if (file.fieldname === 'video') {
      // Video file validation
      const allowedVideoTypes = /mp4|avi|mkv|mov|wmv|flv|webm/
      const extname = allowedVideoTypes.test(path.extname(file.originalname).toLowerCase())
      const mimetype = allowedVideoTypes.test(file.mimetype)
      
      if (mimetype && extname) {
        return cb(null, true)
      } else {
        cb(new Error('Only video files are allowed'))
      }
    } else if (file.fieldname === 'thumbnail') {
      // Image file validation
      const allowedImageTypes = /jpeg|jpg|png|gif|webp/
      const extname = allowedImageTypes.test(path.extname(file.originalname).toLowerCase())
      const mimetype = allowedImageTypes.test(file.mimetype)
      
      if (mimetype && extname) {
        return cb(null, true)
      } else {
        cb(new Error('Only image files are allowed'))
      }
    }
  }
})

// @route   GET /api/videos
// @desc    Get all videos with pagination and filters
// @access  Public
router.get('/', [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 50 }),
  query('genre').optional().isString(),
  query('search').optional().isString(),
  query('rating').optional().isString(),
  query('year').optional().isInt(),
  query('sort').optional().isIn(['newest', 'oldest', 'popular', 'rating', 'alphabetical'])
], async (req, res) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      })
    }

    const page = parseInt(req.query.page as string) || 1
    const limit = parseInt(req.query.limit as string) || 20
    const skip = (page - 1) * limit

    // Build query
    const query: any = { isActive: true }

    if (req.query.genre) {
      query.genres = { $in: [req.query.genre] }
    }

    if (req.query.rating) {
      query.rating = req.query.rating
    }

    if (req.query.year) {
      query.releaseYear = parseInt(req.query.year as string)
    }

    if (req.query.search) {
      query.$text = { $search: req.query.search }
    }

    // Build sort
    let sort: any = { createdAt: -1 } // default newest first

    switch (req.query.sort) {
      case 'oldest':
        sort = { createdAt: 1 }
        break
      case 'popular':
        sort = { views: -1 }
        break
      case 'rating':
        sort = { likes: -1 }
        break
      case 'alphabetical':
        sort = { title: 1 }
        break
      case 'newest':
      default:
        sort = { createdAt: -1 }
    }

    // Execute query
    const videos = await Video.find(query)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .populate('uploadedBy', 'name')
      .select('-videoUrl') // Don't include video URL in list view

    const totalVideos = await Video.countDocuments(query)
    const totalPages = Math.ceil(totalVideos / limit)

    res.json({
      success: true,
      videos,
      pagination: {
        currentPage: page,
        totalPages,
        totalVideos,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1
      }
    })
  } catch (error) {
    console.error('Videos fetch error:', error)
    res.status(500).json({
      success: false,
      message: 'Server error fetching videos'
    })
  }
})

// @route   GET /api/videos/:id
// @desc    Get single video by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const video = await Video.findOne({ 
      _id: req.params.id, 
      isActive: true 
    }).populate('uploadedBy', 'name')

    if (!video) {
      return res.status(404).json({
        success: false,
        message: 'Video not found'
      })
    }

    res.json({
      success: true,
      video
    })
  } catch (error) {
    console.error('Video fetch error:', error)
    res.status(500).json({
      success: false,
      message: 'Server error fetching video'
    })
  }
})

// @route   POST /api/videos
// @desc    Upload new video (Admin only)
// @access  Private/Admin
router.post('/', authMiddleware, adminMiddleware, upload.fields([
  { name: 'video', maxCount: 1 },
  { name: 'thumbnail', maxCount: 1 }
]), [
  body('title').trim().isLength({ min: 1, max: 200 }).withMessage('Title is required'),
  body('description').trim().isLength({ min: 1, max: 2000 }).withMessage('Description is required'),
  body('duration').isInt({ min: 1 }).withMessage('Duration must be a positive integer'),
  body('genres').isArray().withMessage('Genres must be an array'),
  body('rating').isIn(['G', 'PG', 'PG-13', 'R', 'NC-17', 'TV-Y', 'TV-Y7', 'TV-G', 'TV-PG', 'TV-14', 'TV-MA']),
  body('releaseYear').isInt({ min: 1900 }).withMessage('Release year must be valid'),
  body('director').trim().isLength({ min: 1 }).withMessage('Director is required'),
  body('cast').optional().isArray(),
  body('isPremium').optional().isBoolean()
], async (req, res) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      })
    }

    const files = req.files as { [fieldname: string]: Express.Multer.File[] }
    
    if (!files.video || !files.thumbnail) {
      return res.status(400).json({
        success: false,
        message: 'Both video and thumbnail files are required'
      })
    }

    const {
      title,
      description,
      duration,
      genres,
      rating,
      releaseYear,
      director,
      cast = [],
      language = 'English',
      subtitles = [],
      isPremium = false,
      quality = ['720p', '1080p']
    } = req.body

    const video = new Video({
      title,
      description,
      duration: parseInt(duration),
      genres: Array.isArray(genres) ? genres : JSON.parse(genres),
      rating,
      releaseYear: parseInt(releaseYear),
      director,
      cast: Array.isArray(cast) ? cast : (cast ? JSON.parse(cast) : []),
      thumbnailUrl: `/uploads/thumbnails/${files.thumbnail[0].filename}`,
      videoUrl: `/uploads/videos/${files.video[0].filename}`,
      language,
      subtitles: Array.isArray(subtitles) ? subtitles : (subtitles ? JSON.parse(subtitles) : []),
      isPremium: isPremium === 'true' || isPremium === true,
      quality: Array.isArray(quality) ? quality : JSON.parse(quality),
      uploadedBy: req.user.userId
    })

    await video.save()

    res.status(201).json({
      success: true,
      message: 'Video uploaded successfully',
      video
    })
  } catch (error) {
    console.error('Video upload error:', error)
    res.status(500).json({
      success: false,
      message: 'Server error uploading video'
    })
  }
})

// @route   PUT /api/videos/:id
// @desc    Update video (Admin only)
// @access  Private/Admin
router.put('/:id', authMiddleware, adminMiddleware, [
  body('title').optional().trim().isLength({ min: 1, max: 200 }),
  body('description').optional().trim().isLength({ min: 1, max: 2000 }),
  body('genres').optional().isArray(),
  body('isPremium').optional().isBoolean()
], async (req, res) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      })
    }

    const video = await Video.findById(req.params.id)
    if (!video) {
      return res.status(404).json({
        success: false,
        message: 'Video not found'
      })
    }

    // Update video with provided fields
    Object.keys(req.body).forEach(key => {
      if (req.body[key] !== undefined) {
        video[key as keyof typeof video] = req.body[key]
      }
    })

    await video.save()

    res.json({
      success: true,
      message: 'Video updated successfully',
      video
    })
  } catch (error) {
    console.error('Video update error:', error)
    res.status(500).json({
      success: false,
      message: 'Server error updating video'
    })
  }
})

// @route   DELETE /api/videos/:id
// @desc    Delete video (Admin only)
// @access  Private/Admin
router.delete('/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const video = await Video.findById(req.params.id)
    if (!video) {
      return res.status(404).json({
        success: false,
        message: 'Video not found'
      })
    }

    // Soft delete - mark as inactive
    video.isActive = false
    await video.save()

    res.json({
      success: true,
      message: 'Video deleted successfully'
    })
  } catch (error) {
    console.error('Video delete error:', error)
    res.status(500).json({
      success: false,
      message: 'Server error deleting video'
    })
  }
})

// @route   POST /api/videos/:id/like
// @desc    Like a video
// @access  Private
router.post('/:id/like', authMiddleware, async (req, res) => {
  try {
    const video = await Video.findById(req.params.id)
    if (!video) {
      return res.status(404).json({
        success: false,
        message: 'Video not found'
      })
    }

    await video.incrementLikes()

    res.json({
      success: true,
      message: 'Video liked successfully',
      likes: video.likes
    })
  } catch (error) {
    console.error('Video like error:', error)
    res.status(500).json({
      success: false,
      message: 'Server error liking video'
    })
  }
})

// @route   GET /api/videos/genres/list
// @desc    Get all available genres
// @access  Public
router.get('/genres/list', async (req, res) => {
  try {
    const genres = await Video.distinct('genres', { isActive: true })
    
    res.json({
      success: true,
      genres: genres.sort()
    })
  } catch (error) {
    console.error('Genres fetch error:', error)
    res.status(500).json({
      success: false,
      message: 'Server error fetching genres'
    })
  }
})

export default router