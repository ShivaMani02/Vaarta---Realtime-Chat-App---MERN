import React, { useState, useEffect } from 'react';
import { useChat } from '../context/ChatContext';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';
import StatusFeed from './StatusFeed';

const Sidebar = () => {
    const [search, setSearch] = useState('');
    const [searchResult, setSearchResult] = useState([]);
    const [loadingSearch, setLoadingSearch] = useState(false);

    const { chats, setChats, selectedChat, setSelectedChat } = useChat();
    const { user } = useAuth();

    const fetchChats = async () => {
        try {
            const { data } = await api.get('/chat');
            setChats(data);
        } catch (error) {
            toast.error('Failed to load chats');
        }
    };

    useEffect(() => {
        if (user) fetchChats();
    }, [user]);

    const handleSearch = async (query) => {
        setSearch(query);
        if (!query) {
            setSearchResult([]);
            return;
        }

        try {
            setLoadingSearch(true);
            const { data } = await api.get(`/users?search=${query}`);
            setSearchResult(data);
            setLoadingSearch(false);
        } catch (error) {
            toast.error('Search failed');
            setLoadingSearch(false);
        }
    };

    const accessChat = async (userId) => {
        try {
            const { data } = await api.post('/chat', { userId });

            // Filter out duplicate if it already exists in the list
            if (!chats.find((c) => c._id === data._id)) setChats([data, ...chats]);
            setSelectedChat(data);

            setSearch('');
            setSearchResult([]);
        } catch (error) {
            toast.error('Error fetching chat');
        }
    };

    const getChatName = (chat) => {
        if (chat.isGroupChat) return chat.name;
        const receiver = chat.participants.find(p => p._id !== user._id);
        return receiver ? receiver.name : 'Unknown';
    };

    const getChatAvatar = (chat) => {
        if (chat.isGroupChat) return 'https://api.dicebear.com/7.x/identicon/svg?seed=' + chat.name;
        const receiver = chat.participants.find(p => p._id !== user._id);
        return receiver ? receiver.avatar : 'https://api.dicebear.com/7.x/identicon/svg?seed=fallback';
    };

    return (
        <div className="d-flex flex-column h-100" style={{ borderRight: '1px solid var(--border-color)', background: 'var(--bg-secondary)' }}>
            {/* Search Header */}
            <div className="p-3" style={{ borderBottom: '1px solid var(--border-color)' }}>
                <h6 className="mb-3 d-flex justify-content-between align-items-center" style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
                    Messages
                </h6>
                <div className="position-relative">
                    <i className="bi bi-search position-absolute top-50 translate-middle-y ms-3 text-muted-dark"></i>
                    <input
                        type="text"
                        className="form-control rounded-pill ps-5 bg-card"
                        placeholder="Search users..."
                        value={search}
                        onChange={(e) => handleSearch(e.target.value)}
                        style={{ fontSize: '0.9rem', backgroundColor: 'var(--bg-card)' }}
                    />
                </div>
            </div>

            {/* Statuses Horizontal Scroll */}
            <div className="p-0 border-bottom border-secondary border-opacity-25" style={{ minHeight: '100px', flexShrink: 0 }}>
                <StatusFeed />
            </div>

            <div className="flex-grow-1 overflow-auto p-2 scrollbar-thin">
                {searchResult?.length > 0 ? (
                    <div>
                        <h6 className="px-2 text-muted-dark text-xs text-uppercase mt-2 mb-2">Search Results</h6>
                        {searchResult.map((resUser) => (
                            <div
                                key={resUser._id}
                                onClick={() => accessChat(resUser._id)}
                                className="d-flex align-items-center gap-3 p-2 mb-1 rounded cursor-pointer user-select-none"
                                style={{ cursor: 'pointer', transition: 'background 0.2s', ':hover': { background: 'var(--bg-card)' } }}
                                onMouseOver={(e) => e.currentTarget.style.background = 'var(--bg-card)'}
                                onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
                            >
                                <img src={resUser.avatar} className="rounded-circle" width="40" height="40" alt="avatar" />
                                <div className="flex-grow-1 overflow-hidden">
                                    <h6 className="mb-0 text-truncate text-sm text-light">{resUser.name}</h6>
                                    <p className="mb-0 text-truncate text-xs text-muted-dark">{resUser.email}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div>
                        <h6 className="px-2 text-muted-dark text-xs text-uppercase mt-2 mb-2">Recent Chats</h6>
                        {chats.map((chat) => (
                            <div
                                key={chat._id}
                                onClick={() => setSelectedChat(chat)}
                                className={`d-flex align-items-center gap-3 p-2 mb-1 rounded cursor-pointer user-select-none ${selectedChat?._id === chat._id ? 'bg-card border border-secondary border-opacity-25' : ''}`}
                                style={{
                                    cursor: 'pointer',
                                    background: selectedChat?._id === chat._id ? 'var(--bg-card)' : 'transparent',
                                    transition: 'background 0.2s'
                                }}
                                onMouseOver={(e) => { if (selectedChat?._id !== chat._id) e.currentTarget.style.background = 'rgba(255,255,255,0.03)' }}
                                onMouseOut={(e) => { if (selectedChat?._id !== chat._id) e.currentTarget.style.background = 'transparent' }}
                            >
                                <img src={getChatAvatar(chat)} className="rounded-circle" width="45" height="45" alt="avatar" />
                                <div className="flex-grow-1 overflow-hidden">
                                    <div className="d-flex justify-content-between align-items-center">
                                        <h6 className="mb-0 text-truncate text-sm text-light fw-semibold">{getChatName(chat)}</h6>
                                        <small className="text-muted-dark text-xs">
                                            {chat.lastMessage && new Date(chat.lastMessage.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </small>
                                    </div>
                                    <p className="mb-0 text-truncate text-xs text-muted-dark">
                                        {chat.lastMessage ? (
                                            chat.lastMessage.text
                                        ) : (
                                            <span className="fst-italic text-opacity-50">Say hi 👋</span>
                                        )}
                                    </p>
                                </div>
                            </div>
                        ))}
                        {chats.length === 0 && !loadingSearch && (
                            <div className="text-center p-4 mt-4">
                                <i className="bi bi-chat-square-text text-muted-dark fs-1 mb-2 d-block"></i>
                                <p className="text-muted-dark small">No chats yet. Search for a user to start chatting.</p>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Sidebar;
