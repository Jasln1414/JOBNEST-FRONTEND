import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchApplicationJobs, setSelectedJob } from './../../../Redux/Status/StatusSlice';
import ApplyCard from '../utilities/ApplyCard';
import CandidateView from './CandidateView';
import Loading from '../../../Components/Common/Loading';
import Drawer from 'react-modern-drawer';
import 'react-modern-drawer/dist/index.css';
import ApplicationData from '../utilities/ApplicationData';
import { FaArrowLeft } from 'react-icons/fa6';

const customDrawerStyle = {
  height: '75vh',
  top: '25vh',
  borderTopLeftRadius: '20px',
  borderTopRightRadius: '20px',
  boxShadow: '0px -4px 10px rgba(0, 0, 0, 0.1)',
};



function ApplicationsManagement() {
  const [applicationOpen, setApplicationOpen] = useState(false);
  const [isSmallScreen, setIsSmallScreen] = useState(false);
  const [change, setChange] = useState(true);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const token = localStorage.getItem('access');

  const { jobs, selectedJob, current, loading, error } = useSelector((state) => state.applicationJobs);

  const toggleApplication = () => {
    setApplicationOpen(!applicationOpen);
  };

  const handleResize = () => {
    setIsSmallScreen(window.innerWidth < 768);
  };

  const handleCloseCandidateView = () => {
    setChange(true);
    if (isSmallScreen) {
      setApplicationOpen(false);
    }
  };

  useEffect(() => {
    window.addEventListener('resize', handleResize);
    handleResize();
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (token) {
      dispatch(fetchApplicationJobs(token));
    } else {
      navigate('/login');
    }
  }, [dispatch, token, navigate]);

  const handleJobClick = (job) => {
    dispatch(setSelectedJob(job));
    if (isSmallScreen) {
      toggleApplication();
    }
  };

  const reRenderParent = () => {
    if (token) {
      dispatch(fetchApplicationJobs(token));
    }
  };

  const getErrorMessage = (err) => {
    if (typeof err === 'string') return err;
    if (err && typeof err === 'object') {
      return err.detail || err.message || 'The applications could not be loaded.';
    }
    return 'An unknown error occurred.';
  };

  if (loading && jobs.length === 0) return <Loading text="Loading applications..." />;
  if (error) {
    return (
      <div className="error-message">
        <p>Error: {getErrorMessage(error)}</p>
        {getErrorMessage(error).includes('Authentication') && (
          <button onClick={() => navigate('/login')}>Login</button>
        )}
        <button onClick={() => dispatch(fetchApplicationJobs(token))}>Retry</button>
      </div>
    );
  }

  return (
    <div className="app-mgmt-container">

      <div className="app-mgmt-content-wrapper">
        <div className="app-mgmt-job-list-section">
          <ApplicationData jobData={jobs} handleJobClick={handleJobClick} toggleApplication={toggleApplication} />
        </div>

        {!isSmallScreen && (
          <div className="app-mgmt-candidates-section">
            <div className="app-mgmt-header">
              <h2>Applied Candidates</h2>
              {!change && (<button type="button" onClick={() => setChange(true)} className="app-mgmt-back-button" aria-label="Back">
                <FaArrowLeft size={18} />
              </button>)}
            </div>
            <div
              className={`app-mgmt-candidates-content ${change ? 'apply-card-content' : 'candidate-view-content'}`}
            >
              {change ? (
                <ApplyCard selectedJob={selectedJob} setChange={setChange} />
              ) : (
                <CandidateView
                  selectedJob={selectedJob}
                  current={current}
                  fetchJobDetails={() => dispatch(fetchApplicationJobs(token))}
                  onClose={handleCloseCandidateView}
                />
              )}
            </div>
          </div>
        )}
      </div>

      {isSmallScreen && (
        <>
          <Drawer
            open={applicationOpen && change}
            onClose={toggleApplication}
            direction="bottom"
            className="app-mgmt-application-drawer"
            style={customDrawerStyle}
          >
            <div className="app-mgmt-application-drawer-content">
              <div className="app-mgmt-header">
                <h2>Applied Candidates</h2>
                <button type="button" onClick={toggleApplication} className="app-mgmt-back-button" aria-label="Back">
                <FaArrowLeft size={18} />
              </button>
              </div>
              <div
                className="app-mgmt-candidates-content apply-card-content"
              >
                <ApplyCard selectedJob={selectedJob} setChange={setChange} />
              </div>
            </div>
          </Drawer>

          <Drawer
            open={!change && applicationOpen}
            onClose={() => setChange(true)}
            direction="bottom"
            className="app-mgmt-candidate-view-drawer"
            style={customDrawerStyle}
          >
            <div className="app-mgmt-application-drawer-content">
              <div className="app-mgmt-header">
                <h2>Candidate Details</h2>
                <button type="button" onClick={() => setChange(true)} className="app-mgmt-back-button" aria-label="Back">
                <FaArrowLeft size={18} />
              </button>
              </div>
              <div
                className="app-mgmt-candidates-content candidate-view-content"
              >
                <CandidateView
                  selectedJob={selectedJob}
                  current={current}
                  fetchJobDetails={() => dispatch(fetchApplicationJobs(token))}
                  onClose={() => setChange(true)}
                />
              </div>
            </div>
          </Drawer>
        </>
      )}
    </div>
  );
}

export default ApplicationsManagement;