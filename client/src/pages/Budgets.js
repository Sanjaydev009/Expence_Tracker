import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';

function Budgets({ onLogout }) {
  const [monthlyIncome, setMonthlyIncome] = useState(0);
  const [budgetItems, setBudgetItems] = useState([
    { id: 1, category: 'Food', amount: '' },
    { id: 2, category: 'Utilities', amount: '' },
    { id: 3, category: 'Transport', amount: '' },
    { id: 4, category: 'Personal', amount: '' },
    { id: 5, category: 'Entertainment', amount: '' }
  ]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // Fetch user profile
      const profileRes = await api.get('/users/profile');
      setMonthlyIncome(profileRes.data.monthlyIncome || 0);

      // Fetch existing budgets
      const currentMonth = new Date().getMonth() + 1;
      const currentYear = new Date().getFullYear();
      const budgetRes = await api.get(`/budgets?month=${currentMonth}&year=${currentYear}`);

      if (budgetRes.data.length > 0) {
        const loadedBudgets = budgetRes.data.map((budget, index) => ({
          id: index + 1,
          category: budget.category,
          amount: budget.amount
        }));
        setBudgetItems(loadedBudgets);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  const handleIncomeChange = async (e) => {
    const value = parseFloat(e.target.value) || 0;
    setMonthlyIncome(value);
  };

  const handleIncomeReset = async () => {
    try {
      await api.put('/users/profile', { monthlyIncome });
      setSuccess('Monthly income updated!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      console.error('Error updating income:', error);
    }
  };

  const handleCategoryChange = (id, value) => {
    setBudgetItems(prev =>
      prev.map(item => (item.id === id ? { ...item, category: value } : item))
    );
  };

  const handleAmountChange = (id, value) => {
    setBudgetItems(prev =>
      prev.map(item => (item.id === id ? { ...item, amount: value } : item))
    );
  };

  const addBudgetRow = () => {
    const newId = budgetItems.length > 0 ? Math.max(...budgetItems.map(b => b.id)) + 1 : 1;
    setBudgetItems(prev => [...prev, { id: newId, category: '', amount: '' }]);
  };

  const removeBudgetRow = (id) => {
    if (budgetItems.length > 1) {
      setBudgetItems(prev => prev.filter(item => item.id !== id));
    }
  };

  const handleSave = async () => {
    setError('');
    setSuccess('');

    // Filter out empty budgets
    const validBudgets = budgetItems.filter(item => item.category && item.amount);

    const totalBudget = validBudgets.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);

    if (totalBudget > monthlyIncome) {
      setError("You're allocating more than your income!");
      return;
    }

    try {
      const currentMonth = new Date().getMonth() + 1;
      const currentYear = new Date().getFullYear();

      for (const item of validBudgets) {
        await api.post('/budgets', {
          category: item.category,
          amount: parseFloat(item.amount),
          month: currentMonth,
          year: currentYear
        });
      }

      setSuccess('Budget saved successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      setError('Error saving budget. Please try again.');
    }
  };

  return (
    <div>
      <nav className="navbar" style={{ borderRadius: "20px", margin: "10px", overflow: "hidden"}}>
        <Link to="/" className="navbar-brand" style={{ fontFamily: "Arial narrow", fontSize: "40px" }}>FinWise</Link>
        <div className="view-report-btn" style={{ display: 'flex', gap: '15px' }}>
          <Link to="/budgets" className="navbar-link" style={{color: '#26899bff', fontWeight: 'bold'}}>Budgets</Link>
          <Link to="/expenses" className="navbar-link" style={{color: '#26899bff', fontWeight: 'bold'}}>Expenses</Link>
          <Link to="/report" className="navbar-link" style={{color: '#26899bff' , fontWeight: 'bold'}}>Report</Link>
          <Link to="/profile" className="navbar-link" style={{color: '#26899bff', fontWeight: 'bold'}}>Profile</Link>
        </div>
      </nav>

      <div className="container">
        <div className="card">
          <h2 style={{ color: '#ef2626ff', fontFamily:'Bell MT', fontSize: '35px', marginBottom: '30px', textAlign: 'center' }}>ADD BUDGETS</h2>

          <div className="form-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label className="form-label" style={{ color: '#ef2626ff', fontSize: '28px', fontFamily:'calibri' }}>Monthly Income</label>
              <button 
                className="btn btn-primary" 
                style={{ fontSize: '14px', padding: '6px 16px', marginBottom: '10px' }}
                onClick={handleIncomeReset}
              >
                Reset
              </button>
            </div>
            <input
              type="number"
              className="form-input"
              value={monthlyIncome}
              onChange={handleIncomeChange}
              style={{ background: '#E3F2FD', border: 'none', fontSize: '20px', fontWeight: '500' }}
              placeholder="₹32,000"
            />
          </div>

          <div
            style={{
                background: 'linear-gradient(135deg, #E3F2FD 0%, #BBDEFB 100%)',
                padding: '25px',
                borderRadius: '10px',
                marginTop: '30px',
                maxWidth: '600px',     // ⭐ reduce background size
                margin: '0 auto'       // ⭐ center it
            }}
            >
            
            <div style={{ maxWidth: '500px', margin: '0 auto' }}>
                <div
                style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '30px',
                    marginBottom: '20px'
                }}
                >
                <div>
                    <h4
                    style={{
                        color: '#42A5F5',
                        marginBottom: '15px',
                        textAlign: 'center',
                        fontSize: '25px',
                        fontFamily: 'calibri'
                    }}
                    >
                    Budget category
                    </h4>
                </div>
                <div>
                    <h4
                    style={{
                        color: '#42A5F5',
                        marginBottom: '15px',
                        textAlign: 'center',
                        fontSize: '25px',
                        fontFamily: 'calibri'
                    }}
                    >
                    Budget amount
                    </h4>
                </div>
                </div>

                {budgetItems.map((item) => (
                <div
                    key={item.id}
                    style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '30px',
                    marginBottom: '15px',
                    alignItems: 'center'
                    }}
                >
                    <div>
                    <input
                        type="text"
                        className="form-input"
                        value={item.category}
                        onChange={(e) => handleCategoryChange(item.id, e.target.value)}
                        placeholder="Enter category"
                        style={{ background: 'white', border: '1px solid #ddd' }}
                    />
                    </div>
                    <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <input
                        type="number"
                        className="form-input"
                        value={item.amount}
                        onChange={(e) => handleAmountChange(item.id, e.target.value)}
                        placeholder="₹0"
                        style={{ background: 'white', border: '1px solid #ddd', flex: 1 }}
                    />
                    {budgetItems.length > 1 && (
                        <button
                        onClick={() => removeBudgetRow(item.id)}
                        style={{
                            background: '#E57373',
                            color: 'white',
                            border: 'none',
                            borderRadius: '5px',
                            padding: '10px 15px',
                            cursor: 'pointer',
                            fontSize: '14px'
                        }}
                        >
                        Remove
                        </button>
                    )}
                    </div>
                </div>
                ))}

                <div style={{ textAlign: 'center', marginTop: '20px' }}>
                <button
                    className="btn btn-primary"
                    onClick={addBudgetRow}
                    style={{ fontSize: '14px', padding: '10px 20px' }}
                >
                    + Add Category
                </button>
                </div>
            </div>
            </div>

          {error && <div className="alert alert-danger" style={{ marginTop: '20px' }}>⚠ {error}</div>}
          {success && <div className="alert alert-success" style={{ marginTop: '20px' }}>✓ {success}</div>}

          <div style={{ textAlign: 'center', marginTop: '30px' }}>
            <button className="btn btn-black" onClick={handleSave} style={{ padding: '12px 40px' }}>
              Save Budget
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Budgets;
