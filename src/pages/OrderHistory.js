import React, { useEffect, useState } from 'react';
import { orderService } from '../services/api';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

const OrderHistory = () => {
    const [orders, setOrders] = useState([]);
    const [filteredOrders, setFilteredOrders] = useState([]);
    const [statusFilter, setStatusFilter] = useState('ALL');
    const [loading, setLoading] = useState(true);
    
    const navigate = useNavigate();
    const email = localStorage.getItem('email');

    // 🔹 Current System Date: Jan 13, 2026
    const today = new Date(); 

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const res = await orderService.getOrders(email);
                // Ensure we sort by ID or Date descending so the newest recharge is at the top
                const sortedData = (res.data || []).sort((a, b) => b.id - a.id);
                setOrders(sortedData);
                setFilteredOrders(sortedData);
            } catch (err) {
                toast.error("Failed to load history from database");
            } finally {
                setLoading(false);
            }
        };
        if (email) fetchHistory();
    }, [email]);

    useEffect(() => {
        if (statusFilter === 'ALL') {
            setFilteredOrders(orders);
        } else {
            setFilteredOrders(orders.filter(order => order.status === statusFilter));
        }
    }, [statusFilter, orders]);

    // 🔹 HELPER: Calculate dynamic status based on your DB columns
    const getDetailedStatus = (transactionDate, validityDays, status) => {
        const start = new Date(transactionDate);
        const validity = validityDays || 28; // Default to 28 if null in DB
        const expiry = new Date(transactionDate);
        expiry.setDate(start.getDate() + validity);

        const isExpired = today > expiry;
        const isActive = today >= start && today <= expiry && status === 'SUCCESS';

        return {
            from: start.toLocaleDateString('en-IN'),
            to: expiry.toLocaleDateString('en-IN'),
            isExpired,
            isActive
        };
    };

    // 🔹 Find the most recent SUCCESSFUL and NON-EXPIRED plan
    const activeOrder = orders.find(o => {
        const d = getDetailedStatus(o.transactionDate, o.validityDays, o.status);
        return d.isActive;
    });

    // 🔹 Dynamic Data Usage based on Plan Name
    const getDataStats = (planName) => {
        if (!planName) return { total: 0, remaining: 0, usedPercentage: 0 };
        
        // Define totals based on your DB plan_name
        let total = 1.5;
        if (planName.includes('Elite')) total = 5.0;
        if (planName.includes('Warrior')) total = 2.5;

        const remaining = (total * 0.75).toFixed(1); // Simulated 75% remaining
        const usedPercentage = (remaining / total) * 100;
        
        return { total, remaining, usedPercentage };
    };

    const stats = getDataStats(activeOrder?.planName);

    if (loading) return <div style={styles.loader}>Connecting to Database...</div>;

    return (
        <div style={styles.container}>
            
            {/* --- ACTIVE PLAN CARD (Dynamic) --- */}
            {activeOrder ? (
                <div style={styles.activeCard}>
                    <div style={{ flex: 1 }}>
                        <h4 style={styles.cardLabel}>CURRENT ACTIVE PLAN</h4>
                        <h2 style={styles.cardPlanName}>{activeOrder.planName}</h2>
                        <p style={styles.cardValidity}>
                            Valid Until: {getDetailedStatus(activeOrder.transactionDate, activeOrder.validityDays).to}
                        </p>
                    </div>
                    <div style={styles.dataWrapper}>
                        <div style={styles.dataTextRow}>
                            <span>Data Remaining</span>
                            <span>{stats.remaining} GB / {stats.total} GB</span>
                        </div>
                        <div style={styles.progressBarBg}>
                            <div style={{...styles.progressBarFill, width: `${stats.usedPercentage}%`}}></div>
                        </div>
                        <button onClick={() => navigate('/browse')} style={styles.renewBtn}>Renew / Upgrade</button>
                    </div>
                </div>
            ) : (
                <div style={styles.noPlan}>No active plan found. Please recharge to continue services.</div>
            )}

            <div style={styles.tableHeader}>
                <h2 style={{ margin: 0 }}>📜 Transaction History</h2>
                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={styles.dropdown}>
                    <option value="ALL">All Transactions</option>
                    <option value="SUCCESS">Success</option>
                    <option value="PENDING">Pending/Failed</option>
                </select>
            </div>
            
            <div style={styles.tableContainer}>
                <table style={styles.table}>
                    <thead>
                        <tr style={styles.headerRow}>
                            <th style={styles.th}>Date</th>
                            <th style={styles.th}>Plan</th>
                            <th style={styles.th}>Method</th>
                            <th style={styles.th}>Amount</th>
                            <th style={styles.th}>Payment Status</th>
                            <th style={styles.th}>Plan Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredOrders.map((order) => {
                            const detail = getDetailedStatus(order.transactionDate, order.validityDays, order.status);
                            
                            let statusText = "ACTIVE";
                            let badgeBg = "#28a745"; 

                            if (detail.isExpired) {
                                statusText = "EXPIRED";
                                badgeBg = "#6c757d"; 
                            } else if (order.status !== 'SUCCESS') {
                                statusText = "INVALID";
                                badgeBg = "#dc3545"; 
                            }

                            return (
                                <tr key={order.id} style={styles.tableRow}>
                                    <td style={styles.td}>{new Date(order.transactionDate).toLocaleDateString()}</td>
                                    <td style={styles.td}>
                                        <strong>{order.planName}</strong>
                                        <div style={styles.dateRangeText}>{detail.from} — {detail.to}</div>
                                    </td>
                                    <td style={styles.td}>{order.payment_method}</td>
                                    <td style={styles.td}>₹{order.amount}</td>
                                    <td style={styles.td}>
                                        <span style={{ fontWeight: 'bold', color: order.status === 'SUCCESS' ? '#27ae60' : '#dc3545' }}>
                                            {order.status}
                                        </span>
                                    </td>
                                    <td style={styles.td}>
                                        <span style={{ ...styles.badge, backgroundColor: badgeBg }}>
                                            {statusText}
                                        </span>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

const styles = {
    container: { padding: '30px', maxWidth: '1150px', margin: '0 auto', fontFamily: 'Arial' },
    activeCard: { background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)', color: 'white', padding: '25px', borderRadius: '15px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', flexWrap: 'wrap', gap: '20px' },
    cardLabel: { margin: 0, opacity: 0.7, fontSize: '11px', letterSpacing: '1px' },
    cardPlanName: { margin: '5px 0', fontSize: '26px' },
    cardValidity: { margin: 0, fontSize: '13px', opacity: 0.9 },
    dataWrapper: { minWidth: '280px', background: 'rgba(255, 255, 255, 0.1)', padding: '15px', borderRadius: '10px' },
    dataTextRow: { display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '8px' },
    progressBarBg: { height: '8px', background: 'rgba(255,255,255,0.2)', borderRadius: '10px', overflow: 'hidden', marginBottom: '15px' },
    progressBarFill: { height: '100%', background: '#00ff00', transition: 'width 0.5s ease-in-out' },
    renewBtn: { width: '100%', background: '#ffc107', border: 'none', padding: '10px', borderRadius: '5px', fontWeight: 'bold', cursor: 'pointer' },
    tableHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' },
    dropdown: { padding: '8px', borderRadius: '5px', border: '1px solid #ddd', outline: 'none' },
    tableContainer: { background: 'white', borderRadius: '10px', boxShadow: '0 4px 10px rgba(0,0,0,0.05)', overflow: 'hidden' },
    table: { width: '100%', borderCollapse: 'collapse' },
    headerRow: { backgroundColor: '#2c3e50', color: 'white' },
    th: { padding: '15px', textAlign: 'left', fontWeight: '500' },
    td: { padding: '15px', borderBottom: '1px solid #f1f1f1' },
    dateRangeText: { fontSize: '11px', color: '#999', marginTop: '4px' },
    badge: { padding: '5px 12px', borderRadius: '20px', fontSize: '10px', fontWeight: 'bold', color: 'white', display: 'inline-block', minWidth: '75px', textAlign: 'center' },
    loader: { textAlign: 'center', marginTop: '100px', fontSize: '18px', color: '#666' },
    noPlan: { padding: '40px', textAlign: 'center', background: '#f8f9fa', borderRadius: '15px', color: '#777', border: '2px dashed #ddd', marginBottom: '30px' }
};

export default OrderHistory;