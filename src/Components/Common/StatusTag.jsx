import React from 'react';
import { statusInfo } from '../../utils/applicationStatus';

const StatusTag = ({ status }) => {
  const { label, tone } = statusInfo(status);
  return <span className={`status-tag status-tag--${tone}`}>{label}</span>;
};

export default StatusTag;
