import safeLink from '../../utils/safeLink';
import { API_URL } from '../../Api/config';
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { Factory, Globe, Landmark, Mail, MapPin, Pencil, Phone } from 'lucide-react';
import axios from '../../Api/apiClient';
import { set_user_basic_details } from '../../Redux/UserDetails/userBasicDetailsSlice';
import Avatar from '../../Components/Common/Avatar';
import Loading from '../../Components/Common/Loading';
import ProfileFact from '../../Components/Common/ProfileFact';
import ProfileStrength from '../../Components/Common/ProfileStrength';
import EditEmployerProfileModal from './EditEmployerProfileModal';

function EmployerProfileView() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [profileData, setProfileData] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axios.get(`${API_URL}/api/empjob/profile/`);
        const profile = response.data?.data;
        if (!profile) {
          navigate('/employer/profile_creation/');
          return;
        }
        setProfileData(profile);
        dispatch(set_user_basic_details({
          profile_pic: profile.profile_pic,
          name: profile.user_full_name,
          email: profile.user_email || '',
          userId: profile.id
        }));
        localStorage.setItem('userId', profile.id);
        localStorage.setItem('userType', response.data.user_type);
        localStorage.setItem('profileCompleted', 'true');
      } catch (error) {
        console.error('Error fetching profile data:', error.message);
        if (error.response?.status === 404) {
          navigate('/employer/profile_creation/');
        } else {
          setError('Your company profile could not be loaded.');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [dispatch, navigate]);

  if (loading) return <Loading text="Loading your company profile..." />;
  if (error) {
    return (
      <div className="error-container" role="alert">
        <p>{error}</p>
        <button type="button" className="wn-btn" onClick={() => window.location.reload()}>Try Again</button>
        <button type="button" className="wn-btn wn-btn--ghost" onClick={() => navigate('/employer/profile_creation/')}>
          Create Profile
        </button>
      </div>
    );
  }

  const edit = () => setIsEditModalOpen(true);
  const website = profileData.website_link || '';
  const strength = [
    ['logo', profileData.profile_pic],
    ['phone number', profileData.phone],
    ['website', website],
    ['headquarters', profileData.headquarters],
    ['industry', profileData.industry],
    ['company type', profileData.company_type],
    ['address', profileData.address],
    ['company description', profileData.about],
  ];

  return (
    <div className="pf">
      <header className="wn-card pf-hero">
        <div className="pf-hero__banner" />
        <div className="pf-hero__body">
          <Avatar src={profileData.profile_pic} name={profileData.user_full_name} size={124} square className="pf-hero__avatar" />
          <div className="pf-hero__name">
            <h1>{profileData.user_full_name || 'Your company'}</h1>
            <p><MapPin aria-hidden="true" />{profileData.headquarters || 'Headquarters not added yet'}</p>
          </div>
          <div className="pf-hero__actions">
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
              <ProfileFact icon={Mail} label="Email" value={profileData.user_email} href={`mailto:${profileData.user_email}`} />
              <ProfileFact icon={Phone} label="Phone" value={profileData.phone} href={`tel:${profileData.phone}`} />
              <ProfileFact icon={Globe} label="Website" value={website.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')} href={safeLink(website)} />
            </ul>
          </section>
        </div>

        <div className="pf-content">
          <section className="wn-card pf-card">
            <h2>About the company</h2>
            <p className="pf-about">
              {profileData.about || <span className="wn-muted">No description yet. Candidates see this on every job you post.</span>}
            </p>
          </section>
          <section className="wn-card pf-card">
            <h2>Company details</h2>
            <ul>
              <ProfileFact icon={Factory} label="Industry" value={profileData.industry} />
              <ProfileFact icon={Factory} label="Company type" value={profileData.company_type} />
              <ProfileFact icon={Landmark} label="Headquarters" value={profileData.headquarters} />
              <ProfileFact icon={MapPin} label="Address" value={profileData.address} />
            </ul>
          </section>
        </div>
      </div>

      {isEditModalOpen && (
        <EditEmployerProfileModal
          profileData={profileData}
          onClose={() => setIsEditModalOpen(false)}
          onSave={(updated) => setProfileData((previous) => ({ ...previous, ...updated }))}
        />
      )}
    </div>
  );
}

export default EmployerProfileView;
