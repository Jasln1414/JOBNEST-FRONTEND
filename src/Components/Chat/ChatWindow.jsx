import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import PropTypes from 'prop-types';
import { FileText } from 'lucide-react';
import { IoAttach, IoClose, IoSend } from 'react-icons/io5';
import { API_URL } from '../../Api/config';
import axios from '../../Api/apiClient';
import { currentUserId, useSocket } from '../../Api/useSocket';
import Avatar from '../Common/Avatar';

const STORED_FILE = /https:\/\/res\.cloudinary\.com\/\S+/;

// Older messages carry the file address inside the text.
const splitFile = ({ message, file_url: fileUrl }) => {
  const text = message || '';
  if (fileUrl) return { text, file: fileUrl };
  const file = text.match(STORED_FILE)?.[0];
  return { text: file ? text.replace(file, '').trim() : text, file };
};

const Attachment = ({ url }) => {
  if (/\.(jpe?g|gif|png|webp)$/i.test(url)) return <img src={url} alt="Attachment" className="chat-image" />;
  if (/\.(mp4|webm|mov)$/i.test(url)) return <video src={url} controls className="chat-video" />;
  return <a href={url} target="_blank" rel="noopener noreferrer">Open file</a>;
};
Attachment.propTypes = { url: PropTypes.string.isRequired };

