import React, { useState, useEffect } from 'react';
import api from '../services/api';
import EmojiPicker from 'emoji-picker-react';

const ChatInput = ({ selectedChat, socket, setMessages, messages }) => {
    const [newMessage, setNewMessage] = useState('');
    const [showEmoji, setShowEmoji] = useState(false);
    const [typing, setTyping] = useState(false);

    useEffect(() => {
        // Hide emoji picker on click outside or escape key (naive implementation for demo)
        const handleClose = () => setShowEmoji(false);
        window.addEventListener('keydown', (e) => { if (e.key === 'Escape') handleClose() });
        return () => window.removeEventListener('keydown', handleClose);
    }, []);

    const handleMessageSend = async (e) => {
        if (e.type === 'keydown' && e.key !== 'Enter') return;
        if (e.type === 'keydown' && e.shiftKey) return; // Allow newlines on shift+enter

        e.preventDefault();

        if (!newMessage.trim()) return;

        // Send immediately on UI
        socket.emit('stop_typing', selectedChat._id);

        try {
            const msgContent = newMessage;
            setNewMessage('');
            setShowEmoji(false);

            const { data } = await api.post('/message', {
                text: msgContent,
                chatId: selectedChat._id,
                isGroup: selectedChat.isGroupChat
            });

            socket.emit('send_message', data);
            setMessages([...messages, data]);
        } catch (error) {
            console.error('Failed to send message', error);
            toast.error('Failed to send Message');
        }
    };

    const onEmojiClick = (emojiObject) => {
        setNewMessage((prev) => prev + emojiObject.emoji);
    };

    const handleTyping = (e) => {
        setNewMessage(e.target.value);

        // Typing Indicator Logic
        if (!socket || !selectedChat) return;

        if (!typing) {
            setTyping(true);
            socket.emit('typing', selectedChat._id);
        }

        let lastTypingTime = new Date().getTime();
        var timerLength = 3000;
        setTimeout(() => {
            var timeNow = new Date().getTime();
            var timeDiff = timeNow - lastTypingTime;
            if (timeDiff >= timerLength && typing) {
                socket.emit('stop_typing', selectedChat._id);
                setTyping(false);
            }
        }, timerLength);
    };

    return (
        <div className="p-3" style={{ background: 'var(--bg-secondary)', borderTop: '1px solid var(--border-color)', flexShrink: 0 }}>
            {showEmoji && (
                <div className="position-absolute" style={{ bottom: '80px', left: '20px', zIndex: 100 }}>
                    <EmojiPicker
                        onEmojiClick={onEmojiClick}
                        theme="dark"
                        autoFocusSearch={false}
                        skinTonesDisabled
                    />
                </div>
            )}

            <div className="d-flex align-items-center gap-2">
                <button
                    className="btn text-muted-dark hover-bg-secondary p-2 rounded-circle"
                    onClick={() => setShowEmoji(!showEmoji)}
                    aria-label="Toggle emoji picker"
                >
                    <i className="bi bi-emoji-smile fs-5"></i>
                </button>

                <textarea
                    className="form-control rounded-pill bg-card text-light lh-lg px-4 border-secondary border-opacity-25 scrollbar-thin overflow-hidden"
                    placeholder="Type a message..."
                    value={newMessage}
                    onChange={handleTyping}
                    onKeyDown={handleMessageSend}
                    style={{ resize: 'none', minHeight: '45px', maxHeight: '100px' }}
                    rows="1"
                />

                <button
                    className="btn btn-primary rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
                    style={{ width: '45px', height: '45px' }}
                    onClick={handleMessageSend}
                    disabled={!newMessage.trim()}
                >
                    <i className="bi bi-send-fill fs-5" style={{ marginLeft: '-2px' }}></i>
                </button>
            </div>
        </div>
    );
};

export default ChatInput;
