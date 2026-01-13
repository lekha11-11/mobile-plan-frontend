import React, { useEffect, useState } from 'react';
import { planService } from '../services/api';
import { useNavigate } from 'react-router-dom';

const Offers = () => {
    const [offers, setOffers] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        planService.getPlans()
            .then(res => {
                const allPlans = Array.isArray(res.data) ? res.data : [];
                // Filter only promotional plans
                const promoPlans = allPlans.filter(p => p.promotional);
                setOffers(promoPlans);
                setLoading(false);
            })
            .catch(err => {
                console.error("Error fetching offers:", err);
                setLoading(false);
            });
    }, []);

    const getFinalPrice = (plan) => {
        if (plan.promotional && plan.promoType === "DISCOUNT") {
            return plan.price - (plan.price * plan.promoValue) / 100;
        }
        return plan.price;
    };

    if (loading) return <p style={{textAlign:'center'}}>Loading Offers...</p>;

    if (offers.length === 0) return <p style={{textAlign:'center'}}>No current offers available.</p>;

    return (
        <div style={{ maxWidth: '1000px', margin: '20px auto', padding: '10px' }}>
            <h2 style={{textAlign:'center', marginBottom:'20px'}}>🔥 Special Offers</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(250px,1fr))', gap:'20px' }}>
                {offers.map(plan => (
                    <div key={plan.id} style={{ border:'1px solid #eee', padding:'15px', borderRadius:'10px', textAlign:'center', boxShadow:'0 4px 6px rgba(0,0,0,0.1)' }}>
                        <h3>{plan.planName}</h3>
                        <p>
                            <del>₹{plan.price}</del> <strong>₹{getFinalPrice(plan)}</strong>
                        </p>
                        <p>📶 {plan.dataAmount} | ⏳ {plan.validity} Days</p>
                        <p style={{background:'#ff9800', color:'#fff', padding:'4px 8px', borderRadius:'6px', display:'inline-block'}}>
                            {plan.promoName} • {plan.promoValue}% OFF
                        </p>
                        <button 
                            style={{ marginTop:'10px', padding:'8px 12px', background:'#28a745', color:'#fff', border:'none', borderRadius:'5px', cursor:'pointer' }}
                            onClick={() => navigate('/checkout', { state: { plan } })}
                        >
                            Buy Now
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Offers;
