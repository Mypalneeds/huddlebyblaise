import React, { useState, useEffect, useRef } from 'react';
import { Video, VideoOff, Mic, MicOff, Users, MessageCircle, Copy, Phone, PhoneOff, Settings, UserPlus, UserCheck, UserX } from 'lucide-react';
import './App.css';

const Huddle = () => {
  const [isInMeeting, setIsInMeeting] = useState(false);
  const [isHost, setIsHost] = useState(false);
  const [roomId, setRoomId] = useState('');
  const [userName, setUserName] = useState('');
  const [joinRoomId, setJoinRoomId] = useState('');
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [isAudioOn, setIsAudioOn] = useState(true);
  const [showChat, setShowChat] = useState(false);
  const [chatMessages, setChatMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [participants, setParticipants] = useState([]);
  const [pendingUsers, setPendingUsers] = useState([]);
  const [showPendingApprovals, setShowPendingApprovals] = useState(false);
  const videoRef = useRef(null);
  const [isConnected, setIsConnected] = useState(false);

  // Generate random room ID
  const generateRoomId = () => {
    return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
  };

  // Start a new meeting as host
  const startMeeting = () => {
    if (!userName.trim()) {
      alert('Please enter your name first!');
      return;
    }
    const newRoomId = generateRoomId();
    setRoomId(newRoomId);
    setIsHost(true);
    setIsInMeeting(true);
    setIsConnected(true);
    setParticipants([{ id: 1, name: userName, isHost: true, video: isVideoOn, audio: isAudioOn }]);
    
    // Simulate getting user media
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      navigator.mediaDevices.getUserMedia({ video: isVideoOn, audio: isAudioOn })
        .then(stream => {
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        })
        .catch(err => console.log('Media access denied'));
    }
  };

  // Join existing meeting
  const joinMeeting = () => {
    if (!userName.trim() || !joinRoomId.trim()) {
      alert('Please enter your name and room ID!');
      return;
    }
    
    // Simulate joining request
    const newUser = { id: Date.now(), name: userName, video: isVideoOn, audio: isAudioOn };
    setPendingUsers(prev => [...prev, newUser]);
    alert('Join request sent! Waiting for host approval...');
  };

  // Host approves/rejects join requests
  const handleJoinRequest = (userId, approved) => {
    const user = pendingUsers.find(u => u.id === userId);
    if (approved && user) {
      setParticipants(prev => [...prev, { ...user, isHost: false }]);
      setChatMessages(prev => [...prev, {
        id: Date.now(),
        type: 'system',
        message: `${user.name} joined the meeting`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    }
    setPendingUsers(prev => prev.filter(u => u.id !== userId));
  };

  // Toggle video
  const toggleVideo = () => {
    setIsVideoOn(!isVideoOn);
    setParticipants(prev => prev.map(p => 
      p.name === userName ? { ...p, video: !isVideoOn } : p
    ));
  };

  // Toggle audio
  const toggleAudio = () => {
    setIsAudioOn(!isAudioOn);
    setParticipants(prev => prev.map(p => 
      p.name === userName ? { ...p, audio: !isAudioOn } : p
    ));
  };

  // Send chat message
  const sendMessage = (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    
    const message = {
      id: Date.now(),
      sender: userName,
      message: newMessage,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    
    setChatMessages(prev => [...prev, message]);
    setNewMessage('');
  };

  // Copy room link
  const copyRoomLink = () => {
    const link = `${window.location.origin}?room=${roomId}`;
    navigator.clipboard.writeText(link).then(() => {
      alert('Room link copied to clipboard!');
    });
  };

  // Leave meeting
  const leaveMeeting = () => {
    setIsInMeeting(false);
    setIsHost(false);
    setRoomId('');
    setJoinRoomId('');
    setParticipants([]);
    setPendingUsers([]);
    setChatMessages([]);
    setShowChat(false);
    setIsConnected(false);
  };

  // Home Screen
  if (!isInMeeting) {
    return (
      <div className="home-screen">
        <div className="welcome-card">
          <div className="logo-section">
            <div className="logo">
              <Users className="logo-icon" />
            </div>
            <h1 className="app-title">Huddle</h1>
            <p className="app-subtitle">Connect, collaborate, communicate</p>
          </div>

          <div className="form-section">
            <input
              type="text"
              placeholder="Enter your name"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              className="name-input"
            />
            
            <div className="media-toggles">
              <button
                onClick={() => setIsVideoOn(!isVideoOn)}
                className={`media-btn ${isVideoOn ? 'active' : 'inactive'}`}
              >
                {isVideoOn ? <Video className="icon" /> : <VideoOff className="icon" />}
              </button>
              <button
                onClick={() => setIsAudioOn(!isAudioOn)}
                className={`media-btn ${isAudioOn ? 'active' : 'inactive'}`}
              >
                {isAudioOn ? <Mic className="icon" /> : <MicOff className="icon" />}
              </button>
            </div>
          </div>

          <div className="action-buttons">
            <button
              onClick={startMeeting}
              className="start-btn"
            >
              Start New Meeting
            </button>
            
            <div className="join-section">
              <input
                type="text"
                placeholder="Enter Room ID"
                value={joinRoomId}
                onChange={(e) => setJoinRoomId(e.target.value)}
                className="room-input"
              />
              <button
                onClick={joinMeeting}
                className="join-btn"
              >
                Join
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Meeting Screen
  return (
    <div className="meeting-screen">
      {/* Header */}
      <header className="meeting-header">
        <div className="header-content">
          <div className="header-left">
            <div className="header-logo">
              <Users className="header-icon" />
            </div>
            <div>
              <h1 className="meeting-title">Huddle Meeting</h1>
              <p className="room-id">Room: {roomId}</p>
            </div>
          </div>
          
          <div className="header-controls">
            {isHost && pendingUsers.length > 0 && (
              <button
                onClick={() => setShowPendingApprovals(!showPendingApprovals)}
                className="pending-btn"
              >
                <UserPlus className="icon" />
                <span className="notification-badge">
                  {pendingUsers.length}
                </span>
              </button>
            )}
            
            <button
              onClick={copyRoomLink}
              className="copy-btn"
            >
              <Copy className="icon" />
              <span className="btn-text">Copy Link</span>
            </button>
            
            <button
              onClick={() => setShowChat(!showChat)}
              className="chat-btn"
            >
              <MessageCircle className="icon" />
              <span className="btn-text">Chat</span>
            </button>
          </div>
        </div>
        
        {/* Pending Approvals */}
        {showPendingApprovals && isHost && (
          <div className="pending-approvals">
            <h3 className="pending-title">Pending Join Requests</h3>
            {pendingUsers.map(user => (
              <div key={user.id} className="pending-user">
                <span className="user-name">{user.name}</span>
                <div className="approval-buttons">
                  <button
                    onClick={() => handleJoinRequest(user.id, true)}
                    className="approve-btn"
                  >
                    <UserCheck className="icon" />
                  </button>
                  <button
                    onClick={() => handleJoinRequest(user.id, false)}
                    className="reject-btn"
                  >
                    <UserX className="icon" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </header>

      <div className="meeting-body">
        {/* Video Area */}
        <div className="video-area">
          <div className="participants-grid">
            {participants.map(participant => (
              <div key={participant.id} className="participant-card">
                {participant.video ? (
                  <div className="video-container">
                    {participant.name === userName ? (
                      <video
                        ref={videoRef}
                        autoPlay
                        muted
                        className="video-element"
                      />
                    ) : (
                      <div className="avatar-placeholder">
                        <span className="avatar-text">
                          {participant.name.charAt(0).toUpperCase()}
                        </span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="no-video-container">
                    <div className="avatar-placeholder">
                      <span className="avatar-text">
                        {participant.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                  </div>
                )}
                
                <div className="participant-info">
                  <span className="participant-name">
                    {participant.name} {participant.isHost && '(Host)'}
                  </span>
                  <div className="status-indicators">
                    {!participant.audio && (
                      <div className="status-indicator muted">
                        <MicOff className="status-icon" />
                      </div>
                    )}
                    {!participant.video && (
                      <div className="status-indicator no-video">
                        <VideoOff className="status-icon" />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Chat Sidebar */}
        {showChat && (
          <div className="chat-sidebar">
            <div className="chat-header">
              <h3 className="chat-title">Meeting Chat</h3>
            </div>
            
            <div className="chat-messages">
              {chatMessages.map(msg => (
                <div key={msg.id} className={`message ${msg.type === 'system' ? 'system-message' : 'user-message'}`}>
                  {msg.type === 'system' ? (
                    <p className="system-text">{msg.message}</p>
                  ) : (
                    <div className="message-content">
                      <div className="message-header">
                        <span className="sender-name">{msg.sender}</span>
                        <span className="message-time">{msg.time}</span>
                      </div>
                      <p className="message-text">{msg.message}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
            
            <div className="chat-input-area">
              <div className="chat-input-container">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      sendMessage(e);
                    }
                  }}
                  placeholder="Type a message..."
                  className="chat-input"
                />
                <button
                  onClick={sendMessage}
                  className="send-btn"
                >
                  Send
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Controls Bar */}
      <div className="controls-bar">
        <div className="controls-container">
          <button
            onClick={toggleAudio}
            className={`control-btn ${isAudioOn ? 'active' : 'muted'}`}
          >
            {isAudioOn ? <Mic className="control-icon" /> : <MicOff className="control-icon" />}
          </button>
          
          <button
            onClick={toggleVideo}
            className={`control-btn ${isVideoOn ? 'active' : 'muted'}`}
          >
            {isVideoOn ? <Video className="control-icon" /> : <VideoOff className="control-icon" />}
          </button>
          
          <button
            onClick={leaveMeeting}
            className="control-btn leave-btn"
          >
            <PhoneOff className="control-icon" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Huddle;