import React, { useEffect, useState } from 'react';
import axios from 'axios';

const NotificationComponent = ({ userId }) => {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);

    // Function to fetch data from Spring Boot
    const fetchNotifications = async () => {
        try {
            // Pointing to your specific Backend URL and Port
            const response = await axios.get(`http://localhost:9000/api/notifications/user/${userId}`);
            setNotifications(response.data);
            setLoading(false);
        } catch (error) {
            console.error("Error fetching notifications:", error);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchNotifications();
        
        // Optional: Refresh every 30 seconds to match your backend scheduler
        const interval = setInterval(fetchNotifications, 30000);
        return () => clearInterval(interval);
    }, [userId]);

    if (loading) return <p>Loading alerts...</p>;

    return (
        <div style={styles.container}>
            <h2>🔔 Alerts ({notifications.length})</h2>
            {notifications.length === 0 ? (
                <p>No new notifications.</p>
            ) : (
                notifications.map((note) => (
                    <div key={note.id} style={{
                        ...styles.card,
                        backgroundColor: note.isRead ? '#f4f4f4' : '#fff3cd'
                    }}>
                        <div style={styles.header}>
                            <strong>{note.title}</strong>
                            <small>{new Date(note.createdAt).toLocaleDateString()}</small>
                        </div>
                        <p>{note.message}</p>
                    </div>
                ))
            )}
        </div>
    );
};

const styles = {
    container: { padding: '20px', maxWidth: '500px' },
    card: {
        borderLeft: '5px solid #ffc107',
        padding: '15px',
        marginBottom: '10px',
        borderRadius: '4px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
    },
    header: { display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }
};

export default NotificationComponent;