import { useState, useMemo } from 'react';
import './TransactionList.css';

const TransactionList = ({ transactions, onDelete, onBack }) => {
    const [filters, setFilters] = useState({
        type: 'all',
        category: 'all',
        month: new Date().getMonth(),
        year: new Date().getFullYear(),
    });

    const [searchTerm, setSearchTerm] = useState('');

    const categories = ['Food', 'Travel', 'Shopping', 'Bills', 'Salary', 'Freelance', 'Investment', 'Others'];

    const filteredTransactions = useMemo(() => {
        return transactions.filter(transaction => {
            const tDate = new Date(transaction.date);

            // Type filter
            if (filters.type !== 'all' && transaction.type !== filters.type) {
                return false;
            }

            // Category filter
            if (filters.category !== 'all' && transaction.category !== filters.category) {
                return false;
            }

            // Month filter
            if (tDate.getMonth() !== filters.month) {
                return false;
            }

            // Year filter
            if (tDate.getFullYear() !== filters.year) {
                return false;
            }

            // Search filter
            if (searchTerm && !transaction.description.toLowerCase().includes(searchTerm.toLowerCase())) {
                return false;
            }

            return true;
        });
    }, [transactions, filters, searchTerm]);

    const stats = useMemo(() => {
        const income = filteredTransactions
            .filter(t => t.type === 'income')
            .reduce((sum, t) => sum + t.amount, 0);

        const expense = filteredTransactions
            .filter(t => t.type === 'expense')
            .reduce((sum, t) => sum + t.amount, 0);

        return { income, expense, balance: income - expense };
    }, [filteredTransactions]);

    const getCategoryIcon = (category) => {
        const icons = {
            Food: '🍔',
            Travel: '✈️',
            Shopping: '🛍️',
            Bills: '📄',
            Salary: '💰',
            Freelance: '💼',
            Investment: '📈',
            Others: '📦',
        };
        return icons[category] || '📦';
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0,
        }).format(amount);
    };

    const months = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
    ];

    const years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i);

    return (
        <div className="transaction-list-container container">
            <div className="list-header">
                <button className="back-btn" onClick={onBack}>
                    ← Back
                </button>
                <h2 className="list-title">All Transactions</h2>
                <p className="list-subtitle">View and manage your financial records</p>
            </div>

            {/* Filter Section */}
            <div className="filters-card">
                <h3 className="filters-title">Filters</h3>

                <div className="filters-grid">
                    {/* Search */}
                    <div className="filter-group">
                        <label className="filter-label">Search</label>
                        <input
                            type="text"
                            className="input-field"
                            placeholder="Search transactions..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>

                    {/* Type Filter */}
                    <div className="filter-group">
                        <label className="filter-label">Type</label>
                        <select
                            className="input-field"
                            value={filters.type}
                            onChange={(e) => setFilters(prev => ({ ...prev, type: e.target.value }))}
                        >
                            <option value="all">All Types</option>
                            <option value="income">Income</option>
                            <option value="expense">Expense</option>
                        </select>
                    </div>

                    {/* Category Filter */}
                    <div className="filter-group">
                        <label className="filter-label">Category</label>
                        <select
                            className="input-field"
                            value={filters.category}
                            onChange={(e) => setFilters(prev => ({ ...prev, category: e.target.value }))}
                        >
                            <option value="all">All Categories</option>
                            {categories.map(cat => (
                                <option key={cat} value={cat}>{cat}</option>
                            ))}
                        </select>
                    </div>

                    {/* Month Filter */}
                    <div className="filter-group">
                        <label className="filter-label">Month</label>
                        <select
                            className="input-field"
                            value={filters.month}
                            onChange={(e) => setFilters(prev => ({ ...prev, month: parseInt(e.target.value) }))}
                        >
                            {months.map((month, index) => (
                                <option key={month} value={index}>{month}</option>
                            ))}
                        </select>
                    </div>

                    {/* Year Filter */}
                    <div className="filter-group">
                        <label className="filter-label">Year</label>
                        <select
                            className="input-field"
                            value={filters.year}
                            onChange={(e) => setFilters(prev => ({ ...prev, year: parseInt(e.target.value) }))}
                        >
                            {years.map(year => (
                                <option key={year} value={year}>{year}</option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Quick Stats */}
                <div className="quick-stats">
                    <div className="quick-stat income">
                        <span className="quick-stat-label">Income</span>
                        <span className="quick-stat-value">{formatCurrency(stats.income)}</span>
                    </div>
                    <div className="quick-stat expense">
                        <span className="quick-stat-label">Expense</span>
                        <span className="quick-stat-value">{formatCurrency(stats.expense)}</span>
                    </div>
                    <div className="quick-stat balance">
                        <span className="quick-stat-label">Balance</span>
                        <span className="quick-stat-value">{formatCurrency(stats.balance)}</span>
                    </div>
                </div>
            </div>

            {/* Transactions List */}
            <div className="transactions-card">
                <div className="transactions-header">
                    <h3 className="transactions-title">
                        {filteredTransactions.length} Transaction{filteredTransactions.length !== 1 ? 's' : ''}
                    </h3>
                </div>

                {filteredTransactions.length > 0 ? (
                    <div className="transactions-grid">
                        {filteredTransactions.map((transaction) => (
                            <div key={transaction.id} className={`transaction-card ${transaction.type}`}>
                                <div className="transaction-card-header">
                                    <div className="transaction-card-icon">
                                        {getCategoryIcon(transaction.category)}
                                    </div>
                                    <div className="transaction-card-info">
                                        <h4 className="transaction-card-description">{transaction.description}</h4>
                                        <p className="transaction-card-meta">
                                            <span className={`badge badge-${transaction.type}`}>{transaction.type}</span>
                                            <span className="meta-separator">•</span>
                                            <span>{transaction.category}</span>
                                        </p>
                                    </div>
                                </div>

                                <div className="transaction-card-footer">
                                    <div className="transaction-card-details">
                                        <p className="transaction-card-date">
                                            📅 {new Date(transaction.date).toLocaleDateString('en-IN', {
                                                day: 'numeric',
                                                month: 'short',
                                                year: 'numeric'
                                            })}
                                        </p>
                                        <h3 className={`transaction-card-amount ${transaction.type}`}>
                                            {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
                                        </h3>
                                    </div>
                                    <button
                                        className="delete-btn"
                                        onClick={() => {
                                            if (window.confirm('Are you sure you want to delete this transaction?')) {
                                                onDelete(transaction.id);
                                            }
                                        }}
                                    >
                                        🗑️
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="empty-state">
                        <div className="empty-icon">📭</div>
                        <h3>No transactions found</h3>
                        <p>Try adjusting your filters or add a new transaction</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default TransactionList;
