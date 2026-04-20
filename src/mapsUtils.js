// Free mapping utilities using OpenRouteService and OpenStreetMap
// No API key required for basic usage, but rate limited

// Calculate distance between two locations using OpenRouteService Directions API
export const calculateDistance = async (origin, destination) => {
  try {
    // Ensure we have coordinates
    if (!origin.lat || !origin.lng || !destination.lat || !destination.lng) {
      throw new Error('Missing coordinates');
    }

    const profile = 'driving-car'; // Use car routing for SafeRide
    const start = `${origin.lng},${origin.lat}`;
    const end = `${destination.lng},${destination.lat}`;

    const response = await fetch(
      `https://api.openrouteservice.org/v2/directions/${profile}?api_key=&start=${start}&end=${end}&format=json&units=miles`
    );

    const data = await response.json();

    if (data.features && data.features.length > 0) {
      const route = data.features[0];
      const distance = route.properties.segments[0].distance; // Already in miles
      const duration = route.properties.segments[0].duration; // In seconds

      // Convert duration to readable format
      const durationText = formatDuration(duration);

      return {
        distance: Math.round(distance * 10) / 10, // Round to 1 decimal place
        duration: durationText,
        raw: route.properties.segments[0]
      };
    } else {
      throw new Error('No route found');
    }
  } catch (error) {
    console.error('Distance calculation error:', error);
    // Fallback to approximate calculation
    return fallbackDistanceCalculation(origin, destination);
  }
};

// Fallback distance calculation using Haversine formula
const fallbackDistanceCalculation = (origin, destination) => {
  if (!origin.lat || !origin.lng || !destination.lat || !destination.lng) {
    return { distance: 50, duration: '1 hour 30 mins' }; // Default fallback
  }

  const R = 3959; // Earth's radius in miles
  const dLat = (destination.lat - origin.lat) * Math.PI / 180;
  const dLon = (destination.lng - origin.lng) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(origin.lat * Math.PI / 180) * Math.cos(destination.lat * Math.PI / 180) *
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  const distance = R * c;

  return {
    distance: Math.round(distance * 10) / 10,
    duration: estimateDuration(distance),
    fallback: true
  };
};

// Format duration from seconds to readable string
const formatDuration = (seconds) => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);

  if (hours === 0) {
    return `${minutes} mins`;
  } else if (minutes === 0) {
    return `${hours} hour${hours > 1 ? 's' : ''}`;
  } else {
    return `${hours} hour${hours > 1 ? 's' : ''} ${minutes} mins`;
  }
};

// Estimate duration based on distance (rough approximation)
const estimateDuration = (distance) => {
  const hours = Math.floor(distance / 50);
  const minutes = Math.round((distance % 50) * 1.2);
  if (hours === 0) {
    return `${minutes} mins`;
  } else {
    return `${hours} hour${hours > 1 ? 's' : ''} ${minutes} mins`;
  }
};

// Validate if a location has proper coordinates
export const isValidLocation = (location) => {
  return location && location.lat && location.lng && location.address;
};
