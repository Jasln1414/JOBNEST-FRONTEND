import { API_URL } from '../../../Api/config';
import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import axios from '../../../Api/apiClient';
import salaryText from '../../../utils/salaryText';
import Drawer from 'react-modern-drawer';
import 'react-modern-drawer/dist/index.css';
import StatusJob from './StatusJob';
import StatusTag from '../../../Components/Common/StatusTag';
import { useMediaQuery } from 'react-responsive';
import Pagination from '../../../Components/Common/Pagination';
import usePagination from '../../../utils/usePagination';
import Avatar from '../../../Components/Common/Avatar';
import Loading from '../../../Components/Common/Loading';

// Pagination Component
function ApplyedJob() {
  const baseURL = API_URL;
  const token = localStorage.getItem('access');
  const navigate = useNavigate();
  const authentication_user = useSelector((state) => state.authentication_user);
  const [jobData, setJobData] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const isMobile = useMediaQuery({ query: '(max-width: 768px)' });
  const [loading, setLoading] = useState(true);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Pagination state
  const [error, setError] = useState(null);

  const toggleDrawer = () => setIsOpen(!isOpen);

  const fetchApplyedJobs = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${baseURL}/api/empjob/getApplyedjobs/`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json',
          'Content-Type': 'multipart/form-data',
        },
      });
      setError(null);
      if (response.status === 200 && response.data.length > 0) {
        setJobData(response.data);
        if (selectedJob) {
          const updatedSelectedJob = response.data.find((job) => job.id === selectedJob.id);
          if (updatedSelectedJob) {
            setSelectedJob(updatedSelectedJob);
          } else {
            setSelectedJob(response.data[0]);
          }
        } else {
          setSelectedJob(response.data[0]);
        }
      } else {
        setJobData([]);
        setSelectedJob(null);
      }


      
    } catch (error) {
      console.error("Error fetching jobs:", error);
      setError('Your applications could not be loaded.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplyedJobs();
    const interval = setInterval(() => {
      setRefreshTrigger(prev => prev + 1);
    }, 30000);
    return () => clearInterval(interval);
  }, [token, refreshTrigger]);

  const formatDate = (dateTimeString) => {
    const options = { year: 'numeric', month: '2-digit', day: '2-digit' };
    return new Date(dateTimeString).toLocaleDateString(undefined, options);
  };

  const handleJobClick = (job) => {
    setSelectedJob(job);
    if (isMobile) toggleDrawer();
  };

  const { pageItems: currentJobs, pager } = usePagination(jobData, 5);

  if (loading && jobData.length === 0) {
    return <Loading text="Loading your applications..." />;
  }

  return (
    <div className="unique-applyed-jobs-wrapper">
      <h1 className="unique-applyed-jobs-heading">Applied Jobs</h1>
      {jobData.length > 0 ? (
        <div className="unique-applyed-jobs-layout">
          <div className="unique-job-list-section">
            <h2>Your Applications</h2>
            <p>{jobData.length} {jobData.length === 1 ? 'application' : 'applications'}</p>
            {currentJobs.map((job) => (
              <div
                key={job.id}
                onClick={() => handleJobClick(job)}
                className={`unique-job-list-item ${selectedJob && selectedJob.id === job.id ? 'unique-selected-job' : ''}`}
              >
                <div className="unique-job-item-content">
                  <div className="unique-job-item-image">
                    <Avatar src={job.job.employer.profile_pic} name={job.job.employer.user_full_name} size={52} square />
                  </div>
                  <div className="unique-job-item-details">
                    <h3>{job.job.title}</h3>
                    <p>{job.job.employer.user_full_name}</p>
                    <p>{job.job.location}</p>
                    <div className="unique-job-item-tags">
                      <span className="unique-job-experience-tag">{job.job.experience || 'Experience not specified'}</span>
                      <span className="unique-job-salary-tag">{salaryText(job.job.lpa, 'Salary not specified')}</span>
                    </div>
                    <div className="unique-job-item-footer">
                      <div className="unique-job-applied-date">
                        Applied on {formatDate(job.applyed_on)}
                      </div>
                      <div className="unique-job-status-tag">
                        {!job.job.active && <span className="unique-status-indicator unique-inactive">Job closed</span>}{' '}
                        <StatusTag status={job.status} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
            <Pagination {...pager} />
          </div>
          <div className="unique-job-details-section">
            {selectedJob ? (
              <div>
                {!selectedJob.job.active && (
                  <div className="unique-job-inactive-notice">
                    <p>This job is closed for new applications. Your application stays with the employer.</p>
                  </div>
                )}
                <StatusJob
                  toggleDrawer={toggleDrawer}
                  selectedJob={selectedJob}
                  refreshTrigger={refreshTrigger}
                />
              </div>
            ) : (
              <div className="unique-no-job-selected-message">Select a job to view details</div>
            )}
          </div>
        </div>
      ) : error ? (
        <div className="unique-no-applications-message" role="alert">
          <div className="unique-no-applications-content">
            <h2>{error}</h2>
            <button onClick={fetchApplyedJobs} className="unique-find-jobs-button">
              Try Again
            </button>
          </div>
        </div>
      ) : (
        <div className="unique-no-applications-message">
          <div className="unique-no-applications-content">
            <div className="unique-no-applications-icon">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
              </svg>
            </div>
            <h2>No Applications Yet</h2>
            <p>You haven't applied to any jobs yet. Start your job search journey today!</p>
            <button onClick={() => navigate('/candidate/find-job')} className="unique-find-jobs-button">
              Find Jobs
            </button>
          </div>
        </div>
      )}
      <div className="unique-mobile-drawer-wrapper">
        <Drawer
          open={isOpen}
          onClose={toggleDrawer}
          direction="bottom"
          size="85vh"
          className="unique-mobile-drawer-content"
        >
          <div className="unique-drawer-handle"></div>
          {selectedJob && (
            <div>
              {!selectedJob.job.active && (
                <div className="unique-job-inactive-notice unique-mobile">
                  <p>This job is closed for new applications. Your application stays with the employer.</p>
                </div>
              )}
              <StatusJob
                toggleDrawer={toggleDrawer}
                selectedJob={selectedJob}
                refreshTrigger={refreshTrigger}
              />
            </div>
          )}
        </Drawer>
      </div>
    </div>
  );
}

export default ApplyedJob;