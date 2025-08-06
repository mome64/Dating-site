import React, { useState } from 'react';
import { Edit3, Camera, Plus, X, MapPin, Heart } from 'lucide-react';

type User = {
  id: string;
  name: string;
  age: number;
  location: string;
  bio: string;
  photos: string[];
  interests: string[];
};

interface ProfilePageProps {
  user: User;
}

const ProfilePage: React.FC<ProfilePageProps> = ({ user }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState(user);

  const availableInterests = [
    'Travel', 'Cooking', 'Movies', 'Music', 'Sports', 'Reading',
    'Art', 'Dancing', 'Gaming', 'Hiking', 'Photography', 'Yoga',
    'Coffee', 'Wine', 'Fitness', 'Fashion', 'Technology', 'Nature',
    'Writing', 'Painting', 'Swimming', 'Running', 'Meditation', 'Gardening'
  ];

  const samplePhotos = [
    'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=400',
    'https://images.pexels.com/photos/1040880/pexels-photo-1040880.jpeg?auto=compress&cs=tinysrgb&w=400',
    'https://images.pexels.com/photos/1006227/pexels-photo-1006227.jpeg?auto=compress&cs=tinysrgb&w=400',
    'https://images.pexels.com/photos/1845534/pexels-photo-1845534.jpeg?auto=compress&cs=tinysrgb&w=400',
    'https://images.pexels.com/photos/1181686/pexels-photo-1181686.jpeg?auto=compress&cs=tinysrgb&w=400',
    'https://images.pexels.com/photos/1516680/pexels-photo-1516680.jpeg?auto=compress&cs=tinysrgb&w=400'
  ];

  const handleSave = () => {
    // In a real app, this would save to the backend
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditData(user);
    setIsEditing(false);
  };

  const toggleInterest = (interest: string) => {
    setEditData(prev => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter(i => i !== interest)
        : [...prev.interests, interest]
    }));
  };

  const addPhoto = (photo: string) => {
    if (!editData.photos.includes(photo)) {
      setEditData(prev => ({
        ...prev,
        photos: [...prev.photos, photo]
      }));
    }
  };

  const removePhoto = (photo: string) => {
    setEditData(prev => ({
      ...prev,
      photos: prev.photos.filter(p => p !== photo)
    }));
  };

  const reorderPhoto = (fromIndex: number, toIndex: number) => {
    const newPhotos = [...editData.photos];
    const [removed] = newPhotos.splice(fromIndex, 1);
    newPhotos.splice(toIndex, 0, removed);
    setEditData(prev => ({ ...prev, photos: newPhotos }));
  };

  const displayData = isEditing ? editData : user;

  return (
    <div className="flex-1 overflow-y-auto bg-gray-50">
      <div className="max-w-4xl mx-auto p-6">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Profile</h1>
            <p className="text-gray-600">Manage your dating profile</p>
          </div>
          
          {!isEditing ? (
            <button
              onClick={() => setIsEditing(true)}
              className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-pink-500 to-purple-600 text-white rounded-xl font-semibold hover:from-pink-600 hover:to-purple-700 transition-all duration-300"
            >
              <Edit3 className="w-5 h-5" />
              <span>Edit Profile</span>
            </button>
          ) : (
            <div className="flex space-x-3">
              <button
                onClick={handleCancel}
                className="px-6 py-3 border border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="px-6 py-3 bg-gradient-to-r from-pink-500 to-purple-600 text-white rounded-xl font-semibold hover:from-pink-600 hover:to-purple-700 transition-all duration-300"
              >
                Save Changes
              </button>
            </div>
          )}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Photos Section */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-sm p-6 mb-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Photos</h2>
                {isEditing && (
                  <span className="text-sm text-gray-500">
                    {displayData.photos.length}/9 photos
                  </span>
                )}
              </div>
              
              <div className="grid grid-cols-3 gap-4 mb-6">
                {displayData.photos.map((photo, index) => (
                  <div key={index} className="relative group aspect-square">
                    <img
                      src={photo}
                      alt={`Profile ${index + 1}`}
                      className="w-full h-full object-cover rounded-xl"
                    />
                    {index === 0 && (
                      <div className="absolute top-2 left-2 px-2 py-1 bg-pink-500 text-white text-xs rounded-full font-medium">
                        Profile Photo
                      </div>
                    )}
                    {isEditing && (
                      <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all duration-200 rounded-xl flex items-center justify-center">
                        <div className="opacity-0 group-hover:opacity-100 flex space-x-2">
                          {index > 0 && (
                            <button
                              onClick={() => reorderPhoto(index, 0)}
                              className="p-2 bg-white text-gray-800 rounded-full hover:bg-gray-100 transition-colors"
                              title="Make profile photo"
                            >
                              <Heart className="w-4 h-4" />
                            </button>
                          )}
                          <button
                            onClick={() => removePhoto(photo)}
                            className="p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
                
                {/* Add photo placeholder */}
                {isEditing && displayData.photos.length < 9 && (
                  <div className="aspect-square border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center hover:border-pink-500 transition-colors cursor-pointer">
                    <Camera className="w-8 h-8 text-gray-400 mb-2" />
                    <span className="text-sm text-gray-500">Add Photo</span>
                  </div>
                )}
              </div>

              {/* Sample photos to add */}
              {isEditing && (
                <div>
                  <h3 className="font-semibold text-gray-800 mb-4">Choose from samples:</h3>
                  <div className="grid grid-cols-6 gap-3">
                    {samplePhotos.filter(photo => !displayData.photos.includes(photo)).map((photo, index) => (
                      <button
                        key={index}
                        onClick={() => addPhoto(photo)}
                        className="aspect-square rounded-lg overflow-hidden hover:ring-2 hover:ring-pink-500 transition-all"
                      >
                        <img
                          src={photo}
                          alt={`Sample ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Basic Info */}
            <div className="bg-white rounded-2xl shadow-sm p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Basic Info</h2>
              
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={editData.name}
                        onChange={(e) => setEditData(prev => ({ ...prev, name: e.target.value }))}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-colors"
                      />
                    ) : (
                      <p className="text-gray-800 text-lg font-semibold">{displayData.name}</p>
                    )}
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Age</label>
                    {isEditing ? (
                      <input
                        type="number"
                        value={editData.age}
                        onChange={(e) => setEditData(prev => ({ ...prev, age: parseInt(e.target.value) }))}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-colors"
                        min="18"
                        max="100"
                      />
                    ) : (
                      <p className="text-gray-800 text-lg font-semibold">{displayData.age}</p>
                    )}
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editData.location}
                      onChange={(e) => setEditData(prev => ({ ...prev, location: e.target.value }))}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-colors"
                    />
                  ) : (
                    <div className="flex items-center text-gray-600">
                      <MapPin className="w-5 h-5 mr-2" />
                      <span className="text-lg">{displayData.location}</span>
                    </div>
                  )}
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Bio</label>
                  {isEditing ? (
                    <textarea
                      value={editData.bio}
                      onChange={(e) => setEditData(prev => ({ ...prev, bio: e.target.value }))}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-colors h-32 resize-none"
                      placeholder="Tell people about yourself..."
                    />
                  ) : (
                    <p className="text-gray-700 leading-relaxed">{displayData.bio}</p>
                  )}
                  {isEditing && (
                    <div className="text-sm text-gray-500 mt-1">{editData.bio.length}/500</div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Interests Section */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-sm p-6 sticky top-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Interests</h2>
              
              {isEditing ? (
                <div>
                  <p className="text-sm text-gray-600 mb-4">Select interests that represent you:</p>
                  <div className="max-h-96 overflow-y-auto">
                    <div className="flex flex-wrap gap-2 mb-4">
                      {availableInterests.map((interest) => (
                        <button
                          key={interest}
                          onClick={() => toggleInterest(interest)}
                          className={`px-3 py-2 rounded-full text-sm font-medium transition-colors ${
                            displayData.interests.includes(interest)
                              ? 'bg-pink-500 text-white'
                              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                          }`}
                        >
                          {interest}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="text-sm text-gray-500">
                    Selected: {displayData.interests.length} interests
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {displayData.interests.map((interest, index) => (
                    <span
                      key={index}
                      className="px-3 py-2 bg-pink-100 text-pink-700 rounded-full text-sm font-medium"
                    >
                      {interest}
                    </span>
                  ))}
                  {displayData.interests.length === 0 && (
                    <p className="text-gray-500 italic">No interests added yet</p>
                  )}
                </div>
              )}
            </div>

            {/* Profile Stats */}
            {!isEditing && (
              <div className="bg-white rounded-2xl shadow-sm p-6 mt-6">
                <h3 className="text-xl font-bold text-gray-800 mb-4">Profile Stats</h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Profile Views</span>
                    <span className="font-semibold text-pink-500">127</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Matches</span>
                    <span className="font-semibold text-pink-500">23</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Messages</span>
                    <span className="font-semibold text-pink-500">15</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;