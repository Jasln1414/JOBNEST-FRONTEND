import React from 'react';
import PropTypes from 'prop-types';
import { BriefcaseBusiness, Building2, ChartLine, Crown, LayoutDashboard, Users } from 'lucide-react';
import SideMenu from '../../Common/SideMenu';

const LINKS = [
  { to: '/admin/home', text: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/clist', text: 'Candidates', icon: Users },
  { to: '/admin/elist', text: 'Employers', icon: Building2 },
  { to: '/admin/jobList', text: 'Jobs', icon: BriefcaseBusiness },
  { to: '/admin/subplan', text: 'Subscription Plans', icon: Crown },
  { to: '/admin/reports', text: 'Sales Report', icon: ChartLine },
];

function Sidebar({ open, onClose, onLogout }) {
  return <SideMenu label="Admin menu" links={LINKS} open={open} onClose={onClose} onLogout={onLogout} />;
}

Sidebar.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onLogout: PropTypes.func.isRequired,
};

export default Sidebar;
