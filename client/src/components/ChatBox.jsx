import React, { useState, useEffect, useRef } from 'react';
import { useChat } from '../context/ChatContext';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';
import ChatInput from './ChatInput';

const ChatBox = () => {
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(false);
    const [typing, setTyping] = useState(false);
    const [istyping, setIsTyping] = useState(false);

    const { selectedChat, socket, socketConnected, notifications, setNotifications } = useChat();
    const { user } = useAuth();

    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const getChatName = (chat) => {
        if (!chat) return '';
        if (chat.isGroupChat) return chat.name;
        const receiver = chat.participants.find(p => p._id !== user._id);
        return receiver ? receiver.name : 'Unknown';
    };

    const getChatAvatar = (chat) => {
        if (!chat) return '';
        if (chat.isGroupChat) return 'https://api.dicebear.com/7.x/identicon/svg?seed=' + chat.name;
        const receiver = chat.participants.find(p => p._id !== user._id);
        return receiver ? receiver.avatar : 'https://api.dicebear.com/7.x/identicon/svg?seed=fallback';
    };

    const fetchMessages = async () => {
        if (!selectedChat) return;

        try {
            setLoading(true);
            const { data } = await api.get(`/message/${selectedChat._id}?isGroup=${selectedChat.isGroupChat ? 'true' : 'false'}`);
            setMessages(data);
            setLoading(false);
            socket.emit('join_chat', selectedChat._id);
            scrollToBottom();
        } catch (error) {
            toast.error('Failed to load messages');
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMessages();
    }, [selectedChat]);

    useEffect(() => {
        if (socketConnected && selectedChat) {
            socket.on('typing', () => setIsTyping(true));
            socket.on('stop_typing', () => setIsTyping(false));

            socket.on('receive_message', (newMessageReceived) => {
                if (!selectedChat || selectedChat._id !== (newMessageReceived.conversationId?._id || newMessageReceived.groupId?._id)) {
                    // Send Notification
                    if (!notifications.includes(newMessageReceived)) {
                        setNotifications([newMessageReceived, ...notifications]);
                        toast(`New message from ${newMessageReceived.sender.name}`, { icon: '💬' });
                    }
                } else {
                    setMessages([...messages, newMessageReceived]);
                    scrollToBottom();
                    // Mark as seen could be added here
                }
            });

            return () => {
                socket.off('typing');
                socket.off('stop_typing');
                socket.off('receive_message');
            };
        }
    });

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const deleteMessage = async (msgId) => {
        try {
            const { data } = await api.put(`/message/${msgId}/delete`);
            setMessages(messages.map(m => m._id === msgId ? data : m));
            toast.success('Message deleted');
        } catch (error) {
            toast.error('Could not delete message');
        }
    };

    const pinMessage = async (msgId) => {
        try {
            const { data } = await api.put(`/message/${msgId}/pin`);
            setMessages(messages.map(m => m._id === msgId ? data : m));
            toast.success(data.isPinned ? 'Message pinned' : 'Message unpinned');
        } catch (error) {
            toast.error('Action failed');
        }
    };

    if (!selectedChat) {
        return (
            <div className="d-flex w-100 h-100 align-items-center justify-content-center flex-column text-muted-dark opacity-50">
                <i className="bi bi-chat-dots fs-1 mb-3"></i>
                <h5>Select a conversation to start chatting</h5>
            </div>
        );
    }

    const pinnedMessages = messages.filter(m => m.isPinned);

    return (
        <div className="d-flex flex-column h-100 w-100 position-relative">
            {/* Header */}
            <div className="d-flex align-items-center p-3" style={{ borderBottom: '1px solid var(--border-color)', background: 'var(--bg-card)', height: '70px', flexShrink: 0 }}>
                <img src={getChatAvatar(selectedChat)} className="rounded-circle me-3 border border-secondary" width="45" height="45" alt="avatar" />
                <div>
                    <h5 className="mb-0 text-light fw-bold">{getChatName(selectedChat)}</h5>
                    <small className="text-muted-dark d-flex align-items-center gap-1">
                        {selectedChat.isGroupChat ?
                            `${selectedChat.members?.length || 0} members` :
                            <><span className="d-inline-block bg-accent rounded-circle" style={{ width: '8px', height: '8px' }}></span> online</>
                        }
                    </small>
                </div>
                <div className="ms-auto">
                    <button className="btn btn-sm btn-link text-muted-dark p-0" title="Chat info"><i className="bi bi-info-circle border border-secondary p-2 rounded text-light hover-bg-secondary transition"></i></button>
                </div>
            </div>

            {/* Pinned Messages Bar */}
            {pinnedMessages.length > 0 && (
                <div className="bg-primary bg-opacity-10 border-bottom border-accent border-opacity-25 px-3 py-2 d-flex align-items-center justify-content-between" style={{ color: 'var(--accent-primary)', flexShrink: 0 }}>
                    <div className="d-flex align-items-center text-truncate pe-2">
                        <i className="bi bi-pin-angle-fill me-2 bg-accent text-white rounded-circle d-flex align-items-center justify-content-center" style={{ width: '20px', height: '20px', fontSize: '10px' }}></i>
                        <small className="fw-semibold me-2">{pinnedMessages[0].sender.name}:</small>
                        <small className="text-truncate text-light">{pinnedMessages[0].isDeleted ? 'This message was deleted' : pinnedMessages[0].text}</small>
                        {pinnedMessages.length > 1 && <span className="ms-2 badge bg-accent align-self-center">+{pinnedMessages.length - 1}</span>}
                    </div>
                </div>
            )}

            {/* Messages Area */}
            <div className="flex-grow-1 overflow-auto p-3 p-md-4 scrollbar-thin" style={{ background: 'var(--bg-primary)' }}>
                {loading ? (
                    <div className="text-center mt-5">
                        <div className="spinner-border text-accent" role="status">
                            <span className="visually-hidden">Loading...</span>
                        </div>
                    </div>
                ) : (
                    <div className="d-flex flex-column gap-3">
                        {messages.map((m) => {
                            const isSender = m.sender._id === user._id;
                            return (
                                <div key={m._id} className={`d-flex ${isSender ? 'justify-content-end' : 'justify-content-start'}`}>
                                    {!isSender && selectedChat.isGroupChat && (
                                        <img src={m.sender.avatar} title={m.sender.name} className="rounded-circle me-2 align-self-end mt-4 mb-1" width="28" height="28" alt="" />
                                    )}
                                    <div className={`position-relative px-3 py-2 d-flex flex-column ${isSender ? 'bg-accent bg-opacity-10 border border-accent border-opacity-25 text-light align-items-end rounded-start rounded-top-end' : 'bg-card border border-secondary border-opacity-50 text-light rounded-end rounded-top-start align-items-start'}`} style={{ maxWidth: '85%', background: isSender ? 'rgba(6, 182, 212, 0.15)' : 'var(--bg-card)', borderRadius: '14px', borderBottomRightRadius: isSender ? '0' : '14px', borderBottomLeftRadius: isSender ? '14px' : '0' }}>

                                        {/* Message Header (Group Chat) */}
                                        {!isSender && selectedChat.isGroupChat && (
                                            <span className="text-xs text-muted-dark fw-bold mb-1" style={{ color: 'var(--accent-primary)' }}>{m.sender.name}</span>
                                        )}

                                        {/* Message Text */}
                                        <div className="text-break" style={{ fontSize: '0.95rem', fontWeight: 400 }}>
                                            {m.isDeleted ? (
                                                <span className="fst-italic opacity-50"><i className="bi bi-ban me-1"></i>This message was deleted</span>
                                            ) : (
                                                m.text
                                            )}
                                        </div>

                                        {/* Timestamp and Meta */}
                                        <div className="d-flex align-items-center mt-1 gap-2 text-muted-dark" style={{ fontSize: '0.65rem' }}>
                                            {m.isPinned && <i className="bi bi-pin-fill text-warning"></i>}
                                            <span>{new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                            {isSender && (
                                                <i className={`bi ms-1 ${m.status === 'seen' ? 'bi-check2-all text-accent' : m.status === 'delivered' ? 'bi-check2-all text-muted' : 'bi-check2 text-muted'}`}></i>
                                            )}
                                        </div>

                                        {/* Message Actions Menu (Hover) */}
                                        {!m.isDeleted && (
                                            <div className="dropdown position-absolute" style={{ top: '-10px', right: isSender ? 'auto' : '-30px', left: isSender ? '-30px' : 'auto' }}>
                                                <button className="btn btn-sm btn-link text-muted-dark p-0 opacity-75 message-actions-btn" data-bs-toggle="dropdown">
                                                    <i className="bi bi-three-dots-vertical"></i>
                                                </button>
                                                <ul className="dropdown-menu dropdown-menu-dark shadow border border-secondary rounded-3 text-sm py-1" style={{ minWidth: '120px' }}>
                                                    <li><button className="dropdown-item py-1 px-3 d-flex align-items-center gap-2 text-warning" onClick={() => pinMessage(m._id)}><i className="bi bi-pin"></i> {m.isPinned ? 'Unpin' : 'Pin'}</button></li>
                                                    {isSender && (
                                                        <li><button className="dropdown-item py-1 px-3 d-flex align-items-center gap-2 text-danger" onClick={() => deleteMessage(m._id)}><i className="bi bi-trash"></i> Delete</button></li>
                                                    )}
                                                </ul>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}

                        {istyping ? (
                            <div className="d-flex justify-content-start align-items-center text-muted-dark">
                                <div className="bg-card px-3 py-2 rounded-pill border border-secondary border-opacity-50">
                                    <span className="spinner-grow spinner-grow-sm me-1 text-accent opacity-75" style={{ animationDuration: '1.2s' }}></span>
                                    <span className="spinner-grow spinner-grow-sm me-1 text-accent opacity-75 d-inline" style={{ animationDuration: '1.2s', animationDelay: '0.2s' }}></span>
                                    <span className="spinner-grow spinner-grow-sm text-accent opacity-75 d-inline" style={{ animationDuration: '1.2s', animationDelay: '0.4s' }}></span>
                                </div>
                            </div>
                        ) : null}

                        <div ref={messagesEndRef} />
                    </div>
                )}
            </div>

            {/* Input Area */}
            <ChatInput
                selectedChat={selectedChat}
                socket={socket}
                setMessages={setMessages}
                messages={messages}
            />
        </div>
    );
};

export default ChatBox;
