import React, { useEffect, useRef, useState } from 'react';
import { ZegoUIKitPrebuilt } from '@zegocloud/zego-uikit-prebuilt';
import { useNavigate, useParams } from 'react-router-dom';
import Swal from 'sweetalert2';
import { ArrowLeft } from 'lucide-react';
import { API_URL } from '../../Api/config';
import axios from '../../Api/apiClient';
import Loading from '../Common/Loading';
import { extractDate, extractTime } from './DateTime';

const HOME = { employer: '/employer/shedules', candidate: '/candidate/shedules' };

const InterviewRoom = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const boxRef = useRef(null);
  const [room, setRoom] = useState(null);
  const [error, setError] = useState('');

  // The backend checks who may enter and gives everyone the same room.
  useEffect(() => {
    let left = false;
    setRoom(null);
    setError('');
    axios.post(`${API_URL}/api/interview/room/${id}/`)
      .then(({ data }) => { if (!left) setRoom(data); })
      .catch(({ response }) => {
        if (left) return;
        if (response?.status === 401) setError('Please log in to join this interview.');
        else {
          const date = response?.data?.date;
          setError(`${response?.data?.message || response?.data?.detail || 'The interview room could not be opened. Please try again.'}${
            date ? ` (${extractDate(date)}, ${extractTime(date)}).` : ''}`);
        }
      });
    return () => { left = true; };
  }, [id]);

  useEffect(() => {
    if (!room) return undefined;
    const call = ZegoUIKitPrebuilt.create(
      ZegoUIKitPrebuilt.generateKitTokenForProduction(
        room.app_id, room.token, room.room_id, room.user_id, room.user_name,
      ),
    );
    call.joinRoom({
      container: boxRef.current,
      sharedLinks: [{ name: 'Interview Link', url: `${window.location.origin}/interview/${id}` }],
      scenario: { mode: ZegoUIKitPrebuilt.GroupCall },
      onJoinRoom: () => {
        axios.post(`${API_URL}/api/interview/interviewjoinstatus/${id}/`)
          .catch(() => console.error('Attendance could not be saved'));
      },
    });
    return () => call.destroy();
  }, [room, id]);

  const leave = () => navigate(HOME[room?.role] || '/');

  const finish = async () => {
    const answer = await Swal.fire({
      icon: 'question',
      title: 'End this interview?',
      text: 'It will be marked as completed, and nobody can join again.',
      showCancelButton: true,
      confirmButtonText: 'End interview',
    });
    if (!answer.isConfirmed) return;
    try {
      await axios.post(`${API_URL}/api/interview/status/${id}/`, { action: 'Completed' });
      leave();
    } catch (requestError) {
      Swal.fire({ icon: 'error', title: 'Not saved', text: requestError.response?.data?.message || 'Please try again.' });
    }
  };

  return (
    <div className="interview-room">
      <div className="interview-room__bar">
        <button type="button" className="wn-btn wn-btn--ghost" onClick={leave}>
          <ArrowLeft size={18} /> Leave
        </button>
        <p>{room?.job_title && `Interview: ${room.job_title}`}</p>
        {room?.role === 'employer' && (
          <button type="button" className="wn-btn" onClick={finish}>End interview</button>
        )}
      </div>
      {error && <p className="interview-room__error" role="alert">{error}</p>}
      {!room && !error && <Loading />}
      {room && <div className="interview-room__call" ref={boxRef} />}
    </div>
  );
};

export default InterviewRoom;
