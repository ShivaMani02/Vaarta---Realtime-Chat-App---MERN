import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const userInfo = JSON.parse(localStorage.getItem('userInfo'));
                if (userInfo) {
                    // Verify token by fetching profile
                    const { data } = await api.get('/users/profile');
                    setUser(data);
                }
            } catch (error) {
                console.log('Not logged in or token expired');
                localStorage.removeItem('userInfo');
            } finally {
                setLoading(false);
            }
        };
        fetchUser();
    }, []);

    const login = async (identifier, password) => {
        const { data } = await api.post('/auth/login', { identifier, password });
        setUser(data);
        localStorage.setItem('userInfo', JSON.stringify(data));
        return data;
    };

    const register = async (name, email, mobileNumber, password) => {
        const { data } = await api.post('/auth/register', { name, email, mobileNumber, password });
        // Returns { message, userId, email }. Don't set user directly since OTP is needed.
        return data;
    };

    const verifyOtp = async (email, otp) => {
        const { data } = await api.post('/auth/verify-otp', { email, otp });
        setUser(data);
        localStorage.setItem('userInfo', JSON.stringify(data));
        return data;
    };

    const logout = async () => {
        await api.post('/auth/logout');
        setUser(null);
        localStorage.removeItem('userInfo');
    };

    return (
        <AuthContext.Provider value={{ user, setUser, loading, login, register, verifyOtp, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
