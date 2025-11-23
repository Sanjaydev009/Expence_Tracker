import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';

function Report({ onLogout }) {
  const [budgets, setBudgets] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [reportData, setReportData] = useState([]);
  const [overBudget, setOverBudget] = useState(0);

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

      // Generate report
      generateReport(budgetRes.data, expenseRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  const generateReport = (budgetData, expenseData) => {
    const report = [];
    let totalBudget = 0;
    let totalSpending = 0;
    let overBudgetAmount = 0;

    budgetData.forEach(budget => {
      const spent = expenseData
        .filter(e => e.category === budget.category)
        .reduce((sum, e) => sum + e.amount, 0);
      
      const difference = budget.amount - spent;
      totalBudget += budget.amount;
      totalSpending += spent;

      if (difference < 0) {
        overBudgetAmount += Math.abs(difference);
      }

      report.push({
        category: budget.category,
        budget: budget.amount,
        spending: spent,
        difference: difference
      });
    });

    // Add total row
    report.push({
      category: 'Total',
      budget: totalBudget,
      spending: totalSpending,
      difference: totalBudget - totalSpending
    });

    setReportData(report);
    setOverBudget(overBudgetAmount);
  };

  const downloadPDF = () => {
    // Create a printable version of the report
    const printWindow = window.open('', '', 'height=600,width=800');
    
    const currentDate = new Date().toLocaleDateString('en-IN', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
    
    printWindow.document.write('<html><head><title>Monthly Budget Report</title>');
    printWindow.document.write('<style>');
    printWindow.document.write('body { font-family: Arial, sans-serif; padding: 40px; }');
    printWindow.document.write('h1 { color: #E57373; text-align: center; margin-bottom: 30px; }');
    printWindow.document.write('.date { text-align: center; color: #666; margin-bottom: 20px; }');
    printWindow.document.write('.alert { background: #FFF0F0; border: 2px solid #E57373; padding: 15px; border-radius: 8px; text-align: center; margin-bottom: 30px; }');
    printWindow.document.write('table { width: 100%; border-collapse: collapse; margin: 20px 0; }');
    printWindow.document.write('th { background: #4A90E2; color: white; padding: 15px; text-align: left; }');
    printWindow.document.write('td { padding: 12px 15px; border-bottom: 1px solid #ddd; }');
    printWindow.document.write('tr:nth-child(even) { background: #f8f9fa; }');
    printWindow.document.write('.total-row { background: #D6E9F8 !important; font-weight: bold; }');
    printWindow.document.write('.positive { color: #4CAF50; font-weight: bold; }');
    printWindow.document.write('.negative { color: #E57373; font-weight: bold; }');
    printWindow.document.write('.text-center { text-align: center; }');
    printWindow.document.write('</style>');
    printWindow.document.write('</head><body>');
    
    printWindow.document.write('<h1>MONTHLY BUDGET REPORT</h1>');
    printWindow.document.write(`<p class="date">Generated on: ${currentDate}</p>`);
    
    if (overBudget > 0) {
      printWindow.document.write(`<div class="alert">You're ₹${overBudget.toLocaleString()} over budget this month</div>`);
    }
    
    printWindow.document.write('<table>');
    printWindow.document.write('<thead><tr>');
    printWindow.document.write('<th>Category</th>');
    printWindow.document.write('<th class="text-center">Budget</th>');
    printWindow.document.write('<th class="text-center">Spending</th>');
    printWindow.document.write('<th class="text-center">Difference</th>');
    printWindow.document.write('</tr></thead><tbody>');
    
    reportData.forEach((item) => {
      const rowClass = item.category === 'Total' ? 'total-row' : '';
      const diffClass = item.difference >= 0 ? 'positive' : 'negative';
      const diffSign = item.difference >= 0 ? '+' : '-';
      
      printWindow.document.write(`<tr class="${rowClass}">`);
      printWindow.document.write(`<td>${item.category}</td>`);
      printWindow.document.write(`<td class="text-center">₹${item.budget.toLocaleString()}</td>`);
      printWindow.document.write(`<td class="text-center">₹${item.spending.toLocaleString()}</td>`);
      printWindow.document.write(`<td class="text-center ${diffClass}">${diffSign} ₹${Math.abs(item.difference).toLocaleString()}</td>`);
      printWindow.document.write('</tr>');
    });
    
    printWindow.document.write('</tbody></table>');
    printWindow.document.write('<p style="text-align: center; margin-top: 40px; color: #666; font-size: 12px;">Generated by FinWise Expense Tracker</p>');
    printWindow.document.write('</body></html>');
    
    printWindow.document.close();
    printWindow.focus();
    
    // Trigger print dialog
    setTimeout(() => {
      printWindow.print();
    }, 250);
  };

  return (
    <div>
      <nav className="navbar"
        style={{
        borderRadius: "20px",     // Radius for all corners
        margin: "10px",           // Optional spacing from edges
        overflow: "hidden"        // Keeps inner items rounded
        }}
        >
        <Link to="/" className="navbar-brand"
            style={{ fontFamily: "Arial narrow", fontSize: "40px" }}
            >
            FinWise
            </Link>
      
        <div className="view-report-btn" style={{ display: 'flex', gap: '15px' }}>
            <Link to="/budgets" className="navbar-link" style={{color: '#26899bff', fontWeight: 'bold'}}>Budgets</Link>
            <Link to="/expenses" className="navbar-link" style={{color: '#26899bff', fontWeight: 'bold'}}>Expenses</Link>
            <Link to="/report" className="navbar-link" style={{color: '#26899bff' , fontWeight: 'bold'}}>Report</Link>
            <Link to="/profile" className="navbar-link" style={{color: '#26899bff', fontWeight: 'bold'}}>Profile</Link>
        </div>
      </nav>

      <div className="container">
        <div className="card">
          <h2 style={{ color: '#f10707ff', fontFamily: 'Bell MT', marginBottom: '30px', textAlign: 'center', fontSize: '35px', fontWeight: 'bold' }}>
            MONTHLY BUDGET REPORT
          </h2>

          {overBudget > 0 && (
            <div style={{ 
              textAlign: 'center', 
              padding: '18px 20px', 
              background: 'white', 
              border: '2px solid #ddd',
              borderRadius: '50px',
              marginBottom: '30px',
              fontSize: '18px',
              maxWidth: '600px',
              margin: '0 auto 30px auto'
            }}>
              You're a <span style={{ color: '#ec2f2fff', fontWeight: 'bold', fontSize: '20px' }}>₹{overBudget.toLocaleString()}</span> over budget this month
            </div>
          )}

          <div style={{ overflowX: 'auto' }}>
            <table style={{ 
              width: '70%', 
              borderCollapse: 'collapse',
              margin: '20px auto',
              fontSize: '16px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
            }}>
              <thead>
                <tr style={{ background: 'linear-gradient(135deg, #4A90E2 0%, #357ABD 100%)' }}>
                  <th style={{ 
                    padding: '18px 20px', 
                    textAlign: 'left', 
                    color: 'white', 
                    fontWeight: '600',
                    fontSize: '16px',
                    borderRight: '1px solid rgba(255,255,255,0.2)'
                  }}>Category</th>
                  <th style={{ 
                    padding: '18px 20px', 
                    textAlign: 'center', 
                    color: 'white', 
                    fontWeight: '600',
                    fontSize: '16px',
                    borderRight: '1px solid rgba(255,255,255,0.2)'
                  }}>Budget</th>
                  <th style={{ 
                    padding: '18px 20px', 
                    textAlign: 'center', 
                    color: 'white', 
                    fontWeight: '600',
                    fontSize: '16px',
                    borderRight: '1px solid rgba(255,255,255,0.2)'
                  }}>Spending</th>
                  <th style={{ 
                    padding: '18px 20px', 
                    textAlign: 'center', 
                    color: 'white', 
                    fontWeight: '600',
                    fontSize: '16px'
                  }}>Difference</th>
                </tr>
              </thead>
              <tbody>
                {reportData.map((item, index) => (
                  <tr 
                    key={index} 
                    style={{ 
                      background: item.category === 'Total' 
                        ? 'linear-gradient(135deg, #D6E9F8 0%, #C5DFF5 100%)' 
                        : index % 2 === 0 ? '#E8F4FD' : '#F5FAFF',
                      fontWeight: item.category === 'Total' ? 'bold' : 'normal',
                      fontSize: item.category === 'Total' ? '17px' : '15px'
                    }}
                  >
                    <td style={{ 
                      padding: '16px 20px', 
                      borderBottom: '1px solid #ddd',
                      color: '#333'
                    }}>{item.category}</td>
                    <td style={{ 
                      padding: '16px 20px', 
                      textAlign: 'center', 
                      borderBottom: '1px solid #ddd',
                      color: '#333'
                    }}>₹{item.budget.toLocaleString()}</td>
                    <td style={{ 
                      padding: '16px 20px', 
                      textAlign: 'center', 
                      borderBottom: '1px solid #ddd',
                      color: '#333'
                    }}>₹{item.spending.toLocaleString()}</td>
                    <td style={{ 
                      padding: '16px 20px', 
                      textAlign: 'center', 
                      borderBottom: '1px solid #ddd',
                      color: item.difference >= 0 ? '#4CAF50' : '#E57373',
                      fontWeight: '600'
                    }}>
                      {item.difference >= 0 ? '+ ' : '- '}₹{Math.abs(item.difference).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div style={{ textAlign: 'center', marginTop: '40px' }}>
            <button 
              style={{
                background: 'linear-gradient(135deg, #4A90E2 0%, #357ABD 100%)',
                color: 'white',
                padding: '14px 40px',
                border: 'none',
                borderRadius: '8px',
                fontSize: '16px',
                fontWeight: '600',
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(74, 144, 226, 0.3)',
                transition: 'transform 0.2s'
              }}
              onClick={downloadPDF}
              onMouseOver={(e) => e.target.style.transform = 'translateY(-2px)'}
              onMouseOut={(e) => e.target.style.transform = 'translateY(0)'}
            >
              Download PDF
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Report;
