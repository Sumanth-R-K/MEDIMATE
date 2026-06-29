import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import API from '../api';

function MessageBubble({ message, isSender }) {
  return (
    <motion.div
      className={`message ${isSender ? 'sent' : 'received'}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
    >
      <div className="message-content">{message.message}</div>
      <div className="message-time">
        {format(new Date(message.sent_at), 'h:mm a')}
      </div>
    </motion.div>
  );
}

function Chat() {
  const [receiverId, setReceiverId] = useState('');
  const [message, setMessage] = useState('');
  const [chat, setChat] = useState([]);
  const [chatUser, setChatUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const messageEndRef = useRef(null);
  const [showUserSelect, setShowUserSelect] = useState(false);

  const scrollToBottom = () => {
    messageEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chat]);

  const loadChat = async (userId) => {
    setLoading(true);
    setError('');
    try {
      const [chatRes, userRes] = await Promise.all([
        API.get(`/chats?with_user=${userId}`),
        API.get(`/auth/me`)
      ]);
      setChat(chatRes.data);
      setChatUser({ id: userId });
      setShowUserSelect(false);
    } catch (err) {
      setError('Failed to load chat history');
      setChat([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;

    try {
      await API.post('/chats', {
        receiver_id: chatUser.id,
        message: message.trim()
      });
      setMessage('');
      loadChat(chatUser.id);
    } catch (err) {
      setError('Failed to send message');
    }
  };

  const handleUserSelect = (userId) => {
    setReceiverId(userId);
    loadChat(userId);
  };

  return (
    <div className="chat-page">
      {/* Header */}
      <motion.div
        className="chat-header"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1>Messages</h1>
        <motion.button
          className="new-chat-btn"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setShowUserSelect(true)}
        >
          New Chat
        </motion.button>
      </motion.div>

      {/* Chat Interface */}
      <div className="chat-interface">
        {!chatUser ? (
          <motion.div
            className="start-chat"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <div className="start-chat-icon">💬</div>
            <h2>Start a Conversation</h2>
            <p>Select a user to begin chatting</p>
            <motion.button
              className="select-user-btn"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setShowUserSelect(true)}
            >
              Select User
            </motion.button>
          </motion.div>
        ) : (
          <div className="chat-container">
            <div className="chat-header-bar">
              <div className="chat-with">
                Chatting with User #{chatUser.id}
              </div>
            </div>

            <div className="messages-container">
              {loading ? (
                <div className="chat-loading">
                  <motion.div
                    className="loading-dots"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    Loading messages...
                  </motion.div>
                </div>
              ) : chat.length === 0 ? (
                <div className="no-messages">
                  No messages yet. Start the conversation!
                </div>
              ) : (
                <>
                  <div className="messages-list">
                    {chat.map((msg, index) => (
                      <MessageBubble
                        key={msg.chat_id || index}
                        message={msg}
                        isSender={msg.sender_id !== chatUser.id}
                      />
                    ))}
                    <div ref={messageEndRef} />
                  </div>
                </>
              )}
            </div>

            <form className="message-form" onSubmit={handleSend}>
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Type your message..."
                className="message-input"
              />
              <motion.button
                type="submit"
                className="send-btn"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                disabled={!message.trim()}
              >
                Send
              </motion.button>
            </form>
          </div>
        )}
      </div>

      {/* User Selection Modal */}
      <AnimatePresence>
        {showUserSelect && (
          <motion.div
            className="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowUserSelect(false)}
          >
            <motion.div
              className="user-select-modal"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <h2>Start New Chat</h2>
              <div className="form-group">
                <label>Enter User ID</label>
                <input
                  type="number"
                  value={receiverId}
                  onChange={(e) => setReceiverId(e.target.value)}
                  placeholder="Enter user ID"
                  className="form-input"
                />
              </div>
              <div className="form-actions">
                <motion.button
                  className="cancel-btn"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setShowUserSelect(false)}
                >
                  Cancel
                </motion.button>
                <motion.button
                  className="submit-btn"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleUserSelect(receiverId)}
                  disabled={!receiverId}
                >
                  Start Chat
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Error Notification */}
      <AnimatePresence>
        {error && (
          <motion.div
            className="notification error"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
          >
            {error}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default Chat;
