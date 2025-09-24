import express from 'express'
import User from '../models/User'
import Video from '../models/Video'

const router = express.Router()

// @route   GET /api/watchlist
// @desc    Get user's watchlist
// @access  Private
router.get('/', async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate({
        path: 'watchlist',
        match: { isActive: true },
        select: 'title description duration genres rating releaseYear director cast thumbnailUrl views likes'
      })

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      })
    }

    res.json({
      success: true,
      watchlist: user.watchlist
    })
  } catch (error) {
    console.error('Watchlist fetch error:', error)
    res.status(500).json({
      success: false,
      message: 'Server error fetching watchlist'
    })
  }
})

// @route   POST /api/watchlist/:videoId
// @desc    Add video to watchlist
// @access  Private
router.post('/:videoId', async (req, res) => {
  try {
    const { videoId } = req.params

    // Check if video exists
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

    // Check if video is already in watchlist
    if (user.watchlist.includes(video._id)) {
      return res.status(400).json({
        success: false,
        message: 'Video already in watchlist'
      })
    }

    // Add to watchlist
    user.watchlist.push(video._id)
    await user.save()

    res.json({
      success: true,
      message: 'Video added to watchlist'
    })
  } catch (error) {
    console.error('Add to watchlist error:', error)
    res.status(500).json({
      success: false,
      message: 'Server error adding to watchlist'
    })
  }
})

// @route   DELETE /api/watchlist/:videoId
// @desc    Remove video from watchlist
// @access  Private
router.delete('/:videoId', async (req, res) => {
  try {
    const { videoId } = req.params

    const user = await User.findById(req.user._id)
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      })
    }

    // Check if video is in watchlist
    const videoIndex = user.watchlist.findIndex(id => id.toString() === videoId)
    if (videoIndex === -1) {
      return res.status(400).json({
        success: false,
        message: 'Video not in watchlist'
      })
    }

    // Remove from watchlist
    user.watchlist.splice(videoIndex, 1)
    await user.save()

    res.json({
      success: true,
      message: 'Video removed from watchlist'
    })
  } catch (error) {
    console.error('Remove from watchlist error:', error)
    res.status(500).json({
      success: false,
      message: 'Server error removing from watchlist'
    })
  }
})

// @route   DELETE /api/watchlist
// @desc    Clear entire watchlist
// @access  Private
router.delete('/', async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      })
    }

    user.watchlist = []
    await user.save()

    res.json({
      success: true,
      message: 'Watchlist cleared'
    })
  } catch (error) {
    console.error('Clear watchlist error:', error)
    res.status(500).json({
      success: false,
      message: 'Server error clearing watchlist'
    })
  }
})

export default router