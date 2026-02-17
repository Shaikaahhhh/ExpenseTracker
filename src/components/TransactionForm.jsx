import { useState } from 'react';
import './TransactionForm.css';

const TransactionForm = ({ onSubmit, onCancel }) => {
    const [formData, setFormData] = useState({
        type: 'expense',
        amount: '',
        category: 'Food',
        description: '',
        date: new Date().toISOString().split('T')[0],
    });

    const categories = {
        expense: ['Food', 'Travel', 'Shopping', 'Bills', 'Others'],
        income: ['Salary', 'Freelance', 'Investment', 'Others'],
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value,
            // Reset category when type changes
            ...(name === 'type' && { category: categories[value][0] })
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (formData.amount && formData.description) {
            onSubmit({
                ...formData,
                amount: parseFloat(formData.amount),
            });
            // Reset form
            setFormData({
                type: 'expense',
                amount: '',
                category: 'Food',
                description: '',
                date: new Date().toISOString().split('T')[0],
            });
        }
    };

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

    return (
        <div className="transaction-form-container container">
            <div className="form-header">
                <button className="back-btn" onClick={onCancel}>
                    ← Back
                </button>
                <h2 className="form-title">Add New Transaction</h2>
                <p className="form-subtitle">Record your income or expense</p>
            </div>

            <div className="form-wrapper">
                <form className="transaction-form" onSubmit={handleSubmit}>
                    {/* Type Selection */}
                    <div className="type-selector">
                        <button
                            type="button"
                            className={`type-btn ${formData.type === 'income' ? 'active income' : ''}`}
                            onClick={() => setFormData(prev => ({ ...prev, type: 'income', category: 'Salary' }))}
                        >
                            <span className="type-icon">💵</span>
                            <span className="type-label">Income</span>
                        </button>
                        <button
                            type="button"
                            className={`type-btn ${formData.type === 'expense' ? 'active expense' : ''}`}
                            onClick={() => setFormData(prev => ({ ...prev, type: 'expense', category: 'Food' }))}
                        >
                            <span className="type-icon">💸</span>
                            <span className="type-label">Expense</span>
                        </button>
                    </div>

                    {/* Amount Input */}
                    <div className="input-group">
                        <label className="input-label" htmlFor="amount">
                            Amount (₹)
                        </label>
                        <div className="amount-input-wrapper">
                            <span className="currency-symbol">₹</span>
                            <input
                                type="number"
                                id="amount"
                                name="amount"
                                className="input-field amount-input"
                                placeholder="0.00"
                                value={formData.amount}
                                onChange={handleChange}
                                required
                                min="0"
                                step="0.01"
                            />
                        </div>
                    </div>

                    {/* Category Selection */}
                    <div className="input-group">
                        <label className="input-label" htmlFor="category">
                            Category
                        </label>
                        <div className="category-grid">
                            {categories[formData.type].map((category) => (
                                <button
                                    key={category}
                                    type="button"
                                    className={`category-btn ${formData.category === category ? 'active' : ''}`}
                                    onClick={() => setFormData(prev => ({ ...prev, category }))}
                                >
                                    <span className="category-btn-icon">{getCategoryIcon(category)}</span>
                                    <span className="category-btn-label">{category}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Description */}
                    <div className="input-group">
                        <label className="input-label" htmlFor="description">
                            Description
                        </label>
                        <input
                            type="text"
                            id="description"
                            name="description"
                            className="input-field"
                            placeholder="What was this transaction for?"
                            value={formData.description}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    {/* Date */}
                    <div className="input-group">
                        <label className="input-label" htmlFor="date">
                            Date
                        </label>
                        <input
                            type="date"
                            id="date"
                            name="date"
                            className="input-field"
                            value={formData.date}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    {/* Action Buttons */}
                    <div className="form-actions">
                        <button type="button" className="btn btn-outline" onClick={onCancel}>
                            Cancel
                        </button>
                        <button type="submit" className="btn btn-primary">
                            <span>💾</span>
                            <span>Save Transaction</span>
                        </button>
                    </div>
                </form>

                {/* Preview Card */}
                <div className="preview-card">
                    <h3 className="preview-title">Preview</h3>
                    <div className="preview-content">
                        <div className="preview-icon">
                            {getCategoryIcon(formData.category)}
                        </div>
                        <div className="preview-details">
                            <p className="preview-type">
                                <span className={`badge badge-${formData.type}`}>
                                    {formData.type}
                                </span>
                            </p>
                            <h4 className="preview-description">
                                {formData.description || 'Transaction description'}
                            </h4>
                            <p className="preview-category">{formData.category}</p>
                            <p className="preview-date">
                                {new Date(formData.date).toLocaleDateString('en-IN', {
                                    day: 'numeric',
                                    month: 'long',
                                    year: 'numeric'
                                })}
                            </p>
                            <h2 className={`preview-amount ${formData.type}`}>
                                {formData.type === 'income' ? '+' : '-'}₹{formData.amount || '0.00'}
                            </h2>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TransactionForm;
