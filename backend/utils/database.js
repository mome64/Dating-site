const mongoose = require('mongoose');

// Database connection with retry logic
const connectDB = async (retries = 5) => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      maxPoolSize: 10, // Maintain up to 10 socket connections
      serverSelectionTimeoutMS: 5000, // Keep trying to send operations for 5 seconds
      socketTimeoutMS: 45000, // Close sockets after 45 seconds of inactivity
      bufferMaxEntries: 0, // Disable mongoose buffering
      bufferCommands: false, // Disable mongoose buffering
    });

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    
    // Handle connection events
    mongoose.connection.on('error', (err) => {
      console.error('❌ MongoDB connection error:', err);
    });

    mongoose.connection.on('disconnected', () => {
      console.log('⚠️ MongoDB disconnected');
    });

    mongoose.connection.on('reconnected', () => {
      console.log('✅ MongoDB reconnected');
    });

    // Graceful shutdown
    process.on('SIGINT', async () => {
      try {
        await mongoose.connection.close();
        console.log('📴 MongoDB connection closed through app termination');
        process.exit(0);
      } catch (err) {
        console.error('Error during MongoDB shutdown:', err);
        process.exit(1);
      }
    });

  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    
    if (retries > 0) {
      console.log(`🔄 Retrying connection... (${retries} attempts left)`);
      setTimeout(() => connectDB(retries - 1), 5000);
    } else {
      console.error('💥 Failed to connect to MongoDB after multiple attempts');
      process.exit(1);
    }
  }
};

// Database health check
const checkDBHealth = async () => {
  try {
    const state = mongoose.connection.readyState;
    const states = {
      0: 'disconnected',
      1: 'connected',
      2: 'connecting',
      3: 'disconnecting'
    };
    
    return {
      status: states[state],
      host: mongoose.connection.host,
      name: mongoose.connection.name,
      collections: Object.keys(mongoose.connection.collections).length
    };
  } catch (error) {
    return {
      status: 'error',
      error: error.message
    };
  }
};

// Seed database with sample data (for development)
const seedDatabase = async () => {
  try {
    const User = require('../models/User');
    const userCount = await User.countDocuments();
    
    if (userCount === 0) {
      console.log('🌱 Seeding database with sample data...');
      
      // Create sample users
      const sampleUsers = [
        {
          email: 'emma@example.com',
          password: 'password123',
          name: 'Emma Wilson',
          age: 26,
          gender: 'female',
          location: {
            type: 'Point',
            coordinates: [-73.935242, 40.730610], // NYC coordinates
            address: 'Brooklyn, NY'
          },
          bio: 'Adventure seeker and coffee enthusiast. Love hiking, trying new restaurants, and spontaneous road trips.',
          interests: ['Travel', 'Coffee', 'Hiking', 'Photography'],
          photos: [{
            url: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=800',
            isProfile: true
          }],
          preferences: {
            ageRange: { min: 24, max: 35 },
            maxDistance: 25,
            interestedIn: ['male']
          }
        },
        {
          email: 'alex@example.com',
          password: 'password123',
          name: 'Alex Johnson',
          age: 29,
          gender: 'male',
          location: {
            type: 'Point',
            coordinates: [-73.985428, 40.748817], // NYC coordinates
            address: 'Manhattan, NY'
          },
          bio: 'Musician by night, developer by day. Looking for someone who appreciates good music and great conversations.',
          interests: ['Music', 'Technology', 'Art', 'Coffee'],
          photos: [{
            url: 'https://images.pexels.com/photos/1006227/pexels-photo-1006227.jpeg?auto=compress&cs=tinysrgb&w=800',
            isProfile: true
          }],
          preferences: {
            ageRange: { min: 22, max: 32 },
            maxDistance: 30,
            interestedIn: ['female']
          }
        }
      ];

      for (const userData of sampleUsers) {
        const user = new User(userData);
        await user.save();
      }

      console.log('✅ Database seeded successfully');
    }
  } catch (error) {
    console.error('❌ Error seeding database:', error);
  }
};

module.exports = {
  connectDB,
  checkDBHealth,
  seedDatabase
};