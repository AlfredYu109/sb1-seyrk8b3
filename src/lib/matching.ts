interface Profile {
  id: string;
  name: string;
  bio: string;
  city: string;
  neighborhood: string;
  availability: string;
  interests: string[];
  activities: string[];
}

export interface MatchedProfile extends Profile {
  matchScore: number;
}

export function calculateMatchScore(
  userProfile: Profile,
  otherProfile: Profile
): number {
  let score = 0;

  const sharedInterests = userProfile.interests.filter(interest =>
    otherProfile.interests.includes(interest)
  ).length;

  const sharedActivities = userProfile.activities.filter(activity =>
    otherProfile.activities.includes(activity)
  ).length;

  score += sharedInterests * 2;
  score += sharedActivities * 2;

  if (
    userProfile.city.toLowerCase() === otherProfile.city.toLowerCase() &&
    userProfile.neighborhood &&
    otherProfile.neighborhood &&
    userProfile.neighborhood.toLowerCase() === otherProfile.neighborhood.toLowerCase()
  ) {
    score += 1;
  }

  if (
    userProfile.availability === otherProfile.availability ||
    userProfile.availability === 'both' ||
    otherProfile.availability === 'both'
  ) {
    score += 1;
  }

  return score;
}

export function rankProfiles(
  userProfile: Profile,
  allProfiles: Profile[]
): MatchedProfile[] {
  const filteredProfiles = allProfiles.filter(p => p.id !== userProfile.id);

  const matchedProfiles = filteredProfiles.map(profile => ({
    ...profile,
    matchScore: calculateMatchScore(userProfile, profile),
  }));

  return matchedProfiles.sort((a, b) => b.matchScore - a.matchScore);
}
