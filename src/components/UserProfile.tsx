import React, { useState } from 'react'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs'
import { Badge } from './ui/badge'
import { Switch } from './ui/switch'
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar'
import { Progress } from './ui/progress'
import { 
  User, 
  Settings, 
  CreditCard, 
  Shield, 
  Bell,
  Eye,
  Clock,
  Star,
  Crown,
  Lock
} from 'lucide-react'
import { api } from '../src/utils/api'

interface User {
  id: string
  email: string
  name: string
  isAdmin: boolean
  subscription: string
  watchlist: string[]
  viewingHistory: Array<{
    videoId: string
    watchTime: number
    completed: boolean
    timestamp: string
  }>
  parentalControls: {
    enabled: boolean
    maxRating: string
    blockedContent: string[]
  }
}

interface UserProfileProps {
  user: User
  onUpdateUser: (user: User) => void
}

export function UserProfile({ user, onUpdateUser }: UserProfileProps) {
  const [activeTab, setActiveTab] = useState('profile')
  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(false)
  
  const [profileData, setProfileData] = useState({
    name: user.name,
    email: user.email
  })

  const [parentalControlsData, setParentalControlsData] = useState(user.parentalControls)

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await api.updateProfile(profileData)
      if (response.success && response.data) {
        onUpdateUser(response.data.user)
        setIsEditing(false)
      }
    } catch (error) {
      console.error('Failed to update profile:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubscriptionChange = async (newPlan: string) => {
    setLoading(true)

    try {
      const response = await api.updateSubscription(newPlan)
      if (response.success) {
        const updatedUser = { ...user, subscription: newPlan }
        onUpdateUser(updatedUser)
      }
    } catch (error) {
      console.error('Failed to update subscription:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleParentalControlsUpdate = async () => {
    setLoading(true)

    try {
      const response = await api.updateParentalControls(parentalControlsData)
      if (response.success) {
        const updatedUser = { ...user, parentalControls: parentalControlsData }
        onUpdateUser(updatedUser)
      }
    } catch (error) {
      console.error('Failed to update parental controls:', error)
    } finally {
      setLoading(false)
    }
  }

  const getSubscriptionBadgeColor = (subscription: string) => {
    switch (subscription) {
      case 'premium':
        return 'bg-yellow-600'
      case 'pro':
        return 'bg-purple-600'
      default:
        return 'bg-gray-600'
    }
  }

  const subscriptionPlans = [
    {
      name: 'Free',
      id: 'free',
      price: '$0',
      features: ['Limited content access', 'SD quality', 'Ads included'],
      current: user.subscription === 'free'
    },
    {
      name: 'Premium',
      id: 'premium',
      price: '$9.99',
      features: ['Full content library', 'HD quality', 'No ads', 'Multiple devices'],
      current: user.subscription === 'premium'
    },
    {
      name: 'Pro',
      id: 'pro',
      price: '$15.99',
      features: ['Everything in Premium', '4K Ultra HD', 'Early access', 'Family sharing'],
      current: user.subscription === 'pro'
    }
  ]

  const formatWatchTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    return `${hours}h ${minutes}m`
  }

  const totalWatchTime = user.viewingHistory?.reduce((total, item) => total + item.watchTime, 0) || 0
  const completedVideos = user.viewingHistory?.filter(item => item.completed).length || 0

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl text-white">Profile Settings</h1>
        <Badge className={`text-white ${getSubscriptionBadgeColor(user.subscription)}`}>
          {user.subscription.toUpperCase()}
        </Badge>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-5 bg-gray-800">
          <TabsTrigger value="profile" className="text-white">Profile</TabsTrigger>
          <TabsTrigger value="subscription" className="text-white">Subscription</TabsTrigger>
          <TabsTrigger value="parental" className="text-white">Parental Controls</TabsTrigger>
          <TabsTrigger value="activity" className="text-white">Activity</TabsTrigger>
          <TabsTrigger value="settings" className="text-white">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="space-y-6">
          <Card className="bg-gray-900 border-gray-800">
            <CardHeader>
              <CardTitle className="text-white flex items-center">
                <User className="w-5 h-5 mr-2" />
                Profile Information
              </CardTitle>
              <CardDescription className="text-gray-400">
                Manage your personal information and preferences
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center space-x-4">
                <Avatar className="w-20 h-20">
                  <AvatarImage src="" />
                  <AvatarFallback className="text-2xl">{user.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="text-white text-lg">{user.name}</h3>
                  <p className="text-gray-400">{user.email}</p>
                  {user.isAdmin && (
                    <Badge className="bg-red-600 text-white mt-1">Administrator</Badge>
                  )}
                </div>
              </div>

              <form onSubmit={handleProfileUpdate} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name" className="text-white">Full Name</Label>
                    <Input
                      id="name"
                      value={profileData.name}
                      onChange={(e) => setProfileData(prev => ({ ...prev, name: e.target.value }))}
                      disabled={!isEditing}
                      className="bg-gray-800 border-gray-700 text-white"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-white">Email Address</Label>
                    <Input
                      id="email"
                      type="email"
                      value={profileData.email}
                      onChange={(e) => setProfileData(prev => ({ ...prev, email: e.target.value }))}
                      disabled={!isEditing}
                      className="bg-gray-800 border-gray-700 text-white"
                    />
                  </div>
                </div>

                <div className="flex items-center space-x-4">
                  {isEditing ? (
                    <>
                      <Button type="submit" className="bg-red-600 hover:bg-red-700 text-white" disabled={loading}>
                        Save Changes
                      </Button>
                      <Button 
                        type="button" 
                        variant="outline" 
                        onClick={() => setIsEditing(false)}
                        className="text-white"
                      >
                        Cancel
                      </Button>
                    </>
                  ) : (
                    <Button 
                      type="button" 
                      onClick={() => setIsEditing(true)}
                      className="bg-red-600 hover:bg-red-700 text-white"
                    >
                      Edit Profile
                    </Button>
                  )}
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="subscription" className="space-y-6">
          <Card className="bg-gray-900 border-gray-800">
            <CardHeader>
              <CardTitle className="text-white flex items-center">
                <CreditCard className="w-5 h-5 mr-2" />
                Subscription Management
              </CardTitle>
              <CardDescription className="text-gray-400">
                Manage your subscription plan and billing
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {subscriptionPlans.map((plan) => (
                  <Card 
                    key={plan.id} 
                    className={`${plan.current ? 'bg-red-900/50 border-red-600' : 'bg-gray-800 border-gray-700'} transition-all duration-200`}
                  >
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-white flex items-center">
                          {plan.name}
                          {plan.name === 'Pro' && <Crown className="w-4 h-4 ml-2 text-yellow-400" />}
                        </CardTitle>
                        {plan.current && (
                          <Badge className="bg-red-600 text-white">Current</Badge>
                        )}
                      </div>
                      <div className="text-2xl text-white">
                        {plan.price}<span className="text-sm text-gray-400">/month</span>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2">
                        {plan.features.map((feature, index) => (
                          <li key={index} className="text-gray-300 text-sm flex items-center">
                            <div className="w-2 h-2 bg-red-500 rounded-full mr-2" />
                            {feature}
                          </li>
                        ))}
                      </ul>
                      {!plan.current && (
                        <Button 
                          onClick={() => handleSubscriptionChange(plan.id)}
                          className="w-full mt-4 bg-red-600 hover:bg-red-700 text-white"
                          disabled={loading}
                        >
                          Upgrade to {plan.name}
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="parental" className="space-y-6">
          <Card className="bg-gray-900 border-gray-800">
            <CardHeader>
              <CardTitle className="text-white flex items-center">
                <Shield className="w-5 h-5 mr-2" />
                Parental Controls
              </CardTitle>
              <CardDescription className="text-gray-400">
                Set content restrictions and viewing limits
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-white">Enable Parental Controls</h4>
                  <p className="text-gray-400 text-sm">Restrict access to age-inappropriate content</p>
                </div>
                <Switch
                  checked={parentalControlsData.enabled}
                  onCheckedChange={(checked) => 
                    setParentalControlsData(prev => ({ ...prev, enabled: checked }))
                  }
                />
              </div>

              {parentalControlsData.enabled && (
                <div className="space-y-4 border-t border-gray-800 pt-4">
                  <div className="space-y-2">
                    <Label className="text-white">Maximum Content Rating</Label>
                    <select
                      value={parentalControlsData.maxRating}
                      onChange={(e) => 
                        setParentalControlsData(prev => ({ ...prev, maxRating: e.target.value }))
                      }
                      className="w-full bg-gray-800 border border-gray-700 text-white rounded px-3 py-2"
                    >
                      <option value="G">G - General Audiences</option>
                      <option value="PG">PG - Parental Guidance</option>
                      <option value="PG-13">PG-13 - Parents Strongly Cautioned</option>
                      <option value="R">R - Restricted</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-white">Blocked Content Types</Label>
                    <div className="grid grid-cols-2 gap-2">
                      {['Violence', 'Language', 'Sexual Content', 'Drug Use'].map((type) => (
                        <label key={type} className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            checked={parentalControlsData.blockedContent.includes(type)}
                            onChange={(e) => {
                              const updatedBlocked = e.target.checked
                                ? [...parentalControlsData.blockedContent, type]
                                : parentalControlsData.blockedContent.filter(item => item !== type)
                              
                              setParentalControlsData(prev => ({ 
                                ...prev, 
                                blockedContent: updatedBlocked 
                              }))
                            }}
                            className="rounded"
                          />
                          <span className="text-gray-300 text-sm">{type}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              <Button 
                onClick={handleParentalControlsUpdate}
                className="bg-red-600 hover:bg-red-700 text-white"
                disabled={loading}
              >
                Save Parental Controls
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="activity" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="bg-gray-900 border-gray-800">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm text-gray-400">Total Watch Time</CardTitle>
                <Clock className="h-4 w-4 text-blue-400" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl text-white">{formatWatchTime(totalWatchTime)}</div>
                <p className="text-xs text-gray-500">All time viewing</p>
              </CardContent>
            </Card>

            <Card className="bg-gray-900 border-gray-800">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm text-gray-400">Completed Videos</CardTitle>
                <Star className="h-4 w-4 text-yellow-400" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl text-white">{completedVideos}</div>
                <p className="text-xs text-gray-500">Fully watched</p>
              </CardContent>
            </Card>

            <Card className="bg-gray-900 border-gray-800">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm text-gray-400">Watchlist Items</CardTitle>
                <Eye className="h-4 w-4 text-green-400" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl text-white">{user.watchlist?.length || 0}</div>
                <p className="text-xs text-gray-500">Saved to watch</p>
              </CardContent>
            </Card>
          </div>

          <Card className="bg-gray-900 border-gray-800">
            <CardHeader>
              <CardTitle className="text-white">Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              {user.viewingHistory?.length > 0 ? (
                <div className="space-y-4">
                  {user.viewingHistory.slice(0, 5).map((item, index) => (
                    <div key={index} className="flex items-center justify-between border-b border-gray-800 pb-2">
                      <div>
                        <p className="text-white">Video watched</p>
                        <p className="text-gray-400 text-sm">
                          {formatWatchTime(item.watchTime)} • {item.completed ? 'Completed' : 'In Progress'}
                        </p>
                      </div>
                      <span className="text-gray-500 text-sm">
                        {new Date(item.timestamp).toLocaleDateString()}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-400 text-center py-8">No viewing history yet</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="space-y-6">
          <Card className="bg-gray-900 border-gray-800">
            <CardHeader>
              <CardTitle className="text-white flex items-center">
                <Settings className="w-5 h-5 mr-2" />
                Account Settings
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-white">Email Notifications</h4>
                  <p className="text-gray-400 text-sm">Receive updates about new content and features</p>
                </div>
                <Switch defaultChecked />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-white">Auto-play Next Episode</h4>
                  <p className="text-gray-400 text-sm">Automatically play the next episode in a series</p>
                </div>
                <Switch defaultChecked />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-white">High Quality Playback</h4>
                  <p className="text-gray-400 text-sm">Use highest available quality (uses more data)</p>
                </div>
                <Switch defaultChecked />
              </div>

              <div className="border-t border-gray-800 pt-6">
                <h4 className="text-white mb-4">Danger Zone</h4>
                <Button variant="destructive" className="bg-red-600 hover:bg-red-700 text-white">
                  Delete Account
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}