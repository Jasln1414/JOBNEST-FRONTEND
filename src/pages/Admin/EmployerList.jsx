import { API_URL } from '../../Api/config';
import React, { useState, useEffect } from 'react';
import axios from '../../Api/apiClient';
import Avatar from '../../Components/Common/Avatar';
import { Link } from 'react-router-dom';
import Swal from 'sweetalert2';
import Pagination from '../../Components/Common/Pagination';
import usePagination from '../../utils/usePagination';

function EmployerList() {
    const baseURL = API_URL;
    const [employerList, setEmployerList] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    // Fetch employers from the backend
    useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true);
            try {
                const response = await axios.get(`${baseURL}/dashboard/elist/`);
                if (response.status === 200) {
                    if (Array.isArray(response.data)) {
                        setEmployerList(response.data);
                    } else {
                        console.error('API response is not an array:', response.data);
                        setEmployerList([]);
                    }
                }
            } catch (error) {
                console.error('Error fetching employer list:', error);
                setError('The employers could not be loaded. Please reload the page.');
                setEmployerList([]);
            } finally {
                setIsLoading(false);
            }
        };

        fetchData();
    }, [baseURL]);

    // Handle search input change
    const handleSearchChange = (event) => {
        setSearchTerm(event.target.value);
    };

    // Handle approval/rejection of employers
    const handleApproval = async (id, action) => {
        setIsLoading(true); // Show loading during approval/rejection
        try {
            const response = await axios.post(`${baseURL}/dashboard/api/employer/approval/`, { id, action });
            if (response.status === 200) {
                // Show SweetAlert based on the action
                if (action === 'approve') {
                    Swal.fire({
                        title: 'Approved!',
                        text: 'Employer has been approved successfully.',
                        icon: 'success',
                        confirmButtonColor: '#3085d6',
                        confirmButtonText: 'OK'
                    });
                } else {
                    Swal.fire({
                        title: 'Rejected!',
                        text: 'Employer has been rejected.',
                        icon: 'warning',
                        confirmButtonColor: '#3085d6',
                        confirmButtonText: 'OK'
                    });
                }
                
                // Update the employer list with the new approval status
                setEmployerList(prevEmployers =>
                    prevEmployers.map(employer =>
                        employer.id === id ? { ...employer, is_approved_by_admin: action === 'approve' } : employer
                    )
                );
            }
        } catch (error) {
            console.error('Error updating approval status:', error);
            
            // Show error SweetAlert
            Swal.fire({
                title: 'Error!',
                text: 'There was a problem processing your request.',
                icon: 'error',
                confirmButtonColor: '#3085d6',
                confirmButtonText: 'OK'
            });
            
            if (error.response) {
                console.log("Error Response Data:", error.response.data);
                console.log("Error Status Code:", error.response.status);
                console.log("Error Headers:", error.response.headers);
            } else if (error.request) {
                console.log("Error Request:", error.request);
            } else {
                console.log("Error Message:", error.message);
            }
        } finally {
            setIsLoading(false);
        }
    };

    // Filter employers based on search term
    const filteredEmployers = Array.isArray(employerList)
        ? employerList.filter((employer) =>
              employer.user_name?.toLowerCase().includes(searchTerm.toLowerCase())
          )
        : [];
    const { pageItems, pager } = usePagination(filteredEmployers, 10);

    return (
        <div className="el-content-wrapper">
            <div className="el-main-content">
                <div className="el-page-header">
                    <div className="el-search-container">
                        <span className="el-search-icon">
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                                <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001c.03.04.062.078.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1.007 1.007 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0z"/>
                            </svg>
                        </span>
                        <input
                            type="text"
                            className="el-search-input"
                            placeholder="Search employers..."
                            value={searchTerm}
                            onChange={handleSearchChange}
                        />
                    </div>
                </div>
                
                {isLoading ? (
                    <div className="el-loading">Loading...</div>
                ) : (
                    <div className="el-table-container">
                        <table className="el-employer-table">
                            <thead className="el-table-header">
                                <tr>
                                    <th className="el-header-cell">Profile Pic</th>
                                    <th className="el-header-cell">Name</th>
                                    <th className="el-header-cell">Email</th>
                                    <th className="el-header-cell">Phone</th>
                                    <th className="el-header-cell">Status</th>
                                    <th className="el-header-cell">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {pageItems.map((employer) => (
                                    <tr key={employer.id} className="el-table-row">
                                        <td className="el-table-cell" data-label="Profile Pic">
                                            <Link to={`/admin/edetails/${employer.id}`} className="el-link-wrapper">
                                                <Avatar src={employer.profile_pic} name={employer.user_name || ''} size={40} />
                                            </Link>
                                        </td>
                                        <td className="el-table-cell" data-label="Name">
                                            <Link to={`/admin/edetails/${employer.id}`} className="el-link-wrapper">
                                                {employer.user_name || 'N/A'}
                                            </Link>
                                        </td>
                                        <td className="el-table-cell" data-label="Email">
                                            <Link to={`/admin/edetails/${employer.id}`} className="el-link-wrapper">
                                                {employer.email || 'N/A'}
                                            </Link>
                                        </td>
                                        <td className="el-table-cell" data-label="Phone">
                                            <Link to={`/admin/edetails/${employer.id}`} className="el-link-wrapper">
                                                {employer.phone || 'N/A'}
                                            </Link>
                                        </td>
                                        <td className="el-table-cell" data-label="Status">
                                            <Link to={`/admin/edetails/${employer.id}`} className="el-link-wrapper">
                                                <span className={`el-status-badge ${employer.status ? "el-status-active" : "el-status-inactive"}`}>
                                                    {employer.status ? "Active" : "Inactive"}
                                                </span>
                                            </Link>
                                        </td>
                                        <td className="el-table-cell" data-label="Actions">
                                            <button
                                                className={`el-approve-button ${employer.is_approved_by_admin ? 'approved' : ''}`}
                                                onClick={() => handleApproval(employer.id, 'approve')}
                                                aria-label={`Approve employer ${employer.user_name || 'N/A'}`}
                                            >
                                                {employer.is_approved_by_admin ? 'Approved' : 'Approve'}
                                            </button>
                                            <button
                                                className={`el-reject-button ${!employer.is_approved_by_admin && employer.is_approved_by_admin !== null ? 'rejected' : ''}`}
                                                onClick={() => handleApproval(employer.id, 'reject')}
                                                aria-label={`Reject employer ${employer.user_name || 'N/A'}`}
                                            >
                                                {!employer.is_approved_by_admin && employer.is_approved_by_admin !== null ? 'Rejected' : 'Reject'}
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                                {filteredEmployers.length === 0 && (
                                    <tr><td colSpan="6" className="el-table-cell">{error || 'No employers found.'}</td></tr>
                                )}
                            </tbody>
                        </table>
                        <Pagination {...pager} />
                    </div>
                )}
            </div>
        </div>
    );
}

export default EmployerList;