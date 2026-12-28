
import { API_URL } from '../../Api/config';
import React, { useState, useEffect, useMemo, useRef } from 'react';
import axios from '../../Api/apiClient';
import JobCard from './utilities/Jobcard';
import Pagination from '../../Components/Common/Pagination';
import usePagination from '../../utils/usePagination';
import BlinkingArrow from './utilities/BlinkingArow';
import { takeSearch } from '../../utils/pendingSearch';
import SearchBox from './utilities/SearchBox';
import { milesToKm } from '../../utils/miles';
import JobsForYou from './utilities/JobsForYou';
import QuickFilterDropdowns, { applyAdvancedFilters } from './utilities/Filter';




const EMPTY_SEARCH = { keyword: '', location: '', suggestionType: '', near: null, miles: 25 };
const EMPTY_FILTERS = {
  jobtype: '',
  companyType: '',
  jobmode: '',
  experience: '',
  location: '',
  datePosted: '',
  salary: 0,
  salaryUnit: 'year',
};
const JOBS_PER_PAGE = 6;

// What the search box sends to the backend
const toQuery = ({ keyword, location, suggestionType, near, miles }) => {
  const query = {};
  const word = keyword.trim();
  const place = location.trim();

  if (word) {
    const field = {
      jobtype: 'jobtype',
      jobmode: 'jobmode',
      industry: 'industry',
      filter: 'company_type',
    }[suggestionType] || 'search';
    query[field] = word;
  }
  if (/^remote$/i.test(place) && !query.jobmode) {
    query.jobmode = 'Remote';
  } else if (place) {
    Object.assign(query, { location: place, radius: milesToKm(miles) }); // all jobs around a known city
  } else if (near) {
    Object.assign(query, near, { radius: milesToKm(miles) }); // near is lat and lng
  }
  return query;
};

const TYPING_PAUSE = 250; // milliseconds without a key before the search starts by itself

function CandidateHome() {
  const [jobData, setJobData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [corrected, setCorrected] = useState({});
  const [around, setAround] = useState(null); // { city: "Tampa, Florida", miles: 25 }
  const [searchPerformed, setSearchPerformed] = useState(false);
  const [searchParams, setSearchParams] = useState(EMPTY_SEARCH);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const latestSearch = useRef(0);
  const typing = useRef(null);

  const filteredJobs = useMemo(() => applyAdvancedFilters(filters, jobData), [filters, jobData]);
  const { pageItems, pager, setPage } = usePagination(filteredJobs, JOBS_PER_PAGE);

  const handleSearch = async (params = searchParams) => {
    clearTimeout(typing.current);
    const search = ++latestSearch.current;
    const query = toQuery(params);
    setLoading(true);
    setError(null);
    setSearchPerformed(Object.keys(query).length > 0);
    setPage(1);
    try {
      // The backend sends at most 100 jobs at a time. The first ones are shown while the rest is loading.
      const jobs = [];
      for (let page = 1, more = true; more; page++) {
        const { data } = await axios.get(`${API_URL}/api/empjob/search/`, { params: { ...query, page, page_size: 100 } });
        if (search !== latestSearch.current) return;
        jobs.push(...data.results);
        more = Boolean(data.next);
        setJobData([...jobs]);
        setCorrected(data.corrected || {});
        setAround(data.around ? { city: data.around, miles: params.miles } : null);
        setLoading(false);
      }
    } catch (error) {
      if (search !== latestSearch.current) return;
      console.error('Error loading jobs:', error.message);
      setJobData([]);
      setCorrected({});
      setAround(null);
      setError('Jobs could not be loaded. Please try again.');
    } finally {
      if (search === latestSearch.current) setLoading(false);
    }
  };

  const handleSearchInputChange = ({ target: { name, value, suggestionType = '' } }) => {
    const next = {
      ...searchParams,
      [name]: value,
      // A typed place replaces "near me"
      near: name === 'location' && value ? null : searchParams.near,
      // Typing a new keyword ends the choice made from the suggestions
      suggestionType: name === 'keyword' ? suggestionType : searchParams.suggestionType,
    };
    setSearchParams(next);
    clearTimeout(typing.current);
    if (value.trim().length !== 1) typing.current = setTimeout(() => handleSearch(next), TYPING_PAUSE);
  };

  const handleNear = (near) => {
    const params = { ...searchParams, near, location: '' };
    setSearchParams(params);
    handleSearch(params);
  };

  const handleMiles = (miles) => {
    const params = { ...searchParams, miles };
    setSearchParams(params);
    handleSearch(params);
  };

  const handleFiltersChange = (newFilters) => {
    setFilters(newFilters);
    setPage(1);
  };

  const correction = [corrected.search, corrected.location].filter(Boolean).join(', ');

  const showAllJobs = () => {
    setSearchParams(EMPTY_SEARCH);
    setFilters(EMPTY_FILTERS);
    handleSearch(EMPTY_SEARCH);
  };

  useEffect(() => {
    const start = { ...EMPTY_SEARCH, ...takeSearch() }; // a search typed on the home page
    setSearchParams(start);
    handleSearch(start);
    return () => clearTimeout(typing.current);
  }, []);

  return (
    <div className="find-job-page-h1233">
      <div className="find-job-header-h1233">
        <h1>Find Your Next Opportunity</h1>
        <p>Search by title, skill or company, then narrow the list with the filters.</p>
      </div>

      <SearchBox
        searchParams={searchParams}
        handleSearchInputChange={handleSearchInputChange}
        handleSearch={handleSearch}
        handleNear={handleNear}
        handleMiles={handleMiles}
        around={around?.city}
        isSearching={loading}
      />

      <QuickFilterDropdowns
        filters={filters}
        setFilters={handleFiltersChange}
        jobData={jobData}
        isSearching={loading}
        onResetAllFilters={showAllJobs}
      />

      {error && (
        <div className="error-container-h1233" role="alert">
          <p className="error-text-h1233">{error}</p>
          <button onClick={() => handleSearch()} className="reset-filters-button">
            Try Again
          </button>
        </div>
      )}

      {loading && !jobData.length ? (
        <div className="loading-container-h1233">
          <div className="spinner-h1233"></div>
          <p>Loading job listings...</p>
        </div>
      ) : !error && (
        <div className={`jobs-content-area ${loading ? 'is-refreshing' : ''}`}>
          <div hidden={searchPerformed}><JobsForYou /></div>
          {correction && <p className="search-correction" role="status">Showing results for <strong>{correction}</strong></p>}
          <div className="search-status">
            <p className="activejobs">
              {filteredJobs.length} active job{filteredJobs.length !== 1 ? 's' : ''} found{around && ` within ${around.miles} miles of ${around.city}`}
            </p>
            {searchPerformed && filteredJobs.length > 0 && (
              <button onClick={showAllJobs} className="view-all-jobs-button">
                View All Available Jobs
              </button>
            )}
          </div>

          <div className="job-cards-container-h1233">
            {pageItems.length > 0 ? (
              pageItems.map((job) => (
                <JobCard
                  key={job.id}
                  {...JobCard.fromJob(job)}
                  distance={searchParams.near || around ? job.distance_km : null}
                />
              ))
            ) : (
              <div className="no-jobs-message-h1233">
                <p>{searchParams.near || around ? 'No jobs in this distance yet. Try a bigger distance.' : 'No active jobs match your current filters'}</p>
                <BlinkingArrow onClick={showAllJobs} />
              </div>
            )}
          </div>

          <Pagination {...pager} />
        </div>
      )}
    </div>
  );
}

export default CandidateHome; 