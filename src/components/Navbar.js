import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

const Navbar = () => {
    const navigate = useNavigate();
    const email = localStorage.getItem('email');

    const handleLogout = () => {
        localStorage.clear();
        navigate('/login');
    };

    return (
        <nav style={styles.nav}>
            <div style={styles.logo} onClick={() => navigate('/browse')}>
                📱 PlanPortal
            </div>
            <div style={styles.links}>
                {email ? (
                    <>
                        <span style={styles.welcome}>Welcome, {email}</span>
                        
                        <Link to="/browse" style={styles.link}>Browse Plans</Link>
                        <Link to="/history" style={styles.link}>History</Link>
                        <Link to="/profile" style={styles.link}>Profile</Link>
                        
                        {/* ✅ AI Assistant Link properly integrated */}
                        <Link to="/ai-chat" style={styles.link}>AI Assistant</Link>
                        
                        <button onClick={handleLogout} style={styles.logoutBtn}>Logout</button>
                    </>
                ) : (
                    <Link to="/login" style={styles.link}>Login</Link>
                )}
            </div>
        </nav>
    );
};

const styles = {
    nav: { 
        display: 'flex', 
        justifyContent: 'space-between', 
        padding: '15px 30px', 
        background: '#222', 
        color: '#fff', 
        alignItems: 'center',
        boxShadow: '0 2px 10px rgba(0,0,0,0.3)',
        flexWrap: 'wrap'
    },
    logo: { fontSize: '22px', fontWeight: 'bold', cursor: 'pointer', letterSpacing: '1px' },
    links: { display: 'flex', gap: '20px', alignItems: 'center' },
    link: { 
        color: '#fff', 
        textDecoration: 'none', 
        fontSize: '15px',
        fontWeight: '500',
        padding: '5px 8px',
        borderRadius: '4px',
        transition: '0.3s'
    },
    welcome: { 
        fontSize: '14px', 
        color: '#ffc107', 
        marginRight: '10px',
        fontStyle: 'italic',
        fontWeight: 'bold'
    },
    logoutBtn: { 
        background: '#dc3545', 
        color: 'white', 
        border: 'none', 
        padding: '8px 15px', 
        borderRadius: '5px', 
        cursor: 'pointer',
        fontWeight: 'bold',
        marginLeft: '10px'
    }
};

export default Navbar;