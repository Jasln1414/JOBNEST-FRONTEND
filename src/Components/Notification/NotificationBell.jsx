import React, { useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { Bell } from 'lucide-react';
import { API_URL } from '../../Api/config';
import axios from '../../Api/apiClient';
import { currentUserId, useSocket } from '../../Api/useSocket';
import { announceNotification } from '../../utils/notificationEvents';

// "...Join: /interview/12"; older ones hold a full address with a room number.
const INTERVIEW_LINK = /(?:Join(?: your interview)?:\s*)\S*\/interview\/(\d+)\S*/;

const toItem = ({ id, text, timestamp, isRead, isChat }) => ({
  id,
  text: text.replace(INTERVIEW_LINK, '').trim() || 'Your interview is starting.',
  interviewId: text.match(INTERVIEW_LINK)?.[1],
  isChat: isChat || /^New message from |chat request|like to chat/.test(text),
  timestamp,
  isRead,
});

// A short tone made in the browser. Browsers may block sound until the first click.
const playTone = () => {
  try {
    const context = new AudioContext();
    const tone = context.createOscillator();
    const volume = context.createGain();
    tone.frequency.value = 880;
    volume.gain.setValueAtTime(0.08, context.currentTime);
    volume.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.35);
    tone.connect(volume).connect(context.destination);
    tone.onended = () => context.close();
    tone.start();
    tone.stop(context.currentTime + 0.35);
  } catch {
    // Sound is optional.
  }
};

const NotificationBell = () => {
  const userId = currentUserId();
  const usertype = useSelector((state) => state.authentication_user.usertype);
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);
  const [open, setOpen] = useState(false);
  const boxRef = useRef(null);

  const markRead = () => {
    setUnread(0);
    axios.post(`${API_URL}/chat/notificationStatus/`, {}).catch(() => {});
  };

  const openItem = (item) => {
    setOpen(false);
    if (item.interviewId) navigate(`/interview/${item.interviewId}`);
    else if (item.isChat) navigate(usertype === 'employer' ? '/employer/applications' : '/candidate/applyedjobs');
  };

  const { status } = useSocket(userId ? `/ws/notification/${userId}/` : null, (data) => {
    if (data.type === 'initial_data') {
      setUnread(data.unread_count);
      setItems(data.notifications.map((n) => toItem({ id: n.id, text: n.message, timestamp: n.created_at, isRead: n.is_read })));
      return;
    }
    if (data.type !== 'notification') return;
    const { message } = data;
    const item = toItem({ ...message, isRead: open, isChat: Boolean(message.chat_id) });
    setItems((list) => [item, ...list].slice(0, 50));
    if (open) markRead();
    else setUnread(data.unread_count);
    playTone();
    if (item.interviewId) {
      toast.info(`${item.text} Click here to join.`, {
        toastId: `interview-${item.interviewId}`, autoClose: false, onClick: () => openItem(item),
      });
    }
    announceNotification();
  });

  // While the live connection is down, the count is still checked now and then.
  useEffect(() => {
    if (status !== 'reconnecting') return undefined;
    const timer = setInterval(async () => {
      try {
        const { data } = await axios.get(`${API_URL}/chat/notifications/count/`);
        setUnread(data.unread_notifications);
      } catch {
        // The connection itself keeps retrying.
      }
    }, 30000);
    return () => clearInterval(timer);
  }, [status]);

  useEffect(() => {
    if (!open) return undefined;
    const close = (event) => {
      if (event.key === 'Escape' || (event.type === 'mousedown' && !boxRef.current.contains(event.target))) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', close);
    };
  }, [open]);

  const toggle = () => {
    if (!open && unread > 0) markRead();
    // Items stay highlighted while the list is open, and are plain the next time.
    if (open) setItems((list) => list.map((item) => ({ ...item, isRead: true })));
    setOpen(!open);
  };

  return (
    <div className="notification-bell-container" ref={boxRef}>
      <button type="button" className="notification-bell" onClick={toggle} aria-expanded={open} aria-label={`Notifications, ${unread} unread`}>
        <Bell size={24} />
        {unread > 0 && <span className="notification-badge">{unread > 9 ? '9+' : unread}</span>}
      </button>
      {open && (
        <div className="notification-dropdown">
          <div className="notification-header">
            <h3>Notifications</h3>
            {items.length > 0 && (
              <button type="button" className="clear-all-btn" onClick={() => setItems([])}>Clear All</button>
            )}
          </div>
          {status === 'reconnecting' && <div className="ws-error">Connection lost. Reconnecting...</div>}
          <div className="notification-list">
            {items.length === 0 && <div className="no-notifications">No notifications</div>}
            {items.map((item) => (
              <button
                type="button"
                key={item.id}
                className={`notification-item ${item.isRead ? 'read' : 'unread'}`}
                onClick={() => openItem(item)}
              >
                <span className="notification-text">
                  {item.text}
                  {item.interviewId && <span className="notification-join"> Join interview</span>}
                </span>
                <span className="notification-time">{new Date(item.timestamp).toLocaleString()}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
