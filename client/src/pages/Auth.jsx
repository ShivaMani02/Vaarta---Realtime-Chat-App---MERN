import React, { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-hot-toast';

const Auth = () => {
    const [isLogin, setIsLogin] = useState(true);
    const [showOtp, setShowOtp] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        mobileNumber: '',
        password: '',
        identifier: '', // Used for login (email or mobile) 
        otp: ''
    });
    const [loading, setLoading] = useState(false);

    const { user, login, register, verifyOtp } = useAuth();
    const navigate = useNavigate();

    if (user) {
        return <Navigate to="/" />;
    }

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleLoginSubmit = async (e) => {
        e.preventDefault();
        if (!formData.identifier || !formData.password) {
            toast.error('Please fill all fields');
            return;
        }
        setLoading(true);
        try {
            await login(formData.identifier, formData.password);
            toast.success('Logged in successfully');
            navigate('/');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    const handleRegisterSubmit = async (e) => {
        e.preventDefault();
        if (!formData.name || !formData.email || !formData.mobileNumber || !formData.password) {
            toast.error('Please fill all fields');
            return;
        }
        setLoading(true);
        try {
            const data = await register(formData.name, formData.email, formData.mobileNumber, formData.password);
            toast.success(data.message || 'OTP sent to your email');
            setShowOtp(true);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    const handleOtpSubmit = async (e) => {
        e.preventDefault();
        if (!formData.otp) {
            toast.error('Please enter the OTP');
            return;
        }
        setLoading(true);
        try {
            await verifyOtp(formData.email, formData.otp);
            toast.success('Email verified successfully');
            navigate('/');
        } catch (error) {
            toast.error(error.response?.data?.message || 'OTP Verification failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <div className="text-center mb-4">
                    <h2 className="mb-1 d-flex align-items-center justify-content-center gap-2" style={{ color: 'var(--accent-primary)' }}>
                        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
                        Vaarta
                    </h2>
                    <p className="text-muted-dark small">Connecting people, simplified.</p>
                </div>

                {showOtp ? (
                    <form className="animation-slide-in" onSubmit={handleOtpSubmit}>
                        <h5 className="text-center mb-3">Verify your Account</h5>
                        <p className="text-center text-muted-dark small mb-4">
                            We've sent a 6-digit verification code to <strong>{formData.email}</strong>
                        </p>
                        <div className="mb-4">
                            <label className="form-label text-muted-dark small">Enter Code</label>
                            <input
                                type="text"
                                className="form-control text-center letter-spacing-lg fw-bold"
                                name="otp"
                                value={formData.otp}
                                onChange={handleChange}
                                placeholder="------"
                                maxLength="6"
                                autoFocus
                            />
                        </div>
                        <button type="submit" className="btn btn-primary w-100 mb-3 d-flex justify-content-center align-items-center" disabled={loading}>
                            {loading && <span className="spinner-border spinner-border-sm me-2"></span>}
                            Complete Verification
                        </button>
                    </form>
                ) : (
                    <form onSubmit={isLogin ? handleLoginSubmit : handleRegisterSubmit} className="animation-fade-in">
                        {!isLogin && (
                            <>
                                <div className="mb-3">
                                    <label className="form-label text-muted-dark small">Full Name</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        placeholder="e.g. John Doe"
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label text-muted-dark small">Email Address</label>
                                    <input
                                        type="email"
                                        className="form-control"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        placeholder="johndoe@example.com"
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label text-muted-dark small">Mobile Number</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        name="mobileNumber"
                                        value={formData.mobileNumber}
                                        onChange={handleChange}
                                        placeholder="+1 (234) 567 8900"
                                    />
                                </div>
                            </>
                        )}

                        {isLogin && (
                            <div className="mb-3">
                                <label className="form-label text-muted-dark small">Email or Mobile Number</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    name="identifier"
                                    value={formData.identifier}
                                    onChange={handleChange}
                                    placeholder="Enter your email or mobile"
                                />
                            </div>
                        )}

                        <div className="mb-4">
                            <label className="form-label text-muted-dark small">Password</label>
                            <input
                                type="password"
                                className="form-control"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                placeholder="••••••••"
                            />
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary w-100 mb-3 d-flex justify-content-center align-items-center"
                            disabled={loading}
                        >
                            {loading && <span className="spinner-border spinner-border-sm me-2"></span>}
                            {isLogin ? 'Sign In' : 'Create Account'}
                        </button>

                        <div className="text-center">
                            <span className="text-muted-dark small">
                                {isLogin ? "New to Vaarta? " : "Already established? "}
                                <a
                                    href="#"
                                    onClick={(e) => {
                                        e.preventDefault();
                                        setIsLogin(!isLogin);
                                        setShowOtp(false);
                                    }}
                                    className="text-accent"
                                    style={{ fontWeight: 500 }}
                                >
                                    {isLogin ? 'Create one here' : 'Log in here'}
                                </a>
                            </span>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
};

export default Auth;
