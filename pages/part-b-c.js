import { useState } from 'react';
import Link from 'next/link';

export default function PartBC() {
  const [formData, setFormData] = useState({
    eircode: '',
    applianceType: '',
    brand: '',
    modelNumber: '',
    serialNumber: '',
    purchaseDate: '',
    warrantyExpiration: ''
  });
  
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const applianceTypes = [
    'Refrigerator',
    'Washing Machine',
    'Dishwasher',
    'Oven',
    'Microwave',
    'Dryer'
  ];
  
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    if (successMessage) {
      setSuccessMessage('');
    }
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };
  
  const validateForm = (data) => {
    const newErrors = {};
    
    const eircodeRegex = /^[A-Za-z]\d{2}\s?[A-Za-z0-9]{4}$/;
    if (!data.eircode) {
      newErrors.eircode = 'Eircode is required';
    } else if (!eircodeRegex.test(data.eircode)) {
      newErrors.eircode = 'Invalid Eircode format. Must be like: D12 1234, D12ABCD, or d12 1234';
    }
    
    if (!data.applianceType) {
      newErrors.applianceType = 'Please select an appliance type';
    }
    
    if (!data.brand) {
      newErrors.brand = 'Brand is required';
    } else if (data.brand.trim().length < 2) {
      newErrors.brand = 'Brand must be at least 2 characters';
    }
    
    const modelRegex = /^\d{3}-\d{3}-\d{4}$/;
    if (!data.modelNumber) {
      newErrors.modelNumber = 'Model number is required';
    } else if (!modelRegex.test(data.modelNumber)) {
      newErrors.modelNumber = 'Invalid model number format. Must be: 000-000-0000';
    }
    
    const serialRegex = /^\d{4}-\d{4}-\d{4}$/;
    if (!data.serialNumber) {
      newErrors.serialNumber = 'Serial number is required';
    } else if (!serialRegex.test(data.serialNumber)) {
      newErrors.serialNumber = 'Invalid serial number format. Must be: 0000-0000-0000';
    }
    
    if (!data.purchaseDate) {
      newErrors.purchaseDate = 'Purchase date is required';
    }
    
    if (!data.warrantyExpiration) {
      newErrors.warrantyExpiration = 'Warranty expiration date is required';
    }
    
    if (data.purchaseDate && data.warrantyExpiration) {
      const purchase = new Date(data.purchaseDate);
      const warranty = new Date(data.warrantyExpiration);
      
      if (isNaN(purchase.getTime())) {
        newErrors.purchaseDate = 'Invalid purchase date';
      }
      if (isNaN(warranty.getTime())) {
        newErrors.warrantyExpiration = 'Invalid warranty expiration date';
      }
      if (warranty < purchase) {
        newErrors.warrantyExpiration = 'Warranty expiration date cannot be earlier than purchase date';
      }
    }
    
    return newErrors;
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    setErrors({});
    
    const validationErrors = validateForm(formData);
    
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      console.log('Sending data:', formData);
      
      const response = await fetch('/api/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      });
      
      console.log('Response status:', response.status);
      
      const result = await response.json();
      console.log('Response data:', result);
      
      if (!response.ok) {
        if (result.errors) {
          setErrors(result.errors);
          if (result.formData) {
            setFormData(prev => ({
              ...prev,
              ...result.formData
            }));
          }
        } else {
          setErrors({ general: result.message || 'Error registering appliance' });
        }
      } else {
        setSuccessMessage(result.message);
        // Reset form
        setFormData({
          eircode: '',
          applianceType: '',
          brand: '',
          modelNumber: '',
          serialNumber: '',
          purchaseDate: '',
          warrantyExpiration: ''
        });
      }
    } catch (error) {
      console.error('Error:', error);
      setErrors({ general: 'Connection error: ' + error.message });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  const showError = (fieldName) => {
    return errors[fieldName] && (
      <p style={{ color: '#ff6b6b', fontSize: '0.75rem', marginTop: '0.25rem' }}>
        {errors[fieldName]}
      </p>
    );
  };
  
  return (
    <div style={{ background: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)', minHeight: '100vh', padding: '2rem 1rem' }}>
      <div style={{ maxWidth: '672px', margin: '0 auto' }}>
        <div style={{ background: 'rgba(255,255,255,0.95)', borderRadius: '1.5rem', overflow: 'hidden' }}>
          <div style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', padding: '1.5rem', textAlign: 'center' }}>
            <h1 style={{ color: 'white', fontSize: '1.875rem', fontWeight: 'bold', margin: 0 }}>
              🏠 House Appliance Inventory
            </h1>
          </div>
          
          <div style={{ padding: '2rem' }}>
            <form onSubmit={handleSubmit}>
              {/* Eircode */}
              <div style={{ marginBottom: '1.25rem' }}>
                <label style={{ fontWeight: 600, color: '#4a5568', marginBottom: '0.5rem', display: 'block', fontSize: '0.875rem' }}>
                  Eircode *
                </label>
                <input
                  type="text"
                  name="eircode"
                  value={formData.eircode}
                  onChange={handleChange}
                  placeholder="e.g., D12 1234 or D12ABCD"
                  required
                  pattern="[A-Za-z][0-9]{2}\s?[A-Za-z0-9]{4}"
                  maxLength="9"
                  style={{
                    width: '100%',
                    padding: '0.75rem 1rem',
                    border: `2px solid ${errors.eircode ? '#ff6b6b' : '#e2e8f0'}`,
                    borderRadius: '0.75rem',
                    fontSize: '0.875rem',
                    color: '#1a202c'
                  }}
                />
                <p style={{ fontSize: '0.75rem', color: '#718096', marginTop: '0.25rem' }}>
                  Format: Letter + 2 numbers + optional space + 4 letters/numbers (e.g., D12 1234, D12ABCD)
                </p>
                {showError('eircode')}
              </div>
              
              {/* Appliance Type */}
              <div style={{ marginBottom: '1.25rem' }}>
                <label style={{ fontWeight: 600, color: '#4a5568', marginBottom: '0.5rem', display: 'block', fontSize: '0.875rem' }}>
                  Appliance Type *
                </label>
                <select
                  name="applianceType"
                  value={formData.applianceType}
                  onChange={handleChange}
                  required
                  style={{
                    width: '100%',
                    padding: '0.75rem 1rem',
                    border: `2px solid ${errors.applianceType ? '#ff6b6b' : '#e2e8f0'}`,
                    borderRadius: '0.75rem',
                    fontSize: '0.875rem',
                    color: '#1a202c',
                    background: 'white'
                  }}
                >
                  <option value="">Select a type</option>
                  {applianceTypes.map(type => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
                {showError('applianceType')}
              </div>
              
              {/* Brand */}
              <div style={{ marginBottom: '1.25rem' }}>
                <label style={{ fontWeight: 600, color: '#4a5568', marginBottom: '0.5rem', display: 'block', fontSize: '0.875rem' }}>
                  Brand *
                </label>
                <input
                  type="text"
                  name="brand"
                  value={formData.brand}
                  onChange={handleChange}
                  placeholder="e.g., Samsung, LG, Bosch"
                  required
                  minLength="2"
                  maxLength="50"
                  style={{
                    width: '100%',
                    padding: '0.75rem 1rem',
                    border: `2px solid ${errors.brand ? '#ff6b6b' : '#e2e8f0'}`,
                    borderRadius: '0.75rem',
                    fontSize: '0.875rem',
                    color: '#1a202c'
                  }}
                />
                {showError('brand')}
              </div>
              
              {/* Model Number */}
              <div style={{ marginBottom: '1.25rem' }}>
                <label style={{ fontWeight: 600, color: '#4a5568', marginBottom: '0.5rem', display: 'block', fontSize: '0.875rem' }}>
                  Model Number *
                </label>
                <input
                  type="text"
                  name="modelNumber"
                  value={formData.modelNumber}
                  onChange={handleChange}
                  placeholder="000-000-0000"
                  required
                  pattern="\d{3}-\d{3}-\d{4}"
                  maxLength="12"
                  style={{
                    width: '100%',
                    padding: '0.75rem 1rem',
                    border: `2px solid ${errors.modelNumber ? '#ff6b6b' : '#e2e8f0'}`,
                    borderRadius: '0.75rem',
                    fontSize: '0.875rem',
                    color: '#1a202c'
                  }}
                />
                <p style={{ fontSize: '0.75rem', color: '#718096', marginTop: '0.25rem' }}>Format: 000-000-0000</p>
                {showError('modelNumber')}
              </div>
              
              {/* Serial Number */}
              <div style={{ marginBottom: '1.25rem' }}>
                <label style={{ fontWeight: 600, color: '#4a5568', marginBottom: '0.5rem', display: 'block', fontSize: '0.875rem' }}>
                  Serial Number *
                </label>
                <input
                  type="text"
                  name="serialNumber"
                  value={formData.serialNumber}
                  onChange={handleChange}
                  placeholder="0000-0000-0000"
                  required
                  pattern="\d{4}-\d{4}-\d{4}"
                  maxLength="14"
                  style={{
                    width: '100%',
                    padding: '0.75rem 1rem',
                    border: `2px solid ${errors.serialNumber ? '#ff6b6b' : '#e2e8f0'}`,
                    borderRadius: '0.75rem',
                    fontSize: '0.875rem',
                    color: '#1a202c'
                  }}
                />
                <p style={{ fontSize: '0.75rem', color: '#718096', marginTop: '0.25rem' }}>Format: 0000-0000-0000</p>
                {showError('serialNumber')}
              </div>
              
              {/* Purchase Date */}
              <div style={{ marginBottom: '1.25rem' }}>
                <label style={{ fontWeight: 600, color: '#4a5568', marginBottom: '0.5rem', display: 'block', fontSize: '0.875rem' }}>
                  Purchase Date *
                </label>
                <input
                  type="date"
                  name="purchaseDate"
                  value={formData.purchaseDate}
                  onChange={handleChange}
                  required
                  style={{
                    width: '100%',
                    padding: '0.75rem 1rem',
                    border: `2px solid ${errors.purchaseDate ? '#ff6b6b' : '#e2e8f0'}`,
                    borderRadius: '0.75rem',
                    fontSize: '0.875rem',
                    color: '#1a202c'
                  }}
                />
                {showError('purchaseDate')}
              </div>
              
              {/* Warranty Expiration */}
              <div style={{ marginBottom: '1.25rem' }}>
                <label style={{ fontWeight: 600, color: '#4a5568', marginBottom: '0.5rem', display: 'block', fontSize: '0.875rem' }}>
                  Warranty Expiration Date *
                </label>
                <input
                  type="date"
                  name="warrantyExpiration"
                  value={formData.warrantyExpiration}
                  onChange={handleChange}
                  required
                  style={{
                    width: '100%',
                    padding: '0.75rem 1rem',
                    border: `2px solid ${errors.warrantyExpiration ? '#ff6b6b' : '#e2e8f0'}`,
                    borderRadius: '0.75rem',
                    fontSize: '0.875rem',
                    color: '#1a202c'
                  }}
                />
                {showError('warrantyExpiration')}
              </div>
              
              {errors.general && (
                <div style={{ background: '#ff6b6b', color: 'white', padding: '1rem', borderRadius: '0.75rem', marginBottom: '1rem' }}>
                  {errors.general}
                </div>
              )}
              
              {successMessage && (
                <div style={{ background: '#4ecdc4', color: 'white', padding: '1rem', borderRadius: '0.75rem', marginBottom: '1rem' }}>
                  ✅ {successMessage}
                </div>
              )}
              
              <button
                type="submit"
                disabled={isSubmitting}
                style={{
                  width: '100%',
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  color: 'white',
                  fontWeight: 'bold',
                  padding: '0.875rem',
                  borderRadius: '0.75rem',
                  border: 'none',
                  cursor: isSubmitting ? 'not-allowed' : 'pointer',
                  fontSize: '1rem',
                  marginTop: '1rem',
                  opacity: isSubmitting ? 0.5 : 1
                }}
              >
                {isSubmitting ? 'Registering...' : '➕ Add to Inventory'}
              </button>
            </form>
            
            <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem', paddingTop: '1.5rem', borderTop: '2px solid #e2e8f0' }}>
              <Link href="/" style={{ background: '#4a5568', color: 'white', padding: '0.75rem 1rem', borderRadius: '0.75rem', textDecoration: 'none', textAlign: 'center', flex: 1 }}>
                🏠 Home
              </Link>
              <Link href="/part-a" style={{ background: '#4a5568', color: 'white', padding: '0.75rem 1rem', borderRadius: '0.75rem', textDecoration: 'none', textAlign: 'center', flex: 1 }}>
                🎬 Cinema Booking →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}