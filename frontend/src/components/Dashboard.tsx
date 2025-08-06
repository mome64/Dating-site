import React, { useState } from 'react';
import { Heart, MessageCircle, Settings, User, Compass, X, Check } from 'lucide-react';
import SwipePage from './SwipePage';
import MessagesPage from './MessagesPage';
import ProfilePage from './ProfilePage';
import SettingsPage from './SettingsPage';

type User = {
  id: string;
  name: string;
  age: number;
  location: string;
  bio: string;
  photos: string[];
  interests: string[];
};

interface DashboardProps {
  user: User;
  onLogout: () => void;
}

type Tab = 'discover' | 'messages' | 'profile' | 'settings';

const Dashboard: React.FC<DashboardProps> = ({ user, onLogout }) => {
  const [activeTab, setActiveTab] = useState<Tab>('discover');

  const tabs = [
    { id: 'discover' as Tab, icon: Compass, label: 'Discover' },
    { id: 'messages' as Tab, icon: MessageCircle, label: 'Messages' },
    { id: 'profile' as Tab, icon: User, label: 'Profile' },
    { id: 'settings' as Tab, icon: Settings, label: 'Settings' }
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'discover':
        return <SwipePage currentUser={user} />;
      case 'messages':
        return <MessagesPage currentUser={user} />;
      case 'profile':
        return <ProfilePage user={user} />;
      case 'settings':
        return <SettingsPage user={user} onLogout={onLogout} />;
      default:
        return <SwipePage currentUser={user} />;
    }
  };

  return (
    <div className="h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="bg-white shadow-sm border-b px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Heart className="w-8 h-8 text-pink-500" />
            <span className="text-2xl font-bold bg-gradient-to-r from-pink-500 to-purple-600 bg-clip-text text-transparent">
              LoveConnect
            </span>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-sm text-gray-600">Welcome back, {user.name}!</div>
            <div className="w-10 h-10 rounded-full overflow-hidden">
              <img 
                src={user.photos[0]} 
                alt={user.name}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex">
        {/* Sidebar Navigation */}
        <nav className="w-20 lg:w-64 bg-white shadow-sm border-r">
          <div className="p-4">
            <div className="space-y-2">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center px-4 py-3 rounded-xl transition-colors ${
                    activeTab === tab.id
                      ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <tab.icon className="w-5 h-5 lg:mr-3" />
                  <span className="hidden lg:block font-medium">{tab.label}</span>
                </button>
              ))}
            </div>
          </div>
        </nav>

        {/* Content Area */}
        <main className="flex-1 overflow-hidden">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

export default Dashboard;