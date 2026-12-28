import safeLink from '../../utils/safeLink';
import { API_URL } from '../../Api/config';
import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from '../../Api/apiClient';
import Avatar from '../../Components/Common/Avatar';
import UserPlan from '../../Components/admin/UserPlan';
import { CircularProgress } from '@mui/material';

function Edetails() {
    const baseURL = API_URL;
    const { id } = useParams();
    const [employer, setEmployer] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [render, setRender] = useState(false);
    const [statusMessage, setStatusMessage] = useState(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const token = localStorage.getItem('access');
                if (!token) throw new Error("No authentication token found. Please log in.");

                const response = await axios.get(`${baseURL}/dashboard/employer/${id}`, {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    }
                });
                if (response.status === 200) {
                    setEmployer(response.data);
                }
            } catch (error) {
                const errorMsg = error.response?.data?.error || error.message;
                setError(errorMsg);
                console.error('Error fetching employer details:', errorMsg);
                if (error.response?.status === 401) {
                    localStorage.removeItem('access');
                    window.location.href = '/admin';
                }
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [render, id, baseURL]);

    const handleStatus = async (action) => {
        try {
            const token = localStorage.getItem('access');
            if (!token) throw new Error("No authentication token found. Please log in.");

            const formData = new FormData();
            formData.append("id", employer.id);
            formData.append("action", action);
            formData.append("type", "employer");

            const response = await axios.post(`${baseURL}/dashboard/status/`, formData, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'multipart/form-data',
                }
            });

            if (response.status === 200) {
                setEmployer(prev => ({
                    ...prev,
                    user: { ...prev.user, is_active: action === 'unblock' },
                    jobs: prev.jobs.map(job => ({
                        ...job,
                        active: action === 'unblock' // Set job.active based on action
                    }))
                }));
                setRender(!render);
                setError(null);
                setStatusMessage({
                    text: `Employer ${action === 'block' ? 'blocked' : 'unblocked'} successfully`,
                    type: action === 'block' ? 'error' : 'success'
                });
                setTimeout(() => setStatusMessage(null), 5000);
            }
        } catch (error) {
            const errorMsg = error.response?.data?.error || error.message;
            console.error('Error updating status:', errorMsg);
            setError(`Failed to ${action} employer: ${errorMsg}`);
            if (error.response?.status === 401) {
                localStorage.removeItem('access');
                window.location.href = '/admin';
            }
        }
    };

    if (loading) {
        return (
            <div>
                <div className="loading-container">
                    <CircularProgress />
                </div>
            </div>
        );
    }

    if (!employer) {
        return (
            <div>
                <div className="content">
                    <div className="error-message">
                        {error || "Failed to load employer data."}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <>
            <div className="content">
                {error && (
                    <div className="error-message">
                        {error}
                    </div>
                )}
                <div className="card profile-card">
                    <div className="button-container">
                        {employer.user.is_active ? (
                            <button
                                onClick={() => handleStatus("block")}
                                className="btn btn-danger"
                            >
                                Block
                            </button>
                        ) : (
                            <button
                                onClick={() => handleStatus("unblock")}
                                className="btn btn-success"
                            >
                                Unblock
                            </button>
                        )}
                    </div>
                    <div className="profile-details">
                        <Avatar src={employer.profile_pic} name={employer.user.full_name} size={92} />
                        <div className="info-section">
                            <h2 className="employer-name">{employer.user.full_name}</h2>
                            <p><span className="label">Email:</span> {employer.user.email}</p>
                            <p><span className="label">Phone:</span> {employer.phone}</p>
                            <p><span className="label">Headquarters:</span> {employer.headquarters}</p>
                            <p><span className="label">Website:</span>
                                <a className="link" href={safeLink(employer.website_link)} target="_blank" rel="noopener noreferrer">
                                    {employer.website_link}
                                </a>
                            </p>
                        </div>
                        <div className="info-section">
                            <p><span className="label">Industry:</span> {employer.industry}</p>
                            <p><span className="label">Company type:</span> {employer.company_type || 'Not chosen yet'}</p>
                            <p><span className="label">Date Joined:</span> {employer.user.date_joined ? new Date(employer.user.date_joined).toLocaleDateString() : "-"}</p>
                            <p><span className="label">Last Login:</span> {employer.user.last_login ? new Date(employer.user.last_login).toLocaleString() : 'Never'}</p>
                            <p><span className="label">Status:</span> {employer.user.is_active ? "Active" : "Inactive"}</p>
                        </div>
                    </div>
                </div>

                <UserPlan type="employer" id={employer.id} />

                <div className="card">
                    <h3 className="section-title">Address</h3>
                    <p className="section-content">{employer.address || 'No address provided'}</p>
                </div>

                <div className="card">
                    <h3 className="section-title">About</h3>
                    <p className="section-content">{employer.about || 'No about information provided'}</p>
                </div>

                <div className="card">
                    <h3 className="section-title">Jobs Posted</h3>
                    <div className="wn-table-scroll"><table className="table">
                        <thead>
                            <tr>
                                <th>Title</th>
                                <th>Posted Date</th>
                                <th>Apply Before</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {employer.jobs && employer.jobs.length > 0 ? (
                                employer.jobs.map((job) => (
                                    <tr key={job.id}>
                                        <td>{job.title}</td>
                                        <td>{new Date(job.posteDate).toLocaleDateString()}</td>
                                        <td>{job.applyBefore ? new Date(`${job.applyBefore}T00:00`).toLocaleDateString() : 'Open'}</td>
                                        <td>
                                        <span
    className={`status-badge ${job.active ? 'status-active' : 'status-inactive'}`}
>
    {job.active ? 'Active' : 'Inactive'}
</span>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="4" className="no-data">No jobs posted</td>
                                </tr>
                            )}
                        </tbody>
                    </table></div>
                </div>

                {statusMessage && (
                    <div className={`status-message ${statusMessage.type === 'success' ? 'status-success' : 'status-error'}`}>
                        {statusMessage.text}
                        <button
                            className="close-btn"
                            onClick={() => setStatusMessage(null)}
                        >
                            ×
                        </button>
                    </div>
                )}
            </div>
        </>
    );
}

export default Edetails;