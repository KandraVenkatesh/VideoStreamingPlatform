import React from 'react'
import { Button } from './ui/button'
import { Card, CardContent } from './ui/card'
import { Badge } from './ui/badge'
import { ImageWithFallback } from './figma/ImageWithFallback'
import { 
  Play, 
  X, 
  Clock, 
  Star,
  Eye,
  ThumbsUp
} from 'lucide-react'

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
  thumbnailUrl?: string
  views: number
  likes: number
}

interface WatchlistProps {
  videos: Video[]
  onPlayVideo: (video: Video) => void
  onRefresh: () => void
}

export function Watchlist({ videos, onPlayVideo, onRefresh }: WatchlistProps) {
  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`
  }

  const formatViews = (views: number) => {
    if (views >= 1000000) {
      return `${(views / 1000000).toFixed(1)}M views`
    }
    if (views >= 1000) {
      return `${(views / 1000).toFixed(0)}K views`
    }
    return `${views} views`
  }

  const removeFromWatchlist = async (videoId: string) => {
    try {
      // This would normally call the API to remove from watchlist
      console.log('Removing from watchlist:', videoId)
      onRefresh()
    } catch (error) {
      console.error('Failed to remove from watchlist:', error)
    }
  }

  if (videos.length === 0) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl text-white">My Watchlist</h1>
          <Button onClick={onRefresh} variant="outline" className="text-white">
            Refresh
          </Button>
        </div>

        <div className="text-center py-16">
          <div className="max-w-md mx-auto">
            <div className="mb-6">
              <div className="w-24 h-24 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
                <Play className="w-12 h-12 text-gray-600" />
              </div>
            </div>
            <h3 className="text-xl text-white mb-2">Your watchlist is empty</h3>
            <p className="text-gray-400 mb-6">
              Add movies and TV shows to your watchlist to watch them later
            </p>
            <Button className="bg-red-600 hover:bg-red-700 text-white">
              Browse Content
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl text-white">My Watchlist</h1>
        <div className="flex items-center space-x-4">
          <span className="text-gray-400">{videos.length} items</span>
          <Button onClick={onRefresh} variant="outline" className="text-white">
            Refresh
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {videos.map((video) => (
          <Card key={video.id} className="bg-gray-900 border-gray-800 hover:border-gray-700 transition-all duration-200">
            <CardContent className="p-4">
              <div className="flex space-x-4">
                <div className="relative w-48 aspect-video flex-shrink-0">
                  <ImageWithFallback
                    src={video.thumbnailUrl || `https://images.unsplash.com/1600x900/?action,movie,${video.title.replace(/\s+/g, '+')}`}
                    alt={video.title}
                    className="w-full h-full object-cover rounded"
                  />
                  <div className="absolute bottom-2 right-2 bg-black/80 text-white text-xs px-2 py-1 rounded">
                    {formatDuration(video.duration)}
                  </div>
                </div>
                
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="text-white text-lg line-clamp-1">{video.title}</h3>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeFromWatchlist(video.id)}
                      className="text-gray-400 hover:text-red-400"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>

                  <div className="flex items-center space-x-2 mb-2">
                    <Badge variant="outline">{video.rating}</Badge>
                    <span className="text-gray-400">{video.releaseYear}</span>
                    <span className="text-gray-400">•</span>
                    <span className="text-gray-400">{video.director}</span>
                  </div>

                  <div className="flex flex-wrap gap-1 mb-3">
                    {video.genres.slice(0, 4).map((genre) => (
                      <Badge key={genre} variant="secondary" className="text-xs">
                        {genre}
                      </Badge>
                    ))}
                  </div>

                  <p className="text-gray-400 text-sm mb-3 line-clamp-2">
                    {video.description}
                  </p>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4 text-sm text-gray-500">
                      <div className="flex items-center space-x-1">
                        <Eye className="w-4 h-4" />
                        <span>{formatViews(video.views)}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <ThumbsUp className="w-4 h-4" />
                        <span>{(video.likes / 1000).toFixed(0)}K likes</span>
                      </div>
                    </div>
                    
                    <Button
                      onClick={() => onPlayVideo(video)}
                      className="bg-red-600 hover:bg-red-700 text-white"
                    >
                      <Play className="w-4 h-4 mr-2" />
                      Play
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}