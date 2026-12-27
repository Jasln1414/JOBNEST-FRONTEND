import React from 'react';
import { dateTimeText, statusInfo } from '../../utils/applicationStatus';

// Newest first
const StatusHistory = ({ history = [] }) => (
  <ol className="status-history">
    {[...history].reverse().map(({ status, created_at }) => (
      <li key={`${status}-${created_at}`} className={`status-history--${statusInfo(status).tone}`}>
        <strong>{statusInfo(status).label}</strong>
        <time dateTime={created_at}>{dateTimeText(created_at)}</time>
      </li>
    ))}
  </ol>
);

export default StatusHistory;
