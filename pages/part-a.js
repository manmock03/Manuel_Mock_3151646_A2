'use client';
import { useState } from 'react';
import Link from 'next/link';

export default function PartA() {
  const [formData, setFormData] = useState({
    movie: '',
    showtime: '',
    mobile: ''
  });

  const today = new Date().toLocaleDateString("en-IE", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric"
  });
  
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  
  const movies = {
    'Dune: Part Two': ['14:00', '17:30', '20:45'],
    'Kung Fu Panda 4': ['15:15', '18:00'],
    'Poor Things': ['16:00', '19:15', '22:00'],
    'Ted': ['17:15','20:00','23:15'],
    'Rango': ['14:30','18:15','21:30']
  };
  
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setMessage('');
    setError('');
  };
  
  const validateMobile = (mobile) => {
    const mobileRegex = /^(08[3-9]\d{7}|0\d{8,10})$/;
    return mobileRegex.test(mobile);
  };
  
  const handleSubmit = (e) => {
    e.preventDefault();
    
    const { movie, showtime, mobile } = formData;
    
    if (!movie) {
      setError('Please select a movie');
      return;
    }
    
    if (!showtime) {
      setError('Please select a showtime');
      return;
    }
    
    if (!mobile || !validateMobile(mobile)) {
      setError('Please enter a valid mobile number (e.g., 0871234567)');
      return;
    }
    
    setMessage(`🎬 Your booking for "${movie}" on ${today} at ${showtime} has been confirmed! A confirmation text has been sent to ${mobile}`);
    setError('');
  };
  
  return (
    <div className="cinema-container">
      <div className="max-w-md mx-auto">
        <div className="cinema-card">
          <div className="cinema-header">
            <h1>🎫 Cinema Ticket Booking</h1>
          </div>
          
          <div className="cinema-form">
            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <label className="cinema-label">Movie *</label>
                <select
                  name="movie"
                  value={formData.movie}
                  onChange={handleChange}
                  className="cinema-select"
                >
                  <option value="">Select a movie</option>
                  {Object.keys(movies).map((movie) => (
                    <option key={movie} value={movie}>
                      {movie}
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="mb-4">
                <label className="cinema-label">Showtime *</label>
                <select
                  name="showtime"
                  value={formData.showtime}
                  onChange={handleChange}
                  disabled={!formData.movie}
                  className="cinema-select"
                >
                  <option value="">Select a showtime</option>
                  {formData.movie && movies[formData.movie].map((time) => (
                    <option key={time} value={time}>
                      {time}
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="mb-4">
                <label className="cinema-label">Mobile Number *</label>
                <input
                  type="tel"
                  name="mobile"
                  value={formData.mobile}
                  onChange={handleChange}
                  placeholder="e.g., 0871234567"
                  className="cinema-input"
                />
                <p className="field-hint">
                  Format: 0871234567 (8-10 digits)
                </p>
              </div>
              
              {error && (
                <div className="error-message">
                  {error}
                </div>
              )}
              
              {message && (
                <div className="success-message">
                  {message}
                </div>
              )}
              
              <button type="submit" className="cinema-button">
                🎟️ Book Tickets
              </button>
            </form>
            
            <div className="cinema-nav-buttons">
              <Link href="/" className="nav-button">
                🏠 Home
              </Link>
              <Link href="/part-b-c" className="nav-button">
                📦 Appliance Inventory →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}