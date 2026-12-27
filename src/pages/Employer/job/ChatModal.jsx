import React, { useCallback } from 'react';
import PropTypes from 'prop-types';
import ChatWindow from '../../../Components/Chat/ChatWindow';

// userName and profile_pic belong to the other person.
function ChatModal({ setChat, profile_pic, userName, candidate_id, employer_id }) {
  const close = useCallback(() => setChat(false), [setChat]);
  return (
    <ChatWindow
      candidateId={candidate_id}
      employerId={employer_id}
      name={userName}
      picture={profile_pic}
      isEmployer
      onClose={close}
    />
  );
}

ChatModal.propTypes = {
  setChat: PropTypes.func.isRequired,
  profile_pic: PropTypes.string,
  userName: PropTypes.string,
  candidate_id: PropTypes.number,
  employer_id: PropTypes.number,
};

export default ChatModal;
