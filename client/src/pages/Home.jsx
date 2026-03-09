import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Home = () => {
    const { user } = useAuth();

    return (
        <div className="vh-100 overflow-auto" style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)' }}>
            {/* Navbar */}
            <nav className="navbar navbar-expand-lg px-4 py-3 border-bottom border-dark" style={{ background: 'rgba(9, 9, 11, 0.8)', backdropFilter: 'blur(10px)', position: 'sticky', top: 0, zIndex: 1000 }}>
                <div className="container-fluid">
                    <Link className="navbar-brand d-flex align-items-center gap-2 fw-bold text-accent fs-4" to="/" onClick={(e) => e.preventDefault()}>
                        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
                        Vaarta
                    </Link>
                    <div className="d-flex gap-3">
                        {user ? (
                            <Link to="/chat" className="btn btn-primary rounded-pill px-4">Go to Chat</Link>
                        ) : (
                            <>
                                <Link to="/auth" className="btn btn-link text-decoration-none text-light px-3 d-none d-sm-block">Login</Link>
                                <Link to="/auth" className="btn btn-primary rounded-pill px-4 shadow-sm">Get Started</Link>
                            </>
                        )}
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="py-5 mt-5">
                <div className="container text-center py-5">
                    <h1 className="display-2 fw-bold mb-4 animation-fade-in" style={{ letterSpacing: '-2px' }}>
                        Modern messaging for <br /><span className="text-accent">everyone, everywhere.</span>
                    </h1>
                    <p className="lead text-muted-dark mb-5 mx-auto" style={{ maxWidth: '600px' }}>
                        Vaarta brings you a fast, reliable, and premium chat experience.
                        Connect instantly with friends, family, or colleagues in a beautiful dark interface.
                    </p>
                    <div className="d-flex justify-content-center gap-3 mb-5">
                        <Link to={user ? "/chat" : "/auth"} className="btn btn-primary btn-lg rounded-pill px-5 py-3 shadow-glow">
                            {user ? "Back to Chat" : "Create My Account"}
                        </Link>
                    </div>

                    <div className="mt-5 pt-5 animation-slide-in px-2 px-md-0">
                        <div className="position-relative mx-auto" style={{ maxWidth: '900px' }}>
                            <div className="position-absolute top-50 start-50 translate-middle w-100 h-100" style={{
                                background: 'radial-gradient(circle, rgba(6, 182, 212, 0.1) 0%, transparent 70%)',
                                filter: 'blur(80px)',
                                zIndex: -1
                            }}></div>

                            <div className="rounded-4 border border-dark shadow-2xl overflow-hidden bg-black" style={{ aspectRatio: '16/9' }}>
                                <div className="d-flex align-items-center gap-2 p-3 border-bottom border-dark bg-black">
                                    <div className="rounded-circle bg-danger opacity-75" style={{ width: '10px', height: '10px' }}></div>
                                    <div className="rounded-circle bg-warning opacity-75" style={{ width: '10px', height: '10px' }}></div>
                                    <div className="rounded-circle bg-success opacity-75" style={{ width: '10px', height: '10px' }}></div>
                                    <div className="ms-2 px-3 py-1 rounded-pill bg-dark text-xs text-muted-dark border border-dark d-none d-sm-block">vaarta.chat/dashboard</div>
                                </div>
                                <div className="d-flex h-100">
                                    <div className="border-end border-dark p-3 d-none d-md-block" style={{ width: '200px', background: '#09090b' }}>
                                        <div className="bg-dark rounded mb-3 p-2 border border-dark opacity-50 w-75"></div>
                                        <div className="bg-dark rounded mb-2 p-3 border border-dark opacity-10"></div>
                                        <div className="bg-dark rounded mb-2 p-3 border border-dark opacity-25"></div>
                                        <div className="bg-accent bg-opacity-10 rounded mb-2 p-3 border border-accent border-opacity-25"></div>
                                        <div className="mt-auto bg-dark rounded p-2 opacity-50 text-xs text-center border border-dark">v1.2.0</div>
                                    </div>
                                    <div className="flex-grow-1 p-4 d-flex flex-column gap-3" style={{ background: '#000' }}>
                                        <div className="d-flex gap-2">
                                            <div className="bg-dark rounded-circle" style={{ width: '32px', height: '32px', opacity: 0.5 }}></div>
                                            <div className="bg-dark rounded-4 p-3 border border-dark text-start d-flex flex-column gap-2" style={{ width: '70%', opacity: 0.8 }}>
                                                <div className="bg-light opacity-10 rounded" style={{ height: '8px', width: '40%' }}></div>
                                                <div className="bg-light opacity-10 rounded" style={{ height: '8px', width: '90%' }}></div>
                                            </div>
                                        </div>
                                        <div className="d-flex gap-2 justify-content-end">
                                            <div className="bg-accent bg-opacity-20 rounded-4 p-3 border border-accent border-opacity-10 text-end d-flex flex-column align-items-end gap-2" style={{ width: '60%' }}>
                                                <div className="bg-accent opacity-25 rounded" style={{ height: '8px', width: '50%' }}></div>
                                                <div className="bg-accent opacity-25 rounded" style={{ height: '8px', width: '85%' }}></div>
                                            </div>
                                            <div className="bg-accent rounded-circle" style={{ width: '32px', height: '32px', opacity: 0.3 }}></div>
                                        </div>
                                        <div className="d-flex gap-2">
                                            <div className="bg-dark rounded-circle" style={{ width: '32px', height: '32px', opacity: 0.5 }}></div>
                                            <div className="bg-dark rounded-4 p-3 border border-dark text-start d-flex flex-column gap-2" style={{ width: '50%', opacity: 0.8 }}>
                                                <div className="bg-light opacity-10 rounded" style={{ height: '8px', width: '75%' }}></div>
                                            </div>
                                        </div>
                                        <div className="mt-auto bg-dark bg-opacity-20 rounded-pill p-3 border border-dark d-flex gap-3 align-items-center opacity-75">
                                            <div className="bg-dark rounded-circle" style={{ width: '24px', height: '24px' }}></div>
                                            <div className="text-muted-dark small" style={{ fontSize: '12px' }}>Type your message...</div>
                                            <div className="ms-auto bg-accent rounded-circle d-flex align-items-center justify-content-center" style={{ width: '28px', height: '28px' }}>
                                                <i className="bi bi-send-fill text-white" style={{ fontSize: '12px' }}></i>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section className="py-5 bg-black">
                <div className="container py-5">
                    <div className="row g-4 h-100 align-items-stretch">
                        <div className="col-md-4">
                            <div className="p-4 rounded-4 border border-dark h-100 transition hover-bg-card bg-card bg-opacity-10 d-flex flex-column">
                                <i className="bi bi-lightning-charge-fill text-accent fs-1 mb-3 d-block"></i>
                                <h4 className="fw-bold">Instant Sync</h4>
                                <p className="text-muted-dark small mb-0">Experience zero-lag communication with high-performance real-time synchronization across all your active sessions.</p>
                            </div>
                        </div>
                        <div className="col-md-4">
                            <div className="p-4 rounded-4 border border-dark h-100 transition hover-bg-card bg-card bg-opacity-10 d-flex flex-column">
                                <i className="bi bi-shield-lock-fill text-accent fs-1 mb-3 d-block"></i>
                                <h4 className="fw-bold">Verified Access</h4>
                                <p className="text-muted-dark small mb-0">Your identity matters. We use secure email verification and multi-identifier login to keep your workspace protected.</p>
                            </div>
                        </div>
                        <div className="col-md-4">
                            <div className="p-4 rounded-4 border border-dark h-100 transition hover-bg-card bg-card bg-opacity-10 d-flex flex-column">
                                <i className="bi bi-broadcast text-accent fs-1 mb-3 d-block"></i>
                                <h4 className="fw-bold">Personal Stories</h4>
                                <p className="text-muted-dark small mb-0">Share your mood or status through our micro-broadcast system. Updates expire naturally after 24 hours.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="py-5 border-top border-dark mt-5">
                <div className="container text-center">
                    <p className="text-muted-dark small mb-0">&copy; 2024 Vaarta Messaging Platform. All rights reserved.</p>
                    <div className="d-flex justify-content-center gap-4 mt-3">
                        <a href="#" className="text-muted-dark text-decoration-none small hover-text-light">Privacy</a>
                        <a href="#" className="text-muted-dark text-decoration-none small hover-text-light">Terms</a>
                        <a href="#" className="text-muted-dark text-decoration-none small hover-text-light">Contact</a>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default Home;
