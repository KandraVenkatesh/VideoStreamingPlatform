import React, { useState, useEffect } from 'react'
import { Auth } from './components/Auth'
import { VideoPlayer } from './components/VideoPlayer'
import { VideoGrid } from './components/VideoGrid'
import { AdminDashboard } from './components/AdminDashboard'
import { UserProfile } from './components/UserProfile'
import { Watchlist } from './components/Watchlist'
import { Button } from './components/ui/button'
import { Input } from './components/ui/input'
import { Badge } from './components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from './components/ui/avatar'
import { Search, Home, BookmarkPlus, User, LogOut, Play, Shield } from 'lucide-react'
import { api } from './src/utils/api'

interface User {
  id: string
  email: string
  name: string
  isAdmin: boolean
  subscription: string
  watchlist: string[]
  parentalControls: {
    enabled: boolean
    maxRating: string
    blockedContent: string[]
  }
}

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
  thumbnailUrl: string
  streamUrl?: string
  views: number
  likes: number
}

export default function App() {
  const [user, setUser] = useState<User | null>(null)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [loading, setLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState('admin') // 👈 Default to Admin Panel
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [videos, setVideos] = useState<Video[]>([])
  const [watchlist, setWatchlist] = useState<Video[]>([])

  useEffect(() => {
    // 👇 Simulate admin user and skip login
    setUser({
      id: 'admin001',
      email: 'admin@streamflix.com',
      name: 'Admin',
      isAdmin: true,
      subscription: 'premium',
      watchlist: [],
      parentalControls: {
        enabled: false,
        maxRating: 'R',
        blockedContent: []
      }
    })
    setIsAuthenticated(true)
    setLoading(false)
  }, [])

  useEffect(() => {
    if (isAuthenticated) {
      fetchVideos()
      fetchWatchlist()
    }
  }, [isAuthenticated, searchQuery])

  const fetchVideos = async () => {
    try {
      const response = await api.getVideos({
        search: searchQuery || undefined,
        limit: 20
      })
      if (response.success && response.data) {
        setVideos(response.data.videos)
      }
    } catch (error) {
      console.error('Failed to fetch videos:', error)
    }
  }

  const fetchWatchlist = async () => {
    if (!isAuthenticated) return
    try {
      const response = await api.getWatchlist()
      if (response.success && response.data) {
        setWatchlist(response.data.watchlist)
      }
    } catch (error) {
      console.error('Failed to fetch watchlist:', error)
    }
  }

  const handleSignOut = () => {
    api.logout()
    setUser(null)
    setIsAuthenticated(false)
    setCurrentPage('home')
  }

  const playVideo = async (video: Video) => {
    try {
      const response = await api.getVideo(video.id)
      if (response.success && response.data) {
        setSelectedVideo(response.data.video)
        setCurrentPage('player')
        if (isAuthenticated) {
          await api.recordView({
            videoId: video.id,
            watchTime: 0,
            completed: false
          })
        }
      }
    } catch (error) {
      console.error('Failed to load video:', error)
    }
  }

  const addToWatchlist = async (videoId: string) => {
    if (!isAuthenticated) return
    try {
      await api.addToWatchlist(videoId)
      await fetchWatchlist()
    } catch (error) {
      console.error('Failed to add to watchlist:', error)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-white">Loading...</div>
      </div>
    )
  }

  // 🔒 Authentication bypassed
  // if (!isAuthenticated) {
  //   return <Auth onSuccess={() => {
  //     setIsAuthenticated(true)
  //     fetchUserProfile()
  //   }} />
  // }

  const sidebarItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'watchlist', label: 'My Watchlist', icon: BookmarkPlus },
    { id: 'profile', label: 'Profile', icon: User },
    ...(user?.isAdmin ? [{ id: 'admin', label: 'Admin Panel', icon: Shield }] : []),
  ]

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <header className="bg-gray-900 border-b border-gray-800 p-4">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Play className="w-8 h-8 text-red-500" />
              <h1 className="text-xl">StreamFlix</h1>
            </div>
            {currentPage === 'home' && (
              <div className="flex items-center space-x-2 ml-8">
                <Search className="w-5 h-5 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Search movies and TV shows..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && fetchVideos()}
                  className="bg-gray-800 border-gray-700 text-white w-80"
                />
                <Button onClick={fetchVideos} variant="secondary">
                  Search
                </Button>
              </div>
            )}
          </div>
          <div className="flex items-center space-x-4">
            <Badge variant="secondary" className="bg-red-600 text-white">
              {user?.subscription?.toUpperCase() || 'FREE'}
            </Badge>
            <Avatar>
              <AvatarImage src="" />
              <AvatarFallback>{user?.name?.charAt(0) || 'U'}</AvatarFallback>
            </Avatar>
            <Button variant="ghost" onClick={handleSignOut}>
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 bg-gray-900 min-h-screen p-4">
          <nav className="space-y-2">
            {sidebarItems.map((item) => (
              <Button
                key={item.id}
                variant={currentPage === item.id ? "secondary" : "ghost"}
                className="w-full justify-start"
                onClick={() => setCurrentPage(item.id)}
              >
                <item.icon className="w-4 h-4 mr-2" />
                {item.label}
              </Button>
            ))}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6">
          {currentPage === 'home' && (
            <VideoGrid
              videos={videos}
              onPlayVideo={playVideo}
              onAddToWatchlist={addToWatchlist}
              userSubscription={user?.subscription || 'free'}
            />
          )}
          {currentPage === 'watchlist' && (
            <Watchlist
              videos={watchlist}
              onPlayVideo={playVideo}
              onRefresh={fetchWatchlist}
            />
          )}
          {currentPage === 'profile' && user && (
            <UserProfile
              user={user}
              onUpdateUser={setUser}
            />
          )}
          {currentPage === 'admin' && user?.isAdmin && (
            <AdminDashboard />
          )}
          {currentPage === 'player' && selectedVideo && (
            <VideoPlayer
              video={selectedVideo}
              onBack={() => setCurrentPage('home')}
            />
          )}
        </main>
      </div>
    </div>
  )
}
