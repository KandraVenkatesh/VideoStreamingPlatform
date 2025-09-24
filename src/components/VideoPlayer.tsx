import React, { useRef, useEffect, useState } from 'react'
import { Button } from './ui/button'
import { Progress } from './ui/progress'
import { Badge } from './ui/badge'
import { Slider } from './ui/slider'
import { 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  Maximize, 
  ArrowLeft, 
  Settings,
  SkipBack,
  SkipForward,
  BookmarkPlus,
  ThumbsUp,
  Share
} from 'lucide-react'
import { api } from '../src/utils/api'

interface Video {
  id: string
  title: string
  description: string
  duration: number
  genres: string[]
  rating: string
  releaseYear: number
  director: string
  cast: string[]
  streamUrl?: string
  videoUrl?: string
  views: number
  likes: number
}

interface VideoPlayerProps {
  video: Video
  onBack: () => void
}

export function VideoPlayer({ video, onBack }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(1)
  const [isMuted, setIsMuted] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [showControls, setShowControls] = useState(true)
  const [quality, setQuality] = useState('1080p')
  const [playbackSpeed, setPlaybackSpeed] = useState(1)
  const [buffered, setBuffered] = useState(0)
  const [watchTime, setWatchTime] = useState(0)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    const updateTime = () => {
      setCurrentTime(video.currentTime)
      setWatchTime(prev => prev + 1)
    }

    const updateDuration = () => {
      setDuration(video.duration)
    }

    const updateBuffered = () => {
      if (video.buffered.length > 0) {
        const bufferedEnd = video.buffered.end(video.buffered.length - 1)
        const bufferedPercent = (bufferedEnd / video.duration) * 100
        setBuffered(bufferedPercent)
      }
    }

    video.addEventListener('timeupdate', updateTime)
    video.addEventListener('loadedmetadata', updateDuration)
    video.addEventListener('progress', updateBuffered)

    return () => {
      video.removeEventListener('timeupdate', updateTime)
      video.removeEventListener('loadedmetadata', updateDuration)
      video.removeEventListener('progress', updateBuffered)
    }
  }, [])

  useEffect(() => {
    // Auto-hide controls after 3 seconds of inactivity
    const timer = setTimeout(() => {
      if (isPlaying) {
        setShowControls(false)
      }
    }, 3000)

    return () => clearTimeout(timer)
  }, [showControls, isPlaying])

  useEffect(() => {
    // Send analytics every 30 seconds
    const analyticsInterval = setInterval(() => {
      if (watchTime > 0) {
        sendAnalytics()
      }
    }, 30000)

    return () => clearInterval(analyticsInterval)
  }, [watchTime])

  const sendAnalytics = async () => {
    try {
      await api.recordView({
        videoId: video.id,
        watchTime: watchTime,
        completed: currentTime >= duration * 0.9
      })
    } catch (error) {
      console.error('Failed to send analytics:', error)
    }
  }

  const togglePlay = () => {
    const videoElement = videoRef.current
    if (!videoElement) return

    if (isPlaying) {
      videoElement.pause()
    } else {
      videoElement.play()
    }
    setIsPlaying(!isPlaying)
  }

  const handleSeek = (value: number[]) => {
    const videoElement = videoRef.current
    if (!videoElement) return

    const newTime = (value[0] / 100) * duration
    videoElement.currentTime = newTime
    setCurrentTime(newTime)
  }

  const handleVolumeChange = (value: number[]) => {
    const videoElement = videoRef.current
    if (!videoElement) return

    const newVolume = value[0] / 100
    videoElement.volume = newVolume
    setVolume(newVolume)
    setIsMuted(newVolume === 0)
  }

  const toggleMute = () => {
    const videoElement = videoRef.current
    if (!videoElement) return

    if (isMuted) {
      videoElement.volume = volume
      setIsMuted(false)
    } else {
      videoElement.volume = 0
      setIsMuted(true)
    }
  }

  const toggleFullscreen = () => {
    const videoElement = videoRef.current
    if (!videoElement) return

    if (!isFullscreen) {
      if (videoElement.requestFullscreen) {
        videoElement.requestFullscreen()
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen()
      }
    }
    setIsFullscreen(!isFullscreen)
  }

  const skip = (seconds: number) => {
    const videoElement = videoRef.current
    if (!videoElement) return

    videoElement.currentTime += seconds
  }

  const changePlaybackSpeed = (speed: number) => {
    const videoElement = videoRef.current
    if (!videoElement) return

    videoElement.playbackRate = speed
    setPlaybackSpeed(speed)
  }

  const formatTime = (time: number) => {
    const hours = Math.floor(time / 3600)
    const minutes = Math.floor((time % 3600) / 60)
    const seconds = Math.floor(time % 60)

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
    }
    return `${minutes}:${seconds.toString().padStart(2, '0')}`
  }

  const progressPercentage = duration > 0 ? (currentTime / duration) * 100 : 0

  return (
    <div className="relative w-full h-screen bg-black">
      {/* Video Element */}
      <video
        ref={videoRef}
        src={video.streamUrl || video.videoUrl || `https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_1mb.mp4`}
        className="w-full h-full object-contain cursor-pointer"
        onClick={() => setShowControls(!showControls)}
        onMouseMove={() => setShowControls(true)}
      />

      {/* Overlay Controls */}
      {showControls && (
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/50 flex flex-col justify-between">
          {/* Top Bar */}
          <div className="flex items-center justify-between p-6">
            <Button 
              variant="ghost" 
              onClick={onBack}
              className="text-white hover:bg-white/20"
            >
              <ArrowLeft className="w-5 h-5 mr-2" />
              Back
            </Button>

            <div className="flex items-center space-x-4">
              <Button variant="ghost" className="text-white hover:bg-white/20">
                <BookmarkPlus className="w-5 h-5" />
              </Button>
              <Button variant="ghost" className="text-white hover:bg-white/20">
                <ThumbsUp className="w-5 h-5" />
              </Button>
              <Button variant="ghost" className="text-white hover:bg-white/20">
                <Share className="w-5 h-5" />
              </Button>
            </div>
          </div>

          {/* Center Play Button (when paused) */}
          {!isPlaying && (
            <div className="flex items-center justify-center">
              <Button
                onClick={togglePlay}
                size="lg"
                className="bg-white/20 hover:bg-white/30 text-white rounded-full p-4"
              >
                <Play className="w-12 h-12" />
              </Button>
            </div>
          )}

          {/* Bottom Controls */}
          <div className="p-6">
            {/* Progress Bar */}
            <div className="mb-4">
              <div className="relative">
                {/* Buffered Progress */}
                <div 
                  className="absolute top-0 h-2 bg-gray-600 rounded-full"
                  style={{ width: `${buffered}%` }}
                />
                
                {/* Progress Bar */}
                <Slider
                  value={[progressPercentage]}
                  onValueChange={handleSeek}
                  max={100}
                  step={0.1}
                  className="w-full"
                />
              </div>
              
              <div className="flex justify-between text-sm text-white mt-1">
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(duration)}</span>
              </div>
            </div>

            {/* Control Buttons */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <Button
                  onClick={() => skip(-10)}
                  variant="ghost"
                  size="sm"
                  className="text-white hover:bg-white/20"
                >
                  <SkipBack className="w-5 h-5" />
                </Button>

                <Button
                  onClick={togglePlay}
                  variant="ghost"
                  size="sm"
                  className="text-white hover:bg-white/20"
                >
                  {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
                </Button>

                <Button
                  onClick={() => skip(10)}
                  variant="ghost"
                  size="sm"
                  className="text-white hover:bg-white/20"
                >
                  <SkipForward className="w-5 h-5" />
                </Button>

                {/* Volume Control */}
                <div className="flex items-center space-x-2">
                  <Button
                    onClick={toggleMute}
                    variant="ghost"
                    size="sm"
                    className="text-white hover:bg-white/20"
                  >
                    {isMuted || volume === 0 ? 
                      <VolumeX className="w-5 h-5" /> : 
                      <Volume2 className="w-5 h-5" />
                    }
                  </Button>
                  <Slider
                    value={[isMuted ? 0 : volume * 100]}
                    onValueChange={handleVolumeChange}
                    max={100}
                    className="w-20"
                  />
                </div>

                {/* Time Display */}
                <span className="text-white text-sm">
                  {formatTime(currentTime)} / {formatTime(duration)}
                </span>
              </div>

              <div className="flex items-center space-x-4">
                {/* Quality Selector */}
                <select
                  value={quality}
                  onChange={(e) => setQuality(e.target.value)}
                  className="bg-black/50 text-white border border-gray-600 rounded px-2 py-1 text-sm"
                >
                  <option value="480p">480p</option>
                  <option value="720p">720p</option>
                  <option value="1080p">1080p</option>
                  <option value="4K">4K</option>
                </select>

                {/* Speed Control */}
                <select
                  value={playbackSpeed}
                  onChange={(e) => changePlaybackSpeed(parseFloat(e.target.value))}
                  className="bg-black/50 text-white border border-gray-600 rounded px-2 py-1 text-sm"
                >
                  <option value={0.5}>0.5x</option>
                  <option value={0.75}>0.75x</option>
                  <option value={1}>1x</option>
                  <option value={1.25}>1.25x</option>
                  <option value={1.5}>1.5x</option>
                  <option value={2}>2x</option>
                </select>

                <Button
                  onClick={toggleFullscreen}
                  variant="ghost"
                  size="sm"
                  className="text-white hover:bg-white/20"
                >
                  <Maximize className="w-5 h-5" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Video Information Overlay */}
      {showControls && (
        <div className="absolute top-20 left-6 max-w-md">
          <h1 className="text-white text-2xl mb-2">{video.title}</h1>
          <div className="flex items-center space-x-2 mb-2">
            <Badge variant="secondary">{video.rating}</Badge>
            <span className="text-gray-300">{video.releaseYear}</span>
            <span className="text-gray-300">•</span>
            <span className="text-gray-300">{formatTime(video.duration)}</span>
          </div>
          <div className="flex flex-wrap gap-1 mb-2">
            {video.genres.map((genre) => (
              <Badge key={genre} variant="outline" className="text-gray-300">
                {genre}
              </Badge>
            ))}
          </div>
          <p className="text-gray-300 text-sm line-clamp-3">{video.description}</p>
        </div>
      )}
    </div>
  )
}