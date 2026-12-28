import React, { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Check, FileSearch, Lightbulb, MessageCircleQuestion, Sparkles, TriangleAlert } from 'lucide-react';
import { checksText } from '../../utils/planText';
import { API_URL } from '../../Api/config';
import axios from '../../Api/apiClient';
import Loading from '../../Components/Common/Loading';

const URL = `${API_URL}/api/careers/skill-check/`;
const dateText = (value) => new Date(value).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });

const scoreText = (score) => {
  if (score >= 75) return 'Strong match';
  return score >= 45 ? 'Partial match' : 'Low match';
};

function Skills({ title, items, missing }) {
  if (!items.length) return null;
  return (
    <div className="rc-block">
      <h3>{title}</h3>
      <ul className="rc-skills">
        {items.map((skill) => (
          <li key={skill} className={missing ? 'is-missing' : ''}>
            {missing ? <TriangleAlert size={15} aria-hidden="true" /> : <Check size={15} aria-hidden="true" />}{skill}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Result({ check }) {
  const weak = check.weak_skills || []; // earlier checks do not have it
  return (
    <section className="wn-card pf-card rc-result" aria-live="polite">
      <div className="rc-result__top">
        {check.score !== null && (
          <div className="rc-score" style={{ '--score': `${check.score}%` }} role="img" aria-label={`${check.score} percent match`}>
            <span>{check.score}%</span>
          </div>
        )}
        <div>
          <h2>{check.job_title || 'General resume check'}</h2>
          {check.score !== null && <p className="rc-verdict">{scoreText(check.score)}</p>}
          <p>{check.summary}</p>
          <p className="wn-muted">
            {dateText(check.created_at)} · {check.used_ai ? 'Written by AI. It can make mistakes, so check it yourself.' : 'Compared by keywords'}
          </p>
        </div>
      </div>
      <Skills
        title={check.weak_skills ? 'Shown in a job, project or certificate' : 'Skills that match'}
        items={check.matched_skills.filter((skill) => !weak.includes(skill))}
      />
      <Skills title="Only listed, with nothing to support it" items={weak} missing />
      <Skills title="Not in your resume" items={check.missing_skills} missing />
      {check.strengths.length > 0 && (
        <div className="rc-block"><h3>Strengths</h3><ul className="rc-list">{check.strengths.map((text) => <li key={text}>{text}</li>)}</ul></div>
      )}
      {check.suggestions.length > 0 && (
        <div className="rc-block"><h3><Lightbulb size={18} aria-hidden="true" /> How to improve</h3><ul className="rc-list">{check.suggestions.map((text) => <li key={text}>{text}</li>)}</ul></div>
      )}
      {check.questions.length > 0 && (
        <div className="rc-block">
          <h3><MessageCircleQuestion size={18} aria-hidden="true" /> Interview questions to practise</h3>
          {check.questions.map(({ question, tip }) => (
            <details key={question} className="rc-question"><summary>{question}</summary><p>{tip}</p></details>
          ))}
        </div>
      )}
      {check.job_id && <Link to={`/candidate/find-job/job/${check.job_id}`} className="wn-btn wn-btn--ghost">Open this job</Link>}
    </section>
  );
}

function ResumeCheck() {
  const [params] = useSearchParams();
  const wantedJob = params.get('job') || '';
  const [info, setInfo] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [jobId, setJobId] = useState(wantedJob);
  const [useAi, setUseAi] = useState(false);
  const [shown, setShown] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setError('');
    try {
      const [{ data }, list] = await Promise.all([axios.get(URL), axios.get(`${API_URL}/api/empjob/getAlljobs/`)]);
      setInfo(data);
      setJobs(Array.isArray(list.data) ? list.data : list.data.results || []);
      if (!wantedJob) setShown(data.checks[0] || null);
    } catch {
      setError('Could not load this page. Please reload it.');
    }
  }, [wantedJob]);

  useEffect(() => { load(); }, [load]);

  const run = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const { data } = await axios.post(URL, { job_id: jobId || null, use_ai: useAi });
      setShown(data.check);
      setInfo((old) => ({ ...old, left: data.left, limit: data.limit, checks: [data.check, ...old.checks].slice(0, 10) }));
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'The check did not work. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  if (!info) return error ? <div className="error-container" role="alert">{error}</div> : <Loading />;
  const others = info.checks.filter((check) => check.id !== shown?.id);

  return (
    <>
      <h1 className="wn-page-title">Resume Check</h1>
      <div className="rc-layout">
        <div className="pf-side">
          <form className="wn-card pf-card" onSubmit={run}>
            <h2>Check my resume</h2>
            <label className="wn-label" htmlFor="rc-job">Compare it with</label>
            <select id="rc-job" className="wn-field" value={jobId} onChange={(event) => setJobId(event.target.value)}>
              <option value="">No job, general check</option>
              {jobs.map((job) => <option key={job.id} value={job.id}>{job.title}{job.location ? `, ${job.location}` : ''}</option>)}
            </select>
            {info.ai_available && (
              <label className="rc-consent">
                <input type="checkbox" checked={useAi} onChange={(event) => setUseAi(event.target.checked)} />
                <span>Use AI for better advice. The text of my resume is sent to Anthropic, without my name, email, phone and links.</span>
              </label>
            )}
            {info.has_resume ? (
              <button type="submit" className="wn-btn rc-run" disabled={busy || info.left === 0}>
                <FileSearch size={19} aria-hidden="true" /> {busy ? 'Checking...' : 'Check now'}
              </button>
            ) : (
              <p className="rc-note">Upload your resume (PDF) first. <Link to="/candidate/profile">Go to my profile</Link></p>
            )}
            {error && <p className="error-message" role="alert">{error}</p>}
            <p className="wn-muted rc-left">{checksText(info.limit) === 'Unlimited' ? 'Unlimited checks.' : `${info.left} of ${info.limit} checks left this month.`}</p>
            {!info.is_pro && <Link to="/candidate/plans" className="rc-more"><Sparkles size={16} aria-hidden="true" /> Get more checks with a plan</Link>}
          </form>
          {others.length > 0 && (
            <section className="wn-card pf-card">
              <h2>Earlier checks</h2>
              {others.map((check) => (
                <button key={check.id} type="button" className="rc-earlier" onClick={() => setShown(check)}>
                  <span>{check.job_title || 'General check'}<small>{dateText(check.created_at)}</small></span>
                  {check.score !== null && <strong>{check.score}%</strong>}
                </button>
              ))}
            </section>
          )}
        </div>
        {busy && <div className="wn-card pf-card"><Loading text={useAi ? 'Reading your resume. This can take a minute.' : 'Reading your resume...'} /></div>}
        {!busy && shown && <Result check={shown} />}
        {!busy && !shown && (
          <div className="empty-state">
            <div className="empty-icon"><FileSearch /></div>
            <h2>See how well your resume fits</h2>
            <p>Pick a job. You get a match score, missing skills, tips and practice questions.</p>
          </div>
        )}
      </div>
    </>
  );
}

export default ResumeCheck;
