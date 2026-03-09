import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useChat } from '../context/ChatContext';

const Navbar = ({ toggleMobileMenu }) => {
    const { user, logout } = useAuth();
    const { notifications, setNotifications, setSelectedChat } = useChat();

    return (
        <nav className="navbar px-3" style={{ background: 'var(--bg-card)', borderBottom: '1px solid var(--border-color)', height: '60px' }}>
            <div className="container-fluid p-0">
                <a className="navbar-brand d-flex align-items-center gap-2" href="#" style={{ color: 'var(--accent-primary)', fontWeight: 600 }}>
                    <button
                        className="btn btn-sm d-md-none me-2 p-1"
                        onClick={toggleMobileMenu}
                        style={{ color: 'var(--text-secondary)' }}
                    >
                        <i className="bi bi-list fs-4"></i>
                    </button>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
                    Vaarta
                </a>

                <div className="d-flex align-items-center gap-3">
                    <div className="dropdown">
                        <button
                            className="btn btn-link p-0 position-relative text-decoration-none"
                            type="button"
                            data-bs-toggle="dropdown"
                            aria-expanded="false"
                            style={{ color: 'var(--text-secondary)' }}
                        >
                            <i className="bi bi-bell-fill fs-5"></i>
                            {notifications.length > 0 && (
                                <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger" style={{ fontSize: '0.6rem' }}>
                                    {notifications.length}
                                </span>
                            )}
                        </button>
                        <ul className="dropdown-menu dropdown-menu-end shadow-sm" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)' }}>
                            {!notifications.length && <li className="dropdown-item text-muted-dark small" style={{ color: 'var(--text-secondary)', background: 'transparent' }}>No new messages</li>}
                            {notifications.map((notif, i) => (
                                <li key={i}>
                                    <a
                                        className="dropdown-item small"
                                        href="#"
                                        style={{ color: 'var(--text-primary)' }}
                                        onClick={(e) => {
                                            e.preventDefault();
                                            if (notif.chat) {
                                                setSelectedChat(notif.chat);
                                                setNotifications(notifications.filter((n) => n !== notif));
                                            }
                                        }}
                                    >
                                        {notif.chat?.isGroupChat ? `New message in ${notif.chat.name}` : `New message from ${notif.sender?.name || 'Someone'}`}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="dropdown">
                        <button
                            className="btn d-flex align-items-center gap-2 p-0 border-0 dropdown-toggle text-decoration-none"
                            type="button"
                            data-bs-toggle="dropdown"
                            aria-expanded="false"
                            style={{ background: 'transparent' }}
                        >
                            <img src={user?.avatar} alt="avatar" className="rounded-circle" width="32" height="32" style={{ border: '1px solid var(--border-color)' }} />
                            <span className="d-none d-sm-inline small" style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{user?.name}</span>
                        </button>
                        <ul className="dropdown-menu dropdown-menu-end shadow-sm" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)' }}>
                            <li><button className="dropdown-item small text-danger" onClick={logout} style={{ background: 'transparent' }}><i className="bi bi-box-arrow-right me-2"></i>Logout</button></li>
                        </ul>
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
