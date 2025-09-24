import express from 'express'
import User from '../models/User'
import Video from '../models/Video'
import { adminMiddleware } from '../middleware/auth'

const router = express.Router()

// All admin routes require admin middleware
router.use(adminMiddleware)

// @route   GET /api/admin/stats
// @desc    Get admin dashboard statistics
// @access  Private/Admin
router.get('/stats', async (req, res) => {
  try {
    // User statistics
    const totalUsers = await User.countDocuments()
    const newUsersThisMonth = await User.countDocuments({
      createdAt: { $gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1) }
    })
    
    const subscriptionCounts = await User.aggregate([
      { $group: { _id: '$subscription', count: { $sum: 1 } } }
    ])

    // Video statistics
    const totalVideos = await Video.countDocuments({ isActive: true })
    const totalViews = await Video.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: null, totalViews: { $sum: '$views' } } }
    ])

    const videosByGenre = await Video.aggregate([
      { $match: { isActive: true } },
      { $unwind: '$genres' },
      { $group: { _id: '$genres', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ])

    // Recent activity
    const recentUsers = await User.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select('name email createdAt subscription')

    const recentVideos = await Video.find({ isActive: true })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('title views likes createdAt')
      .populate('uploadedBy', 'name')

    // Top performing videos
    const topVideos = await Video.find({ isActive: true })
      .sort({ views: -1 })
      .limit(10)
      .select('title views likes createdAt')

    // Monthly growth
    const monthlyUsers = await User.aggregate([
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': -1, '_id.month': -1 } },
      { $limit: 12 }
    ])

    res.json({
      success: true,
      stats: {
        users: {
          total: totalUsers,
          newThisMonth: newUsersThisMonth,
          subscriptions: subscriptionCounts.reduce((acc, item) => {
            acc[item._id] = item.count
            return acc
          }, {} as { [key: string]: number })
        },
        videos: {
          total: totalVideos,
          totalViews: totalViews[0]?.totalViews || 0,
          byGenre: videosByGenre
        },
        recent: {
          users: recentUsers,
          videos: recentVideos
        },
        topVideos,
        monthlyGrowth: monthlyUsers
      }
    })
  } catch (error) {
    console.error('Admin stats error:', error)
    res.status(500).json({
      success: false,
      message: 'Server error fetching admin statistics'
    })
  }
})

// @route   GET /api/admin/users
// @desc    Get all users with pagination
// @access  Private/Admin
router.get('/users', async (req, res) => {
  try {
    const page = parseInt(req.query.page as string) || 1
    const limit = parseInt(req.query.limit as string) || 20
    const skip = (page - 1) * limit

    const search = req.query.search as string
    const subscription = req.query.subscription as string

    // Build query
    const query: any = {}
    
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ]
    }

    if (subscription) {
      query.subscription = subscription
    }

    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)

    const totalUsers = await User.countDocuments(query)
    const totalPages = Math.ceil(totalUsers / limit)

    res.json({
      success: true,
      users,
      pagination: {
        currentPage: page,
        totalPages,
        totalUsers,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1
      }
    })
  } catch (error) {
    console.error('Admin users fetch error:', error)
    res.status(500).json({
      success: false,
      message: 'Server error fetching users'
    })
  }
})

// @route   PUT /api/admin/users/:id
// @desc    Update user (admin can change subscription, admin status)
// @access  Private/Admin
router.put('/users/:id', async (req, res) => {
  try {
    const { subscription, isAdmin } = req.body

    const user = await User.findById(req.params.id).select('-password')
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      })
    }

    // Prevent admin from removing their own admin status
    if (user._id.toString() === req.user._id.toString() && isAdmin === false) {
      return res.status(400).json({
        success: false,
        message: 'Cannot remove your own admin privileges'
      })
    }

    if (subscription) user.subscription = subscription
    if (typeof isAdmin === 'boolean') user.isAdmin = isAdmin

    await user.save()

    res.json({
      success: true,
      message: 'User updated successfully',
      user
    })
  } catch (error) {
    console.error('Admin user update error:', error)
    res.status(500).json({
      success: false,
      message: 'Server error updating user'
    })
  }
})

