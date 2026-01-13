import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const Profile = () => {
    const navigate = useNavigate();
    
    // 1. Manage UI States
    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(false);
    const [userData, setUserData] = useState({
        username: localStorage.getItem('username') || "",
        email: localStorage.getItem('email') || "",
        phoneNumber: localStorage.getItem('phone') || ""
    });

    // 2. Fetch latest profile data from DB on load
    useEffect(() => {
        const fetchProfile = async () => {
            const email = localStorage.getItem('email');
            if (!email) return;
            try {
                const res = await axios.get(`http://localhost:9000/api/users/${email}`);
                if (res.data) {
                    setUserData({
                        username: res.data.username,
                        email: res.data.email,
                        phoneNumber: res.data.phoneNumber || res.data.phone
                    });
                }
            } catch (err) {
                console.error("Could not sync profile with database.");
            }
        };
        fetchProfile();
    }, []);

    // 3. Handle Profile Update
    const handleUpdate = async () => {
        setLoading(true);
        try {
            // Sending updated data to Backend
            await axios.put(`http://localhost:9000/api/users/update`, userData);
            
            // Update LocalStorage so the Navbar reflects changes immediately
            localStorage.setItem('username', userData.username);
            localStorage.setItem('phone', userData.phoneNumber);
            
            // This custom event tells the Navbar to refresh the name without a page reload
            window.dispatchEvent(new Event("storage"));
            
            alert("Profile Updated Successfully!");
            setIsEditing(false);
        } catch (err) {
            alert("Error updating profile. Check if the server is running.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={styles.container}>
            <div style={styles.card}>
                {/* Visual Avatar using first letter of name */}
                <div style={styles.avatar}>
                    {userData.username ? userData.username.charAt(0).toUpperCase() : "?"}
                </div>
                
                <h2>{isEditing ? "Edit Profile" : "User Profile"}</h2>
                <hr style={styles.hr} />

                <div style={styles.infoGroup}>
                    <label style={styles.label}>Username:</label>
                    {isEditing ? (
                        <input 
                            style={styles.input} 
                            value={userData.username} 
                            onChange={(e) => setUserData({...userData, username: e.target.value})} 
                        />
                    ) : (
                        <p style={styles.text}>{userData.username || "Set your name"}</p>
                    )}

                    <label style={styles.label}>Email (Permanent):</label>
                    <p style={styles.text}>{userData.email}</p>

                    <label style={styles.label}>Mobile Number:</label>
                    {isEditing ? (
                        <input 
                            style={styles.input} 
                            value={userData.phoneNumber} 
                            onChange={(e) => setUserData({...userData, phoneNumber: e.target.value})} 
                        />
                    ) : (
                        <p style={styles.text}>{userData.phoneNumber || "No number set"}</p>
                    )}
                </div>

                <div style={styles.btnGroup}>
                    {isEditing ? (
                        <>
                            <button 
                                onClick={handleUpdate} 
                                style={styles.saveBtn} 
                                disabled={loading}
                            >
                                {loading ? "Saving..." : "Save Changes"}
                            </button>
                            <button onClick={() => setIsEditing(false)} style={styles.cancelBtn}>
                                Cancel
                            </button>
                        </>
                    ) : (
                        <>
                            <button onClick={() => setIsEditing(true)} style={styles.editBtn}>
                                Edit Profile
                            </button>
                            {/* Changed to /browse to go back to the plans dashboard */}
                            <button onClick={() => navigate('/browse')} style={styles.backBtn}>
                                Back to Plans
                            </button>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

const styles = {
    container: { display: 'flex', justifyContent: 'center', padding: '50px', backgroundColor: '#f4f7f6', minHeight: '85vh' },
    card: { backgroundColor: '#fff', padding: '30px', borderRadius: '15px', boxShadow: '0 8px 30px rgba(0,0,0,0.08)', width: '100%', maxWidth: '400px', textAlign: 'center' },
    avatar: { width: '80px', height: '80px', backgroundColor: '#007bff', color: 'white', borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '32px', margin: '0 auto 15px', fontWeight: 'bold', boxShadow: '0 4px 10px rgba(0,123,255,0.3)' },
    hr: { border: '0', borderTop: '1px solid #eee', margin: '20px 0' },
    infoGroup: { textAlign: 'left', marginBottom: '20px' },
    label: { fontSize: '12px', color: '#888', fontWeight: 'bold', display: 'block', marginTop: '15px', textTransform: 'uppercase' },
    text: { fontSize: '18px', margin: '5px 0', color: '#333', paddingBottom: '5px' },
    input: { width: '100%', padding: '10px', marginTop: '5px', borderRadius: '8px', border: '1px solid #ddd', fontSize: '16px', boxSizing: 'border-box' },
    btnGroup: { display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '25px' },
    saveBtn: { padding: '12px', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '16px', fontWeight: '600' },
    editBtn: { padding: '12px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '16px', fontWeight: '600' },
    cancelBtn: { padding: '12px', backgroundColor: '#6c757d', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' },
    backBtn: { padding: '12px', backgroundColor: '#f8f9fa', color: '#555', border: '1px solid #ddd', borderRadius: '8px', cursor: 'pointer' }
};

export default Profile;