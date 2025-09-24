import express from 'express'
import { body, validationResult } from 'express-validator'
import User from '../models/User'

const router = express.Router()

// @route   PUT /api/users/subscription
// @desc    Update user subscription
// @access  Private
router.put('/subscription', [
  body('plan').isIn(['free', 'premium', 'pro']).withMessage('Invalid subscription plan')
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

    const { plan } = req.body

    const user = await User.findById(req.user._id)
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      })
    }

    user.subscription = plan
    await user.save()

    res.json({
      success: true,
      message: `Subscription updated to ${plan}`,
      subscription: user.subscription
    })
  } catch (error) {
    console.error('Subscription update error:', error)
    res.status(500).json({
      success: false,
      message: 'Server error updating subscription'
    })
  }
})

// @route   PUT /api/users/parental-controls
// @desc    Update parental controls
// @access  Private
router.put('/parental-controls', [
  body('enabled').isBoolean().withMessage('Enabled must be a boolean'),
  body('maxRating').optional().isIn(['G', 'PG', 'PG-13', 'R', 'NC-17']).withMessage('Invalid rating'),
  body('blockedContent').optional().isArray().withMessage('Blocked content must be an array')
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

    const { enabled, maxRating, blockedContent } = req.body

    const user = await User.findById(req.user._id)
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      })
    }

    user.parentalControls.enabled = enabled
    if (maxRating) user.parentalControls.maxRating = maxRating
    if (blockedContent) user.parentalControls.blockedContent = blockedContent

    await user.save()

    res.json({
      success: true,
      message: 'Parental controls updated',
      parentalControls: user.parentalControls
    })
  } catch (error) {
    console.error('Parental controls update error:', error)
    res.status(500).json({
      success: false,
      message: 'Server error updating parental controls'
    })
  }
})

// @route   PUT /api/users/preferences
// @desc    Update user preferences
// @access  Private
router.put('/preferences', [
  body('autoplay').optional().isBoolean(),
  body('quality').optional().isIn(['auto', '480p', '720p', '1080p', '4K']),
  body('notifications').optional().isBoolean()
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

    const { autoplay, quality, notifications } = req.body

    const user = await User.findById(req.user._id)
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      })
    }

    if (typeof autoplay === 'boolean') user.preferences.autoplay = autoplay
    if (quality) user.preferences.quality = quality
    if (typeof notifications === 'boolean') user.preferences.notifications = notifications

    await user.save()

    res.json({
      success: true,
      message: 'Preferences updated',
      preferences: user.preferences
    })
  } catch (error) {
    console.error('Preferences update error:', error)
    res.status(500).json({
      success: false,
      message: 'Server error updating preferences'
    })
  }
})

// @route   DELETE /api/users/account
// @desc    Delete user account
// @access  Private
router.delete('/account', [
  body('password').exists().withMessage('Password is required for account deletion')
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

    const { password } = req.body

    const user = await User.findById(req.user._id).select('+password')
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      })
    }

    // Verify password
    const isMatch = await user.comparePassword(password)
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: 'Invalid password'
      })
    }

    // Delete user account
    await User.findByIdAndDelete(req.user._id)

    res.json({
      success: true,
      message: 'Account deleted successfully'
    })
  } catch (error) {
    console.error('Account deletion error:', error)
    res.status(500).json({
      success: false,
      message: 'Server error deleting account'
    })
  }
})

export default router