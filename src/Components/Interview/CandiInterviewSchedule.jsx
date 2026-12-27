import { API_URL } from '../../Api/config';
import React, { useEffect, useState } from 'react';
import axios from '../../Api/apiClient';
import Pagination from '../../Components/Common/Pagination';
import usePagination from '../../utils/usePagination';
import { Link } from 'react-router-dom';
import { CalendarDays } from 'lucide-react';
import { extractDate, extractTime, isInterviewMissed, isInterviewOpen } from './DateTime';
import { useOnNotification } from '../../utils/notificationEvents';

function ScheduledInterviews() {
  const baseURL = API_URL;
  const token = localStorage.getItem('access');
  const [interview, setInterview] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch interview data
  const fetchData = async () => {
    try {
      const response = await axios.get(`${baseURL}/api/interview/schedules/`, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/json',
        },
      });
      if (response.status === 200) {
        // Normalize job title data
        const normalizedData = response.data.map((item) => ({
          ...item,
          job_title: item.job_title || item.job_info?.title || item.job?.title || 'Unknown Job',
          employer_name: item.employer_name || item.employer?.user?.full_name || 'Unknown Company',
        }));
        setInterview(normalizedData);
        setError(null);
      }
    } catch (error) {
      console.error('Error fetching interviews:', error);
      setError('Failed to load interview schedules.');
    } finally {
      setIsLoading(false);
    }
  };

  // WebSocket for real-time updates
  useEffect(() => {
    fetchData();
  }, [token]);

  useOnNotification(fetchData);

  // Shows the Join button at the right moment without a reload.
  useEffect(() => {
    const interval = setInterval(() => setInterview((items) => [...items]), 60000);
    return () => clearInterval(interval);
  }, []);

  // Date and time formatting
  const { pageItems, pager } = usePagination(interview, 10);

  return (
    <div className="is-root-container scheduled-interviews-container" >
      <div className="is-content-wrapper">
        <h1 className="wn-page-title">Interview Schedules</h1>
        {error && <div className="error-message">{error}</div>}
        {isLoading ? (
          <div className="loading">Loading interviews...</div>
        ) : interview.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon"><CalendarDays aria-hidden="true" /></div>
            <h2 className="empty-title">No interviews yet</h2>
            <p className="empty-message">When an employer books an interview with you, the date and the link to join appear here.</p>
            <Link to="/candidate/find-job" className="wn-btn">Find jobs</Link>
          </div>
        ) : (
          <div className="is-table-wrapper">
            <table className="is-data-table interviews-table">
              <thead>
                <tr className="table-header">
                  <th scope="col">Job Title</th>
                  <th scope="col">Company</th>
                  <th scope="col">Interview Date</th>
                  <th scope="col">Interview Time</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {pageItems.map((interviewItem) => (
                  <tr key={interviewItem.id} className="table-row">
                    <td data-label="Job">
                      <Link
                        to={`/candidate/find-job/job/${interviewItem.job?.id || interviewItem.job}`}
                        className="job-title-link"
                        aria-label={`View details for ${interviewItem.job_title}`}
                      >
                        {interviewItem.job_title}
                      </Link>
                    </td>
                    <td data-label="Company">{interviewItem.employer_name}</td>
                    <td data-label="Date">{extractDate(interviewItem.date)}</td>
                    <td data-label="Time">{extractTime(interviewItem.date)}</td>
                    <td data-label="Status">
                      {isInterviewOpen(interviewItem) ? (
                        <Link to={`/interview/${interviewItem.id}`} className="start-button">Join</Link>
                      ) : (
                        <span
                          className={`status-cell ${interviewItem.status.toLowerCase().replace(/\s/g, '-')}`}
                        >
                          {isInterviewMissed(interviewItem) ? 'You missed' : interviewItem.status}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <Pagination {...pager} />
          </div>
        )}
      </div>
    </div>
  );
}

export default ScheduledInterviews;