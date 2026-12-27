import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Check, X } from "lucide-react";
import { RiMessage2Fill } from "react-icons/ri";
import ChatModal from "./ChatModal";
import AnswerList from "../../../Components/Common/AnswerList";
import StatusHistory from "../../../Components/Common/StatusHistory";
import StatusTag from "../../../Components/Common/StatusTag";
import { STAGES, statusInfo } from "../../../utils/applicationStatus";

function StatusJob({ selectedJob }) {
  const [chat, setChat] = useState(false);

  if (!selectedJob) return null;

  const { job, status, history = [], answers = [] } = selectedJob;
  const { stage, tone, meaning, next } = statusInfo(status);
  // Some applications skip stages, for example straight from "Viewed" to the result.
  const reached = new Set(history.map((update) => statusInfo(update.status).stage)).add(0).add(stage);

  return (
    <div className="status-job-container">
      <div className="status-job-card">
        {chat && (
          <ChatModal
            candidate_id={selectedJob.candidate}
            employer_id={job.employer.id}
            setChat={setChat}
            profile_pic={job.employer.profile_pic}
            userName={job.employer.user_full_name}
          />
        )}
        <button type="button" className="chat-icon" onClick={() => setChat(true)} aria-label="Chat with the employer">
          <RiMessage2Fill size={22} />
        </button>

        <div className="card-header">
          <h1>{job.title}</h1>
          <span>{job.employer.user_full_name}</span>
        </div>

        <div className="status-tracker">
          <h2>Application Status <StatusTag status={status} /></h2>
          <ol className="status-stages">
            {STAGES.map((label, index) => {
              const isNow = index === stage;
              const isDone = index < stage && reached.has(index);
              const name = isNow && index === STAGES.length - 1 ? statusInfo(status).label : label;
              return (
                <li
                  key={label}
                  className={`status-stage ${isNow ? `is-now is-${tone}` : ''} ${isDone ? 'is-done' : ''} ${index < stage && !isDone ? 'is-skipped' : ''}`}
                  aria-current={isNow ? 'step' : undefined}
                >
                  <span className="status-stage__dot">
                    {isNow && tone === 'bad' ? <X size={16} aria-hidden="true" /> : (isDone || isNow) ? <Check size={16} aria-hidden="true" /> : index + 1}
                  </span>
                  <span className="status-stage__name">{name}</span>
                </li>
              );
            })}
          </ol>
          {meaning && (
            <div className={`status-meaning status-meaning--${tone}`}>
              <strong>{meaning}</strong>
              <p>{next}</p>
              {status === 'Interview Scheduled' && <Link to="/candidate/shedules" className="wn-btn">See my interview</Link>}
              {status === 'Rejected' && <Link to="/candidate/find-job" className="wn-btn">Find similar jobs</Link>}
            </div>
          )}
        </div>

        <h3 className="status-subtitle">What happened so far</h3>
        <StatusHistory history={history} />
      </div>

      {answers.length > 0 && (
        <div className="job-details-card">
          <h3>Your answers</h3>
          <AnswerList answers={answers} />
        </div>
      )}

      <div className="job-details-card">
        <h3>Job Details</h3>
        <div className="job-details-content">
          <div className="job-description">
            <h4>Description</h4>
            <p>{job.about || 'Not specified'}</p>
          </div>
          <div className="job-type-mode">
            <div className="job-type">
              <h4>Job Type</h4>
              <p>{job.jobtype || 'Not specified'}</p>
            </div>
            <div className="job-mode">
              <h4>Job Mode</h4>
              <p>{job.jobmode || 'Not specified'}</p>
            </div>
          </div>
          <div className="responsibilities">
            <h4>Responsibilities</h4>
            <p>{job.responsibility || 'Not specified'}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default StatusJob;
