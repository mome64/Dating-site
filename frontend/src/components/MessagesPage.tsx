import React, { useState, useRef, useEffect } from 'react';
import { Send, Smile, Search, ArrowLeft } from 'lucide-react';

type User = {
  id: string;
  name: string;
  age: number;
  location: string;
  bio: string;
  photos: string[];
  interests: string[];
};

type Message = {
  id: string;
  senderId: string;
  content: string;
  timestamp: Date;
  isRead: boolean;
};

type Match = {
  id: string;
  user: User;
  lastMessage?: Message;
  unreadCount: number;
  matchedAt: Date;
};

interface MessagesPageProps {
  currentUser: User;
}

const MessagesPage: React.FC<MessagesPageProps> = ({ currentUser }) => {
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [newMessage, setNewMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Mock matches and messages
  const mockMatches: Match[] = [
    {
      id: '1',
      user: {
        id: '2',
        name: 'Emma Wilson',
        age: 26,
        location: 'Brooklyn, NY',
        bio: 'Adventure seeker and coffee enthusiast.',
        photos: ['https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=400'],
        interests: ['Travel', 'Coffee', 'Hiking']
      },
      lastMessage: {
        id: '1',
        senderId: '2',
        content: 'Hey! I saw you like hiking too. Have you been to Bear Mountain?',
        timestamp: new Date(Date.now() - 1000 * 60 * 30), // 30 minutes ago
        isRead: false
      },
      unreadCount: 2,
      matchedAt: new Date(Date.now() - 1000 * 60 * 60 * 24) // 1 day ago
    },
    {
      id: '2',
      user: {
        id: '3',
        name: 'Alex Johnson',
        age: 29,
        location: 'Manhattan, NY',
        bio: 'Musician by night, developer by day.',
        photos: ['https://images.pexels.com/photos/1006227/pexels-photo-1006227.jpeg?auto=compress&cs=tinysrgb&w=400'],
        interests: ['Music', 'Technology', 'Art']
      },
      lastMessage: {
        id: '2',
        senderId: '1',
        content: 'That concert sounds amazing! I\'d love to hear more about it',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
        isRead: true
      },
      unreadCount: 0,
      matchedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2) // 2 days ago
    },
    {
      id: '3',
      user: {
        id: '4',
        name: 'Sarah Chen',
        age: 24,
        location: 'Queens, NY',
        bio: 'Yoga instructor and food blogger.',
        photos: ['https://images.pexels.com/photos/1181686/pexels-photo-1181686.jpeg?auto=compress&cs=tinysrgb&w=400'],
        interests: ['Yoga', 'Cooking', 'Health']
      },
      lastMessage: {
        id: '3',
        senderId: '4',
        content: 'Thanks for the restaurant recommendation! 😊',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 6), // 6 hours ago
        isRead: false
      },
      unreadCount: 1,
      matchedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3) // 3 days ago
    }
  ];

  const mockMessages: { [key: string]: Message[] } = {
    '1': [
      {
        id: '1',
        senderId: '2',
        content: 'Hey! We matched! 🎉',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24),
        isRead: true
      },
      {
        id: '2',
        senderId: '1',
        content: 'Hi Emma! Great to match with you. I love your hiking photos!',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 23),
        isRead: true
      },
      {
        id: '3',
        senderId: '2',
        content: 'Thanks! I saw you like hiking too. Have you been to Bear Mountain?',
        timestamp: new Date(Date.now() - 1000 * 60 * 30),
        isRead: false
      },
      {
        id: '4',
        senderId: '2',
        content: 'The views there are absolutely incredible!',
        timestamp: new Date(Date.now() - 1000 * 60 * 29),
        isRead: false
      }
    ],
    '2': [
      {
        id: '1',
        senderId: '3',
        content: 'Hey! Love your music taste 🎵',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 48),
        isRead: true
      },
      {
        id: '2',
        senderId: '1',
        content: 'Thanks Alex! I saw you play guitar. Do you perform anywhere?',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 47),
        isRead: true
      },
      {
        id: '3',
        senderId: '3',
        content: 'Yeah, I have a gig next weekend at Mercury Lounge. You should come!',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 46),
        isRead: true
      },
      {
        id: '4',
        senderId: '1',
        content: 'That concert sounds amazing! I\'d love to hear more about it',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2),
        isRead: true
      }
    ],
    '3': [
      {
        id: '1',
        senderId: '4',
        content: 'Hi! I noticed we both love trying new restaurants 🍴',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 72),
        isRead: true
      },
      {
        id: '2',
        senderId: '1',
        content: 'Yes! Have you tried that new sushi place in Astoria?',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 71),
        isRead: true
      },
      {
        id: '3',
        senderId: '4',
        content: 'Not yet, but it\'s on my list! Is it good?',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 70),
        isRead: true
      },
      {
        id: '4',
        senderId: '1',
        content: 'Amazing! The salmon rolls are incredible. Definitely worth the trip.',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 7),
        isRead: true
      },
      {
        id: '5',
        senderId: '4',
        content: 'Thanks for the restaurant recommendation! 😊',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 6),
        isRead: false
      }
    ]
  };

  const [matches, setMatches] = useState(mockMatches);
  const [messages, setMessages] = useState(mockMessages);

  const filteredMatches = matches.filter(match =>
    match.user.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const currentMessages = selectedMatch ? messages[selectedMatch.id] || [] : [];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [currentMessages, selectedMatch]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedMatch) return;

    const message: Message = {
      id: Date.now().toString(),
      senderId: currentUser.id,
      content: newMessage.trim(),
      timestamp: new Date(),
      isRead: true
    };

    setMessages(prev => ({
      ...prev,
      [selectedMatch.id]: [...(prev[selectedMatch.id] || []), message]
    }));

    // Update match with new last message
    setMatches(prev => prev.map(match =>
      match.id === selectedMatch.id
        ? { ...match, lastMessage: message }
        : match
    ));

    setNewMessage('');
  };

  const formatTime = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m`;
    if (hours < 24) return `${hours}h`;
    return `${days}d`;
  };

  if (selectedMatch) {
    return (
      <div className="flex-1 flex flex-col h-full">
        {/* Chat Header */}
        <div className="bg-white border-b px-6 py-4 flex items-center">
          <button
            onClick={() => setSelectedMatch(null)}
            className="lg:hidden mr-4 p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <img
            src={selectedMatch.user.photos[0]}
            alt={selectedMatch.user.name}
            className="w-12 h-12 rounded-full object-cover"
          />
          <div className="ml-4">
            <h3 className="font-semibold text-lg">{selectedMatch.user.name}</h3>
            <p className="text-sm text-gray-500">Online now</p>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 bg-gray-50">
          <div className="max-w-4xl mx-auto space-y-4">
            {currentMessages.map((message, index) => {
              const isOwn = message.senderId === currentUser.id;
              const showAvatar = !isOwn && (index === 0 || currentMessages[index - 1]?.senderId !== message.senderId);
              
              return (
                <div
                  key={message.id}
                  className={`flex items-end space-x-2 ${isOwn ? 'justify-end' : 'justify-start'}`}
                >
                  {!isOwn && showAvatar && (
                    <img
                      src={selectedMatch.user.photos[0]}
                      alt={selectedMatch.user.name}
                      className="w-8 h-8 rounded-full object-cover"
                    />
                  )}
                  {!isOwn && !showAvatar && <div className="w-8" />}
                  
                  <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl ${
                    isOwn
                      ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white'
                      : 'bg-white text-gray-800 shadow-sm'
                  }`}>
                    <p className="text-sm">{message.content}</p>
                    <p className={`text-xs mt-1 ${isOwn ? 'text-pink-100' : 'text-gray-500'}`}>
                      {formatTime(message.timestamp)}
                    </p>
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Message Input */}
        <div className="bg-white border-t p-4">
          <form onSubmit={handleSendMessage} className="max-w-4xl mx-auto">
            <div className="flex items-center space-x-4">
              <button
                type="button"
                className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <Smile className="w-6 h-6" />
              </button>
              <div className="flex-1 relative">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Type a message..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-full focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-colors"
                />
              </div>
              <button
                type="submit"
                disabled={!newMessage.trim()}
                className="p-3 bg-gradient-to-r from-pink-500 to-purple-600 text-white rounded-full hover:from-pink-600 hover:to-purple-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 p-6 bg-gray-50">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Messages</h1>
          <p className="text-gray-600">Connect with your matches</p>
        </div>

        {/* Search */}
        <div className="relative mb-6">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search matches..."
            className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-colors"
          />
        </div>

        {/* Matches List */}
        <div className="bg-white rounded-2xl shadow-sm">
          {filteredMatches.length === 0 ? (
            <div className="p-12 text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-600 mb-2">
                {searchQuery ? 'No matches found' : 'No messages yet'}
              </h3>
              <p className="text-gray-500">
                {searchQuery 
                  ? 'Try a different search term'
                  : 'Start swiping to find matches and begin conversations'
                }
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {filteredMatches.map((match) => (
                <button
                  key={match.id}
                  onClick={() => setSelectedMatch(match)}
                  className="w-full p-6 hover:bg-gray-50 transition-colors text-left"
                >
                  <div className="flex items-center">
                    <div className="relative">
                      <img
                        src={match.user.photos[0]}
                        alt={match.user.name}
                        className="w-16 h-16 rounded-full object-cover"
                      />
                      {match.unreadCount > 0 && (
                        <div className="absolute -top-1 -right-1 w-6 h-6 bg-pink-500 text-white rounded-full flex items-center justify-center text-xs font-bold">
                          {match.unreadCount}
                        </div>
                      )}
                    </div>
                    
                    <div className="ml-4 flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold text-gray-800 truncate">
                          {match.user.name}
                        </h3>
                        <span className="text-sm text-gray-500 ml-2">
                          {match.lastMessage ? formatTime(match.lastMessage.timestamp) : formatTime(match.matchedAt)}
                        </span>
                      </div>
                      
                      <p className={`text-sm mt-1 truncate ${
                        match.unreadCount > 0 ? 'text-gray-800 font-medium' : 'text-gray-600'
                      }`}>
                        {match.lastMessage 
                          ? `${match.lastMessage.senderId === currentUser.id ? 'You: ' : ''}${match.lastMessage.content}`
                          : 'You matched! Say hello.'
                        }
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MessagesPage;