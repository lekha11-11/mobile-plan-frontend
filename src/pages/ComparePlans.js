import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const ComparePlans = () => {
    const [compareList, setCompareList] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        const list = JSON.parse(localStorage.getItem('compareList') || '[]');
        setCompareList(list);
    }, []);

    const removePlan = (id) => {
        const updated = compareList.filter(plan => plan.id !== id);
        localStorage.setItem('compareList', JSON.stringify(updated));
        setCompareList(updated);
    };

    // 🔹 BUY NOW HANDLER
    const handleBuyNow = (plan) => {
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');

        if (!cart.find(p => p.id === plan.id)) {
            localStorage.setItem('cart', JSON.stringify([...cart, plan]));
        }

        navigate('/cart');
    };

    if (compareList.length === 0) {
        return (
            <div style={styles.empty}>
                <h2>No plans to compare</h2>
                <button onClick={() => navigate('/plans')} style={styles.backBtn}>
                    Browse Plans
                </button>
            </div>
        );
    }

    return (
        <div style={styles.container}>
            <h2 style={{ textAlign: 'center', marginBottom: '20px' }}>
                Compare Plans 📊
            </h2>

            <div style={styles.grid}>
                {compareList.map(plan => (
                    <div key={plan.id} style={styles.card}>
                        <h3>{plan.planName}</h3>

                        <p style={styles.price}>₹{plan.price}</p>

                        <p>📶 Data: {plan.dataAmount}</p>
                        <p>📞 Voice: {plan.voiceLimit}</p>
                        <p>✉️ SMS: {plan.smsLimit}</p>
                        <p>⏳ Validity: {plan.validity} Days</p>

                        {plan.promotional && (
                            <p style={styles.promo}>
                                🎯 {plan.promoName} ({plan.promoValue}% OFF)
                            </p>
                        )}

                        {/* 🔹 BUY BUTTON ADDED */}
                        <button 
                            style={styles.buyBtn} 
                            onClick={() => handleBuyNow(plan)}
                        >
                            Buy Now
                        </button>

                        <button 
                            style={styles.removeBtn} 
                            onClick={() => removePlan(plan.id)}
                        >
                            Remove
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
};

const styles = {
    container: {
        padding: '20px',
        maxWidth: '1200px',
        margin: '0 auto',
        fontFamily: 'Arial, sans-serif'
    },
    grid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '20px'
    },
    card: {
        padding: '20px',
        border: '1px solid #eee',
        borderRadius: '16px',
        textAlign: 'center',
        boxShadow: '0 4px 10px rgba(0,0,0,0.05)'
    },
    price: {
        fontSize: '22px',
        fontWeight: 'bold',
        margin: '10px 0'
    },
    promo: {
        color: '#e67e22',
        fontWeight: 'bold',
        margin: '8px 0'
    },
    buyBtn: {
        width: '100%',
        padding: '12px',
        background: '#007bff',
        color: '#fff',
        border: 'none',
        borderRadius: '8px',
        fontWeight: 'bold',
        cursor: 'pointer',
        marginTop: '10px'
    },
    removeBtn: {
        width: '100%',
        padding: '10px',
        background: '#e74c3c',
        color: '#fff',
        border: 'none',
        borderRadius: '8px',
        cursor: 'pointer',
        marginTop: '8px'
    },
    empty: {
        textAlign: 'center',
        marginTop: '80px'
    },
    backBtn: {
        padding: '12px 20px',
        background: '#007bff',
        color: '#fff',
        border: 'none',
        borderRadius: '8px',
        cursor: 'pointer',
        marginTop: '20px'
    }
};

export default ComparePlans;
