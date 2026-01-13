import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { orderService } from '../services/api';
import { toast } from 'react-toastify';

const Checkout = () => {
    const [method, setMethod] = useState('UPI'); 
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();

    const selectedPlan = location.state?.plan || { id: 0, planName: 'Basic', price: 0, validity: 28 };

    const handlePayment = async () => {
        setLoading(true);
        const paymentData = {
            user_email: localStorage.getItem('email'),
            plan_id: selectedPlan.id,
            plan_name: selectedPlan.planName,
            amount: selectedPlan.price,
            payment_method: method, // This fills the blank column in your screenshot
            validity_days: selectedPlan.validity || 28, // Needed for expiry calculation
            status: "PENDING"
        };

        try {
            const response = await orderService.addOrder(paymentData);
            const transactionId = response.data.id;

            // Simulate Bank Confirmation
            setTimeout(async () => {
                try {
                    await orderService.confirmOrder(transactionId);
                    toast.success(`Success! Paid via ${method}`);
                    navigate("/history");
                } catch (err) {
                    toast.error("Payment confirmation failed.");
                }
            }, 2000);
        } catch (err) {
            toast.error("Payment Failed");
            setLoading(false);
        }
    };

    return (
        <div style={styles.container}>
            <h2 style={{ marginBottom: '20px' }}>Select Payment Method</h2>
            
            <div style={styles.optionsList}>
                {['UPI', 'NET', 'WALLET'].map((m) => (
                    <div 
                        key={m} 
                        style={{...styles.card, borderColor: method === m ? '#007bff' : '#ddd'}} 
                        onClick={() => setMethod(m)}
                    >
                        <input type="radio" checked={method === m} readOnly />
                        <span style={{ fontWeight: '500' }}>
                            {m === 'UPI' && "📱 UPI (GPay/PhonePe)"}
                            {m === 'NET' && "🏦 Net Banking"}
                            {m === 'WALLET' && "👛 Wallet"}
                        </span>
                    </div>
                ))}
            </div>

            <button onClick={handlePayment} disabled={loading} style={styles.payBtn}>
                {loading ? "Processing..." : `Confirm & Pay ₹${selectedPlan.price}`}
            </button>
        </div>
    );
};

const styles = {
    container: { maxWidth: '450px', margin: '50px auto', padding: '30px', border: '1px solid #ddd', borderRadius: '12px', textAlign: 'center', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' },
    optionsList: { margin: '20px 0', textAlign: 'left' },
    card: { padding: '15px', border: '2px solid', borderRadius: '8px', marginBottom: '10px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '15px', transition: '0.3s' },
    payBtn: { width: '100%', padding: '15px', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '16px' }
};

export default Checkout;