import { API_URL } from '../../../Api/config';
import React, { useState, useEffect } from 'react';
import axios from '../../../Api/apiClient';
import Swal from 'sweetalert2';
import { FaBookmark, FaRegBookmark } from 'react-icons/fa';
import JobCard from '../utilities/Jobcard';
import { useNavigate } from 'react-router-dom';
import Pagination from '../../../Components/Common/Pagination';
import usePagination from '../../../utils/usePagination';

const useSavedJobs = (token) => {
    const [jobdata, setJobData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [refreshFlag, setRefreshFlag] = useState(false);

    const fetchData = async () => {
        setLoading(true);
        try {
            const response = await axios.get(`${API_URL}/api/empjob/savedjobs/`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setJobData(response.data.data || []);
            setError(null);
        } catch (error) {
            console.error("Error fetching saved jobs:", error);
            setError("Failed to load saved jobs");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [token, refreshFlag]);

    return { 
        jobdata, 
        loading, 
        error,
        refresh: () => setRefreshFlag(!refreshFlag)
    };
};

// Save Button Component
const SaveButton = ({ jobId, onUpdate }) => {
    const [isSaved, setIsSaved] = useState(true); // Default to true for saved jobs list
    const [loading, setLoading] = useState(false);
    const token = localStorage.getItem('access');

    const handleSaveToggle = async (event) => {
        event.stopPropagation(); // the card around it has its own click
        try {
            setLoading(true);
            const action = isSaved ? 'unsave' : 'save';
            await axios.post(
                `${API_URL}/api/empjob/savejob/${jobId}/`,
                { action },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setIsSaved(!isSaved);
            onUpdate?.(); // Trigger parent refresh
        } catch (error) {
            console.error("Error toggling save status:", error);
            Swal.fire('Error', 'Failed to update save status', 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <button 
            onClick={handleSaveToggle}
            className={`save-button ${isSaved ? 'saved' : ''}`}
            disabled={loading}
        >
            {loading ? (
                'Processing...'
            ) : (
                <>
                    {isSaved ? <FaBookmark /> : <FaRegBookmark />}
                    {isSaved ? 'Unsave' : 'Save'}
                </>
            )}
        </button>
    );
};

// Main Component
function SavedJobs() {
    const token = localStorage.getItem('access');
    const { jobdata, loading, error, refresh } = useSavedJobs(token);
    
    // Pagination
    const navigate = useNavigate();
    const { pageItems: currentJobs, pager } = usePagination(jobdata, 6);

    const handleJobClick = (job) => {
        if (!job.active) {
            Swal.fire({
                title: 'Job No Longer Active',
                text: 'This position has been deactivated by the employer.',
                icon: 'warning',
                confirmButtonText: 'OK'
            });
        }
    };

    return (
        <div className="saved-jobs-container">
            {/* <div className="saved-jobs-wrapper"> */}
                <div className="saved-jobs-header">
                    <h1 className="saved-jobs-title">Saved Jobs</h1>
                </div>
                
                {loading ? (
                    <div className="jobs-grid loading-grid">
                        {[...Array(6)].map((_, index) => (
                            <div key={index} className="job-card-skeleton">
                                <div className="skeleton-line"></div>
                                <div className="skeleton-line"></div>
                                <div className="skeleton-line"></div>
                            </div>
                        ))}
                    </div>
                ) : error ? (
                    <div className="empty-state" role="alert">
                        <h3 className="empty-title">{error}</h3>
                        <button onClick={refresh} className="browse-button">Try Again</button>
                    </div>
                ) : jobdata.length > 0 ? (
                    <>
                        <div className="jobs-grid-saved">
                            {currentJobs.map((savedJob) => (
                                <div 
                                    key={savedJob.job.id} 
                                    className={`job-card-container ${!savedJob.job.active ? 'inactive-job' : ''}`}
                                    onClick={() => handleJobClick(savedJob.job)}
                                >
                                    <JobCard
                                        id={savedJob.job.id}
                                        title={savedJob.job.title}
                                        img={savedJob.job.employer.profile_pic}
                                        emp_name={savedJob.job.employer.user_full_name}
                                        posted={savedJob.job.posteDate}
                                        applybefore={savedJob.job.applyBefore}
                                        experience={savedJob.job.experience}
                                        jobmode={savedJob.job.jobmode}
                                        jobtype={savedJob.job.jobtype}
                                        location={savedJob.job.location}
                                        companyType={savedJob.job.company_type}
                                        salary={savedJob.job.lpa}
                                    />
                                    <div className="job-card-actions">
                                        <SaveButton 
                                            jobId={savedJob.job.id} 
                                            onUpdate={refresh}
                                        />
                                    </div>
                                    
                                    {!savedJob.job.active && (
                                        <div className="inactive-badge">
                                            <span>NO LONGER ACTIVE</span>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                        
                        <Pagination {...pager} />
                    </>
                ) : (
                    <div className="empty-state">
                        <div className="empty-icon">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                        </div>
                        <h3 className="empty-title">No Saved Jobs Yet</h3>
                        <p className="empty-message">Save jobs you're interested in to view them here later</p>
                        <button 
                            onClick={() => navigate('/candidate/find-job')}
                            className="browse-button"
                        >
                            Browse Jobs
                        </button>
                    </div>
                )}
            </div>
        // </div>
    );
}

export default SavedJobs;