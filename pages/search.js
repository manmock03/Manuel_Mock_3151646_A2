import { useState } from 'react';
import Link from 'next/link';

export default function SearchAppliance() {
    const [serialNumber, setSerialNumber] = useState('');
    const [result, setResult] = useState(null);
    const [message, setMessage] = useState('');

    const handleSearch = async () => {
        setResult(null);
        setMessage('');
        
        if (!serialNumber.trim()) {
            setMessage('Please enter a serial number');
            return;
        }
        
        const res = await fetch(`/api/search?serial=${encodeURIComponent(serialNumber)}`);
        const data = await res.json();
        
        if (res.ok) {
            setResult(data);
        } else {
            setMessage(data.message);
        }
    };

    return (
    <div className="a2-container">
        <div className="a2-card" style={{ maxWidth: '700px', margin: '0 auto' }}>
            <div className="a2-header-search">
                <h1>🔍 Search Appliance</h1>
            </div>
            
            <div className="a2-form" style={{ padding: '2rem' }}>
                <div className="a2-search-box">
                    <input 
                        type="text" 
                        className="a2-search-input"
                        placeholder="Enter Serial Number (ej: 1234-5678-9012)" 
                        value={serialNumber} 
                        onChange={(e) => setSerialNumber(e.target.value)}
                    />
                    <button onClick={handleSearch} className="a2-btn-primary">
                        Search
                    </button>
                </div>
                
                {message && (
                    <div className="a2-error">
                        {message}
                    </div>
                )}
                
                {result && (
                    <div className="a2-result-card">
                        <h3>✅ Appliance Found</h3>
                        <div className="a2-result-detail">
                            <p><strong>👤 Owner:</strong> {result.FirstName} {result.LastName}</p>
                            <p><strong>📧 Email:</strong> {result.Email}</p>
                            <p><strong>📱 Mobile:</strong> {result.Mobile}</p>
                            <p><strong>📍 Eircode:</strong> {result.Eircode}</p>
                            <p><strong>🏠 Address:</strong> {result.Address}</p>
                            <hr />
                            <p><strong>🔧 Appliance Type:</strong> {result.ApplianceType}</p>
                            <p><strong>🏷️ Brand:</strong> {result.Brand}</p>
                            <p><strong>🔢 Model Number:</strong> {result.ModelNumber}</p>
                            <p><strong>📟 Serial Number:</strong> {result.SerialNumber}</p>
                            <p><strong>📅 Purchase Date:</strong> {new Date(result.PurchaseDate).toLocaleDateString()}</p>
                            <p><strong>🛡️ Warranty Expiration:</strong> {new Date(result.WarrantyExpirationDate).toLocaleDateString()}</p>
                            <p><strong>💰 Cost:</strong> €{result.CostOfAppliance}</p>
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