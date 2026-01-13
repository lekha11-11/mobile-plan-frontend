import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const Auth = () => {
    const [view, setView] = useState('login'); // login, register, forgot, reset, otp
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        otp: '',
        phoneNumber: ''
    });
    
    const navigate = useNavigate();
    const API_BASE = "http://localhost:9000/api/users";

    // --- 1. REGISTRATION ---
    const handleRegister = async () => {
        try {
            const res = await axios.post(`${API_BASE}/register`, {
                username: formData.username,
                email: formData.email,
                password: formData.password,
                phoneNumber: formData.phoneNumber
            });
            alert(res.data); 
            setView('login');
        } catch (err) {
            alert(err.response?.data || "Registration failed");
        }
    };

    // --- 2. LOGIN (STEP 1: PASSWORD VERIFICATION) ---
    const handleLoginSubmit = async () => {
        try {
            await axios.post(`${API_BASE}/login`, { 
                email: formData.email, 
                password: formData.password 
            });
            // Request OTP after password is correct
            await axios.post(`${API_BASE}/send-otp`, { email: formData.email });
            
            setView('otp');
            alert("Success! Check terminal for Login OTP");
        } catch (err) {
            alert("Invalid credentials. Please check your email and password.");
        }
    };

    // --- 3. LOGIN (STEP 2: OTP VERIFICATION & REDIRECT) ---
    const handleOtpVerify = async () => {
        try {
            const res = await axios.post(`${API_BASE}/verify-otp`, { 
                email: formData.email, 
                otp: formData.otp 
            });

            // CRITICAL FIXES FOR REDIRECTION:
            // 1. Store 'email' because App.js ProtectedRoute looks for it
            localStorage.setItem('email', formData.email);
            const rawToken = res.data.token.replace("Bearer ", "");
            localStorage.setItem("token", rawToken);
            localStorage.setItem('username', res.data.username || "User");

            alert("Login Successful!");

            // 2. Navigate directly to /browse (NOT '/' which redirects back to login)
            navigate('/browse'); 
            
            // 3. Force reload to update the Navbar state
            window.location.reload(); 
        } catch (err) {
            alert("Invalid OTP. Please try again.");
        }
    };

    // --- 4. FORGOT PASSWORD FLOW ---
    const handleForgotRequest = async () => {
        try {
            const res = await axios.post(`${API_BASE}/forgot-password`, { email: formData.email });
            alert(res.data); 
            setView('reset'); 
        } catch (err) {
            alert(err.response?.data || "Email not found");
        }
    };

    const handleResetPassword = async () => {
        try {
            const res = await axios.post(`${API_BASE}/reset-password`, { 
                email: formData.email, 
                password: formData.password 
            });
            alert(res.data); 
            setView('login');
        } catch (err) {
            alert("Error updating password");
        }
    };

    return (
        <div style={styles.container}>
            <div style={styles.card}>
                {view === 'login' && (
                    <div>
                        <h2 style={styles.title}>Login</h2>
                        <input type="email" placeholder="Email" style={styles.input} onChange={e => setFormData({...formData, email: e.target.value})} />
                        <input type="password" placeholder="Password" style={styles.input} onChange={e => setFormData({...formData, password: e.target.value})} />
                        <button onClick={handleLoginSubmit} style={styles.button}>Verify Password</button>
                        <p style={styles.footerText}>New User? <span onClick={() => setView('register')} style={styles.link}>Register Here</span></p>
                        <p onClick={() => setView('forgot')} style={styles.link}>Forgot Password?</p>
                    </div>
                )}

                {view === 'register' && (
                    <div>
                        <h2 style={styles.title}>Register</h2>
                        <input type="text" placeholder="Username" style={styles.input} onChange={e => setFormData({...formData, username: e.target.value})} />
                        <input type="email" placeholder="Email" style={styles.input} onChange={e => setFormData({...formData, email: e.target.value})} />
                        <input type="password" placeholder="Password" style={styles.input} onChange={e => setFormData({...formData, password: e.target.value})} />
                        <input type="text" placeholder="Phone Number" style={styles.input} onChange={e => setFormData({...formData, phoneNumber: e.target.value})} />
                        <button onClick={handleRegister} style={styles.button}>Register</button>
                        <p onClick={() => setView('login')} style={styles.link}>Back to Login</p>
                    </div>
                )}

                {view === 'forgot' && (
                    <div>
                        <h2 style={styles.title}>Find Account</h2>
                        <input type="email" placeholder="Enter Registered Email" style={styles.input} onChange={e => setFormData({...formData, email: e.target.value})} />
                        <button onClick={handleForgotRequest} style={styles.button}>Check User</button>
                        <p onClick={() => setView('login')} style={styles.link}>Back</p>
                    </div>
                )}

                {view === 'reset' && (
                    <div>
                        <h2 style={styles.title}>New Password</h2>
                        <p style={{fontSize: '14px', marginBottom: '10px'}}>Email: {formData.email}</p>
                        <input type="password" placeholder="Enter New Password" style={styles.input} onChange={e => setFormData({...formData, password: e.target.value})} />
                        <button onClick={handleResetPassword} style={styles.button}>Update Password</button>
                    </div>
                )}

                {view === 'otp' && (
                    <div>
                        <h2 style={styles.title}>Verify OTP</h2>
                        <p style={{fontSize: '14px', marginBottom: '15px'}}>Code sent to: {formData.email}</p>
                        <input type="text" placeholder="Enter 4-Digit Code" style={styles.input} onChange={e => setFormData({...formData, otp: e.target.value})} />
                        <button onClick={handleOtpVerify} style={styles.button}>Login</button>
                        <p onClick={() => setView('login')} style={styles.link}>Use different email</p>
                    </div>
                )}
            </div>
        </div>
    );
};

const styles = {
    container: { display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh', backgroundColor: '#f4f7f6' },
    card: { width: '100%', maxWidth: '400px', padding: '30px', backgroundColor: '#fff', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.1)', textAlign: 'center' },
    title: { marginBottom: '20px', color: '#333' },
    input: { width: '100%', padding: '12px', marginBottom: '15px', borderRadius: '6px', border: '1px solid #ddd', boxSizing: 'border-box' },
    button: { width: '100%', padding: '12px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' },
    link: { color: '#007bff', cursor: 'pointer', fontSize: '14px', marginTop: '10px', display: 'inline-block' },
    footerText: { marginTop: '15px', fontSize: '14px' }
};

export default Auth;