import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { rankProfiles, MatchedProfile } from '../lib/matching';
import { MapPin, Calendar, Heart } from 'lucide-react';

interface BrowseProfilesProps {
  onConnect: (profileId: string) => void;
}

export function BrowseProfiles({ onConnect }: BrowseProfilesProps) {
  const { user } = useAuth();
  const [profiles, setProfiles] = useState<MatchedProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({ city: '', interest: '', availability: '' });

  useEffect(() => {
    loadProfiles();
  }, [user]);

  const loadProfiles = async () => {
    if (!user) return;

    setLoading(true);

    const { data: userProfile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle();

    if (!userProfile) {
      setLoading(false);
      return;
    }

    const { data: userInterests } = await supabase
      .from('interests')
      .select('tag')
      .eq('profile_id', user.id);

    const { data: userActivities } = await supabase
      .from('activities')
      .select('activity')
      .eq('profile_id', user.id);

    const { data: allProfiles } = await supabase
      .from('profiles')
      .select('*')
      .neq('id', user.id);

    if (!allProfiles) {
      setLoading(false);
      return;
    }

    const profilesWithDetails = await Promise.all(
      allProfiles.map(async (profile) => {
        const { data: interests } = await supabase
          .from('interests')
          .select('tag')
          .eq('profile_id', profile.id);

        const { data: activities } = await supabase
          .from('activities')
          .select('activity')
          .eq('profile_id', profile.id);

        return {
          ...profile,
          interests: interests?.map(i => i.tag) || [],
          activities: activities?.map(a => a.activity) || [],
        };
      })
    );

    const userProfileWithDetails = {
      ...userProfile,
      interests: userInterests?.map(i => i.tag) || [],
      activities: userActivities?.map(a => a.activity) || [],
    };

    const rankedProfiles = rankProfiles(userProfileWithDetails, profilesWithDetails);
    setProfiles(rankedProfiles);
    setLoading(false);
  };

  const filteredProfiles = profiles.filter(profile => {
    if (filter.city && !profile.city.toLowerCase().includes(filter.city.toLowerCase())) {
      return false;
    }
    if (filter.interest && !profile.interests.some(i =>
      i.toLowerCase().includes(filter.interest.toLowerCase())
    )) {
      return false;
    }
    if (filter.availability && profile.availability !== filter.availability && profile.availability !== 'both') {
      return false;
    }
    return true;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-gray-600">Loading profiles...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-md p-4">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Filter Profiles</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            type="text"
            placeholder="Filter by city..."
            value={filter.city}
            onChange={(e) => setFilter({ ...filter, city: e.target.value })}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <input
            type="text"
            placeholder="Filter by interest..."
            value={filter.interest}
            onChange={(e) => setFilter({ ...filter, interest: e.target.value })}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <select
            value={filter.availability}
            onChange={(e) => setFilter({ ...filter, availability: e.target.value })}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">All availability</option>
            <option value="weekday">Weekdays</option>
            <option value="weekend">Weekends</option>
            <option value="both">Both</option>
          </select>
        </div>
      </div>

      {filteredProfiles.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <p className="text-gray-600">No profiles found matching your criteria.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProfiles.map((profile) => (
            <div
              key={profile.id}
              className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow p-6"
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900">{profile.name}</h3>
                  {profile.matchScore > 0 && (
                    <div className="flex items-center gap-1 text-sm text-green-600 mt-1">
                      <Heart size={14} fill="currentColor" />
                      <span>{profile.matchScore} match points</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-gray-600 text-sm">
                  <MapPin size={16} />
                  <span>
                    {profile.city}
                    {profile.neighborhood && `, ${profile.neighborhood}`}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-gray-600 text-sm">
                  <Calendar size={16} />
                  <span className="capitalize">{profile.availability}</span>
                </div>
              </div>

              {profile.bio && (
                <p className="text-gray-700 text-sm mb-4 line-clamp-3">{profile.bio}</p>
              )}

              {profile.interests.length > 0 && (
                <div className="mb-3">
                  <p className="text-xs font-medium text-gray-500 mb-2">Interests</p>
                  <div className="flex flex-wrap gap-2">
                    {profile.interests.slice(0, 3).map((interest) => (
                      <span
                        key={interest}
                        className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs"
                      >
                        {interest}
                      </span>
                    ))}
                    {profile.interests.length > 3 && (
                      <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded-full text-xs">
                        +{profile.interests.length - 3} more
                      </span>
                    )}
                  </div>
                </div>
              )}

              {profile.activities.length > 0 && (
                <div className="mb-4">
                  <p className="text-xs font-medium text-gray-500 mb-2">Activities</p>
                  <div className="flex flex-wrap gap-2">
                    {profile.activities.slice(0, 3).map((activity) => (
                      <span
                        key={activity}
                        className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs"
                      >
                        {activity}
                      </span>
                    ))}
                    {profile.activities.length > 3 && (
                      <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded-full text-xs">
                        +{profile.activities.length - 3} more
                      </span>
                    )}
                  </div>
                </div>
              )}

              <button
                onClick={() => onConnect(profile.id)}
                className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                Send Connection Request
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
