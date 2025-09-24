import React, { useState } from 'react'
import { Button } from './ui/button'
import { Badge } from './ui/badge'
import { Card, CardContent } from './ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs'
import { ImageWithFallback } from './figma/ImageWithFallback'
import { 
  Play, 
  BookmarkPlus, 
  Star, 
  Clock, 
  Eye,
  ThumbsUp,
  Filter,
  Grid,
  List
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

interface VideoGridProps {
  videos: Video[]
  onPlayVideo: (video: Video) => void
  onAddToWatchlist: (videoId: string) => void
  userSubscription: string
}

export function VideoGrid({ videos, onPlayVideo, onAddToWatchlist, userSubscription }: VideoGridProps) {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [selectedGenre, setSelectedGenre] = useState<string>('all')
  const [sortBy, setSortBy] = useState<'newest' | 'popular' | 'rating'>('newest')

  // Sample video data for demo purposes
  const sampleVideos: Video[] = [
    {
      id: '1',
      title: 'The Matrix Resurrections',
      description: 'Return to a world of two realities: one, everyday life; the other, what lies behind it.',
      duration: 148 * 60, // 148 minutes in seconds
      genres: ['Action', 'Sci-Fi'],
      rating: 'R',
      releaseYear: 2021,
      director: 'Lana Wachowski',
      cast: ['Keanu Reeves', 'Carrie-Anne Moss'],
      views: 1250000,
      likes: 89000
    },
    {
      id: '2',
      title: 'Spider-Man: No Way Home',
      description: 'Peter Parker seeks help from Doctor Strange to make the world forget he is Spider-Man.',
      duration: 148 * 60,
      genres: ['Action', 'Adventure', 'Fantasy'],
      rating: 'PG-13',
      releaseYear: 2021,
      director: 'Jon Watts',
      cast: ['Tom Holland', 'Zendaya'],
      views: 2500000,
      likes: 185000
    },
    {
      id: '3',
      title: 'Dune',
      description: 'A noble family becomes embroiled in a war for control over the galaxys most valuable asset.',
      duration: 155 * 60,
      genres: ['Action', 'Adventure', 'Drama'],
      rating: 'PG-13',
      releaseYear: 2021,
      director: 'Denis Villeneuve',
      cast: ['Timothée Chalamet', 'Rebecca Ferguson'],
      views: 890000,
      likes: 125000
    },
    {
      id: '4',
      title: 'The Batman',
      description: 'Batman ventures into Gothams underworld when a sadistic killer leaves behind a trail of cryptic clues.',
      duration: 176 * 60,
      genres: ['Action', 'Crime', 'Drama'],
      rating: 'PG-13',
      releaseYear: 2022,
      director: 'Matt Reeves',
      cast: ['Robert Pattinson', 'Zoë Kravitz'],
      views: 1800000,
      likes: 156000
    },
    {
      id: '5',
      title: 'Top Gun: Maverick',
      description: 'After thirty years, Maverick is still pushing the envelope as a test pilot.',
      duration: 130 * 60,
      genres: ['Action', 'Drama'],
      rating: 'PG-13',
      releaseYear: 2022,
      director: 'Joseph Kosinski',
      cast: ['Tom Cruise', 'Miles Teller'],
      views: 2200000,
      likes: 198000
    },
    {
      id: '6',
      title: 'Stranger Things 4',
      description: 'Its been six months since the Battle of Starcourt, which brought terror and destruction to Hawkins.',
      duration: 75 * 60, // Average episode length
      genres: ['Drama', 'Fantasy', 'Horror'],
      rating: 'TV-14',
      releaseYear: 2022,
      director: 'The Duffer Brothers',
      cast: ['Millie Bobby Brown', 'Finn Wolfhard'],
      views: 3100000,
      likes: 267000
    }
  ]

  // Use sample data if no videos are provided
  const displayVideos = videos.length > 0 ? videos : sampleVideos

  // Get all unique genres
  const allGenres = Array.from(
    new Set(displayVideos.flatMap(video => video.genres))
  ).sort()

  // Filter videos based on selected genre
  const filteredVideos = selectedGenre === 'all' 
    ? displayVideos 
    : displayVideos.filter(video => video.genres.includes(selectedGenre))

  // Sort videos
  const sortedVideos = [...filteredVideos].sort((a, b) => {
    switch (sortBy) {
      case 'popular':
        return b.views - a.views
      case 'rating':
        return b.likes - a.likes
      case 'newest':
      default:
        return b.releaseYear - a.releaseYear
    }
  })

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

  const canWatchPremium = userSubscription === 'premium' || userSubscription === 'pro'

  const VideoCard = ({ video, isLocked = false }: { video: Video; isLocked?: boolean }) => (
    <Card className="bg-gray-900 border-gray-800 hover:border-gray-700 transition-all duration-200 group">
      <CardContent className="p-0">
        <div className="relative aspect-video">
          <ImageWithFallback
            src={`https://images.unsplash.com/1600x900/?action,movie,${video.title.replace(/\s+/g, '+')}`}
            alt={video.title}
            className="w-full h-full object-cover rounded-t-lg"
          />
          
          {/* Overlay */}
          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-200 rounded-t-lg flex items-center justify-center">
            <Button
              onClick={() => onPlayVideo(video)}
              disabled={isLocked}
              className="bg-red-600 hover:bg-red-700 text-white rounded-full p-3"
            >
              <Play className="w-6 h-6" />
            </Button>
          </div>

          {/* Premium Badge */}
          {isLocked && (
            <div className="absolute top-2 right-2">
              <Badge className="bg-yellow-600 text-black">Premium</Badge>
            </div>
          )}

          {/* Duration */}
          <div className="absolute bottom-2 right-2 bg-black/80 text-white text-xs px-2 py-1 rounded">
            {formatDuration(video.duration)}
          </div>
        </div>

        <div className="p-4">
          <div className="flex items-start justify-between mb-2">
            <h3 className="text-white line-clamp-2 group-hover:text-red-400 transition-colors">
              {video.title}
            </h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onAddToWatchlist(video.id)}
              className="text-gray-400 hover:text-white"
            >
              <BookmarkPlus className="w-4 h-4" />
            </Button>
          </div>

          <div className="flex items-center space-x-2 mb-2">
            <Badge variant="outline" className="text-xs">{video.rating}</Badge>
            <span className="text-gray-400 text-sm">{video.releaseYear}</span>
          </div>

          <div className="flex flex-wrap gap-1 mb-3">
            {video.genres.slice(0, 3).map((genre) => (
              <Badge key={genre} variant="secondary" className="text-xs">
                {genre}
              </Badge>
            ))}
          </div>

          <p className="text-gray-400 text-sm line-clamp-2 mb-3">
            {video.description}
          </p>

          <div className="flex items-center justify-between text-xs text-gray-500">
            <div className="flex items-center space-x-1">
              <Eye className="w-3 h-3" />
              <span>{formatViews(video.views)}</span>
            </div>
            <div className="flex items-center space-x-1">
              <ThumbsUp className="w-3 h-3" />
              <span>{(video.likes / 1000).toFixed(0)}K</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl text-white">Browse Content</h2>
        
        <div className="flex items-center space-x-4">
          {/* View Mode Toggle */}
          <div className="flex items-center bg-gray-800 rounded-lg p-1">
            <Button
              variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('grid')}
              className="text-white"
            >
              <Grid className="w-4 h-4" />
            </Button>
            <Button
              variant={viewMode === 'list' ? 'secondary' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('list')}
              className="text-white"
            >
              <List className="w-4 h-4" />
            </Button>
          </div>

          {/* Sort By */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="bg-gray-800 text-white border border-gray-700 rounded px-3 py-2"
          >
            <option value="newest">Newest</option>
            <option value="popular">Most Popular</option>
            <option value="rating">Highest Rated</option>
          </select>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center space-x-4">
        <Filter className="w-5 h-5 text-gray-400" />
        <div className="flex flex-wrap gap-2">
          <Button
            variant={selectedGenre === 'all' ? 'secondary' : 'outline'}
            size="sm"
            onClick={() => setSelectedGenre('all')}
            className={selectedGenre === 'all' ? 'bg-blue-600 hover:bg-blue-700 text-white border-blue-600' : 'text-blue-400 border-blue-500 hover:bg-blue-600 hover:text-white'}
          >
            All Genres
          </Button>
          {allGenres.map((genre) => (
            <Button
              key={genre}
              variant={selectedGenre === genre ? 'secondary' : 'outline'}
              size="sm"
              onClick={() => setSelectedGenre(genre)}
              className="text-white"
            >
              {genre}
            </Button>
          ))}
        </div>
      </div>

      {/* Content Grid */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {sortedVideos.map((video) => {
            // Some content requires premium subscription
            const isPremiumContent = video.genres.includes('Premium') || video.releaseYear >= 2022
            const isLocked = isPremiumContent && !canWatchPremium
            
            return (
              <VideoCard
                key={video.id}
                video={video}
                isLocked={isLocked}
              />
            )
          })}
        </div>
      ) : (
        <div className="space-y-4">
          {sortedVideos.map((video) => {
            const isPremiumContent = video.genres.includes('Premium') || video.releaseYear >= 2022
            const isLocked = isPremiumContent && !canWatchPremium

            return (
              <Card key={video.id} className="bg-gray-900 border-gray-800 hover:border-gray-700 transition-all duration-200">
                <CardContent className="p-4">
                  <div className="flex space-x-4">
                    <div className="relative w-48 aspect-video flex-shrink-0">
                      <ImageWithFallback
                        src={`https://images.unsplash.com/1600x900/?action,movie,${video.title.replace(/\s+/g, '+')}`}
                        alt={video.title}
                        className="w-full h-full object-cover rounded"
                      />
                      {isLocked && (
                        <div className="absolute top-2 right-2">
                          <Badge className="bg-yellow-600 text-black text-xs">Premium</Badge>
                        </div>
                      )}
                      <div className="absolute bottom-2 right-2 bg-black/80 text-white text-xs px-2 py-1 rounded">
                        {formatDuration(video.duration)}
                      </div>
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="text-white text-lg">{video.title}</h3>
                        <div className="flex items-center space-x-2">
                          <Button
                            onClick={() => onPlayVideo(video)}
                            disabled={isLocked}
                            className="bg-red-600 hover:bg-red-700 text-white"
                          >
                            <Play className="w-4 h-4 mr-2" />
                            Play
                          </Button>
                          <Button
                            variant="ghost"
                            onClick={() => onAddToWatchlist(video.id)}
                            className="text-gray-400 hover:text-white"
                          >
                            <BookmarkPlus className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2 mb-2">
                        <Badge variant="outline">{video.rating}</Badge>
                        <span className="text-gray-400">{video.releaseYear}</span>
                        <span className="text-gray-400">•</span>
                        <span className="text-gray-400">{video.director}</span>
                      </div>

                      <div className="flex flex-wrap gap-1 mb-3">
                        {video.genres.map((genre) => (
                          <Badge key={genre} variant="secondary" className="text-xs">
                            {genre}
                          </Badge>
                        ))}
                      </div>

                      <p className="text-gray-400 text-sm mb-3 line-clamp-2">
                        {video.description}
                      </p>

                      <div className="flex items-center justify-between text-sm text-gray-500">
                        <div className="flex items-center space-x-4">
                          <div className="flex items-center space-x-1">
                            <Eye className="w-4 h-4" />
                            <span>{formatViews(video.views)}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <ThumbsUp className="w-4 h-4" />
                            <span>{(video.likes / 1000).toFixed(0)}K likes</span>
                          </div>
                        </div>
                        <div className="text-gray-400">
                          Cast: {video.cast.slice(0, 2).join(', ')}
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      {sortedVideos.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-400 text-lg">No videos found matching your criteria.</p>
          <Button
            onClick={() => setSelectedGenre('all')}
            variant="outline"
            className="mt-4 text-white"
          >
            Clear Filters
          </Button>
        </div>
      )}
    </div>
  )
}