import express from 'express'
import User from '../models/User'
import Video from '../models/Video'

const router = express.Router()

// @route   POST /api/analytics/view
// @desc    Record video view
// @access  Private
router.post('/view', async (req, res) => {
  try {
    const { videoId, watchTime = 0, completed = false } = req.body

    // Validate video exists
    const video = await Video.findOne({ _id: videoId, isActive: true })
    if (!video) {
      return res.status(404).json({
        success: false,
        message: 'Video not found'
      })
    }

    const user = await User.findById(req.user._id)
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      })
    }

    // Update or add to viewing history
    const existingHistoryIndex = user.viewingHistory.findIndex(
      history => history.videoId.toString() === videoId
    )

    if (existingHistoryIndex >= 0) {
      // Update existing history entry
      user.viewingHistory[existingHistoryIndex].watchTime = watchTime
      user.viewingHistory[existingHistoryIndex].completed = completed
      user.viewingHistory[existingHistoryIndex].timestamp = new Date()
    } else {
      // Add new history entry
      user.viewingHistory.push({
        videoId,
        watchTime,
        completed,
        timestamp: new Date()
      })

      // Increment video views for new viewers only
      await video.incrementViews()
    }

    await user.save()

    res.json({
      success: true,
      message: 'View recorded successfully'
    })
  } catch (error) {
    console.error('Analytics view error:', error)
    res.status(500).json({
      success: false,
      message: 'Server error recording view'
    })
  }
})

// @route   GET /api/analytics/history
// @desc    Get user viewing history
// @access  Private
router.get('/history', async (req, res) => {
  try {
    const page = parseInt(req.query.page as string) || 1
    const limit = parseInt(req.query.limit as string) || 20
    const skip = (page - 1) * limit

    const user = await User.findById(req.user._id)
      .populate({
        path: 'viewingHistory.videoId',
        match: { isActive: true },
        select: 'title thumbnailUrl duration genres rating'
      })

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      })
    }

    // Filter out any history items where video was deleted
    const validHistory = user.viewingHistory.filter(history => history.videoId)

    // Sort by most recent first and paginate
    const sortedHistory = validHistory
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(skip, skip + limit)

    const totalItems = validHistory.length
    const totalPages = Math.ceil(totalItems / limit)

    res.json({
      success: true,
      history: sortedHistory,
      pagination: {
        currentPage: page,
        totalPages,
        totalItems,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1
      }
    })
  } catch (error) {
    console.error('History fetch error:', error)
    res.status(500).json({
      success: false,
      message: 'Server error fetching history'
    })
  }
})

// @route   GET /api/analytics/stats
// @desc    Get user viewing statistics
// @access  Private
router.get('/stats', async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      })
    }

    const totalWatchTime = user.viewingHistory.reduce((total, history) => total + history.watchTime, 0)
    const completedVideos = user.viewingHistory.filter(history => history.completed).length
    const totalVideosWatched = user.viewingHistory.length
    const watchlistCount = user.watchlist.length

    // Calculate favorite genres
    const genreCount: { [key: string]: number } = {}
    for (const history of user.viewingHistory) {
      const video = await Video.findById(history.videoId).select('genres')
      if (video && video.genres) {
        video.genres.forEach(genre => {
          genreCount[genre] = (genreCount[genre] || 0) + 1
        })
      }
    }

    const favoriteGenres = Object.entries(genreCount)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([genre, count]) => ({ genre, count }))

    res.json({
      success: true,
      stats: {
        totalWatchTime,
        completedVideos,
        totalVideosWatched,
        watchlistCount,
        favoriteGenres,
        averageWatchTime: totalVideosWatched > 0 ? Math.round(totalWatchTime / totalVideosWatched) : 0,
        completionRate: totalVideosWatched > 0 ? Math.round((completedVideos / totalVideosWatched) * 100) : 0
      }
    })
  } catch (error) {
    console.error('Stats fetch error:', error)
    res.status(500).json({
      success: false,
      message: 'Server error fetching stats'
    })
  }
})

// @route   GET /api/analytics/recommendations
// @desc    Get personalized video recommendations
// @access  Private
router.get('/recommendations', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit as string) || 10

    const user = await User.findById(req.user._id)
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      })
    }

    // Get user's watched video IDs
    const watchedVideoIds = user.viewingHistory.map(history => history.videoId)
    const watchlistVideoIds = user.watchlist

    // Get user's favorite genres based on viewing history
    const genreCount: { [key: string]: number } = {}
    for (const history of user.viewingHistory) {
      const video = await Video.findById(history.videoId).select('genres')
      if (video && video.genres) {
        video.genres.forEach(genre => {
          genreCount[genre] = (genreCount[genre] || 0) + 1
        })
      }
    }

    const favoriteGenres = Object.entries(genreCount)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 3)
      .map(([genre]) => genre)

    // Build recommendation query
    const recommendationQuery: any = {
      isActive: true,
      _id: { 
        $nin: [...watchedVideoIds, ...watchlistVideoIds] // Exclude watched and watchlisted videos
      }
    }

    // If user has favorite genres, prioritize them
    if (favoriteGenres.length > 0) {
      recommendationQuery.genres = { $in: favoriteGenres }
    }

    // Check subscription level for premium content
    if (user.subscription === 'free') {
      recommendationQuery.isPremium = false
    }

    // Get recommendations
    let recommendations = await Video.find(recommendationQuery)
      .sort({ views: -1, likes: -1 }) // Sort by popularity
      .limit(limit)
      .select('title description thumbnailUrl duration genres rating releaseYear views likes isPremium')

    // If not enough recommendations from favorite genres, fill with popular videos
    if (recommendations.length < limit && favoriteGenres.length > 0) {
      const additionalQuery = {
        isActive: true,
        _id: { 
          $nin: [...watchedVideoIds, ...watchlistVideoIds, ...recommendations.map(r => r._id)]
        },
        ...(user.subscription === 'free' && { isPremium: false })
      }

      const additionalRecs = await Video.find(additionalQuery)
        .sort({ views: -1 })
        .limit(limit - recommendations.length)
        .select('title description thumbnailUrl duration genres rating releaseYear views likes isPremium')

      recommendations = [...recommendations, ...additionalRecs]
    }

    res.json({
      success: true,
      recommendations,
      reason: favoriteGenres.length > 0 
        ? `Based on your interest in ${favoriteGenres.join(', ')}` 
        : 'Popular videos you might like'
    })
  } catch (error) {
    console.error('Recommendations error:', error)
    res.status(500).json({
      success: false,
      message: 'Server error generating recommendations'
    })
  }
})

// @route   DELETE /api/analytics/history
// @desc    Clear viewing history
// @access  Private
router.delete('/history', async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      })
    }

    user.viewingHistory = []
    await user.save()

    res.json({
      success: true,
      message: 'Viewing history cleared'
    })
  } catch (error) {
    console.error('Clear history error:', error)
    res.status(500).json({
      success: false,
      message: 'Server error clearing history'
    })
  }
})

export default router