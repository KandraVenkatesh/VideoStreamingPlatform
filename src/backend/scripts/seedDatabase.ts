import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import dotenv from 'dotenv'
import User from '../src/models/User'
import Video from '../src/models/Video'

// Load environment variables
dotenv.config()

const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/streamflix')
    console.log('Connected to MongoDB')

    // Clear existing data
    await User.deleteMany({})
    await Video.deleteMany({})
    console.log('Cleared existing data')

    // Create admin user
    const adminUser = new User({
      email: 'admin@demo.com',
      password: 'password',
      name: 'Admin User',
      isAdmin: true,
      subscription: 'pro'
    })
    await adminUser.save()
    console.log('Created admin user')

    // Create regular user
    const regularUser = new User({
      email: 'user@demo.com',
      password: 'password',
      name: 'John Doe',
      isAdmin: false,
      subscription: 'premium'
    })
    await regularUser.save()
    console.log('Created regular user')

    // Create sample videos
    const sampleVideos = [
      {
        title: 'The Matrix Resurrections',
        description: 'Return to a world of two realities: one, everyday life; the other, what lies behind it. To find out if his reality is a construct, to truly know himself, Mr. Anderson will have to choose to follow the white rabbit once more.',
        duration: 8880, // 148 minutes in seconds
        genres: ['Action', 'Sci-Fi'],
        rating: 'R',
        releaseYear: 2021,
        director: 'Lana Wachowski',
        cast: ['Keanu Reeves', 'Carrie-Anne Moss', 'Yahya Abdul-Mateen II'],
        thumbnailUrl: 'https://images.unsplash.com/photo-1440404653325-ab127d49abc1?w=800',
        videoUrl: '/uploads/videos/sample-video.mp4',
        quality: ['720p', '1080p'],
        views: 1250000,
        likes: 89000,
        isPremium: true,
        uploadedBy: adminUser._id
      },
      {
        title: 'Spider-Man: No Way Home',
        description: 'Peter Parker seeks help from Doctor Strange to make the world forget he is Spider-Man. When a spell goes wrong, dangerous foes from other worlds start to appear.',
        duration: 8880,
        genres: ['Action', 'Adventure', 'Fantasy'],
        rating: 'PG-13',
        releaseYear: 2021,
        director: 'Jon Watts',
        cast: ['Tom Holland', 'Zendaya', 'Benedict Cumberbatch'],
        thumbnailUrl: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800',
        videoUrl: '/uploads/videos/sample-video-2.mp4',
        quality: ['720p', '1080p', '4K'],
        views: 2500000,
        likes: 185000,
        isPremium: false,
        uploadedBy: adminUser._id
      },
      {
        title: 'Dune',
        description: 'A noble family becomes embroiled in a war for control over the galaxy\'s most valuable asset while its heir becomes troubled by visions of a dark future.',
        duration: 9300, // 155 minutes
        genres: ['Action', 'Adventure', 'Drama'],
        rating: 'PG-13',
        releaseYear: 2021,
        director: 'Denis Villeneuve',
        cast: ['Timothée Chalamet', 'Rebecca Ferguson', 'Oscar Isaac'],
        thumbnailUrl: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800',
        videoUrl: '/uploads/videos/sample-video-3.mp4',
        quality: ['720p', '1080p', '4K'],
        views: 890000,
        likes: 125000,
        isPremium: true,
        uploadedBy: adminUser._id
      },
      {
        title: 'The Batman',
        description: 'Batman ventures into Gotham City\'s underworld when a sadistic killer leaves behind a trail of cryptic clues.',
        duration: 10560, // 176 minutes
        genres: ['Action', 'Crime', 'Drama'],
        rating: 'PG-13',
        releaseYear: 2022,
        director: 'Matt Reeves',
        cast: ['Robert Pattinson', 'Zoë Kravitz', 'Jeffrey Wright'],
        thumbnailUrl: 'https://images.unsplash.com/photo-1531259736756-6caccf485f81?w=800',
        videoUrl: '/uploads/videos/sample-video-4.mp4',
        quality: ['720p', '1080p'],
        views: 1800000,
        likes: 156000,
        isPremium: false,
        uploadedBy: adminUser._id
      },
      {
        title: 'Top Gun: Maverick',
        description: 'After thirty years, Maverick is still pushing the envelope as a test pilot. Facing a mission that demands the ultimate sacrifice, he must confront his past.',
        duration: 7800, // 130 minutes
        genres: ['Action', 'Drama'],
        rating: 'PG-13',
        releaseYear: 2022,
        director: 'Joseph Kosinski',
        cast: ['Tom Cruise', 'Miles Teller', 'Jennifer Connelly'],
        thumbnailUrl: 'https://images.unsplash.com/photo-1556075798-4825dfaaf498?w=800',
        videoUrl: '/uploads/videos/sample-video-5.mp4',
        quality: ['720p', '1080p', '4K'],
        views: 2200000,
        likes: 198000,
        isPremium: true,
        uploadedBy: adminUser._id
      },
      {
        title: 'Stranger Things 4',
        description: 'It\'s been six months since the Battle of Starcourt, which brought terror and destruction to Hawkins. Struggling with the aftermath, our group of friends are separated for the first time.',
        duration: 4500, // 75 minutes average episode
        genres: ['Drama', 'Fantasy', 'Horror'],
        rating: 'TV-14',
        releaseYear: 2022,
        director: 'The Duffer Brothers',
        cast: ['Millie Bobby Brown', 'Finn Wolfhard', 'David Harbour'],
        thumbnailUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=800',
        videoUrl: '/uploads/videos/sample-video-6.mp4',
        quality: ['720p', '1080p'],
        views: 3100000,
        likes: 267000,
        isPremium: false,
        uploadedBy: adminUser._id
      }
    ]

    // Insert sample videos
    for (const videoData of sampleVideos) {
      const video = new Video(videoData)
      await video.save()
    }
    console.log('Created sample videos')

    // Add some viewing history to regular user
    const videos = await Video.find().limit(3)
    regularUser.viewingHistory = videos.map(video => ({
      videoId: video._id,
      watchTime: Math.floor(Math.random() * video.duration),
      completed: Math.random() > 0.5,
      timestamp: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000) // Random date within last 30 days
    }))

    // Add some videos to watchlist
    regularUser.watchlist = videos.slice(0, 2).map(video => video._id)
    await regularUser.save()
    console.log('Added viewing history and watchlist to regular user')

    console.log('\n🎉 Database seeded successfully!')
    console.log('\n👤 Demo Accounts:')
    console.log('Admin: admin@demo.com / password')
    console.log('User: user@demo.com / password')
    console.log('\n📺 Sample videos created with various genres and ratings')

  } catch (error) {
    console.error('Error seeding database:', error)
  } finally {
    await mongoose.disconnect()
    console.log('Disconnected from MongoDB')
    process.exit(0)
  }
}

// Run the seed function
seedDatabase()