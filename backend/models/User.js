const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 50
  },
  age: {
    type: Number,
    required: true,
    min: 18,
    max: 100
  },
  gender: {
    type: String,
    required: true,
    enum: ['male', 'female', 'non-binary', 'other']
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true
    },
    address: {
      type: String,
      required: true
    }
  },
  bio: {
    type: String,
    maxlength: 500,
    default: ''
  },
  photos: [{
    url: {
      type: String,
      required: true
    },
    isProfile: {
      type: Boolean,
      default: false
    },
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],
  interests: [{
    type: String,
    trim: true
  }],
  preferences: {
    ageRange: {
      min: {
        type: Number,
        default: 18,
        min: 18
      },
      max: {
        type: Number,
        default: 50,
        max: 100
      }
    },
    maxDistance: {
      type: Number,
      default: 50, // kilometers
      min: 1,
      max: 500
    },
    interestedIn: [{
      type: String,
      enum: ['male', 'female', 'non-binary', 'other']
    }]
  },
  settings: {
    notifications: {
      push: { type: Boolean, default: true },
      email: { type: Boolean, default: true },
      messages: { type: Boolean, default: true },
      matches: { type: Boolean, default: true },
      likes: { type: Boolean, default: false }
    },
    privacy: {
      showOnlineStatus: { type: Boolean, default: true },
      showDistance: { type: Boolean, default: true },
      showAge: { type: Boolean, default: true }
    },
    discovery: {
      showMe: { type: Boolean, default: true }
    }
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  isPremium: {
    type: Boolean,
    default: false
  },
  lastActive: {
    type: Date,
    default: Date.now
  },
  isOnline: {
    type: Boolean,
    default: false
  },
  profileViews: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Create geospatial index for location-based queries
userSchema.index({ location: '2dsphere' });

// Index for efficient queries
userSchema.index({ age: 1, gender: 1, 'location.coordinates': '2dsphere' });
userSchema.index({ lastActive: -1 });
userSchema.index({ isVerified: 1, isPremium: 1 });

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Update the updatedAt field before saving
userSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Get profile photo
userSchema.methods.getProfilePhoto = function() {
  const profilePhoto = this.photos.find(photo => photo.isProfile);
  return profilePhoto ? profilePhoto.url : (this.photos[0] ? this.photos[0].url : null);
};

// Calculate age from birthdate (if we had birthdate instead of age)
userSchema.methods.calculateDistance = function(otherUser) {
  const [lon1, lat1] = this.location.coordinates;
  const [lon2, lat2] = otherUser.location.coordinates;
  
  const R = 6371; // Earth's radius in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c; // Distance in kilometers
};

// Get public profile (exclude sensitive data)
userSchema.methods.getPublicProfile = function() {
  const user = this.toObject();
  delete user.password;
  delete user.email;
  delete user.settings;
  return user;
};

// Get safe profile for matches
userSchema.methods.getMatchProfile = function() {
  return {
    _id: this._id,
    name: this.name,
    age: this.age,
    bio: this.bio,
    photos: this.photos,
    interests: this.interests,
    location: {
      address: this.location.address
    },
    lastActive: this.lastActive,
    isOnline: this.isOnline,
    isVerified: this.isVerified
  };
};

module.exports = mongoose.model('User', userSchema);