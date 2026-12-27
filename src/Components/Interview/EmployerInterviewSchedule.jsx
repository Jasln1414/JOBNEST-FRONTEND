import { API_URL } from '../../Api/config';
import React, { useState, useEffect } from 'react';
import axios from '../../Api/apiClient';
import Pagination from '../../Components/Common/Pagination';
import usePagination from '../../utils/usePagination';
import Swal from 'sweetalert2';
import { Link } from 'react-router-dom';
import { CalendarDays } from 'lucide-react';
import { extractDate, extractTime, isInterviewMissed, isInterviewOpen } from './DateTime';
import { useOnNotification } from '../../utils/notificationEvents';

function Schedules() {
  const baseURL = API_URL;
  const token = localStorage.getItem('access');
  const [interview, setInterview] = useState([]);
  const [load, setLoad] = useState(false);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const { pageItems, pager } = usePagination(interview, 10);

  const getInterviewStatus = (item) => {
    if (isInterviewMissed(item)) return 'Missed';
    if (item.status === 'You missed') return 'Missed';
    if (item.status === 'Upcoming' && item.attended) return 'In Progress';
    return item.status;
  };

  useOnNotification(() => setLoad((prev) => !prev));

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axios.get(`${baseURL}/api/interview/schedules/`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Accept': 'application/json',
          },
        });

        if (response.status === 200) {
          let interviewData = response.data;
          if (!Array.isArray(interviewData)) {
            interviewData = [interviewData];
          }

          const processedData = interviewData.map((item) => ({
            id: item.id,
            job_title: item.job_title || item.job_info?.title || 'Unknown Job',
            candidate_name: item.candidate_name || 'Unknown Candidate',
            applyDate: item.apply_date || null,
            date: item.date || null,
            status: item.status || 'Upcoming',
            attended: item.attended || false,
            original: item,
          }));

          setInterview(processedData);
          setError(null);
        }
      } catch (error) {
        console.error('Error fetching interviews:', error);
        setError('Failed to load interview schedules.');
        try {
          const localInterviews = JSON.parse(localStorage.getItem('scheduled_interviews') || '[]');
          if (localInterviews.length > 0) {
            setInterview(localInterviews);
          }
        } catch (localError) {
          console.error('Error retrieving local interviews:', localError);
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [load]);

  // Once a minute: open or close the Start buttons and save interviews nobody came to.
  useEffect(() => {
    const interval = setInterval(async () => {
      const missed = interview.filter(isInterviewMissed);
      await Promise.allSettled(missed.map((item) =>
        axios.post(`${baseURL}/api/interview/status/${item.id}/`, { action: 'Missed' })));
      if (missed.length > 0) setLoad((prev) => !prev);
      else setInterview((items) => [...items]);
    }, 60000);
    return () => clearInterval(interval);
  }, [interview, baseURL]);

  const handleCompleteInterview = async (interviewId) => {
    try {
      const response = await axios.post(
        `${baseURL}/api/interview/status/${interviewId}/`,
        { action: 'Completed' },
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (response.status === 200) {
        setLoad(!load);
        Swal.fire({
          icon: 'success',
          title: 'Interview Completed',
          text: 'The interview has been marked as completed.',
          timer: 1500,
        });
      }
    } catch (error) {
      console.error(`Error completing interview ${interviewId}:`, error);
      Swal.fire({
        icon: 'error',
        title: 'Action Failed',
        text: error.response?.data?.message || 'Failed to complete interview.',
        timer: 2000,
      });
    }
  };

  const handleAcceptReject = async (interviewId, action) => {
    try {
      Swal.fire({
        title: `${action === 'Accepted' ? 'Accepting' : 'Rejecting'}...`,
        text: 'Please wait',
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading();
        },
      });

      const response = await axios.post(
        `${baseURL}/api/interview/status/${interviewId}/`,
        { action },
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (response.status === 200) {
        setLoad(!load);
        Swal.fire({
          icon: 'success',
          title: 'Status Updated',
          text: `Candidate has been ${action.toLowerCase()} for this position.`,
          timer: 1500,
        });
      }
    } catch (error) {
      console.error(`Error ${action.toLowerCase()} interview ${interviewId}:`, error);
      Swal.fire({
        icon: 'error',
        title: 'Action Failed',
        text: error.response?.data?.message || `Failed to ${action.toLowerCase()} candidate.`,
        timer: 2000,
      });
    }
  };

  return (
    <div className="schedules-container">

      <div className="main-content">
        <div className="content-wrapper">
          <h1 className="wn-page-title">Interview Schedules</h1>

          {error && <div className="error-message">{error}</div>}

          {isLoading ? (
            <div className="loading">Loading interview schedules...</div>
          ) : interview.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon"><CalendarDays aria-hidden="true" /></div>
              <h2 className="empty-title">No interviews yet</h2>
              <p className="empty-message">Open an application and choose a date to invite a candidate.</p>
              <Link to="/employer/applications" className="wn-btn">View applications</Link>
            </div>
          ) : (
            <div className="table-container">
              <table className="schedule-table">
                <thead>
                  <tr className="table-header">
                    <th>Job Title</th>
                    <th>Candidate</th>
                    <th>Interview Date</th>
                    <th>Interview Time</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pageItems.map((item, index) => {
                    const status = getInterviewStatus(item);
                    const showAcceptReject = status === 'Completed';
                    const isStartable = isInterviewOpen(item);

                    return (
                      <tr key={item.id || `interview-${index}`} className="table-row">
                        <td data-label="Job">{item.job_title || 'Unknown Job'}</td>
                        <td data-label="Candidate">{item.candidate_name || 'Unknown Candidate'}</td>
                        <td data-label="Date">{item.date ? extractDate(item.date) : 'Not available'}</td>
                        <td data-label="Time">{item.date ? extractTime(item.date) : 'Not available'}</td>
                        <td data-label="Status" className={`status-cell ${status.toLowerCase().replace(' ', '-')}`}>
                          {isStartable ? (
                            <Link to={`/interview/${item.id}`} className="start-button">
                              {status === 'In Progress' ? 'Rejoin' : 'Start'}
                            </Link>
                          ) : (
                            <p>{status}</p>
                          )}
                        </td>
                        <td data-label="Actions">
                          {showAcceptReject ? (
                            <>
                              <button
                                className="accept-button"
                                onClick={() => handleAcceptReject(item.id, 'Accepted')}
                              >
                                Accept
                              </button>
                              <button
                                className="reject-button"
                                onClick={() => handleAcceptReject(item.id, 'Rejected')}
                              >
                                Reject
                              </button>
                            </>
                          ) : status === 'In Progress' ? (
                            <button
                              className="complete-button"
                              onClick={() => handleCompleteInterview(item.id)}
                            >
                              Complete
                            </button>
                          ) : (
                            <span className="wn-muted">None</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <Pagination {...pager} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Schedules;