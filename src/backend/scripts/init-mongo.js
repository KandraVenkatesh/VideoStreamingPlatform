// MongoDB initialization script for Docker
db = db.getSiblingDB('streamflix');

// Create collections
db.createCollection('users');
db.createCollection('videos');

// Create indexes for better performance
db.users.createIndex({ email: 1 }, { unique: true });
db.videos.createIndex({ title: "text", description: "text" });
db.videos.createIndex({ genres: 1 });
db.videos.createIndex({ views: -1 });

print('Database initialized successfully');