import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { planService } from '../services/api';

const CustomizePlan = () => {
    const { id } = useParams();
    const [plan, setPlan] = useState(null);
    const [data, setData] = useState(10);

    useEffect(() => {
        planService.getPlanById(id).then(res => {
            setPlan(res.data);
            setData(res.data.dataLimitGb);
        });
    }, [id]);

    if (!plan) return <p>Loading customization...</p>;

    // Real-time pricing calculation [cite: 23, 104]
    const additionalData = Math.max(0, data - plan.dataLimitGb);
    const totalPrice = plan.price + (additionalData * 15); // Custom rate: ₹15 per extra GB

    return (
        <div style={{ maxWidth: '500px', margin: '40px auto', padding: '25px', border: '1px solid #eee', borderRadius: '15px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
            <h2>Customize {plan.name}</h2>
            <div style={{ margin: '30px 0' }}>
                <label>Data Limit: <strong>{data} GB</strong></label>
                <input 
                    type="range" min="1" max="200" value={data} 
                    onChange={(e) => setData(parseInt(e.target.value))} 
                    style={{ width: '100%', marginTop: '10px' }}
                />
            </div>
            <div style={{ background: '#f8f9fa', padding: '15px', borderRadius: '8px' }}>
                <p>Base Price: ₹{plan.price}</p>
                <p>Add-on Data Cost: ₹{additionalData * 15}</p>
                <hr />
                <h3 style={{ color: '#28a745' }}>Total: ₹{totalPrice}</h3>
            </div>
            <button 
                onClick={() => alert("Added to cart!")}
                style={{ width: '100%', padding: '15px', marginTop: '20px', background: '#007bff', color: 'white', border: 'none', borderRadius: '8px', fontSize: '16px' }}
            >
                Add to Cart
            </button>
        </div>
    );
};

export default CustomizePlan;