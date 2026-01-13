import React, { useState, useEffect } from 'react';
import { planService } from '../services/api';
import { useNavigate } from 'react-router-dom';

const BrowsePlans = () => {
    const [plans, setPlans] = useState([]);
    const [filteredPlans, setFilteredPlans] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [loading, setLoading] = useState(true);
    const [showOnlyOffers, setShowOnlyOffers] = useState(false); // 🔹 State for offer filter
    const navigate = useNavigate();

    useEffect(() => {
        planService.getPlans()
            .then(res => {
                const rawData = Array.isArray(res.data) ? res.data : [];
                const mappedPlans = rawData.map(item => ({
                    id: item.id || item[0],
                    planName: item.planName || item[1] || "Unnamed Plan",
                    dataAmount: item.dataAmount || item[2] || "N/A",
                    voiceLimit: item.voiceLimit || item[3] || "Unlimited",
                    smsLimit: item.smsLimit || item[4] || "N/A",
                    price: item.price || item[5] || 0,
                    validity: item.validity || item[6] || 0,
                    promotional: item.promotional || false,
                    promoName: item.promoName || "",
                    promoType: item.promoType || "",
                    promoValue: item.promoValue || 0
                }));
                setPlans(mappedPlans);
                setFilteredPlans(mappedPlans);
                setLoading(false);
            })
            .catch(() => setLoading(false));
    }, []);

    // 🔹 Search and Offer Filtering Logic
    useEffect(() => {
        let results = plans.filter(plan =>
            plan?.planName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            plan?.dataAmount?.toString().toLowerCase().includes(searchTerm.toLowerCase())
        );

        if (showOnlyOffers) {
            results = results.filter(plan => plan.promotional === true);
        }

        setFilteredPlans(results);
    }, [searchTerm, plans, showOnlyOffers]);

    const getFinalPrice = (plan) => {
        if (plan.promotional && plan.promoType === "DISCOUNT") {
            return plan.price - (plan.price * plan.promoValue) / 100;
        }
        return plan.price;
    };

    const addToCart = (plan) => {
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        if (cart.find(p => p.id === plan.id)) return alert("Already in cart");
        localStorage.setItem('cart', JSON.stringify([...cart, plan]));
        alert("Added to Cart!");
    };

    const handleBuyNow = (plan) => {
        // Option 1: Add to cart and go to cart
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        if (!cart.find(p => p.id === plan.id)) {
            localStorage.setItem('cart', JSON.stringify([...cart, plan]));
        }
        navigate('/cart'); 
    };

    const addToCompare = (plan) => {
        const list = JSON.parse(localStorage.getItem('compareList') || '[]');
        if (list.find(p => p.id === plan.id)) return alert("Already in comparison");
        if (list.length < 3) {
            localStorage.setItem('compareList', JSON.stringify([...list, plan]));
            alert("Added to Compare!");
        } else alert("Max 3 plans allowed");
    };

    if (loading) return <div style={styles.loader}>Loading Plans...</div>;

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <h2>Mobile Recharge Plans</h2>
                <div style={styles.controls}>
                    <input 
                        type="text" placeholder="Search plans..." 
                        style={styles.searchBar} value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    
                    {/* 🔹 Toggle Offer Button */}
                    <button 
                        onClick={() => setShowOnlyOffers(!showOnlyOffers)} 
                        style={{
                            ...styles.offerToggleBtn, 
                            background: showOnlyOffers ? '#e67e22' : '#fff',
                            color: showOnlyOffers ? '#fff' : '#e67e22'
                        }}
                    >
                        {showOnlyOffers ? "Showing Offers 🔥" : "View All Offers"}
                    </button>

                    <button onClick={() => navigate('/cart')} style={styles.cartBtn}>🛒 Cart</button>
                    <button onClick={() => navigate('/compare')} style={styles.compareBtn}>📊 Compare</button>
                </div>
            </div>

            <div style={styles.grid}>
                {filteredPlans.length > 0 ? filteredPlans.map(plan => (
                    <div key={plan.id} style={styles.card}>
                        
                        {plan.promotional && (
                            <div style={styles.promoBadge}>
                                🎯 {plan.promoName} • {plan.promoValue}%10 OFF
                            </div>
                        )}

                        <h3>{plan.planName}</h3>
                        
                        <p style={{fontSize:'22px', fontWeight: 'bold', margin: '10px 0'}}>
                            {plan.promotional && (
                                <del style={styles.oldPrice}>₹{plan.price}</del>
                            )}
                            <span style={{color: '#2c3e50'}}>₹{getFinalPrice(plan)}</span>
                        </p>

                        <p style={styles.details}>
                            📶 {plan.dataAmount} | ⏳ {plan.validity} Days
                        </p>

                        <div style={styles.buttonGroup}>
                            {/* 🔹 BUY NOW BUTTON */}
                            <button onClick={() => handleBuyNow(plan)} style={styles.buyBtn}>Buy Now</button>
                            
                            <div style={styles.secondaryActions}>
                                <button onClick={() => addToCart(plan)} style={styles.cartActionBtn}>Add to Cart</button>
                                <button onClick={() => addToCompare(plan)} style={styles.compareActionBtn}>Compare</button>
                            </div>
                        </div>
                    </div>
                )) : (
                    <div style={{textAlign: 'center', gridColumn: '1/-1', padding: '40px'}}>
                        <p>No plans found matching your criteria.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

const styles = {
    container: { padding: '20px', maxWidth: '1200px', margin: '0 auto', fontFamily: 'Arial, sans-serif' },
    header: { textAlign: 'center', marginBottom: '30px' },
    controls: { display: 'flex', justifyContent: 'center', gap: '10px', flexWrap: 'wrap', alignItems: 'center' },
    searchBar: { padding: '10px', width: '250px', borderRadius: '8px', border: '1px solid #ddd' },
    
    // Header Buttons
    offerToggleBtn: { padding: '10px 15px', border: '2px solid #e67e22', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' },
    cartBtn: { padding: '10px 15px', background: '#f39c12', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' },
    compareBtn: { padding: '10px 15px', background: '#34495e', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' },
    
    grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '25px' },
    card: { padding: '25px', border: '1px solid #eee', borderRadius: '16px', boxShadow: '0 4px 10px rgba(0,0,0,0.05)', textAlign: 'center' },
    promoBadge: { background: '#e67e22', color: '#fff', padding: '5px 12px', borderRadius: '20px', fontSize:'12px', fontWeight: 'bold', marginBottom:'10px', display:'inline-block' },
    oldPrice: { color: '#95a5a6', marginRight: '10px', fontSize: '16px' },
    details: { color: '#7f8c8d', fontSize: '14px', marginBottom: '15px' },
    
    // Card Buttons
    buttonGroup: { display: 'flex', flexDirection: 'column', gap: '8px' },
    buyBtn: { width: '100%', padding: '12px', background: '#007bff', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '16px' },
    secondaryActions: { display: 'flex', gap: '5px' },
    cartActionBtn: { flex: 2, padding: '10px', background: '#27ae60', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '13px' },
    compareActionBtn: { flex: 1, padding: '10px', background: '#fff', border: '1px solid #34495e', color: '#34495e', borderRadius: '8px', cursor: 'pointer', fontSize: '13px' },
    
    loader: { textAlign: 'center', marginTop: '100px', fontSize: '20px', color: '#7f8c8d' }
};

export default BrowsePlans;