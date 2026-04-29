import { useState } from 'react';
import Link from 'next/link';

export default function DeleteAppliance() {
    const [serialNumber, setSerialNumber] = useState('');
    const [appliance, setAppliance] = useState(null);
    const [message, setMessage] = useState('');
    const [isError, setIsError] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);

    const handleSearch = async () => {
        setMessage('');
        setAppliance(null);
        setShowConfirm(false);
        
        if (!serialNumber.trim()) {
            setMessage('Please enter a serial number');
            return;
        }
        
        const res = await fetch(`/api/search?serial=${encodeURIComponent(serialNumber)}`);
        const data = await res.json();
        
        if (res.ok) {
            setAppliance(data);
            setShowConfirm(true);
        } else {
            setMessage(data.message);
            setIsError(true);
        }
    };

    const handleDelete = async () => {
        setMessage('');
        setIsError(false);
        
        const res = await fetch('/api/delete', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ serialNumber: serialNumber })
        });
        
        const data = await res.json();
        
        if (res.ok) {
            setMessage(data.message);
            setIsError(false);
            setShowConfirm(false);
            setAppliance(null);
            setSerialNumber('');
        } else {
            setMessage(data.message);
            setIsError(true);
        }
    };

    return (
    <div className="a2-container">
        <div className="a2-card" style={{ maxWidth: '700px', margin: '0 auto' }}>
            <div className="a2-header-delete">
                <h1>🗑️ Delete Appliance</h1>
            </div>
            
            <div className="a2-form" style={{ padding: '2rem' }}>
                <div className="a2-search-box">
                    <input 
                        type="text" 
                        className="a2-search-input"
                        placeholder="Enter Serial Number to delete" 
                        value={serialNumber} 
                        onChange={(e) => setSerialNumber(e.target.value)}
                    />
                    <button onClick={handleSearch} className="a2-btn-primary">
                        Search
                    </button>
                </div>
                
                {message && (
                    <div className={isError ? "a2-error" : "a2-success"}>
                        {message}
                    </div>
                )}
                
                {showConfirm && appliance && (
                    <div className="a2-confirm-box">
                        <h3>⚠️ Confirm Deletion</h3>
                        <p>Are you sure you want to delete this appliance?</p>
                        
                        <div className="a2-confirm-details">
                            <p><strong>👤 Owner:</strong> {appliance.FirstName} {appliance.LastName}</p>
                            <p><strong>🔧 Appliance:</strong> {appliance.ApplianceType} - {appliance.Brand}</p>
                            <p><strong>🔢 Model:</strong> {appliance.ModelNumber}</p>
                            <p><strong>📟 Serial Number:</strong> {appliance.SerialNumber}</p>
                            <p><strong>💰 Cost:</strong> €{appliance.CostOfAppliance}</p>
                        </div>
                        
                        <div className="a2-button-group">
                            <button onClick={handleDelete} className="a2-btn-danger">
                                ✅ Yes, Delete
                            </button>
                            <button 
                                onClick={() => {
                                    setShowConfirm(false);
                                    setAppliance(null);
                                    setSerialNumber('');
                                }}
                                className="a2-btn-secondary"
                            >
                                ❌ Cancel
                            </button>
                        </div>
                    </div>
                )}
            </div>
            
            <div className="a2-nav-buttons" style={{ margin: '0 2rem 2rem 2rem' }}>
                <Link href="/" className="a2-nav-link">← Back to Home</Link>
            </div>
        </div>
    </div>
);
}