import React, { useState, useEffect } from 'react'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs'
import { Badge } from './ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table'
import { Progress } from './ui/progress'
import { Textarea } from './ui/textarea'
import { 
  Users, 
  Video, 
  Eye, 
  DollarSign, 
  TrendingUp, 
  Plus,
  Edit,
  Trash2,
  BarChart3,
  Settings,
  Upload
} from 'lucide-react'
import { api } from '../src/utils/api'

interface AdminStats {
  totalUsers: number
  totalVideos: number
  totalViews: number
  subscriptionCounts: Record<string, number>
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
  views: number
  likes: number
}

interface AdminDashboardProps {}

export function AdminDashboard() {
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [videos, setVideos] = useState<Video[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('overview')
  const [isAddingVideo, setIsAddingVideo] = useState(false)

  const [newVideo, setNewVideo] = useState({
    title: '',
    description: '',
    duration: '',
    genres: '',
    rating: 'PG',
    releaseYear: new Date().getFullYear(),
    director: '',
    cast: '',
    thumbnailUrl: '',
    filePath: ''
  })

  useEffect(() => {
    fetchStats()
    fetchVideos()
  }, [])

  const fetchStats = async () => {
    try {
      const response = await api.getAdminStats()
      if (response.success && response.data) {
        setStats(response.data.stats)
      }
    } catch (error) {
      console.error('Failed to fetch admin stats:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchVideos = async () => {
    try {
      const response = await api.getVideos({ limit: 50 })
      if (response.success && response.data) {
        setVideos(response.data.videos || [])
      }
    } catch (error) {
      console.error('Failed to fetch videos:', error)
    }
  }

  const handleAddVideo = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      // For demo purposes, we'll just show a success message
      // In a real app, you'd upload the video file and create the video record
      console.log('Adding video:', newVideo)
      
      setIsAddingVideo(false)
      setNewVideo({
        title: '',
        description: '',
        duration: '',
        genres: '',
        rating: 'PG',
        releaseYear: new Date().getFullYear(),
        director: '',
        cast: '',
        thumbnailUrl: '',
        filePath: ''
      })
      
      // In a real implementation, you would:
      // const formData = new FormData()
      // formData.append('title', newVideo.title)
      // ... append other fields
      // const response = await api.uploadVideo(formData)
      
      await fetchVideos()
      await fetchStats()
    } catch (error) {
      console.error('Failed to add video:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`
  }

  const formatViews = (views: number) => {
    if (views >= 1000000) {
      return `${(views / 1000000).toFixed(1)}M`
    }
    if (views >= 1000) {
      return `${(views / 1000).toFixed(0)}K`
    }
    return views.toString()
  }

  if (loading && !stats) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-white">Loading admin dashboard...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl text-white">Admin Dashboard</h1>
        <Badge className="bg-red-600 text-white">Administrator</Badge>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4 bg-gray-800">
          <TabsTrigger value="overview" className="text-white">Overview</TabsTrigger>
          <TabsTrigger value="videos" className="text-white">Videos</TabsTrigger>
          <TabsTrigger value="users" className="text-white">Users</TabsTrigger>
          <TabsTrigger value="analytics" className="text-white">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="bg-gray-900 border-gray-800">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm text-gray-400">Total Users</CardTitle>
                <Users className="h-4 w-4 text-blue-400" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl text-white">{stats?.totalUsers || 0}</div>
                <p className="text-xs text-gray-500">Active subscribers</p>
              </CardContent>
            </Card>

            <Card className="bg-gray-900 border-gray-800">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm text-gray-400">Total Videos</CardTitle>
                <Video className="h-4 w-4 text-green-400" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl text-white">{stats?.totalVideos || 0}</div>
                <p className="text-xs text-gray-500">Content library</p>
              </CardContent>
            </Card>

            <Card className="bg-gray-900 border-gray-800">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm text-gray-400">Total Views</CardTitle>
                <Eye className="h-4 w-4 text-purple-400" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl text-white">{formatViews(stats?.totalViews || 0)}</div>
                <p className="text-xs text-gray-500">All time views</p>
              </CardContent>
            </Card>

            <Card className="bg-gray-900 border-gray-800">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm text-gray-400">Revenue</CardTitle>
                <DollarSign className="h-4 w-4 text-yellow-400" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl text-white">$24,500</div>
                <p className="text-xs text-gray-500">Monthly recurring</p>
              </CardContent>
            </Card>
          </div>

          {/* Subscription Breakdown */}
          <Card className="bg-gray-900 border-gray-800">
            <CardHeader>
              <CardTitle className="text-white">Subscription Breakdown</CardTitle>
              <CardDescription className="text-gray-400">
                Current subscription distribution
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {stats?.subscriptionCounts && Object.entries(stats.subscriptionCounts).map(([plan, count]) => {
                  const total = Object.values(stats.subscriptionCounts).reduce((a, b) => a + b, 0)
                  const percentage = (count / total) * 100

                  return (
                    <div key={plan} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-white capitalize">{plan}</span>
                        <span className="text-gray-400">{count} users ({percentage.toFixed(1)}%)</span>
                      </div>
                      <Progress value={percentage} className="h-2" />
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card className="bg-gray-900 border-gray-800">
            <CardHeader>
              <CardTitle className="text-white">Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center space-x-4">
                  <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                  <span className="text-gray-300">New user registration: john@example.com</span>
                  <span className="text-gray-500 text-sm">2 minutes ago</span>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                  <span className="text-gray-300">Video uploaded: "The Matrix Resurrections"</span>
                  <span className="text-gray-500 text-sm">1 hour ago</span>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
                  <span className="text-gray-300">Premium subscription activated</span>
                  <span className="text-gray-500 text-sm">3 hours ago</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="videos" className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl text-white">Video Management</h2>
            <Button 
              onClick={() => setIsAddingVideo(true)}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Video
            </Button>
          </div>

          {isAddingVideo && (
            <Card className="bg-gray-900 border-gray-800">
              <CardHeader>
                <CardTitle className="text-white">Add New Video</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleAddVideo} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="title" className="text-white">Title</Label>
                      <Input
                        id="title"
                        value={newVideo.title}
                        onChange={(e) => setNewVideo(prev => ({ ...prev, title: e.target.value }))}
                        className="bg-gray-800 border-gray-700 text-white"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="director" className="text-white">Director</Label>
                      <Input
                        id="director"
                        value={newVideo.director}
                        onChange={(e) => setNewVideo(prev => ({ ...prev, director: e.target.value }))}
                        className="bg-gray-800 border-gray-700 text-white"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="duration" className="text-white">Duration (minutes)</Label>
                      <Input
                        id="duration"
                        type="number"
                        value={newVideo.duration}
                        onChange={(e) => setNewVideo(prev => ({ ...prev, duration: e.target.value }))}
                        className="bg-gray-800 border-gray-700 text-white"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="releaseYear" className="text-white">Release Year</Label>
                      <Input
                        id="releaseYear"
                        type="number"
                        value={newVideo.releaseYear}
                        onChange={(e) => setNewVideo(prev => ({ ...prev, releaseYear: parseInt(e.target.value) }))}
                        className="bg-gray-800 border-gray-700 text-white"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="rating" className="text-white">Rating</Label>
                      <select
                        id="rating"
                        value={newVideo.rating}
                        onChange={(e) => setNewVideo(prev => ({ ...prev, rating: e.target.value }))}
                        className="w-full bg-gray-800 border border-gray-700 text-white rounded px-3 py-2"
                      >
                        <option value="G">G</option>
                        <option value="PG">PG</option>
                        <option value="PG-13">PG-13</option>
                        <option value="R">R</option>
                        <option value="NC-17">NC-17</option>
                      </select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="genres" className="text-white">Genres (comma-separated)</Label>
                      <Input
                        id="genres"
                        value={newVideo.genres}
                        onChange={(e) => setNewVideo(prev => ({ ...prev, genres: e.target.value }))}
                        placeholder="Action, Drama, Thriller"
                        className="bg-gray-800 border-gray-700 text-white"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="cast" className="text-white">Cast (comma-separated)</Label>
                    <Input
                      id="cast"
                      value={newVideo.cast}
                      onChange={(e) => setNewVideo(prev => ({ ...prev, cast: e.target.value }))}
                      placeholder="Actor 1, Actor 2, Actor 3"
                      className="bg-gray-800 border-gray-700 text-white"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description" className="text-white">Description</Label>
                    <Textarea
                      id="description"
                      value={newVideo.description}
                      onChange={(e) => setNewVideo(prev => ({ ...prev, description: e.target.value }))}
                      className="bg-gray-800 border-gray-700 text-white"
                      rows={3}
                      required
                    />
                  </div>

                  <div className="flex items-center space-x-4">
                    <Button type="submit" className="bg-red-600 hover:bg-red-700 text-white">
                      Add Video
                    </Button>
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => setIsAddingVideo(false)}
                      className="text-white"
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}

          {/* Videos Table */}
          <Card className="bg-gray-900 border-gray-800">
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="border-gray-800">
                    <TableHead className="text-gray-400">Title</TableHead>
                    <TableHead className="text-gray-400">Genre</TableHead>
                    <TableHead className="text-gray-400">Rating</TableHead>
                    <TableHead className="text-gray-400">Duration</TableHead>
                    <TableHead className="text-gray-400">Views</TableHead>
                    <TableHead className="text-gray-400">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {videos.map((video) => (
                    <TableRow key={video.id} className="border-gray-800">
                      <TableCell className="text-white">{video.title}</TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {video.genres.slice(0, 2).map((genre) => (
                            <Badge key={genre} variant="secondary" className="text-xs">
                              {genre}
                            </Badge>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{video.rating}</Badge>
                      </TableCell>
                      <TableCell className="text-gray-300">{formatDuration(video.duration)}</TableCell>
                      <TableCell className="text-gray-300">{formatViews(video.views)}</TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <Button variant="ghost" size="sm" className="text-gray-400 hover:text-white">
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="sm" className="text-gray-400 hover:text-red-400">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="users" className="space-y-6">
          <Card className="bg-gray-900 border-gray-800">
            <CardHeader>
              <CardTitle className="text-white">User Management</CardTitle>
              <CardDescription className="text-gray-400">
                Manage user accounts and subscriptions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <Users className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                <p className="text-gray-400">User management interface coming soon...</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <Card className="bg-gray-900 border-gray-800">
            <CardHeader>
              <CardTitle className="text-white">Analytics & Reports</CardTitle>
              <CardDescription className="text-gray-400">
                Detailed analytics and performance metrics
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <BarChart3 className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                <p className="text-gray-400">Advanced analytics dashboard coming soon...</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}