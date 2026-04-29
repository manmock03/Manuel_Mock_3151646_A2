import { useState } from 'react';
import Link from 'next/link';

export default function AddAppliance() {
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        address: '',
        mobile: '',
        email: '',
        eircode: '',
        applianceType: 'Fridge',
        brand: '',
        modelNumber: '',
        serialNumber: '',
        purchaseDate: '',
        warrantyDate: '',
        cost: ''
    });
    
    const [message, setMessage] = useState('');
    const [isError, setIsError] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        setIsError(false);

        const res = await fetch('/api/add', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
        });

        const data = await res.json();
        
        if (res.ok) {
            setMessage(data.message);
            setIsError(false);
            // Limpiar el formulario
            setFormData({
                firstName: '',
                lastName: '',
                address: '',
                mobile: '',
                email: '',
                eircode: '',
                applianceType: 'Fridge',
                brand: '',
                modelNumber: '',
                serialNumber: '',
                purchaseDate: '',
                warrantyDate: '',
                cost: ''
            });
        } else {
            setMessage(data.message);
            setIsError(true);
        }
    };

    return (
    <div className="a2-container">
        <div className="a2-card" style={{ maxWidth: '900px', margin: '0 auto' }}>
            <div className="a2-header-add">
                <h1>➕ Add New Appliance</h1>
            </div>
            
            <form onSubmit={handleSubmit} className="a2-form">
                <div className="a2-form-grid">
                    {/* User Details */}
                    <div>
                        <h3 style={{ color: '#4a5568', marginBottom: '1rem', fontSize: '1.25rem' }}>👤 User Details</h3>
                        
                        <div className="a2-form-group">
                            <label className="a2-label">First Name *</label>
                            <input type="text" name="firstName" className="a2-input" onChange={handleChange} value={formData.firstName} required />
                        </div>
                        
                        <div className="a2-form-group">
                            <label className="a2-label">Last Name *</label>
                            <input type="text" name="lastName" className="a2-input" onChange={handleChange} value={formData.lastName} required />
                        </div>
                        
                        <div className="a2-form-group">
                            <label className="a2-label">Address *</label>
                            <input type="text" name="address" className="a2-input" onChange={handleChange} value={formData.address} required />
                        </div>
                        
                        <div className="a2-form-group">
                            <label className="a2-label">Mobile *</label>
                            <input type="tel" name="mobile" className="a2-input" onChange={handleChange} value={formData.mobile} required />
                        </div>
                        
                        <div className="a2-form-group">
                            <label className="a2-label">Email *</label>
                            <input type="email" name="email" className="a2-input" onChange={handleChange} value={formData.email} required />
                        </div>
                        
                        <div className="a2-form-group">
                            <label className="a2-label">Eircode *</label>
                            <input type="text" name="eircode" className="a2-input" placeholder="D01 XXXX" pattern="[A-Z0-9]{3} [A-Z0-9]{4}" onChange={handleChange} value={formData.eircode} required />
                            <div className="a2-hint">Format: D01 XXXX (ej: D02 XY12)</div>
                        </div>
                    </div>
                    
                    {/* Appliance Details */}
                    <div>
                        <h3 style={{ color: '#4a5568', marginBottom: '1rem', fontSize: '1.25rem' }}>🔧 Appliance Details</h3>
                        
                        <div className="a2-form-group">
                            <label className="a2-label">Appliance Type *</label>
                            <select name="applianceType" className="a2-select" onChange={handleChange} value={formData.applianceType}>
                                <option>Fridge</option>
                                <option>Washing Machine</option>
                                <option>Dishwasher</option>
                                <option>Oven</option>
                                <option>Microwave</option>
                                <option>TV</option>
                                <option>Vacuum Cleaner</option>
                            </select>
                        </div>
                        
                        <div className="a2-form-group">
                            <label className="a2-label">Brand *</label>
                            <input type="text" name="brand" className="a2-input" onChange={handleChange} value={formData.brand} required />
                        </div>
                        
                        <div className="a2-form-group">
                            <label className="a2-label">Model Number *</label>
                            <input type="text" name="modelNumber" className="a2-input" placeholder="000-000-0000" pattern="[0-9]{3}-[0-9]{3}-[0-9]{4}" onChange={handleChange} value={formData.modelNumber} required />
                            <div className="a2-hint">Format: 123-456-7890</div>
                        </div>
                        
                        <div className="a2-form-group">
                            <label className="a2-label">Serial Number *</label>
                            <input type="text" name="serialNumber" className="a2-input" placeholder="0000-0000-0000" pattern="[0-9]{4}-[0-9]{4}-[0-9]{4}" onChange={handleChange} value={formData.serialNumber} required />
                            <div className="a2-hint">Format: 1234-5678-9012 (Unique)</div>
                        </div>
                        
                        <div className="a2-form-group">
                            <label className="a2-label">Purchase Date *</label>
                            <input type="date" name="purchaseDate" className="a2-input" onChange={handleChange} value={formData.purchaseDate} required />
                        </div>
                        
                        <div className="a2-form-group">
                            <label className="a2-label">Warranty Expiration Date *</label>
                            <input type="date" name="warrantyDate" className="a2-input" onChange={handleChange} value={formData.warrantyDate} required />
                        </div>
                        
                        <div className="a2-form-group">
                            <label className="a2-label">Cost (€) *</label>
                            <input type="number" step="0.01" name="cost" className="a2-input" placeholder="0.00" onChange={handleChange} value={formData.cost} required />
                        </div>
                    </div>
                </div>
                
                <button type="submit" className="a2-btn-success" style={{ width: '100%', marginTop: '1rem' }}>
                    ✅ Add to Inventory
                </button>
            </form>
            
            {message && (
                <div className={isError ? "a2-error" : "a2-success"} style={{ margin: '0 2rem 2rem 2rem' }}>
                    {message}
                </div>
            )}
            
            <div className="a2-nav-buttons" style={{ margin: '0 2rem 2rem 2rem' }}>
                <Link href="/" className="a2-nav-link">← Back to Home</Link>
            </div>
        </div>
    </div>
);
}