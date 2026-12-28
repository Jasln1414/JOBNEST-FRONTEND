import { API_URL } from '../../Api/config';
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from '../../Api/apiClient';
import salaryText from '../../utils/salaryText';
import { useDispatch } from 'react-redux';
import { set_user_basic_details } from '../../Redux/UserDetails/userBasicDetailsSlice';
import Swal from 'sweetalert2';
import Pagination from '../../Components/Common/Pagination';
import usePagination from '../../utils/usePagination';

function EmpHome() {
  const [jobData, setJobData] = useState([]);
  const [userDetails, setUserDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [usageData, setUsageData] = useState(null);
  const [usageLoading, setUsageLoading] = useState(true);

  const [changingJob, setChangingJob] = useState(null);

  const token = localStorage.getItem('access');
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const baseURL = `${API_URL}/`;


  const fetchUsageData = async () => {
    setUsageLoading(true);
    try {
      const response = await axios.get(`${baseURL}api/empjob/job-usage/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.status === 200) {
        setUsageData(response.data);
      }
    } catch (error) {
      console.error('Error fetching job usage data:', error.response?.data || error);
      if (error.response?.status === 404) {
        console.warn('Job usage endpoint not found. Using fallback data.');
        setUsageData({ job_count: 0, has_active_subscription: false });
      }
    } finally {
      setUsageLoading(false);
    }
  };

  const fetchProfileData = async () => {
    try {
      const response = await axios.get(`${baseURL}api/account/user/details`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.status === 200) {
        const profileData = response.data.data || {};
        const userData = response.data.user_data || profileData;
        setUserDetails({ ...profileData, ...userData });
        dispatch(
          set_user_basic_details({
            name: profileData.full_name || profileData.name,
            email: profileData.email,
            phone: profileData.phone,
            profile_pic: userData.profile_pic || profileData.profile_pic,
            user_type_id: userData.id || profileData.id,
          })
        );
      }
    } catch (error) {
      console.error('Error fetching profile data:', error);
    }
  };

  const fetchJobDetails = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get(`${baseURL}api/empjob/getjobs/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.status === 200) {
        setJobData(
          Array.isArray(response.data)
            ? response.data
            : response.data && Array.isArray(response.data.data)
            ? response.data.data
            : []
        );
      }
    } catch (error) {
      console.error('Error fetching job details:', error);
      setError('Failed to fetch job details. Please try again.');
      setJobData([]);
    } finally {
      setLoading(false);
    }
  };

  const handleJobStatusChange = async (jobId, action) => {
    setChangingJob(jobId);
    try {
      const isActivating = action === 'activate';
      const response = await axios.post(
        `${baseURL}api/empjob/getjobs/status/${jobId}/`,
        { action },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: 'application/json',
            'Content-Type': 'application/json',
          },
        }
      );

      if (response.status === 200) {
        setJobData((prevJobs) =>
          prevJobs.map((job) =>
            job.id === jobId ? { ...job, active: isActivating } : job
          )
        );
        Swal.fire({
          icon: 'success',
          title: isActivating ? 'Activated' : 'Deactivated',
          text: `The job has been successfully ${action}d.`,
        });
        fetchUsageData();
      }
    } catch (error) {
      console.error('Error updating job status:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.response?.data?.error || 'Failed to update job status. Please try again later.',
      });
    } finally {
      setChangingJob(null);
    }
  };

  const handlePostJobClick = (e) => {
    if (!usageData?.has_active_subscription) {
      e.preventDefault();
      Swal.fire({
        icon: 'warning',
        title: 'No Active Subscription',
        text: 'Please subscribe to a plan to post jobs.',
        showCancelButton: true,
        confirmButtonText: 'View Plans',
      }).then((result) => {
        if (result.isConfirmed) {
          navigate('/employer/subscriptions');
        }
      });
    } else if (usageData.remaining_jobs !== 'Unlimited' && usageData.remaining_jobs <= 0) {
      e.preventDefault();
      Swal.fire({
        icon: 'warning',
        title: 'Job Limit Reached',
        text: `You have used all the jobs in your plan. You can choose the next plan after ${formatDate(usageData.subscription_end_date)}.`,
        showCancelButton: true,
        confirmButtonText: 'View Plans',
      }).then((result) => {
        if (result.isConfirmed) {
          navigate('/employer/subscriptions');
        }
      });
    }
  };

  useEffect(() => {
    if (token) {
      fetchProfileData();
      fetchJobDetails();
      fetchUsageData();
    }
  }, [token]);

  const safeJobData = Array.isArray(jobData) ? jobData : [];
  const { pageItems: currentJobs, pager } = usePagination(safeJobData, 12);

  const formatDate = (dateString) =>
    dateString
      ? new Date(dateString).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        })
      : 'N/A';

  return (
    <div className="eh-container">

      <div className="eh-main-content">
        {userDetails && (
          <div className="eh-user-details">
            <h2>Welcome, {userDetails.full_name || userDetails.name}</h2>
          </div>
        )}

        {!usageLoading && usageData && (
          <div className="job-usage-dashboard">
            <div className="usage-header">
              <h2>Job Posting Stats</h2>
              {usageData.has_active_subscription && (
                <div className="subscription-badge">
                  <span>{usageData.subscription_plan}</span>
                </div>
              )}
            </div>

            <div className="usage-stats-container">
              <div className="usage-stat-card">
                <div className="stat-icon jobs-icon">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect>
                    <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path>
                  </svg>
                </div>
                <div className="stat-content">
                  <h3>Jobs Posted</h3>
                  <p className="stat-value">{usageData.job_count}</p>
                </div>
              </div>

              <div className="usage-stat-card">
                <div className="stat-icon remaining-icon">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 2L2 7l10 5 10-5-10-5z"></path>
                    <path d="M2 17l10 5 10-5"></path>
                    <path d="M2 12l10 5 10-5"></path>
                  </svg>
                </div>
                <div className="stat-content">
                  <h3>Remaining Jobs</h3>
                  <p className="stat-value">
                    {usageData.has_active_subscription
                      ? usageData.remaining_jobs === 'Unlimited'
                        ? '∞'
                        : usageData.remaining_jobs
                      : '0'}
                  </p>
                </div>
              </div>

              <div className="usage-stat-card">
                <div className="stat-icon expiry-icon">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                    <line x1="16" y1="2" x2="16" y2="6"></line>
                    <line x1="8" y1="2" x2="8" y2="6"></line>
                    <line x1="3" y1="10" x2="21" y2="10"></line>
                  </svg>
                </div>
                <div className="stat-content">
                  <h3>{usageData.has_active_subscription ? 'Expires On' : 'Subscription'}</h3>
                  <p className="stat-value">
                    {usageData.has_active_subscription
                      ? formatDate(usageData.subscription_end_date)
                      : 'Inactive'}
                  </p>
                </div>
              </div>
            </div>

            {!usageData.has_active_subscription && (
              <div className="subscription-cta">
                <div className="cta-message">
                  <h3>No Active Subscription</h3>
                  <p>Subscribe to post jobs and access all employer features</p>
                </div>
                <Link to="/employer/subscriptions" className="cta-button">
                  View Plans
                </Link>
              </div>
            )}

            {usageData.has_active_subscription &&
              usageData.remaining_jobs !== 'Unlimited' &&
              usageData.remaining_jobs === 0 && (
                <div className="subscription-cta warning-cta">
                  <div className="cta-message">
                    <h3>Job Limit Reached!</h3>
                    <p>You can choose the next plan after {formatDate(usageData.subscription_end_date)}.</p>
                  </div>
                  <Link to="/employer/subscriptions" className="cta-button">
                    View Plans
                  </Link>
                </div>
              )}

            {usageData.has_active_subscription &&
              (usageData.remaining_jobs === 'Unlimited' || usageData.remaining_jobs > 0) && (
                <div className="subscription-cta post-job-cta">
                  <div className="cta-message">
                    <h3>Ready to Post a New Job?</h3>
                    <p>Create a new job listing to start receiving applications</p>
                  </div>
                  <Link to="/employer/postjob/" onClick={handlePostJobClick} className="cta-button post-button">
                    Post New Job
                  </Link>
                </div>
              )}
          </div>
        )}

        <div className="jobs-heading">
          <h2>Your Job Listings</h2>
          {safeJobData.length > 0 && (
            <Link to="/employer/postjob/" onClick={handlePostJobClick} className="post-new-job-button">
              Post New Job
            </Link>
          )}
        </div>

        {loading ? (
          <div className="eh-loading-message">Loading jobs...</div>
        ) : error ? (
          <div className="eh-error-message">{error}</div>
        ) : safeJobData.length > 0 ? (
          <>
            <div className="eh-job-grid">
              {currentJobs.map((job) => (
                <div key={job.id} className="eh-job-card">
                  <div className="eh-job-card-inner">
                    <Link to={`/employer/jobdetail/${job.id}`}>
                      <h3 className="eh-job-title">{job.title}</h3>
                    </Link>
                    <div className="eh-job-detail">
                      <span>
                        Status:{' '}
                        {job.active ? (
                          <span className="eh-job-status-active">Active</span>
                        ) : (
                          <span className="eh-job-status-inactive">Inactive</span>
                        )}
                      </span>
                    </div>
                    <div className="eh-job-detail">
                      <span>Location: {job.location}</span>
                    </div>
                    <div className="eh-job-detail">
                      <span>Experience: {job.experience}</span>
                    </div>
                    <div className="eh-job-detail">
                      <span>Salary: {salaryText(job.lpa)}</span>
                    </div>
                    <button
                      type="button"
                      className="eh-job-toggle"
                      disabled={changingJob === job.id}
                      onClick={() => handleJobStatusChange(job.id, job.active ? 'deactivate' : 'activate')}
                    >
                      {job.active ? 'Close Job' : 'Reopen Job'}
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <Pagination {...pager} />
          </>
        ) : (
          <div className="eh-no-jobs-container">
            <div className="eh-no-jobs-message">
              <h3 className="eh-no-jobs-title">Add your first job</h3>
              <p className="eh-no-jobs-text">There are currently no job listings. Post a job to start attracting candidates.</p>
              <Link to="/employer/postjob/" onClick={handlePostJobClick}>
                <button className="eh-post-job-button">Post First Job</button>
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default EmpHome;