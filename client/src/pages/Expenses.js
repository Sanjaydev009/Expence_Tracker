import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';

function Expenses({ onLogout }) {
  const [date, setDate] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [budgets, setBudgets] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [runningTotals, setRunningTotals] = useState({});
  const [error, setError] = useState('');
  const [warning, setWarning] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const currentMonth = new Date().getMonth() + 1;
      const currentYear = new Date().getFullYear();

      // Fetch budgets
      const budgetRes = await api.get(`/budgets?month=${currentMonth}&year=${currentYear}`);
      setBudgets(budgetRes.data);

      // Fetch expenses
      const expenseRes = await api.get(`/expenses?month=${currentMonth}&year=${currentYear}`);
      setExpenses(expenseRes.data);

      // Calculate running totals
      calculateRunningTotals(budgetRes.data, expenseRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  const calculateRunningTotals = (budgetData, expenseData) => {
    const totals = {};
    budgetData.forEach(budget => {
      const spent = expenseData
        .filter(e => e.category === budget.category)
        .reduce((sum, e) => sum + e.amount, 0);
      
      totals[budget.category] = {
        budget: budget.amount,
        spent: spent,
        remaining: budget.amount - spent
      };
    });
    setRunningTotals(totals);
  };

  const handleSave = async () => {
    setError('');
    setWarning('');
    setSuccess('');

    // Check if budgets exist
    if (budgets.length === 0) {
      setError('Cannot log expenses before budget is added');
      return;
    }

    if (!date || !category || !amount) {
      setError('Please fill all required fields (Date, Category, Amount)');
      return;
    }

    if (parseFloat(amount) <= 0) {
      setError('Amount must be greater than 0');
      return;
    }

    try {
      await api.post('/expenses', {
        date,
        category,
        description,
        amount: parseFloat(amount) || 0
      });

      // Check if exceeding budget
      const categoryBudget = budgets.find(b => b.category === category);
      if (categoryBudget) {
        const currentSpent = expenses
          .filter(e => e.category === category)
          .reduce((sum, e) => sum + e.amount, 0);
        
        if (currentSpent + (parseFloat(amount) || 0) > categoryBudget.amount) {
          setWarning(`You're ${category.toLowerCase()} expenses are exceeding the allocated budgets!`);
        }
      }

      setSuccess('Expense logged successfully!');
      setDate('');
      setCategory('');
      setDescription('');
      setAmount('');
      
      fetchData();
      setTimeout(() => {
        setSuccess('');
        setWarning('');
      }, 3000);
    } catch (error) {
      setError('Error saving expense. Please try again.');
    }
  };

  const getExceedingCategory = () => {
    for (const cat in runningTotals) {
      if (runningTotals[cat].spent > runningTotals[cat].budget) {
        return cat;
      }
    }
    return null;
  };

  const exceedingCategory = getExceedingCategory();

  return (
    <div>
      <nav className="navbar" style={{ borderRadius: "20px", margin: "10px", overflow: "hidden" }}>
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
          <h2 style={{ color: '#ec2525ff', fontFamily:'Bell MT', fontSize: '35px', marginBottom: '30px', textAlign: 'center' }}>ADD EXPENSES</h2>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '30px', marginBottom: '20px', maxWidth: '700px', margin: '0 auto' }}>
            <div className="form-group">
              <label className="form-label" style={{ fontWeight: '600', fontSize: '16px', marginBottom: '10px', marginLeft:'50px' }}>Date</label>
              <input
                type="date"
                className="form-input"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                placeholder="Spending Date"
                style={{ background: '#FFFACD', border: '1px solid #ddd', padding: '12px' }}
              />
            </div>

            <div className="form-group">
              <label className="form-label" style={{ fontWeight: '600', fontSize: '16px', marginBottom: '10px' }}>Category</label>
              <select
                className="form-select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                style={{ background: '#FFFACD', border: '1px solid #ddd', padding: '12px' }}
              >
                <option value="">Select Category</option>
                {budgets.map(budget => (
                  <option key={budget.category} value={budget.category}>{budget.category}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" style={{ fontWeight: '600', fontSize: '16px', marginBottom: '10px' }}>Amount</label>
              <input
                type="number"
                className="form-input"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                style={{ background: '#FFFACD', border: '1px solid #ddd', padding: '12px' }}
                placeholder="₹0"
              />
            </div>

            {/* <div className="form-group">
              <label className="form-label" style={{ fontWeight: '600', fontSize: '16px', marginBottom: '10px' }}>Description</label>
              <div style={{ display: 'flex', gap: '10px' }}>
                <input
                  type="text"
                  className="form-input"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  style={{ background: '#FFFACD', border: '1px solid #ddd', padding: '12px', flex: 1 }}
                  placeholder="Enter description"
                />
              </div>
            </div> */}
          </div>

          {error && (
            <div className="alert alert-danger" style={{ marginTop: '20px' }}>
              ⚠ {error}
            </div>
          )}
          
          <div style={{ maxWidth: '500px', margin: '0 auto' }}>
            <div style={{ 
              background: '#6366F1', 
              color: 'white',
              padding: '15px',
              borderRadius: '0',
              marginTop: '30px',
              boxShadow: 'none'
            }}>
              <h3 style={{ 
                textAlign: 'center', 
                marginBottom: '0', 
                fontSize: '16px', 
                fontWeight: '600', 
                letterSpacing: '1px' 
              }}>
                RUNNING TOTAL
              </h3>
            </div>

            <div style={{ 
              background: '#FFF5E6', 
              padding: '25px', 
              borderRadius: '0',
              border: '1px solid #e0e0e0',
              marginTop: '0'   // stays aligned with header
            }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '15px', paddingBottom: '10px', borderBottom: '2px solid #e0e0e0' }}>
              <div style={{ color: '#FF6B6B', fontWeight: '600', fontSize: '15px' }}>Category</div>
              <div style={{ color: '#FF6B6B', fontWeight: '600', fontSize: '15px', textAlign: 'right' }}>Total</div>
            </div>
            {Object.keys(runningTotals).length > 0 ? (
              Object.keys(runningTotals).map((cat, index) => (
                <div 
                  key={cat} 
                  style={{ 
                    display: 'grid', 
                    gridTemplateColumns: '1fr 1fr', 
                    gap: '20px',
                    padding: '12px 0',
                    borderBottom: index < Object.keys(runningTotals).length - 1 ? '1px solid #f0e0d0' : 'none',
                    color: '#040404ff',
                    fontSize: '14px'
                  }}
                >
                  <span>{cat}</span>
                  <span style={{ textAlign: 'right' }}>₹{runningTotals[cat].spent.toLocaleString()}</span>
                </div>
              ))
            ) : (
              <div style={{ textAlign: 'center', color: '#666', padding: '20px' }}>
                No expenses logged yet
              </div>
            )}
            
          </div>
        </div>
            
          {exceedingCategory && (
            <div style={{
              background: '#FF4444',
              color: 'white',
              padding: '15px 20px',
              borderRadius: '5px',
              marginTop: '20px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '10px',
              float: 'right',
              maxWidth: '400px',
              fontSize: '15px'
            }}>
              <span style={{ fontSize: '20px', fontWeight: 'bold' }}>⚠</span>
              <span style={{ fontWeight: '500' }}>
                You're {exceedingCategory.toLowerCase()} expenses are exceeding the allocated budgets!
              </span>
            </div>
          )}

          <div style={{ clear: 'both', textAlign: 'center', marginTop: exceedingCategory ? '80px' : '30px' }}>
            <button 
              className="btn btn-black" 
              onClick={handleSave}
              style={{ padding: '12px 50px' }}
            >
              Save
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Expenses;
