import { API_URL } from '../../Api/config';
import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import PropTypes from "prop-types";
import { Building2, CalendarCheck, CirclePlus, ClipboardList, Crown, House } from "lucide-react";
import axios from '../../Api/apiClient';
import Swal from "sweetalert2";
import SideMenu from '../../Components/Common/SideMenu';

const LINKS = [
  { to: "/employer/EmpHome", text: "Home", icon: House },
  { to: "/employer/profile", text: "Profile", icon: Building2 },
  { to: "/employer/applications", text: "Applications", icon: ClipboardList },
  { to: "/employer/subscriptions", text: "Subscription Plans", icon: Crown },
  { to: "/employer/shedules", text: "Schedules", icon: CalendarCheck },
];

function SideBar({ open, onClose, onLogout }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [usageData, setUsageData] = useState(null);

  // The menu stays on screen between pages, so the job limit is read again on each page.
  useEffect(() => {
    let current = true;
    axios.get(`${API_URL}/api/empjob/job-usage/`)
      .then(({ data }) => { if (current) setUsageData(data); })
      .catch((error) => console.error("Error fetching job usage data:", error.message));
    return () => { current = false; };
  }, [pathname]);

  const offerPlans = (title, text, confirmButtonText) =>
    Swal.fire({ icon: "warning", title, text, showCancelButton: true, confirmButtonText }).then((result) => {
      if (result.isConfirmed) navigate("/employer/subscriptions");
    });

  const handlePostJobClick = (e) => {
    if (!usageData?.has_active_subscription) {
      e.preventDefault();
      offerPlans("No Active Subscription", "Please subscribe to a plan to post jobs.", "View Plans");
    } else if (usageData.remaining_jobs !== "Unlimited" && usageData.remaining_jobs <= 0) {
      e.preventDefault();
      offerPlans(
        "Job Limit Reached",
        "You have reached your job posting limit. Upgrade your plan to post more jobs.",
        "Upgrade Plan"
      );
    }
  };

  return (
    <SideMenu label="Employer menu" links={LINKS} open={open} onClose={onClose} onLogout={onLogout}>
      <Link to="/employer/postjob/" onClick={handlePostJobClick} className="wn-btn">
        <CirclePlus aria-hidden="true" />
        Post Job
      </Link>
    </SideMenu>
  );
}

SideBar.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onLogout: PropTypes.func.isRequired,
};

export default SideBar;
