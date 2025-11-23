import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import api from '../api';

function Home({ onLogout }) {
  const [user, setUser] = useState(null);
  const [budgets, setBudgets] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [stats, setStats] = useState({
    totalBudget: 0,
    totalSpent: 0,
    remaining: 0,
    savingsGoal: 0
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const userStr = localStorage.getItem('user');
      const currentUser = JSON.parse(userStr);
      setUser(currentUser);

      // Fetch profile for updated data
      const profileRes = await api.get('/users/profile');
      
      const currentMonth = new Date().getMonth() + 1;
      const currentYear = new Date().getFullYear();

      // Fetch budgets
      const budgetRes = await api.get(`/budgets?month=${currentMonth}&year=${currentYear}`);
      setBudgets(budgetRes.data);

      // Fetch expenses
      const expenseRes = await api.get(`/expenses?month=${currentMonth}&year=${currentYear}`);
      setExpenses(expenseRes.data);

      // Calculate stats
      const totalBudget = budgetRes.data.reduce((sum, b) => sum + b.amount, 0);
      const totalSpent = expenseRes.data.reduce((sum, e) => sum + e.amount, 0);
      const remaining = totalBudget - totalSpent;

      setStats({
        totalBudget,
        totalSpent,
        remaining,
        savingsGoal: profileRes.data.savingsGoal || 0
      });
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  const getSpendingByCategory = () => {
    const categoryTotals = {};
    expenses.forEach(expense => {
      categoryTotals[expense.category] = (categoryTotals[expense.category] || 0) + expense.amount;
    });

    const COLORS = ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF', '#FF9F40'];
    
    return Object.keys(categoryTotals).map((category, index) => ({
      name: category,
      value: categoryTotals[category],
      color: COLORS[index % COLORS.length]
    }));
  };

  const getBudgetVsExpense = () => {
    const data = [];
    budgets.forEach(budget => {
      const spent = expenses
        .filter(e => e.category === budget.category)
        .reduce((sum, e) => sum + e.amount, 0);
      
      data.push({
        category: budget.category,
        Budget: budget.amount,
        Expense: spent
      });
    });
    return data;
  };

  const spendingData = getSpendingByCategory();
  const budgetVsExpenseData = getBudgetVsExpense();

  return (
    <div>
      <nav
        className="navbar"
        style={{
          borderRadius: "20px",     // Radius for all corners
          margin: "10px",           // Optional spacing from edges
          overflow: "hidden"        // Keeps inner items rounded
        }}
        >
        <Link
          to="/"
          className="navbar-brand"
          style={{ fontFamily: "Arial narrow", fontSize: "40px" }}
        >
          FinWise
        </Link>

        <div className="navbar-menu">
          <Link to="/report" className="view-report-btn">
            View Report
          </Link>
        </div>
      </nav>

      <div className="container">
        <h2 style={{ marginBottom: '18px', fontFamily:'Arima Koshi', fontSize: '30px', color: '#070505ff' }}>Hello, {user?.name || 'User'}</h2>
        <div className="stats-grid" style={{fontFamily:'Arial'}}>
          <div className="stat-card">
            <div className="stat-label" style={{fontSize: '18px'}}>Total Budget</div>
            <div className="stat-value">₹{stats.totalBudget.toLocaleString()}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label" style={{fontSize: '18px'}}>Total Spent</div>
            <div className="stat-value">₹{stats.totalSpent.toLocaleString()}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label" style={{fontSize: '18px'}}>Remaining</div>
            <div className="stat-value">₹{stats.remaining.toLocaleString()}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label" style={{fontSize: '18px'}}>Savings goal</div>
            <div className="stat-value">₹{stats.savingsGoal.toLocaleString()}</div>
          </div>
        </div>

        <div className="charts-grid">
          <div className="chart-card">
            <h3 style={{fontFamily:'Arial', fontWeight: '800', fontSize: '25px'}}>Spending by category</h3>
            {spendingData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={spendingData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {spendingData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ textAlign: 'center', padding: '40px', color: '#E57373' }}>
                <p>You're exceeding your total budget!</p>
              </div>
            )}
          </div>

          <div className="chart-card">
            <h3 style={{fontFamily:'Arial', fontWeight: '800', fontSize: '25px'}}>Budget Vs Expense by category</h3>
            {budgetVsExpenseData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={budgetVsExpenseData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="category" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="Budget" fill="#FF9F40" />
                  <Bar dataKey="Expense" fill="#FFCE56" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
                <p>No budget data available</p>
              </div>
            )}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            gap: '200px',
            justifyContent: 'center',
            marginTop: '30px'
          }}
        >
          <Link
            to="/budgets"
            className="btn btn-primary"
            style={{ textDecoration: 'none' }}
          >
            Add budgets
          </Link>

          <Link
            to="/expenses"
            className="btn btn-primary"
            style={{ textDecoration: 'none' }}
          >
            Log expenses
          </Link>

          <Link
            to="/report"
            className="btn btn-primary"
            style={{ textDecoration: 'none' }}
          >
            View report
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Home;
