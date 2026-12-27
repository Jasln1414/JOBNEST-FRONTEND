import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { BellRing, Bookmark, CalendarCheck, ClipboardList, FileText, MapPin, MessageSquareText, Search } from "lucide-react";
import useHasRole from "../utils/useHasRole";
import { rememberSearch } from "../utils/pendingSearch";
import heroPhoto from "../assets/photos/hero-meeting.jpg";
import candidatePhoto from "../assets/photos/candidate-team.jpg";
import employerPhoto from "../assets/photos/employer-interview.jpg";

const STEPS = [
  { title: "Create your profile", text: "Add your education, skills and resume. Employers see it with every application." },
  { title: "Search and apply", text: "Filter by location, job type, work mode, experience or salary, then apply." },
  { title: "Follow your application", text: "See when it is viewed, shortlisted or accepted, and when an interview is booked." },
];

const LandingPage = () => {
  const isCandidateLoggedIn = useHasRole('candidate');
  const isEmployerLoggedIn = useHasRole('employer');
  const navigate = useNavigate();
  const [search, setSearch] = useState({ keyword: '', location: '' });

  const askToLogin = (text, loginPage) =>
    Swal.fire({ title: "Please Login", text, icon: "info", showCancelButton: true, confirmButtonText: "Go to Login" })
      .then((result) => { if (result.isConfirmed) navigate(loginPage); });

  const handleFindJobClick = () => {
    if (isCandidateLoggedIn) navigate("/candidate/find-job");
    else askToLogin("You need to log in as a candidate to find jobs.", "/candidate/login");
  };

  const handlePostJobClick = () => {
    if (isEmployerLoggedIn) navigate("/employer/PostJob");
    else askToLogin("You need to log in as an employer to post jobs.", "/employer/login");
  };

  const handleSearch = (event) => {
    event.preventDefault();
    rememberSearch(search); // the job page runs it, also when the login comes first
    handleFindJobClick();
  };
  const handleChange = ({ target: { name, value } }) => setSearch((prev) => ({ ...prev, [name]: value }));

  return (
    <main className="land">
      <section className="land-hero">
        <div className="land-hero__text">
          <h1>Find work that fits, or the person who does</h1>
          <p>WorkNest brings job search, applications, chat and interviews together, for candidates and employers.</p>
          <form className="land-search" onSubmit={handleSearch} role="search">
            <label>
              <Search aria-hidden="true" />
              <span className="sr-only">Job title or company</span>
              <input name="keyword" value={search.keyword} onChange={handleChange} placeholder="Job title or company" />
            </label>
            <label>
              <MapPin aria-hidden="true" />
              <span className="sr-only">Location</span>
              <input name="location" value={search.location} onChange={handleChange} placeholder="City or remote" />
            </label>
            <button type="submit" className="wn-btn">Search</button>
          </form>
        </div>
        <img className="land-hero__photo" src={heroPhoto} alt="Two colleagues celebrating at a meeting table" />
      </section>

      <section className="land-section">
        <h2>How it works</h2>
        <ol className="land-steps">
          {STEPS.map(({ title, text }) => (
            <li key={title}>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="land-split">
        <img src={candidatePhoto} alt="A team working on laptops around a table" loading="lazy" />
        <div>
          <h2>For candidates</h2>
          <ul>
            <li><Bookmark aria-hidden="true" />Save jobs and come back to them later</li>
            <li><FileText aria-hidden="true" />Apply with one profile and resume</li>
            <li><BellRing aria-hidden="true" />Get told when something changes</li>
          </ul>
          <button type="button" className="wn-btn" onClick={handleFindJobClick}>Find Job</button>
        </div>
      </section>

      <section className="land-split land-split--reverse">
        <img src={employerPhoto} alt="An interviewer talking with a candidate" loading="lazy" />
        <div>
          <h2>For employers</h2>
          <ul>
            <li><ClipboardList aria-hidden="true" />Post jobs with your own screening questions</li>
            <li><MessageSquareText aria-hidden="true" />Shortlist applicants and chat with them</li>
            <li><CalendarCheck aria-hidden="true" />Schedule interviews and meet online</li>
          </ul>
          <button type="button" className="wn-btn" onClick={handlePostJobClick}>Post Job</button>
        </div>
      </section>
    </main>
  );
};

export default LandingPage;
