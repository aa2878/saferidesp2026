import React, { useState, useEffect, useRef } from 'react';

// Free geocoding service using Nominatim (OpenStreetMap)
const NOMINATIM_BASE_URL = 'https://nominatim.openstreetmap.org/search';

const LocationSearch = ({ placeholder, value, onChange, onSelect }) => {
  const inputRef = useRef(null);
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Debounce search to avoid too many API calls
  const debounceTimer = useRef(null);

  const searchLocations = async (query) => {
    if (query.length < 3) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    setIsLoading(true);
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 6000);
      const response = await fetch(
        `${NOMINATIM_BASE_URL}?q=${encodeURIComponent(query)}&format=json&addressdetails=1&limit=6&dedupe=1`,
        { signal: controller.signal }
      );
      clearTimeout(timer);
      const data = await response.json();

      const formattedSuggestions = data.map(item => {
        const a = item.address || {};
        const parts = [
          a.amenity || a.building || a.university || a.airport || a.road,
          a.city || a.town || a.village || a.county,
          a.state,
          a.country_code ? a.country_code.toUpperCase() : null,
        ].filter(Boolean);
        const label = parts.length > 0 ? parts.join(', ') : item.display_name.split(',').slice(0, 3).join(',');
        return {
          placeId: item.place_id,
          address: item.display_name,
          label,
          lat: parseFloat(item.lat),
          lng: parseFloat(item.lon),
          type: item.type,
        };
      });

      setSuggestions(formattedSuggestions);
      setShowSuggestions(true);
    } catch (error) {
      if (error.name !== 'AbortError') console.error('Geocoding error:', error);
      setSuggestions([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const newValue = e.target.value;
    onChange(newValue);

    // Clear previous timer
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }

    // Set new timer for debounced search
    debounceTimer.current = setTimeout(() => {
      searchLocations(newValue);
    }, 300);
  };

  const handleSuggestionClick = (suggestion) => {
    onChange(suggestion.address);
    onSelect({
      address: suggestion.address,
      lat: suggestion.lat,
      lng: suggestion.lng,
      placeId: suggestion.placeId
    });
    setShowSuggestions(false);
    setSuggestions([]);
  };

  const handleInputFocus = () => {
    if (suggestions.length > 0) {
      setShowSuggestions(true);
    }
  };

  const handleInputBlur = () => {
    // Delay hiding suggestions to allow click events
    setTimeout(() => setShowSuggestions(false), 200);
  };

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }
    };
  }, []);

  return (
    <div className="location-search-container">
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={handleInputChange}
        onFocus={handleInputFocus}
        onBlur={handleInputBlur}
        placeholder={placeholder}
        className="location-input"
      />

      {isLoading && (
        <div className="loading-indicator">
          <span>Searching...</span>
        </div>
      )}

      {showSuggestions && suggestions.length > 0 && (
        <div className="suggestions-dropdown">
          {suggestions.map((suggestion, index) => (
            <div
              key={suggestion.placeId || index}
              className="suggestion-item"
              onClick={() => handleSuggestionClick(suggestion)}
            >
              <div className="suggestion-address">
                {suggestion.label}
              </div>
              <div className="suggestion-type">
                {suggestion.type}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default LocationSearch;