// @route   GET /api/admin/videos
// @desc    Get all videos for admin management
// @access  Private/Admin
router.get('/videos', async (req, res) => {
  try {
    const page = parseInt(req.query.page as string) || 1
    const limit = parseInt(req.query.limit as string) || 20
    const skip = (page - 1) * limit

    const search = req.query.search as string
    const status = req.query.status as string // 'active' or 'inactive'

    // Build query
    const query: any = {}
    
    if (search) {
      query.$text = { $search: search }
    }

    if (status === 'active') {
      query.isActive = true
    } else if (status === 'inactive') {
      query.isActive = false
    }

    const videos = await Video.find(query)
      .populate('uploadedBy', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)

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
    console.error('Admin videos fetch error:', error)
    res.status(500).json({
      success: false,
      message: 'Server error fetching videos'
    })
  }
})

// @route   PUT /api/admin/videos/:id/status
// @desc    Toggle video active status
// @access  Private/Admin
router.put('/videos/:id/status', async (req, res) => {
  try {
    const video = await Video.findById(req.params.id)
    if (!video) {
      return res.status(404).json({
        success: false,
        message: 'Video not found'
      })
    }

    video.isActive = !video.isActive
    await video.save()

    res.json({
      success: true,
      message: `Video ${video.isActive ? 'activated' : 'deactivated'} successfully`,
      video
    })
  } catch (error) {
    console.error('Admin video status update error:', error)
    res.status(500).json({
      success: false,
      message: 'Server error updating video status'
    })
  }
})

// @route   GET /api/admin/analytics
// @desc    Get detailed analytics for admin
// @access  Private/Admin
router.get('/analytics', async (req, res) => {
  try {
    const timeframe = req.query.timeframe as string || '30d' // 7d, 30d, 90d, 1y

    let startDate: Date
    const endDate = new Date()

    switch (timeframe) {
      case '7d':
        startDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
        break
      case '90d':
        startDate = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000)
        break
      case '1y':
        startDate = new Date(Date.now() - 365 * 24 * 60 * 60 * 1000)
        break
      case '30d':
      default:
        startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
    }

    // User registrations over time
    const userRegistrations = await User.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id': 1 } }
    ])

    // Video views over time
    const videoViews = await Video.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate, $lte: endDate },
          isActive: true
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
          },
          totalViews: { $sum: '$views' },
          videoCount: { $sum: 1 }
        }
      },
      { $sort: { '_id': 1 } }
    ])

    // Most popular videos
    const popularVideos = await Video.find({ isActive: true })
      .sort({ views: -1 })
      .limit(10)
      .select('title views likes createdAt')

    // Revenue estimation (based on subscription counts)
    const revenueData = await User.aggregate([
      {
        $group: {
          _id: '$subscription',
          count: { $sum: 1 }
        }
      }
    ])

    const estimatedRevenue = revenueData.reduce((total, item) => {
      const prices = { free: 0, premium: 9.99, pro: 15.99 }
      return total + (item.count * (prices[item._id as keyof typeof prices] || 0))
    }, 0)

    res.json({
      success: true,
      analytics: {
        timeframe,
        userRegistrations,
        videoViews,
        popularVideos,
        estimatedMonthlyRevenue: estimatedRevenue,
        summary: {
          totalNewUsers: userRegistrations.reduce((sum, day) => sum + day.count, 0),
          totalNewViews: videoViews.reduce((sum, day) => sum + day.totalViews, 0),
          newVideosUploaded: videoViews.reduce((sum, day) => sum + day.videoCount, 0)
        }
      }
    })
  } catch (error) {
    console.error('Admin analytics error:', error)
    res.status(500).json({
      success: false,
      message: 'Server error fetching analytics'
    })
  }
})

export default router