// src/components/job/ApplicationData.js
import React from 'react';
import Pagination from '../../../Components/Common/Pagination';
import usePagination from '../../../utils/usePagination';
import salaryText from '../../../utils/salaryText';

function ApplicationData({ jobData, handleJobClick, toggleApplication }) {
  const { pageItems: currentJobs, pager } = usePagination(jobData, 6);

  const formatDate = (dateTimeString) => {
    const options = { year: 'numeric', month: '2-digit', day: '2-digit' };
    return new Date(dateTimeString).toLocaleDateString(undefined, options);
  };

  // Pagination logic
  return (
    <div className="job-applications-wrapper">
      <div className="job-applications-header-section"> 
        <span className="job-applications-main-title">Applications</span>
        {jobData.length > 0 && (
          <span className="job-applications-count-display">
            Showing {pager.from}-{pager.to} of {pager.total} jobs
          </span>
        )}
      </div>
      
      {jobData.length === 0 ? (
        <div className="no-job-applications-message">
          No job applications found
        </div>
      ) : (
        <>
          <div className="job-applications-list-container">
            {currentJobs.map((job) => (
              <div
                key={job.id}
                onClick={() => {
                  handleJobClick(job);
                  toggleApplication();
                }}
                className="job-application-card-item"
              >
                <div className="job-application-expiry-badge">
                  {job.active ? `Expiry: ${job.applyBefore || 'Open'}` : 'Closed'}
                </div>
                <div className="job-application-count-section">
                  <span className="job-application-count-indicator">
                    {job.applications.length}
                  </span>
                </div>
                <div className="job-application-header-content">
                  <div className="job-application-title-wrapper">
                    <p className="job-application-position-title">{job.title}</p>
                    <p className="job-application-company-name">{job.employer_name}</p>
                  </div>
                </div>
                <div className="job-application-details-grid">
                  <div className="job-application-info-section">
                    <div className="job-application-detail-item">
                      Job Posted:
                      <span className="job-application-info-badge job-application-badge-success">
                        {formatDate(job.posteDate)}
                      </span>
                    </div>
                    <div className="job-application-detail-item">
                      Location:
                      <span className="job-application-info-badge job-application-badge-warning">
                        {job.location}
                      </span>
                    </div>
                  </div>
                  <div className="job-application-info-section">
                    <div className="job-application-detail-item">
                      Experience:
                      <span className="job-application-info-badge job-application-badge-danger">
                        {job.experience}
                      </span>
                    </div>
                    <div className="job-application-detail-item">
                      Salary:
                      <span className="job-application-info-badge job-application-badge-info">
                        {salaryText(job.lpa)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          <Pagination {...pager} total={0} />
        </>
      )}
    </div>
  );
}

export default ApplicationData;