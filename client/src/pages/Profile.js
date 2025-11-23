import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api';

function Profile({ onLogout }) {
  const navigate = useNavigate();
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    monthlyIncome: 0,
    savingsGoal: 0,
    currency: '₹',
    darkMode: false
  });
  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await api.get('/users/profile');
      setProfile(response.data);
    } catch (error) {
      console.error('Error fetching profile:', error);
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');

    try {
      await api.put('/users/profile', profile);
      setMessage('Profile updated successfully!');
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setError('Error updating profile');
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');

    if (passwords.newPassword !== passwords.confirmPassword) {
      setError('New passwords do not match');
      return;
    }

    try {
      await api.put('/users/change-password', {
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword
      });
      setMessage('Password changed successfully!');
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setError(error.response?.data?.message || 'Error changing password');
    }
  };

  const handleResetData = async () => {
    if (window.confirm('Are you sure you want to delete all your data? This action cannot be undone.')) {
      try {
        await api.delete('/users/reset-data');
        setMessage('All data has been deleted successfully!');
        setTimeout(() => setMessage(''), 3000);
      } catch (error) {
        setError('Error deleting data');
      }
    }
  };

  const handleLogout = () => {
    onLogout();
    navigate('/login');
  };

  return (
    <div>
      <nav className="navbar" style={{ borderRadius: "20px", margin: "10px", overflow: "hidden" }}>
        <Link to="/" className="navbar-brand" style={{ fontFamily: "Arial narrow", fontSize: "40px" }}> FinWise </Link>
            <div className="view-report-btn" style={{ display: 'flex', gap: '15px' }}>
                <Link to="/budgets" className="navbar-link" style={{color: '#26899bff', fontWeight: 'bold'}}>Budgets</Link>
                <Link to="/expenses" className="navbar-link" style={{color: '#26899bff', fontWeight: 'bold'}}>Expenses</Link>
                <Link to="/report" className="navbar-link" style={{color: '#26899bff' , fontWeight: 'bold'}}>Report</Link>
                <Link to="/profile" className="navbar-link" style={{color: '#26899bff', fontWeight: 'bold'}}>Profile</Link>
            </div>
       </nav> 

      <div className="container">
        {message && <div className="alert alert-success">✓ {message}</div>}
        {error && <div className="alert alert-danger">⚠ {error}</div>}

        <div className="settings-section">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h3>Account Management</h3>
            <button className="btn btn-danger" onClick={handleLogout}>
              Log Out
            </button>
          </div>
          
          <button 
            className="btn btn-primary" 
            style={{ width: '100%' }}
            onClick={() => {
              const newPassword = prompt('Enter new password:');
              if (newPassword) {
                setPasswords({ ...passwords, newPassword });
              }
            }}
          >
            Change Password
          </button>
        </div>

        <div className="settings-section">
          <h3>Currency Preference</h3>
          <div className="currency-options">
            <label className="currency-option">
              <input
                type="radio"
                name="currency"
                value="₹"
                checked={profile.currency === '₹'}
                onChange={(e) => setProfile({ ...profile, currency: e.target.value })}
              />
              <span>₹</span>
            </label>
            <label className="currency-option">
              <input
                type="radio"
                name="currency"
                value="$"
                checked={profile.currency === '$'}
                onChange={(e) => setProfile({ ...profile, currency: e.target.value })}
              />
              <span>$</span>
            </label>
            <label className="currency-option">
              <input
                type="radio"
                name="currency"
                value="£"
                checked={profile.currency === '£'}
                onChange={(e) => setProfile({ ...profile, currency: e.target.value })}
              />
              <span>£</span>
            </label>
          </div>
          <button className="btn btn-primary" onClick={handleProfileUpdate} style={{ marginTop: '15px' }}>
            Save Preference
          </button>
        </div>

        <div className="settings-section" style={{ background: '#FFFACD' }}>
          <h3>Theme Settings</h3>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>Dark Mode</span>
            <label className="toggle-switch">
              <input
                type="checkbox"
                checked={profile.darkMode}
                onChange={(e) => {
                  setProfile({ ...profile, darkMode: e.target.checked });
                  handleProfileUpdate(e);
                }}
              />
              <span className="toggle-slider"></span>
            </label>
          </div>
        </div>

        <div className="settings-section">
          <h3>Data Management</h3>
          <button 
            className="btn btn-danger" 
            style={{ width: '100%' }}
            onClick={handleResetData}
          >
            Reset All Data
          </button>
        </div>

        <div className="settings-section">
          <h3>Savings Goal (Optional)</h3>
          <input
            type="number"
            className="form-input"
            value={profile.savingsGoal}
            onChange={(e) => setProfile({ ...profile, savingsGoal: parseFloat(e.target.value) || 0 })}
            placeholder="Enter your savings goal"
          />
          <button className="btn btn-primary" onClick={handleProfileUpdate} style={{ marginTop: '15px' }}>
            Save Goal
          </button>
        </div>
      </div>
    </div>
  );
}

export default Profile;
