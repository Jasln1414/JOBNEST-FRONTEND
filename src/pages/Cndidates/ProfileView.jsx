import safeLink from '../../utils/safeLink';
import { API_URL } from '../../Api/config';
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Cake, CalendarCheck, FileText, Github, GraduationCap, Linkedin, Mail, MapPin, Pencil, Phone, User } from "lucide-react";
import axios from '../../Api/apiClient';
import Avatar from '../../Components/Common/Avatar';
import Loading from '../../Components/Common/Loading';
import ProfileFact from '../../Components/Common/ProfileFact';
import ProfileStrength from '../../Components/Common/ProfileStrength';
import mediaUrl from '../../utils/mediaUrl';
import EditProfileModal from "./utilities/EditModal";

const sentence = (text) => {
  const words = (text || '').replace(/_/g, ' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
};
// Dates arrive as 2001-05-31; read them as local dates, or they can show one day early.
const longDate = (value) => {
  const date = new Date(value ? `${value}T00:00` : NaN);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });
};
const yearOf = (value) => (value || '').slice(0, 4);
const shortLink = (url) => (url || '').replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');

function Profile() {
  const navigate = useNavigate();
  const [profileData, setProfileData] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const fetchProfileData = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/empjob/profile/`);
      setProfileData(response.data.data || {});
      setError(null);
    } catch (error) {
      console.error('Error loading the profile:', error.message);
      setError("Failed to load profile data. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfileData();
  }, []);

  if (loading) return <Loading text="Loading your profile..." />;
  if (error) {
    return (
      <div className="error-container" role="alert">
        <p>{error}</p>
        <button type="button" className="wn-btn" onClick={() => window.location.reload()}>Try Again</button>
      </div>
    );
  }

  const education = profileData.education || [];
  const skills = (profileData.skills || '').split(",").map((skill) => skill.trim()).filter(Boolean);
  const edit = () => setIsEditModalOpen(true);
  const strength = [
    ['photo', profileData.profile_pic],
    ['phone number', profileData.phone],
    ['location', profileData.place],
    ['date of birth', profileData.dob],
    ['gender', profileData.Gender],
    ['skills', skills.length],
    ['education', education.length],
    ['resume', profileData.resume],
    ['LinkedIn', profileData.linkedin],
    ['GitHub', profileData.github],
  ];

  return (
    <div className="pf">
      <header className="wn-card pf-hero">
        <div className="pf-hero__banner" />
        <div className="pf-hero__body">
          <Avatar src={profileData.profile_pic} name={profileData.user_name} size={124} className="pf-hero__avatar" />
          <div className="pf-hero__name">
            <h1>{profileData.user_name || "Your name"}</h1>
            <p><MapPin aria-hidden="true" />{profileData.place || "Location not added yet"}</p>
          </div>
          <div className="pf-hero__actions">
            <button type="button" className="wn-btn wn-btn--ghost" onClick={() => navigate('/candidate/shedules')}>
              <CalendarCheck size={17} aria-hidden="true" />Interview schedule
            </button>
            <button type="button" className="wn-btn" onClick={edit}>
              <Pencil size={16} aria-hidden="true" />Edit Profile
            </button>
          </div>
        </div>
      </header>

      <div className="pf-grid">
        <div className="pf-side">
          <ProfileStrength items={strength} onEdit={edit} />
          <section className="wn-card pf-card">
            <h2>Contact</h2>
            <ul>
              <ProfileFact icon={Mail} label="Email" value={profileData.email} href={`mailto:${profileData.email}`} />
              <ProfileFact icon={Phone} label="Phone" value={profileData.phone} href={`tel:${profileData.phone}`} />
              <ProfileFact icon={Linkedin} label="LinkedIn" value={shortLink(profileData.linkedin)} href={safeLink(profileData.linkedin)} />
              <ProfileFact icon={Github} label="GitHub" value={shortLink(profileData.github)} href={safeLink(profileData.github)} />
            </ul>
          </section>
          <section className="wn-card pf-card">
            <h2>Personal</h2>
            <ul>
              <ProfileFact icon={Cake} label="Date of birth" value={longDate(profileData.dob)} />
              <ProfileFact icon={User} label="Gender" value={sentence(profileData.Gender)} empty="Not specified" />
            </ul>
          </section>
        </div>

        <div className="pf-content">
          <section className="wn-card pf-card">
            <h2>Skills</h2>
            {skills.length > 0 ? (
              <ul className="pf-skills">{skills.map((skill) => <li key={skill}>{skill}</li>)}</ul>
            ) : (
              <p className="wn-muted">No skills added yet. Employers look at these first.</p>
            )}
          </section>

          <section className="wn-card pf-card">
            <h2>Education</h2>
            {education.length > 0 ? (
              <ol className="pf-education">
                {education.map((edu, index) => (
                  <li key={edu.id || index}>
                    <span className="pf-education__icon"><GraduationCap aria-hidden="true" /></span>
                    <div>
                      <h3>{sentence(edu.education)}{edu.specilization && `, ${edu.specilization}`}</h3>
                      <p>{edu.college}</p>
                      <p className="wn-muted">
                        {[yearOf(edu.completed) && `Completed ${yearOf(edu.completed)}`, edu.mark && `CGPA ${edu.mark}`].filter(Boolean).join(' · ')}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="wn-muted">No education details added yet.</p>
            )}
          </section>

          <section className="wn-card pf-card">
            <h2>Resume</h2>
            {profileData.resume ? (
              <div className="pf-resume">
                <FileText aria-hidden="true" />
                <span>{decodeURIComponent(profileData.resume.split('/').pop())}</span>
                <a className="wn-btn wn-btn--ghost" href={mediaUrl(profileData.resume)} target="_blank" rel="noopener noreferrer">Open</a>
              </div>
            ) : (
              <p className="wn-muted">No resume uploaded yet. Add a PDF in Edit Profile.</p>
            )}
          </section>
        </div>
      </div>

      {isEditModalOpen && (
        <EditProfileModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          profileData={profileData}
          refreshProfile={fetchProfileData}
        />
      )}
    </div>
  );
}

export default Profile;
