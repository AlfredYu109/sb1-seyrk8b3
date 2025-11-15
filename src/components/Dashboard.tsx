import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { ProfileForm } from './ProfileForm';
import { BrowseProfiles } from './BrowseProfiles';
import { Connections } from './Connections';
import { ConnectionModal } from './ConnectionModal';
import { User, Users, MessageCircle, LogOut } from 'lucide-react';

type Tab = 'profile' | 'browse' | 'connections';

export function Dashboard() {
  const { user, signOut } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>('profile');
  const [hasProfile, setHasProfile] = useState(false);
  const [connectionModal, setConnectionModal] = useState<{ id: string; name: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkProfile();
  }, [user]);

  const checkProfile = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('profiles')
      .select('id')
      .eq('id', user.id)
      .maybeSingle();

    setHasProfile(!!data);
    setLoading(false);

    if (!data) {
      setActiveTab('profile');
    }
  };

  const handleProfileSuccess = () => {
    checkProfile();
  };

  const handleConnect = async (profileId: string) => {
    const { data: profile } = await supabase
      .from('profiles')
      .select('name')
      .eq('id', profileId)
      .maybeSingle();

    if (profile) {
      setConnectionModal({ id: profileId, name: profile.name });
    }
  };

  const handleSignOut = async () => {
    await signOut();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-gray-600">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50">
      <nav className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-gray-900">Friend Finder Lite</h1>
            </div>
            <button
              onClick={handleSignOut}
              className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:text-gray-900 transition-colors"
            >
              <LogOut size={18} />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row gap-6">
          <div className="md:w-64 flex-shrink-0">
            <div className="bg-white rounded-lg shadow-md p-4 space-y-2">
              <button
                onClick={() => setActiveTab('profile')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  activeTab === 'profile'
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <User size={20} />
                <span className="font-medium">My Profile</span>
              </button>

              <button
                onClick={() => setActiveTab('browse')}
                disabled={!hasProfile}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  activeTab === 'browse'
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                } ${!hasProfile ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <Users size={20} />
                <span className="font-medium">Browse Profiles</span>
              </button>

              <button
                onClick={() => setActiveTab('connections')}
                disabled={!hasProfile}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  activeTab === 'connections'
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                } ${!hasProfile ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <MessageCircle size={20} />
                <span className="font-medium">Connections</span>
              </button>
            </div>

            {!hasProfile && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mt-4">
                <p className="text-sm text-yellow-800">
                  Create your profile first to browse and connect with others!
                </p>
              </div>
            )}
          </div>

          <div className="flex-1">
            <div className="bg-white rounded-lg shadow-md p-6">
              {activeTab === 'profile' && (
                <div>
                  <h2 className="text-2xl font-semibold text-gray-900 mb-6">
                    {hasProfile ? 'Edit Your Profile' : 'Create Your Profile'}
                  </h2>
                  <ProfileForm onSuccess={handleProfileSuccess} />
                </div>
              )}

              {activeTab === 'browse' && hasProfile && (
                <div>
                  <h2 className="text-2xl font-semibold text-gray-900 mb-6">
                    Browse Profiles
                  </h2>
                  <BrowseProfiles onConnect={handleConnect} />
                </div>
              )}

              {activeTab === 'connections' && hasProfile && (
                <div>
                  <h2 className="text-2xl font-semibold text-gray-900 mb-6">
                    My Connections
                  </h2>
                  <Connections />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {connectionModal && (
        <ConnectionModal
          profileId={connectionModal.id}
          profileName={connectionModal.name}
          onClose={() => setConnectionModal(null)}
          onSuccess={() => {
            setConnectionModal(null);
            setActiveTab('connections');
          }}
        />
      )}
    </div>
  );
}
