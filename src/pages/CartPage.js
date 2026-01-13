import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { orderService } from '../services/api';

const CartPage = () => {
    // Load cart from localStorage
    const [cart, setCart] = useState(JSON.parse(localStorage.getItem('cart') || '[]'));
    const navigate = useNavigate();

    // 🔹 Calculation: Price after Discount (Matches BrowsePlans logic)
    const getFinalPrice = (plan) => {
        if (plan.promotional && plan.promoType === "DISCOUNT") {
            return plan.price - (plan.price * plan.promoValue) / 100;
        }
        return plan.price;
    };

    const removeFromCart = (id) => {
        const updatedCart = cart.filter(item => item.id !== id);
        setCart(updatedCart);
        localStorage.setItem('cart', JSON.stringify(updatedCart));
    };

    const handleCheckout = async (plan) => {
        const email = localStorage.getItem("email");
        if (!email) return alert("Please login to checkout");

        try {
            const payload = {
                user_email: email,
                plan_id: plan.id,
                plan_name: plan.planName,
                amount: getFinalPrice(plan), // Sends the discounted price
                validity_days: plan.validity,
                payment_method: "UPI" // Defaulting for demo
            };

            const res = await orderService.addOrder(payload);
            await orderService.confirmOrder(res.data.id);
            
            alert("Payment Successful!");
            removeFromCart(plan.id);
            navigate('/history');
        } catch (err) {
            alert("Checkout failed: " + (err.response?.data || "Error"));
        }
    };

    return (
        <div style={styles.container}>
            <h2 style={styles.title}>🛒 Your Shopping Cart</h2>
            <hr style={styles.divider} />

            {cart.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px' }}>
                    <p>Your cart is empty.</p>
                    <button onClick={() => navigate('/browse')} style={styles.backBtn}>Browse Plans</button>
                </div>
            ) : (
                <>
                    {cart.map(item => (
                        <div key={item.id} style={styles.cartItem}>
                            <div style={styles.planInfo}>
                                <h3 style={styles.planName}>{item.planName}</h3>
                                
                                {/* 🔥 Show Offer Badge if applicable */}
                                {item.promotional && (
                                    <span style={styles.promoText}>🔥 {item.promoName} Applied</span>
                                )}

                                <p style={styles.planDetails}>
                                    <strong>Price: ₹{getFinalPrice(item)}</strong> 
                                    {item.promotional && <del style={styles.oldPrice}> ₹{item.price}</del>}
                                    <span style={styles.separator}>|</span>
                                    <span>📶 {item.dataAmount} Data</span>
                                    <span style={styles.separator}>|</span>
                                    <span>⏳ {item.validity} Days</span>
                                </p>
                            </div>

                            <div style={styles.actionGroup}>
                                <button onClick={() => handleCheckout(item)} style={styles.checkoutBtn}>Checkout</button>
                                <button onClick={() => removeFromCart(item.id)} style={styles.removeBtn}>Remove</button>
                            </div>
                        </div>
                    ))}
                    
                    <button onClick={() => navigate('/browse')} style={styles.backBtn}>
                        ← Back to Plans
                    </button>
                </>
            )}
        </div>
    );
};

const styles = {
    container: { padding: '40px', maxWidth: '900px', margin: '0 auto', fontFamily: 'Arial, sans-serif' },
    title: { fontSize: '28px', marginBottom: '20px' },
    divider: { border: '0', borderTop: '1px solid #eee', marginBottom: '30px' },
    cartItem: { 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        padding: '20px 0', 
        borderBottom: '1px solid #eee' 
    },
    planInfo: { flex: 1 },
    planName: { margin: '0 0 10px 0', fontSize: '20px', color: '#333' },
    planDetails: { fontSize: '16px', color: '#555', margin: 0 },
    separator: { margin: '0 10px', color: '#ccc' },
    oldPrice: { color: '#999', textDecoration: 'line-through', fontSize: '14px', marginLeft: '5px' },
    promoText: { color: '#e67e22', fontSize: '12px', fontWeight: 'bold', display: 'block', marginBottom: '5px' },
    
    actionGroup: { display: 'flex', gap: '10px' },
    checkoutBtn: { background: '#27ae60', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' },
    removeBtn: { background: '#e74c3c', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '5px', cursor: 'pointer' },
    backBtn: { marginTop: '30px', padding: '10px 15px', background: '#f8f9fa', border: '1px solid #ddd', borderRadius: '4px', cursor: 'pointer' },
};

export default CartPage;