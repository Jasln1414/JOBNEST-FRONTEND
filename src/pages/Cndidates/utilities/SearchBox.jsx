import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import axios from '../../../Api/apiClient';
import { LocateFixed } from 'lucide-react';
import getPosition from '../../../utils/getPosition';
import { GrSearch, GoLocation, API_CONFIG, debounce, AuthService, CacheService } from './utilssearch';


const DISTANCES = [5, 10, 25, 50, 100]; // miles

function SearchBox({ searchParams, handleSearchInputChange, handleSearch, handleNear, handleMiles, around, isSearching }) {
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState('');
  const { near } = searchParams;
  const [suggestions, setSuggestions] = useState([]);
  const [activeField, setActiveField] = useState(null);
  const latest = useRef(0); // only the answer to the newest text may be shown

  const fetchSuggestions = useCallback(
    async (query, field) => {
      const request = ++latest.current;
      if (!query) {
        setSuggestions([]);
        return;
      }

      const cacheKey = `autocomplete_${field || 'keyword'}_${query}`;
      // Places are always asked fresh, so the city of a new job is there at once
      const cachedSuggestions = field === 'location' ? null : CacheService.getItem(cacheKey);
      if (cachedSuggestions) {
        setSuggestions(cachedSuggestions);
        return;
      }

      try {
        const response = await axios.get(
          `${API_CONFIG.baseURL}${API_CONFIG.endpoints.autocomplete}`,
          {
            params: { q: query },
            headers: AuthService.getAuthHeaders(),
          }
        );

        if (request !== latest.current) return;
        const filteredSuggestions = response.data.filter(
          (s) => !field || s.type === field || (field === 'keyword' && s.type !== 'location')
        );

        setSuggestions(filteredSuggestions);
        if (filteredSuggestions.length && field !== 'location') CacheService.setItem(cacheKey, filteredSuggestions);
      } catch (error) {
        console.error('Error fetching suggestions:', error.response?.status, error.response?.data);
        if (request === latest.current) setSuggestions([]);
      }
    },
    []
  );

  const debouncedFetchSuggestions = useMemo(() => debounce(fetchSuggestions, 150), [fetchSuggestions]);

  const onInputChange = (e) => {
    const { name, value } = e.target;
    handleSearchInputChange(e);
    setActiveField(name);
    debouncedFetchSuggestions(value, name === 'keyword' ? null : 'location');
  };

  const handleSuggestionClick = (suggestion) => {
    const field = suggestion.type === 'location' ? 'location' : 'keyword';
    // Pass both value and suggestion type
    handleSearchInputChange({
      target: { name: field, value: suggestion.value, suggestionType: suggestion.type },
    });
    setSuggestions([]);
    setActiveField(null);
    // The new values are passed on because the state is updated only later
    handleSearch({
      ...searchParams,
      [field]: suggestion.value,
      suggestionType: field === 'keyword' ? suggestion.type : searchParams.suggestionType,
    });
  };

  const handleKeyDown = (e, index) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const nextIndex = (index + 1) % suggestions.length;
      document.querySelectorAll('.suggestion-item')[nextIndex].focus();
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      const prevIndex = (index - 1 + suggestions.length) % suggestions.length;
      document.querySelectorAll('.suggestion-item')[prevIndex].focus();
    }
    if (e.key === 'Enter' && document.activeElement.classList.contains('suggestion-item')) {
      const suggestion = suggestions[index];
      handleSuggestionClick(suggestion);
    }
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        !e.target.closest('.search-input-container') &&
        !e.target.closest('.suggestions-list')
      ) {
        setSuggestions([]);
        setActiveField(null);
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const toggleNear = async () => {
    setLocationError('');
    setSuggestions([]);
    if (near) {
      handleNear(null);
      return;
    }
    setLocating(true);
    try {
      handleNear(await getPosition());
    } catch (error) {
      setLocationError(error.message);
    } finally {
      setLocating(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSuggestions([]);
    setActiveField(null);
    handleSearch();
  };

  return (
    <form className="search-form" onSubmit={handleSubmit}>
      <div className="search-input-container">
        <div className="search-input-group">
          <div className="icon-wrapper">
            <GrSearch className="search-icon" />
          </div>
          <div className="autocomplete-wrapper">
            <input
              type="text"
              name="keyword"
              value={searchParams.keyword}
              onChange={onInputChange}
              className="search-input"
              placeholder="Job title, skill, company or place"
              autoComplete="off"
            />
            {activeField === 'keyword' && suggestions.length > 0 && (
              <ul className={`suggestions-list ${suggestions.length > 0 ? 'active' : ''}`}>
                {suggestions.map((suggestion, index) => (
                  <li
                    key={`${suggestion.type}-${suggestion.value}-${index}`}
                    className="suggestion-item"
                    onClick={() => handleSuggestionClick(suggestion)}
                    onKeyDown={(e) => handleKeyDown(e, index)}
                    tabIndex={0}
                  >
                    <span className="suggestion-type">{suggestion.type}:</span> {suggestion.value}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="search-divider"></div>

        <div className="search-input-group">
          <div className="icon-wrapper">
            <GoLocation className="location-icon" />
          </div>
          <div className="autocomplete-wrapper">
            <input
              type="text"
              name="location"
              value={searchParams.location}
              onChange={onInputChange}
              className="search-input"
              placeholder={near ? around || 'Near me' : "City, state, or 'remote'"}
              autoComplete="off"
            />
            {activeField === 'location' && suggestions.length > 0 && (
              <ul className={`suggestions-list ${suggestions.length > 0 ? 'active' : ''}`}>
                {suggestions.map((suggestion, index) => (
                  <li
                    key={`${suggestion.type}-${suggestion.value}-${index}`}
                    className="suggestion-item"
                    onClick={() => handleSuggestionClick(suggestion)}
                    onKeyDown={(e) => handleKeyDown(e, index)}
                    tabIndex={0}
                  >
                    <span className="suggestion-type">{suggestion.type}:</span> {suggestion.value}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <button type="submit" className="search-button-search" disabled={isSearching}>
          {isSearching ? 'Searching...' : 'Find jobs'}
        </button>
      </div>
      <div className="near-me">
        <button type="button" className="near-me__button" onClick={toggleNear} disabled={locating} aria-pressed={Boolean(near)}>
          <LocateFixed size={17} aria-hidden="true" /> {locating ? 'Finding you...' : 'Jobs near me'}
        </button>
        {(near || around) && (
          <select
            className="near-me__distance"
            aria-label="Distance"
            value={searchParams.miles}
            onChange={(e) => handleMiles(Number(e.target.value))}
          >
            {DISTANCES.map((miles) => <option key={miles} value={miles}>Within {miles} miles</option>)}
          </select>
        )}
        {locationError && <p className="near-me__error" role="alert">{locationError}</p>}
      </div>
    </form>
  );
}

export default SearchBox;