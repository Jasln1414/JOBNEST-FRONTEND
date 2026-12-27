// Interview times are stored in UTC and shown in the time zone of the person looking.
// Keep the two limits in step with Interview/api/views.py in the backend.
const OPENS_BEFORE = 10 * 60 * 1000;
const MISSED_AFTER = 15 * 60 * 1000;

export const localTimeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;

export const extractDate = (value) =>
  value
    ? new Date(value).toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
    : 'Not available';

export const extractTime = (value) =>
  value
    ? new Date(value).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZoneName: 'short' })
    : 'Not available';

export const isInterviewMissed = ({ date, status, attended }) =>
  status === 'Upcoming' && !attended && Boolean(date) && Date.now() > new Date(date).getTime() + MISSED_AFTER;

// The video room is open from 10 minutes before until the interview is missed or closed.
export const isInterviewOpen = ({ date, status, attended }) =>
  status === 'Upcoming' && Boolean(date) && Date.now() >= new Date(date).getTime() - OPENS_BEFORE &&
  !isInterviewMissed({ date, status, attended });
