import React, { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { setCurrentCandidate } from './../../../Redux/Status/StatusSlice';

import Pagination from '../../../Components/Common/Pagination';
import usePagination from '../../../utils/usePagination';
import Avatar from '../../../Components/Common/Avatar';
import StatusTag from '../../../Components/Common/StatusTag';
import { STAGES, statusInfo } from '../../../utils/applicationStatus';

function ApplyCard({ selectedJob, setChange }) {
  const dispatch = useDispatch();
  const [stage, setStage] = useState(null); // null shows everyone
  const applications = selectedJob?.applications || [];
  const inStage = (index) => applications.filter(({ status }) => statusInfo(status).stage === index);
  const { pageItems: currentApplications, pager, setPage } = usePagination(stage === null ? applications : inStage(stage), 8);

  useEffect(() => {
    setPage(1);
    setStage(null);
  }, [selectedJob?.id]);

  const handleClick = (data) => {
    dispatch(setCurrentCandidate(data));
    setChange(false);
  };

  // Pagination logic
  if (!selectedJob || !selectedJob.applications || selectedJob.applications.length === 0) {
    return <div className="applycard-no-applications">No applications available for this job</div>;
  }

  return (
    <div className="applycard-container">
      <div className="applycard-stages" role="group" aria-label="Filter by status">
        <button type="button" className={`question-type ${stage === null ? 'is-active' : ''}`} aria-pressed={stage === null} onClick={() => { setStage(null); setPage(1); }}>
          All {applications.length}
        </button>
        {STAGES.map((name, index) => (
          <button
            type="button"
            key={name}
            className={`question-type ${stage === index ? 'is-active' : ''}`}
            aria-pressed={stage === index}
            onClick={() => { setStage(index); setPage(1); }}
          >
            {index === 0 ? 'New' : name} {inStage(index).length}
          </button>
        ))}
      </div>
      <div className="applycard-count">
        {pager.total ? `Showing ${pager.from}-${pager.to} of ${pager.total} candidates` : 'No candidates at this stage'}
      </div>
      
      <div className="applycard-grid">
        {currentApplications.map((data, index) => (
          <div key={index} className="applycard-card">
            <div className="applycard-card-header">
              <div className="applycard-candidate-info">
                <div className="applycard-profile-pic-container">
                  <Avatar src={data.candidate.profile_pic} name={data.candidate.user_name} size={46} />
                </div>
                <div className="applycard-candidate-details">
                  <p className="applycard-candidate-name">{data.candidate.user_name}</p>
                  <p className="applycard-candidate-education">
                    {data.candidate.education[0]?.education || 'N/A'}
                  </p>
                  <StatusTag status={data.status} />
                </div>
              </div>
              <div className="applycard-view-button-container">
                <button 
                  className="applycard-view-button" 
                  onClick={() => handleClick(data)}
                  aria-label={`View ${data.candidate.user_name}'s profile`}
                >
                  View
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Pagination {...pager} total={0} />
    </div>
  );
}

export default ApplyCard;
