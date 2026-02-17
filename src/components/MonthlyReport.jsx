import { useState, useMemo } from 'react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import './MonthlyReport.css';

const MonthlyReport = ({ transactions, onBack }) => {
    const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

    const months = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
    ];

    const years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i);

    const monthlyData = useMemo(() => {
        const filtered = transactions.filter(t => {
            const tDate = new Date(t.date);
            return tDate.getMonth() === selectedMonth && tDate.getFullYear() === selectedYear;
        });

        const totalIncome = filtered.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
        const totalExpense = filtered.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
        const savings = totalIncome - totalExpense;

        // Category breakdown
        const categoryData = {};
        filtered.filter(t => t.type === 'expense').forEach(t => {
            categoryData[t.category] = (categoryData[t.category] || 0) + t.amount;
        });

        const pieData = Object.entries(categoryData).map(([name, value]) => ({
            name,
            value,
            percentage: ((value / totalExpense) * 100).toFixed(1)
        }));

        // Daily spending trend
        const dailyData = {};
        filtered.forEach(t => {
            const day = new Date(t.date).getDate();
            if (!dailyData[day]) {
                dailyData[day] = { day, income: 0, expense: 0 };
            }
            if (t.type === 'income') {
                dailyData[day].income += t.amount;
            } else {
                dailyData[day].expense += t.amount;
            }
        });

        const trendData = Object.values(dailyData).sort((a, b) => a.day - b.day);

        // Income vs Expense comparison
        const comparisonData = [
            { name: 'Income', amount: totalIncome },
            { name: 'Expense', amount: totalExpense },
            { name: 'Savings', amount: savings }
        ];

        return {
            totalIncome,
            totalExpense,
            savings,
            pieData,
            trendData,
            comparisonData,
            transactions: filtered
        };
    }, [transactions, selectedMonth, selectedYear]);

    const COLORS = ['#667eea', '#764ba2', '#f093fb', '#f5576c', '#4facfe', '#00f2fe', '#fa709a', '#fee140'];

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0,
        }).format(amount);
    };

    const exportToPDF = () => {
        const doc = new jsPDF();

        // Title
        doc.setFontSize(20);
        doc.setTextColor(102, 126, 234);
        doc.text('Expense Tracker - Monthly Report', 14, 20);

        // Period
        doc.setFontSize(12);
        doc.setTextColor(0, 0, 0);
        doc.text(`Period: ${months[selectedMonth]} ${selectedYear}`, 14, 30);

        // Summary
        doc.setFontSize(14);
        doc.text('Financial Summary', 14, 45);

        doc.setFontSize(11);
        doc.text(`Total Income: ${formatCurrency(monthlyData.totalIncome)}`, 14, 55);
        doc.text(`Total Expense: ${formatCurrency(monthlyData.totalExpense)}`, 14, 62);
        doc.text(`Net Savings: ${formatCurrency(monthlyData.savings)}`, 14, 69);

        // Category Breakdown
        if (monthlyData.pieData.length > 0) {
            doc.setFontSize(14);
            doc.text('Category Breakdown', 14, 85);

            const categoryRows = monthlyData.pieData.map(item => [
                item.name,
                formatCurrency(item.value),
                `${item.percentage}%`
            ]);

            doc.autoTable({
                startY: 90,
                head: [['Category', 'Amount', 'Percentage']],
                body: categoryRows,
                theme: 'grid',
                headStyles: { fillColor: [102, 126, 234] }
            });
        }

        // Transactions
        if (monthlyData.transactions.length > 0) {
            doc.addPage();
            doc.setFontSize(14);
            doc.text('All Transactions', 14, 20);

            const transactionRows = monthlyData.transactions.map(t => [
                new Date(t.date).toLocaleDateString('en-IN'),
                t.description,
                t.category,
                t.type,
                formatCurrency(t.amount)
            ]);

            doc.autoTable({
                startY: 25,
                head: [['Date', 'Description', 'Category', 'Type', 'Amount']],
                body: transactionRows,
                theme: 'grid',
                headStyles: { fillColor: [102, 126, 234] }
            });
        }

        // Save
        doc.save(`expense-report-${months[selectedMonth]}-${selectedYear}.pdf`);
    };

    const CustomTooltip = ({ active, payload }) => {
        if (active && payload && payload.length) {
            return (
                <div className="custom-tooltip">
                    <p className="tooltip-label">{payload[0].name}</p>
                    <p className="tooltip-value">{formatCurrency(payload[0].value)}</p>
                    {payload[0].payload.percentage && (
                        <p className="tooltip-percentage">{payload[0].payload.percentage}%</p>
                    )}
                </div>
            );
        }
        return null;
    };

    return (
        <div className="monthly-report-container container">
            <div className="report-header">
                <button className="back-btn" onClick={onBack}>
                    ← Back
                </button>
                <h2 className="report-title">Monthly Financial Report</h2>
                <p className="report-subtitle">Analyze your spending patterns and trends</p>
            </div>

            {/* Period Selection */}
            <div className="period-selector">
                <div className="period-inputs">
                    <div className="input-group">
                        <label className="input-label">Month</label>
                        <select
                            className="input-field"
                            value={selectedMonth}
                            onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
                        >
                            {months.map((month, index) => (
                                <option key={month} value={index}>{month}</option>
                            ))}
                        </select>
                    </div>
                    <div className="input-group">
                        <label className="input-label">Year</label>
                        <select
                            className="input-field"
                            value={selectedYear}
                            onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                        >
                            {years.map(year => (
                                <option key={year} value={year}>{year}</option>
                            ))}
                        </select>
                    </div>
                </div>
                <button className="btn btn-secondary export-btn" onClick={exportToPDF}>
                    <span>📄</span>
                    <span>Export PDF</span>
                </button>
            </div>

            {/* Summary Cards */}
            <div className="summary-grid">
                <div className="summary-card income-card">
                    <div className="summary-icon">💵</div>
                    <div className="summary-info">
                        <p className="summary-label">Total Income</p>
                        <h3 className="summary-value income-value">{formatCurrency(monthlyData.totalIncome)}</h3>
                    </div>
                </div>
                <div className="summary-card expense-card">
                    <div className="summary-icon">💸</div>
                    <div className="summary-info">
                        <p className="summary-label">Total Expense</p>
                        <h3 className="summary-value expense-value">{formatCurrency(monthlyData.totalExpense)}</h3>
                    </div>
                </div>
                <div className="summary-card savings-card">
                    <div className="summary-icon">💎</div>
                    <div className="summary-info">
                        <p className="summary-label">Net Savings</p>
                        <h3 className="summary-value savings-value">{formatCurrency(monthlyData.savings)}</h3>
                        <p className={`savings-rate ${monthlyData.savings >= 0 ? 'positive' : 'negative'}`}>
                            {monthlyData.totalIncome > 0 ? ((monthlyData.savings / monthlyData.totalIncome) * 100).toFixed(1) : 0}% savings rate
                        </p>
                    </div>
                </div>
            </div>

            {/* Charts Grid */}
            <div className="charts-grid">
                {/* Pie Chart */}
                <div className="chart-card">
                    <h3 className="chart-title">Expense Distribution by Category</h3>
                    {monthlyData.pieData.length > 0 ? (
                        <ResponsiveContainer width="100%" height={300}>
                            <PieChart>
                                <Pie
                                    data={monthlyData.pieData}
                                    cx="50%"
                                    cy="50%"
                                    labelLine={false}
                                    label={({ name, percentage }) => `${name}: ${percentage}%`}
                                    outerRadius={100}
                                    fill="#8884d8"
                                    dataKey="value"
                                >
                                    {monthlyData.pieData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip content={<CustomTooltip />} />
                            </PieChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="chart-empty">No expense data available</div>
                    )}
                </div>

                {/* Bar Chart */}
                <div className="chart-card">
                    <h3 className="chart-title">Income vs Expense Comparison</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={monthlyData.comparisonData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                            <XAxis dataKey="name" stroke="#b8b8d1" />
                            <YAxis stroke="#b8b8d1" />
                            <Tooltip content={<CustomTooltip />} />
                            <Bar dataKey="amount" fill="url(#colorGradient)" radius={[8, 8, 0, 0]} />
                            <defs>
                                <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#667eea" stopOpacity={1} />
                                    <stop offset="100%" stopColor="#764ba2" stopOpacity={1} />
                                </linearGradient>
                            </defs>
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* Line Chart */}
                <div className="chart-card full-width">
                    <h3 className="chart-title">Daily Spending Trend</h3>
                    {monthlyData.trendData.length > 0 ? (
                        <ResponsiveContainer width="100%" height={300}>
                            <LineChart data={monthlyData.trendData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                                <XAxis dataKey="day" stroke="#b8b8d1" label={{ value: 'Day of Month', position: 'insideBottom', offset: -5 }} />
                                <YAxis stroke="#b8b8d1" />
                                <Tooltip content={<CustomTooltip />} />
                                <Legend />
                                <Line type="monotone" dataKey="income" stroke="#4facfe" strokeWidth={3} dot={{ r: 5 }} activeDot={{ r: 8 }} />
                                <Line type="monotone" dataKey="expense" stroke="#f5576c" strokeWidth={3} dot={{ r: 5 }} activeDot={{ r: 8 }} />
                            </LineChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="chart-empty">No transaction data available</div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default MonthlyReport;