const timeOf = (value) =>
  value ? new Date(value).toLocaleString([], { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';

// The chat between one candidate and one employer, used by both sides.
function ChatWindow({ candidateId, employerId, name, picture, isEmployer, onClose }) {
  const me = currentUserId();
  const [messages, setMessages] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [peerOnline, setPeerOnline] = useState(false);
  const [approval, setApproval] = useState(null);
  const [text, setText] = useState('');
  const [request, setRequest] = useState('');
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const listRef = useRef(null);
  const fileRef = useRef(null);

  const loadApproval = useCallback(async () => {
    try {
      const { data } = await axios.get(`${API_URL}/api/empjob/getApproval/${candidateId}/${employerId}/`);
      setApproval(data);
    } catch {
      setApproval({}); // no application between the two, so nothing to approve
    }
  }, [candidateId, employerId]);

  useEffect(() => { loadApproval(); }, [loadApproval]);

  const path = candidateId && employerId && me ? `/ws/chat/${candidateId}/${employerId}/${me}/` : null;
  const { status, send } = useSocket(path, (data) => {
    if (data.type === 'history') {
      // Replaces everything, so nothing is lost or doubled after a reconnect.
      setMessages(data.messages);
      setLoaded(true);
      setPeerOnline(false);
    } else if (data.type === 'message') {
      setMessages((list) => [...list.filter((m) => !m.client_id || m.client_id !== data.client_id), data]);
    } else if (data.type === 'presence') {
      setPeerOnline(data.online);
      // Opening the window marks our messages as read.
      if (data.online) setMessages((list) => list.map((m) => (m.pending ? m : { ...m, is_read: true })));
    } else if (data.type === 'approval') {
      loadApproval();
    } else if (data.type === 'error') {
      setError(data.error);
      setMessages((list) => list.filter((m) => !m.client_id || m.client_id !== data.client_id));
    }
  });

  useEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [messages]);

  useEffect(() => {
    if (!file) return undefined;
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => {
    const onKey = (event) => { 
      if (event.key !== 'Escape') return;
      event.stopPropagation(); // only this window closes, not the page behind it
      onClose();
    };
    document.addEventListener('keydown', onKey, true);
    return () => document.removeEventListener('keydown', onKey, true);
  }, [onClose]);

  const clearFile = () => {
    setFile(null);
    if (fileRef.current) fileRef.current.value = '';
  };

  const sendMessage = async () => {
    const message = text.trim();
    if (busy || status !== 'open' || (!message && !file)) return;
    setError('');
    let fileUrl = '';
    if (file) {
      setBusy(true);
      try {
        const form = new FormData();
        form.append('file', file);
        fileUrl = (await axios.post(`${API_URL}/chat/upload/`, form)).data.file_url;
      } catch {
        setError('The file could not be sent. Please try again.');
        return;
      } finally {
        setBusy(false);
      }
    }
    const clientId = `${Date.now()}-${Math.random()}`;
    if (!send({ message, file_url: fileUrl, client_id: clientId })) {
      setError('You are offline. Your message was not sent.');
      return;
    }
    setMessages((list) => [...list, {
      client_id: clientId, message, file_url: fileUrl, se_id: me, timestamp: new Date().toISOString(), pending: true,
    }]);
    setText('');
    clearFile();
  };

  const changeApproval = async (action) => {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      await axios.post(`${API_URL}/api/empjob/approveChat/${approval.id}/`, { action, message: request.trim() });
      setRequest('');
      await loadApproval();
    } catch {
      setError('This could not be saved. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const canWrite = isEmployer || approval?.is_approved;

  return createPortal(
    <div
      className="unique-chat-modal-overlay"
      onClick={(event) => { event.stopPropagation(); if (event.target === event.currentTarget) onClose(); }}
    >
      <div className="unique-chat-modal-container" role="dialog" aria-label={`Chat with ${name}`}>
        <div className="unique-chat-modal-header">
          <button type="button" className="close-icon" onClick={onClose} aria-label="Close chat">×</button>
          <Avatar src={picture} name={name} size={42} />
          <div>
            <p className="unique-chat-modal-username">{name}</p>
            <span className={`chat-presence ${peerOnline ? 'is-online' : ''}`}>{peerOnline ? 'Online' : 'Offline'}</span>
          </div>
        </div>

        <div className="unique-chat-messages" ref={listRef}>
          {status === 'reconnecting' && <div className="chat-notice">Connection lost. Reconnecting...</div>}
          {!loaded && status === 'connecting' && <div className="loading-message">Connecting to chat...</div>}
          {loaded && messages.length === 0 && (
            <div className="no-messages">{canWrite ? 'No messages yet. Start the conversation!' : 'No messages yet.'}</div>
          )}
          {messages.map((item) => {
            const { text: body, file: attachment } = splitFile(item);
            const mine = item.se_id === me;
            return (
              <div key={item.client_id || item.id} className={`unique-chat-message-${mine ? 'right' : 'left'}`}>
                <div className="unique-chat-message-bubble">
                  {attachment && <Attachment url={attachment} />}
                  {body && <p>{body}</p>}
                  <div className="message-timestamp">
                    {timeOf(item.timestamp)}
                    {mine && ` · ${item.pending ? 'Sending...' : item.is_read ? 'Read' : 'Sent'}`}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {error && <p className="chat-error" role="alert">{error}</p>}

        {isEmployer && approval?.is_requested && (
          <div className="unique-chat-approval-box">
            <p className="unique-chat-approval-label">{name} would like to chat with you.</p>
            {approval.message && <p className="unique-chat-approval-message">{approval.message}</p>}
            <button type="button" className="unique-chat-approve-button" disabled={busy} onClick={() => changeApproval('approved')}>Approve</button>
            <button type="button" className="unique-chat-reject-button" disabled={busy} onClick={() => changeApproval('rejected')}>Reject</button>
          </div>
        )}

        {!isEmployer && approval && !approval.is_approved && (
          <div className="unique-chat-approval-box">
            {approval.is_requested ? (
              <div className="unique-chat-pending">
                Your chat request is waiting for approval. You&apos;ll be notified once it is answered.
              </div>
            ) : (
              <>
                <label className="unique-chat-approval-label" htmlFor="chat-request">
                  {approval.is_rejected
                    ? 'The employer declined your request. You can ask again.'
                    : 'Ask the employer to chat with you.'}
                </label>
                <textarea
                  id="chat-request"
                  className="wn-field"
                  value={request}
                  maxLength={1000}
                  onChange={(event) => setRequest(event.target.value)}
                  placeholder="Type your request message..."
                />
                <button
                  type="button"
                  className="wn-btn"
                  disabled={busy || !request.trim() || !approval.id}
                  onClick={() => changeApproval('requested')}
                >
                  Send Request
                </button>
              </>
            )}
          </div>
        )}

        {canWrite && (
          <div className="unique-chat-input-container">
            {file && (
              <div className="file-preview">
                {file.type.startsWith('image/') && <img src={preview} alt="Preview" className="file-preview-image" />}
                {file.type.startsWith('video/') && <span className="file-preview-name"><FileText size={18} /> {file.name}</span>}
                <button type="button" onClick={clearFile} className="file-remove-button" aria-label="Remove file">
                  <IoClose size={16} />
                </button>
              </div>
            )}
            <div className="unique-chat-input-wrapper">
              <button
                type="button"
                className="file-attach-button"
                onClick={() => fileRef.current.click()}
                disabled={busy || status !== 'open'}
                aria-label="Attach a photo or video"
              >
                <IoAttach size={20} />
              </button>
              <input
                type="file"
                ref={fileRef}
                hidden
                accept="image/*,video/*"
                onChange={(event) => setFile(event.target.files[0] || null)}
              />
              <textarea
                placeholder="Type your message..."
                aria-label="Message"
                rows={1}
                maxLength={4000}
                value={text}
                className="unique-chat-input"
                onChange={(event) => setText(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
                    event.preventDefault();
                    sendMessage();
                  }
                }}
              />
              <button
                type="button"
                className="unique-chat-send-button"
                onClick={sendMessage}
                disabled={busy || status !== 'open' || (!text.trim() && !file)}
                aria-label="Send"
              >
                {busy ? <div className="loading-spinner" /> : <IoSend size={20} />}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}

ChatWindow.propTypes = {
  candidateId: PropTypes.number,
  employerId: PropTypes.number,
  name: PropTypes.string,
  picture: PropTypes.string,
  isEmployer: PropTypes.bool,
  onClose: PropTypes.func.isRequired,
};

export default ChatWindow;
