import { useState } from 'react';
import Link from 'next/link';

export default function UpdateAppliance() {
    const [serialNumber, setSerialNumber] = useState('');
    const [appliance, setAppliance] = useState(null);
    const [message, setMessage] = useState('');
    const [isError, setIsError] = useState(false);
    const [showForm, setShowForm] = useState(false);

    const handleSearch = async () => {
        setMessage('');
        setAppliance(null);
        setShowForm(false);
        
        if (!serialNumber.trim()) {
            setMessage('Please enter a serial number');
            return;
        }
        
        const res = await fetch(`/api/search?serial=${encodeURIComponent(serialNumber)}`);
        const data = await res.json();
        
        if (res.ok) {
            setAppliance(data);
            setShowForm(true);
        } else {
            setMessage(data.message);
            setIsError(true);
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return '';
        if (dateString.match(/^\d{4}-\d{2}-\d{2}$/)) return dateString;
        const date = new Date(dateString);
        return date.toISOString().split('T')[0];
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        setMessage('');
        setIsError(false);
        
        const updateData = {
            serialNumber: serialNumber,
            FirstName: appliance.FirstName,
            LastName: appliance.LastName,
            Address: appliance.Address,
            Mobile: appliance.Mobile,
            Email: appliance.Email,
            Eircode: appliance.Eircode,
            ApplianceType: appliance.ApplianceType,
            Brand: appliance.Brand,
            ModelNumber: appliance.ModelNumber,
            PurchaseDate: formatDate(appliance.PurchaseDate),
            WarrantyExpirationDate: formatDate(appliance.WarrantyExpirationDate),
            CostOfAppliance: appliance.CostOfAppliance
        };
        
        const res = await fetch('/api/update', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updateData)
        });
        
        const data = await res.json();
        
        if (res.ok) {
            setMessage(data.message);
            setIsError(false);
            setShowForm(false);
            setAppliance(null);
            setSerialNumber('');
        } else {
            setMessage(data.message);
            setIsError(true);
        }
    };

    const handleChange = (e) => {
        setAppliance({ ...appliance, [e.target.name]: e.target.value });
    };

    return (
    <div className="a2-container">
        <div className="a2-card" style={{ maxWidth: '900px', margin: '0 auto' }}>
            <div className="a2-header-update">
                <h1>✏️ Update Appliance</h1>
            </div>
            
            <div className="a2-form" style={{ padding: '2rem' }}>
                <div className="a2-search-box">
                    <input 
                        type="text" 
                        className="a2-search-input"
                        placeholder="Enter Serial Number to update" 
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
                
                {showForm && appliance && (
                    <form onSubmit={handleUpdate} style={{ marginTop: '2rem' }}>
                        <div className="a2-form-grid">
                            <div>
                                <h3 style={{ color: '#4a5568', marginBottom: '1rem' }}>👤 User Details</h3>
                                
                                <div className="a2-form-group">
                                    <label className="a2-label">First Name</label>
                                    <input type="text" name="FirstName" className="a2-input" value={appliance.FirstName || ''} onChange={handleChange} required />
                                </div>
                                
                                <div className="a2-form-group">
                                    <label className="a2-label">Last Name</label>
                                    <input type="text" name="LastName" className="a2-input" value={appliance.LastName || ''} onChange={handleChange} required />
                                </div>
                                
                                <div className="a2-form-group">
                                    <label className="a2-label">Address</label>
                                    <input type="text" name="Address" className="a2-input" value={appliance.Address || ''} onChange={handleChange} required />
                                </div>
                                
                                <div className="a2-form-group">
                                    <label className="a2-label">Mobile</label>
                                    <input type="text" name="Mobile" className="a2-input" value={appliance.Mobile || ''} onChange={handleChange} required />
                                </div>
                                
                                <div className="a2-form-group">
                                    <label className="a2-label">Email</label>
                                    <input type="email" name="Email" className="a2-input" value={appliance.Email || ''} onChange={handleChange} required />
                                </div>
                                
                                <div className="a2-form-group">
                                    <label className="a2-label">Eircode</label>
                                    <input type="text" name="Eircode" className="a2-input" value={appliance.Eircode || ''} onChange={handleChange} required />
                                </div>
                            </div>
                            
                            <div>
                                <h3 style={{ color: '#4a5568', marginBottom: '1rem' }}>🔧 Appliance Details</h3>
                                
                                <div className="a2-form-group">
                                    <label className="a2-label">Appliance Type</label>
                                    <select name="ApplianceType" className="a2-select" value={appliance.ApplianceType || 'Fridge'} onChange={handleChange}>
                                        <option>Fridge</option>
                                        <option>Washing Machine</option>
                                        <option>Dishwasher</option>
                                        <option>Oven</option>
                                        <option>Microwave</option>
                                    </select>
                                </div>
                                
                                <div className="a2-form-group">
                                    <label className="a2-label">Brand</label>
                                    <input type="text" name="Brand" className="a2-input" value={appliance.Brand || ''} onChange={handleChange} required />
                                </div>
                                
                                <div className="a2-form-group">
                                    <label className="a2-label">Model Number</label>
                                    <input type="text" name="ModelNumber" className="a2-input" value={appliance.ModelNumber || ''} onChange={handleChange} required />
                                </div>
                                
                                <div className="a2-form-group">
                                    <label className="a2-label">Purchase Date</label>
                                    <input type="date" name="PurchaseDate" className="a2-input" value={appliance.PurchaseDate ? appliance.PurchaseDate.split('T')[0] : ''} onChange={handleChange} required />
                                </div>
                                
                                <div className="a2-form-group">
                                    <label className="a2-label">Warranty Expiration Date</label>
                                    <input type="date" name="WarrantyExpirationDate" className="a2-input" value={appliance.WarrantyExpirationDate ? appliance.WarrantyExpirationDate.split('T')[0] : ''} onChange={handleChange} required />
                                </div>
                                
                                <div className="a2-form-group">
                                    <label className="a2-label">Cost (€)</label>
                                    <input type="number" step="0.01" name="CostOfAppliance" className="a2-input" value={appliance.CostOfAppliance || ''} onChange={handleChange} required />
                                </div>
                            </div>
                        </div>
                        
                        <button type="submit" className="a2-btn-success" style={{ width: '100%', marginTop: '1rem' }}>
                            ✅ Confirm Update
                        </button>
                    </form>
                )}
            </div>
            
            <div className="a2-nav-buttons" style={{ margin: '0 2rem 2rem 2rem' }}>
                <Link href="/" className="a2-nav-link">← Back to Home</Link>
            </div>
        </div>
    </div>
);
}