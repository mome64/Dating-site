import React, { useState } from 'react';
import { Bell, Shield, User, Heart, MapPin, Moon, Globe, CreditCard, HelpCircle, LogOut, ChevronRight, ToggleLeft as Toggle } from 'lucide-react';

type User = {
  id: string;
  name: string;
  age: number;
  location: string;
  bio: string;
  photos: string[];
  interests: string[];
};

interface SettingsPageProps {
  user: User;
  onLogout: () => void;
}

const SettingsPage: React.FC<SettingsPageProps> = ({ user, onLogout }) => {
  const [settings, setSettings] = useState({
    notifications: {
      pushNotifications: true,
      emailNotifications: true,
      messageNotifications: true,
      matchNotifications: true,
      likeNotifications: false,
      marketingEmails: false
    },
    privacy: {
      showOnlineStatus: true,
      showDistance: true,
      showAge: true,
      allowMessageFromMatches: true,
      allowMessageFromVerified: false
    },
    discovery: {
      showMe: true,
      ageRange: [22, 35],
      maxDistance: 50,
      lookingFor: 'everyone', // men, women, everyone
      showRecentlyActive: true
    },
    account: {
      darkMode: false,
      language: 'English',
      autoRenewal: false
    }
  });

  const toggleSetting = (category: keyof typeof settings, key: string) => {
    setSettings(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [key]: !prev[category][key as keyof typeof prev[typeof category]]
      }
    }));
  };

  const updateAgeRange = (index: number, value: number) => {
    setSettings(prev => ({
      ...prev,
      discovery: {
        ...prev.discovery,
        ageRange: prev.discovery.ageRange.map((age, i) => i === index ? value : age) as [number, number]
      }
    }));
  };

  const ToggleSwitch: React.FC<{ enabled: boolean; onChange: () => void }> = ({ enabled, onChange }) => (
    <button
      onClick={onChange}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
        enabled ? 'bg-pink-500' : 'bg-gray-300'
      }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
          enabled ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </button>
  );

  const SettingsSection: React.FC<{
    title: string;
    icon: React.ReactNode;
    children: React.ReactNode;
  }> = ({ title, icon, children }) => (
    <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">
      <div className="flex items-center mb-6">
        <div className="p-2 bg-pink-100 rounded-xl text-pink-500 mr-4">
          {icon}
        </div>
        <h2 className="text-2xl font-bold text-gray-800">{title}</h2>
      </div>
      {children}
    </div>
  );

  const SettingItem: React.FC<{
    title: string;
    description?: string;
    children: React.ReactNode;
  }> = ({ title, description, children }) => (
    <div className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
      <div className="flex-1">
        <h3 className="font-medium text-gray-800">{title}</h3>
        {description && <p className="text-sm text-gray-600 mt-1">{description}</p>}
      </div>
      <div className="ml-4">
        {children}
      </div>
    </div>
  );

  return (
    <div className="flex-1 overflow-y-auto bg-gray-50">
      <div className="max-w-4xl mx-auto p-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Settings</h1>
          <p className="text-gray-600">Manage your account preferences and privacy</p>
        </div>

        {/* Account Overview */}
        <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">
          <div className="flex items-center">
            <img
              src={user.photos[0]}
              alt={user.name}
              className="w-20 h-20 rounded-full object-cover"
            />
            <div className="ml-6">
              <h2 className="text-2xl font-bold text-gray-800">{user.name}</h2>
              <p className="text-gray-600">{user.location}</p>
              <div className="flex items-center mt-2">
                <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">
                  Verified Profile
                </span>
                <span className="ml-3 px-3 py-1 bg-pink-100 text-pink-700 rounded-full text-sm font-medium">
                  Premium Member
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Notification Settings */}
        <SettingsSection title="Notifications" icon={<Bell className="w-6 h-6" />}>
          <div className="space-y-1">
            <SettingItem
              title="Push Notifications"
              description="Receive notifications on your device"
            >
              <ToggleSwitch
                enabled={settings.notifications.pushNotifications}
                onChange={() => toggleSetting('notifications', 'pushNotifications')}
              />
            </SettingItem>
            
            <SettingItem
              title="Email Notifications"
              description="Receive updates via email"
            >
              <ToggleSwitch
                enabled={settings.notifications.emailNotifications}
                onChange={() => toggleSetting('notifications', 'emailNotifications')}
              />
            </SettingItem>
            
            <SettingItem
              title="New Messages"
              description="Get notified about new messages"
            >
              <ToggleSwitch
                enabled={settings.notifications.messageNotifications}
                onChange={() => toggleSetting('notifications', 'messageNotifications')}
              />
            </SettingItem>
            
            <SettingItem
              title="New Matches"
              description="Get notified about new matches"
            >
              <ToggleSwitch
                enabled={settings.notifications.matchNotifications}
                onChange={() => toggleSetting('notifications', 'matchNotifications')}
              />
            </SettingItem>
            
            <SettingItem
              title="New Likes"
              description="Get notified when someone likes you"
            >
              <ToggleSwitch
                enabled={settings.notifications.likeNotifications}
                onChange={() => toggleSetting('notifications', 'likeNotifications')}
              />
            </SettingItem>
            
            <SettingItem
              title="Marketing Emails"
              description="Receive promotional emails and updates"
            >
              <ToggleSwitch
                enabled={settings.notifications.marketingEmails}
                onChange={() => toggleSetting('notifications', 'marketingEmails')}
              />
            </SettingItem>
          </div>
        </SettingsSection>

        {/* Privacy Settings */}
        <SettingsSection title="Privacy & Safety" icon={<Shield className="w-6 h-6" />}>
          <div className="space-y-1">
            <SettingItem
              title="Show Online Status"
              description="Let others see when you're online"
            >
              <ToggleSwitch
                enabled={settings.privacy.showOnlineStatus}
                onChange={() => toggleSetting('privacy', 'showOnlineStatus')}
              />
            </SettingItem>
            
            <SettingItem
              title="Show Distance"
              description="Display your distance to other users"
            >
              <ToggleSwitch
                enabled={settings.privacy.showDistance}
                onChange={() => toggleSetting('privacy', 'showDistance')}
              />
            </SettingItem>
            
            <SettingItem
              title="Show Age"
              description="Display your age on your profile"
            >
              <ToggleSwitch
                enabled={settings.privacy.showAge}
                onChange={() => toggleSetting('privacy', 'showAge')}
              />
            </SettingItem>
            
            <SettingItem
              title="Messages from Matches Only"
              description="Only receive messages from people you've matched with"
            >
              <ToggleSwitch
                enabled={settings.privacy.allowMessageFromMatches}
                onChange={() => toggleSetting('privacy', 'allowMessageFromMatches')}
              />
            </SettingItem>
          </div>
        </SettingsSection>

        {/* Discovery Settings */}
        <SettingsSection title="Discovery Preferences" icon={<Heart className="w-6 h-6" />}>
          <div className="space-y-4">
            <SettingItem
              title="Show me in Discovery"
              description="Allow others to see your profile"
            >
              <ToggleSwitch
                enabled={settings.discovery.showMe}
                onChange={() => toggleSetting('discovery', 'showMe')}
              />
            </SettingItem>
            
            <div className="py-3 border-b border-gray-100">
              <h3 className="font-medium text-gray-800 mb-4">Age Range</h3>
              <div className="flex items-center space-x-4">
                <div>
                  <label className="text-sm text-gray-600">Min Age</label>
                  <input
                    type="number"
                    value={settings.discovery.ageRange[0]}
                    onChange={(e) => updateAgeRange(0, parseInt(e.target.value))}
                    className="w-20 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                    min="18"
                    max="80"
                  />
                </div>
                <span className="text-gray-400">to</span>
                <div>
                  <label className="text-sm text-gray-600">Max Age</label>
                  <input
                    type="number"
                    value={settings.discovery.ageRange[1]}
                    onChange={(e) => updateAgeRange(1, parseInt(e.target.value))}
                    className="w-20 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                    min="18"
                    max="80"
                  />
                </div>
              </div>
            </div>
            
            <div className="py-3 border-b border-gray-100">
              <h3 className="font-medium text-gray-800 mb-2">Maximum Distance</h3>
              <div className="flex items-center space-x-4">
                <input
                  type="range"
                  min="1"
                  max="100"
                  value={settings.discovery.maxDistance}
                  onChange={(e) => setSettings(prev => ({
                    ...prev,
                    discovery: { ...prev.discovery, maxDistance: parseInt(e.target.value) }
                  }))}
                  className="flex-1"
                />
                <span className="text-gray-600 w-16">{settings.discovery.maxDistance} miles</span>
              </div>
            </div>
            
            <SettingItem
              title="Show Recently Active"
              description="Prioritize recently active users"
            >
              <ToggleSwitch
                enabled={settings.discovery.showRecentlyActive}
                onChange={() => toggleSetting('discovery', 'showRecentlyActive')}
              />
            </SettingItem>
          </div>
        </SettingsSection>

        {/* Account Settings */}
        <SettingsSection title="Account" icon={<User className="w-6 h-6" />}>
          <div className="space-y-1">
            <SettingItem title="Change Password">
              <button className="text-pink-500 hover:text-pink-600 font-medium">
                Update
              </button>
            </SettingItem>
            
            <SettingItem title="Email Address">
              <button className="text-pink-500 hover:text-pink-600 font-medium">
                Change
              </button>
            </SettingItem>
            
            <SettingItem title="Phone Number">
              <button className="text-pink-500 hover:text-pink-600 font-medium">
                Add
              </button>
            </SettingItem>
            
            <SettingItem
              title="Dark Mode"
              description="Switch to dark theme"
            >
              <ToggleSwitch
                enabled={settings.account.darkMode}
                onChange={() => toggleSetting('account', 'darkMode')}
              />
            </SettingItem>
            
            <SettingItem title="Language">
              <select className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent">
                <option>English</option>
                <option>Spanish</option>
                <option>French</option>
                <option>German</option>
              </select>
            </SettingItem>
          </div>
        </SettingsSection>

        {/* Other Options */}
        <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">
          <div className="space-y-1">
            <button className="w-full flex items-center justify-between py-4 hover:bg-gray-50 rounded-lg px-4 transition-colors">
              <div className="flex items-center">
                <CreditCard className="w-5 h-5 text-gray-400 mr-3" />
                <span className="font-medium text-gray-800">Subscription & Billing</span>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-400" />
            </button>
            
            <button className="w-full flex items-center justify-between py-4 hover:bg-gray-50 rounded-lg px-4 transition-colors">
              <div className="flex items-center">
                <HelpCircle className="w-5 h-5 text-gray-400 mr-3" />
                <span className="font-medium text-gray-800">Help & Support</span>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-400" />
            </button>
            
            <button className="w-full flex items-center justify-between py-4 hover:bg-gray-50 rounded-lg px-4 transition-colors">
              <div className="flex items-center">
                <Shield className="w-5 h-5 text-gray-400 mr-3" />
                <span className="font-medium text-gray-800">Privacy Policy</span>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-400" />
            </button>
            
            <button className="w-full flex items-center justify-between py-4 hover:bg-gray-50 rounded-lg px-4 transition-colors">
              <div className="flex items-center">
                <Globe className="w-5 h-5 text-gray-400 mr-3" />
                <span className="font-medium text-gray-800">Terms of Service</span>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-400" />
            </button>
          </div>
        </div>

        {/* Danger Zone */}
        <div className="bg-white rounded-2xl shadow-sm p-6 border-2 border-red-100">
          <h3 className="text-lg font-bold text-red-600 mb-4">Danger Zone</h3>
          <div className="space-y-4">
            <button className="w-full text-left py-3 px-4 border border-red-200 rounded-lg hover:bg-red-50 transition-colors">
              <div className="font-medium text-red-600">Deactivate Account</div>
              <div className="text-sm text-red-500">Temporarily hide your profile</div>
            </button>
            
            <button
              onClick={onLogout}
              className="w-full flex items-center justify-center py-3 px-4 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors font-medium"
            >
              <LogOut className="w-5 h-5 mr-2" />
              Sign Out
            </button>
            
            <button className="w-full text-left py-3 px-4 border border-red-300 rounded-lg hover:bg-red-50 transition-colors">
              <div className="font-medium text-red-700">Delete Account</div>
              <div className="text-sm text-red-600">Permanently delete your account and data</div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;