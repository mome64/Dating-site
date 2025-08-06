import React, { useState, useRef } from 'react';
import { Heart, X, MapPin, Filter, RotateCcw } from 'lucide-react';

type User = {
  id: string;
  name: string;
  age: number;
  location: string;
  bio: string;
  photos: string[];
  interests: string[];
};

interface SwipePageProps {
  currentUser: User;
}

const SwipePage: React.FC<SwipePageProps> = ({ currentUser }) => {
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    ageRange: [18, 50],
    distance: 25,
    interests: [] as string[]
  });
  
  const cardRef = useRef<HTMLDivElement>(null);
  const startPos = useRef({ x: 0, y: 0 });

  // Mock users data
  const mockUsers: User[] = [
    {
      id: '2',
      name: 'Emma Wilson',
      age: 26,
      location: 'Brooklyn, NY',
      bio: 'Adventure seeker and coffee enthusiast. Love hiking, trying new restaurants, and spontaneous road trips.',
      photos: [
        'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=800',
        'https://images.pexels.com/photos/1040880/pexels-photo-1040880.jpeg?auto=compress&cs=tinysrgb&w=800'
      ],
      interests: ['Travel', 'Coffee', 'Hiking', 'Photography']
    },
    {
      id: '3',
      name: 'Alex Johnson',
      age: 29,
      location: 'Manhattan, NY',
      bio: 'Musician by night, developer by day. Looking for someone who appreciates good music and great conversations.',
      photos: [
        'https://images.pexels.com/photos/1006227/pexels-photo-1006227.jpeg?auto=compress&cs=tinysrgb&w=800',
        'https://images.pexels.com/photos/1845534/pexels-photo-1845534.jpeg?auto=compress&cs=tinysrgb&w=800'
      ],
      interests: ['Music', 'Technology', 'Art', 'Coffee']
    },
    {
      id: '4',
      name: 'Sarah Chen',
      age: 24,
      location: 'Queens, NY',
      bio: 'Yoga instructor and food blogger. Passionate about wellness, mindfulness, and exploring NYC\'s food scene.',
      photos: [
        'https://images.pexels.com/photos/1181686/pexels-photo-1181686.jpeg?auto=compress&cs=tinysrgb&w=800',
        'https://images.pexels.com/photos/1858175/pexels-photo-1858175.jpeg?auto=compress&cs=tinysrgb&w=800'
      ],
      interests: ['Yoga', 'Cooking', 'Health', 'Mindfulness']
    },
    {
      id: '5',
      name: 'Mike Rodriguez',
      age: 31,
      location: 'Staten Island, NY',
      bio: 'Fitness trainer and outdoor enthusiast. Love rock climbing, cycling, and helping others reach their goals.',
      photos: [
        'https://images.pexels.com/photos/1516680/pexels-photo-1516680.jpeg?auto=compress&cs=tinysrgb&w=800',
        'https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?auto=compress&cs=tinysrgb&w=800'
      ],
      interests: ['Fitness', 'Rock Climbing', 'Cycling', 'Nutrition']
    },
    {
      id: '6',
      name: 'Lisa Thompson',
      age: 27,
      location: 'Bronx, NY',
      bio: 'Artist and gallery curator. Love everything creative - painting, sculpture, and discovering new talent.',
      photos: [
        'https://images.pexels.com/photos/1065084/pexels-photo-1065084.jpeg?auto=compress&cs=tinysrgb&w=800',
        'https://images.pexels.com/photos/1580274/pexels-photo-1580274.jpeg?auto=compress&cs=tinysrgb&w=800'
      ],
      interests: ['Art', 'Museums', 'Painting', 'Culture']
    }
  ];

  const currentCard = mockUsers[currentCardIndex];
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    startPos.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    
    const deltaX = e.clientX - startPos.current.x;
    const deltaY = e.clientY - startPos.current.y;
    setDragOffset({ x: deltaX, y: deltaY });
  };

  const handleMouseUp = () => {
    if (!isDragging) return;
    
    setIsDragging(false);
    const threshold = 100;
    
    if (Math.abs(dragOffset.x) > threshold) {
      if (dragOffset.x > 0) {
        handleLike();
      } else {
        handlePass();
      }
    }
    
    setDragOffset({ x: 0, y: 0 });
  };

  const handleLike = () => {
    // Animate card off screen and show next
    if (currentCardIndex < mockUsers.length - 1) {
      setCurrentCardIndex(currentCardIndex + 1);
      setCurrentPhotoIndex(0);
    }
  };

  const handlePass = () => {
    // Animate card off screen and show next
    if (currentCardIndex < mockUsers.length - 1) {
      setCurrentCardIndex(currentCardIndex + 1);
      setCurrentPhotoIndex(0);
    }
  };

  const handleUndo = () => {
    if (currentCardIndex > 0) {
      setCurrentCardIndex(currentCardIndex - 1);
      setCurrentPhotoIndex(0);
    }
  };

  if (!currentCard) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Heart className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-2xl font-bold text-gray-600 mb-2">No more profiles!</h3>
          <p className="text-gray-500 mb-6">Check back later for new matches</p>
          <button
            onClick={() => {
              setCurrentCardIndex(0);
              setCurrentPhotoIndex(0);
            }}
            className="px-6 py-3 bg-gradient-to-r from-pink-500 to-purple-600 text-white rounded-xl font-semibold hover:from-pink-600 hover:to-purple-700 transition-all duration-300"
          >
            Start Over
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex items-center justify-center p-6 bg-gray-50">
      <div className="w-full max-w-md">
        {/* Filters Button */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Discover</h2>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="p-2 bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow"
          >
            <Filter className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
            <h3 className="font-bold text-lg mb-4">Filters</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Age Range: {filters.ageRange[0]} - {filters.ageRange[1]}
                </label>
                <input
                  type="range"
                  min="18"
                  max="80"
                  value={filters.ageRange[1]}
                  onChange={(e) => setFilters(prev => ({
                    ...prev,
                    ageRange: [prev.ageRange[0], parseInt(e.target.value)]
                  }))}
                  className="w-full"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Distance: {filters.distance} miles
                </label>
                <input
                  type="range"
                  min="1"
                  max="100"
                  value={filters.distance}
                  onChange={(e) => setFilters(prev => ({
                    ...prev,
                    distance: parseInt(e.target.value)
                  }))}
                  className="w-full"
                />
              </div>
            </div>
          </div>
        )}

        {/* Card Container */}
        <div className="relative h-[600px]">
          <div
            ref={cardRef}
            className="absolute inset-0 bg-white rounded-2xl shadow-2xl overflow-hidden cursor-pointer select-none"
            style={{
              transform: `translate(${dragOffset.x}px, ${dragOffset.y}px) rotate(${dragOffset.x * 0.1}deg)`,
              transition: isDragging ? 'none' : 'transform 0.3s ease'
            }}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
          >
            {/* Photo Section */}
            <div className="relative h-96">
              <img
                src={currentCard.photos[currentPhotoIndex]}
                alt={currentCard.name}
                className="w-full h-full object-cover"
              />
              
              {/* Photo indicators */}
              {currentCard.photos.length > 1 && (
                <div className="absolute top-4 left-4 right-4 flex space-x-1">
                  {currentCard.photos.map((_, index) => (
                    <div
                      key={index}
                      className={`flex-1 h-1 rounded-full ${
                        index === currentPhotoIndex ? 'bg-white' : 'bg-white/30'
                      }`}
                    />
                  ))}
                </div>
              )}

              {/* Tap areas for photo navigation */}
              <div className="absolute inset-0 flex">
                <button
                  className="flex-1 h-full"
                  onClick={() => setCurrentPhotoIndex(Math.max(0, currentPhotoIndex - 1))}
                />
                <button
                  className="flex-1 h-full"
                  onClick={() => setCurrentPhotoIndex(Math.min(currentCard.photos.length - 1, currentPhotoIndex + 1))}
                />
              </div>

              {/* Swipe indicators */}
              <div className={`absolute inset-0 flex items-center justify-center transition-opacity ${
                dragOffset.x > 50 ? 'opacity-100' : 'opacity-0'
              }`}>
                <div className="bg-green-500 text-white px-8 py-4 rounded-2xl font-bold text-2xl rotate-12 border-4 border-green-500">
                  LIKE
                </div>
              </div>
              
              <div className={`absolute inset-0 flex items-center justify-center transition-opacity ${
                dragOffset.x < -50 ? 'opacity-100' : 'opacity-0'
              }`}>
                <div className="bg-red-500 text-white px-8 py-4 rounded-2xl font-bold text-2xl -rotate-12 border-4 border-red-500">
                  PASS
                </div>
              </div>
            </div>

            {/* Info Section */}
            <div className="p-6">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="text-2xl font-bold text-gray-800">{currentCard.name}, {currentCard.age}</h3>
                  <div className="flex items-center text-gray-600 mt-1">
                    <MapPin className="w-4 h-4 mr-1" />
                    <span className="text-sm">{currentCard.location}</span>
                  </div>
                </div>
              </div>
              
              <p className="text-gray-600 mb-4 line-clamp-3">{currentCard.bio}</p>
              
              <div className="flex flex-wrap gap-2">
                {currentCard.interests.slice(0, 4).map((interest, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-pink-100 text-pink-700 rounded-full text-sm font-medium"
                  >
                    {interest}
                  </span>
                ))}
                {currentCard.interests.length > 4 && (
                  <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-sm font-medium">
                    +{currentCard.interests.length - 4} more
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-center space-x-6 mt-8">
          <button
            onClick={handleUndo}
            disabled={currentCardIndex === 0}
            className="p-4 bg-gray-100 rounded-full hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <RotateCcw className="w-6 h-6 text-gray-600" />
          </button>
          
          <button
            onClick={handlePass}
            className="p-4 bg-white border-2 border-red-500 rounded-full hover:bg-red-50 transition-colors shadow-lg"
          >
            <X className="w-8 h-8 text-red-500" />
          </button>
          
          <button
            onClick={handleLike}
            className="p-4 bg-gradient-to-r from-pink-500 to-purple-600 rounded-full hover:from-pink-600 hover:to-purple-700 transition-all duration-300 shadow-lg transform hover:scale-105"
          >
            <Heart className="w-8 h-8 text-white" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default SwipePage;