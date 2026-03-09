import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import ChatBox from '../components/ChatBox';

const Chat = () => {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const toggleMobileMenu = () => {
        setMobileMenuOpen(!mobileMenuOpen);
    };

    return (
        <div className="app-container flex-column h-100">
            <Navbar toggleMobileMenu={toggleMobileMenu} />

            <div className="d-flex flex-grow-1 overflow-hidden" style={{ position: 'relative' }}>
                {/* Sidebar wrapper for responsiveness */}
                <div
                    className={`h-100 flex-shrink-0 ${mobileMenuOpen ? 'position-absolute w-100' : 'd-none d-md-block'}`}
                    style={{ width: '320px', zIndex: 10, background: 'var(--bg-secondary)', borderRight: '1px solid var(--border-color)' }}
                >
                    <Sidebar />
                </div>

                {/* Main Chat Area */}
                <div className="flex-grow-1 h-100 d-flex flex-column" style={{ background: 'var(--bg-primary)' }}>
                    <ChatBox />
                </div>
            </div>
        </div>
    );
};

export default Chat;
