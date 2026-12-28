import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from '../../../Api/apiClient';
import { API_URL } from '../../../Api/config';
import JobCard from './Jobcard';

// Jobs that ask for the skills in the candidate's profile. Without any, the page simply shows the full list.
function JobsForYou() {
  const [jobs, setJobs] = useState([]);

  useEffect(() => {
    let shown = true;
    axios.get(`${API_URL}/api/empjob/recommended/`)
      .then(({ data }) => shown && setJobs(data))
      .catch((error) => console.error('Error loading job suggestions:', error.message));
    return () => { shown = false; };
  }, []);

  if (!jobs.length) return null;

  return (
    <section className="for-you" aria-labelledby="for-you-title">
      <div className="for-you__head">
        <h2 id="for-you-title">Jobs for you</h2>
        <p>Based on the skills in <Link to="/candidate/profile">your profile</Link></p>
      </div>
      <div className="job-cards-container-h1233">
        {jobs.map((job) => <JobCard key={job.id} {...JobCard.fromJob(job)} matches={job.matched_skills} />)}
      </div>
    </section>
  );
}

export default JobsForYou;
