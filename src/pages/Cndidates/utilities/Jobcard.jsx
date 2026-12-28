import React from 'react';
import { Link } from 'react-router-dom';
import PropTypes from 'prop-types';
import { formatDistanceToNow } from 'date-fns';
import { Banknote, Briefcase, Laptop, MapPin } from 'lucide-react';
import Avatar from '../../../Components/Common/Avatar';
import { milesText } from '../../../utils/miles';
import salaryText from '../../../utils/salaryText';

function JobCard({
  id,
  title,
  img,
  posted,
  posteDate,
  salary,
  jobmode,
  location,
  experience,
  applybefore,
  jobtype,
  isApplied,
  emp_name,
  distance = null,
  companyType = '',
  matches = [],
}) {
  const postDate = new Date(posted || posteDate || NaN);
  const postedText = Number.isNaN(postDate.getTime()) ? null : formatDistanceToNow(postDate, { addSuffix: true });
  const link = `/candidate/find-job/job/${id}`;

  return (
    <article className="job-card">
      <div className="job-card-header">
        <Avatar src={img} name={emp_name} size={52} square />
        <div className="job-card-title-wrapper">
          <Link to={link} className="job-card-title-link"><h2 className="job-card-title">{title}</h2></Link>
          <p className="job-card-company">{emp_name}</p>
        </div>
      </div>
      <ul className="job-card-details">
        <li><MapPin aria-hidden="true" />{location || 'Location not specified'}{distance !== null && `, ${milesText(distance)} away`}</li>
        <li><Briefcase aria-hidden="true" />{experience || 'Experience not specified'}</li>
        <li><Banknote aria-hidden="true" />{salaryText(salary, 'Negotiable')}</li>
        <li><Laptop aria-hidden="true" />{jobmode || 'Work mode not specified'}</li>
      </ul>
      {matches.length > 0 && <p className="job-card-matches">Matches your skills: <strong>{matches.join(', ')}</strong></p>}
      <p className="job-card-dates">
        {postedText && <span>Posted {postedText}</span>}
        <span>Apply before {applybefore || 'any time'}</span>
      </p>
      <div className="job-card-footer">
        <span className="job-card-type">{jobtype || 'Full-time'}</span>
        {companyType && <span className="job-card-type">{companyType}</span>}
        {isApplied && <span className="job-card-applied">Applied</span>}
        <Link to={link} className="job-card-view-details">View Details</Link>
      </div>
    </article>
  );
}

JobCard.propTypes = {
  id: PropTypes.number,
  title: PropTypes.string,
  img: PropTypes.string,
  posted: PropTypes.string,
  posteDate: PropTypes.string,
  salary: PropTypes.string,
  jobmode: PropTypes.string,
  location: PropTypes.string,
  experience: PropTypes.string,
  applybefore: PropTypes.string,
  jobtype: PropTypes.string,
  isApplied: PropTypes.bool,
  emp_name: PropTypes.string,
  distance: PropTypes.number,
  companyType: PropTypes.string,
  matches: PropTypes.arrayOf(PropTypes.string),
};

// The card of a job as the search sends it
JobCard.fromJob = (job) => ({
  id: job.id,
  img: job.employer?.profile_pic,
  title: job.title,
  posted: job.posteDate,
  applybefore: job.applyBefore,
  emp_name: job.employer?.company_name || job.employer?.user_full_name || 'Company',
  experience: job.experience,
  jobmode: job.jobmode,
  jobtype: job.jobtype,
  location: job.location,
  companyType: job.company_type,
  salary: job.lpa,
});

export default JobCard;
