import { useState } from 'react';
import './IncomeManagement.css';

const IncomeManagement = ({ user, onSave, onBack }) => {
    const [incomeData, setIncomeData] = useState({
        daily: '',
        monthly: '',
        annual: '',
        source: '',
        notes: '',
    });

    const [saved, setSaved] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setIncomeData(prev => ({ ...prev, [name]: value }));
        setSaved(false);
    };

    // Auto-calculate related fields
    const handleDailyChange = (value) => {
        const daily = parseFloat(value) || 0;
        setIncomeData(prev => ({
            ...prev,
            daily: value,
            monthly: (daily * 30).toFixed(2),
            annual: (daily * 365).toFixed(2),
        }));
        setSaved(false);
    };

    const handleMonthlyChange = (value) => {
        const monthly = parseFloat(value) || 0;
        setIncomeData(prev => ({
            ...prev,
            monthly: value,
            daily: (monthly / 30).toFixed(2),
            annual: (monthly * 12).toFixed(2),
        }));
        setSaved(false);
    };

    const handleAnnualChange = (value) => {
        const annual = parseFloat(value) || 0;
        setIncomeData(prev => ({
            ...prev,
            annual: value,
            monthly: (annual / 12).toFixed(2),
            daily: (annual / 365).toFixed(2),
        }));
        setSaved(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // TODO: Replace with actual API call
        // await axios.post('/api/income/update', {
        //   userId: user.id,
        //   ...incomeData
        // });

        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 500));

        onSave(incomeData);
        setSaved(true);

        setTimeout(() => setSaved(false), 3000);
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0,
        }).format(amount || 0);
    };

    return (
        <div className="income-management-container container">
            <div className="income-header">
                {onBack && (
                    <button className="back-btn" onClick={onBack}>
                        ← Back
                    </button>
                )}
                <h2 className="income-title">Income Management</h2>
                <p className="income-subtitle">Set and manage your income details</p>
            </div>

            <div className="income-wrapper">
                <form className="income-form" onSubmit={handleSubmit}>
                    <div className="user-info-card">
                        <div className="user-avatar">
                            {user.role === 'head' ? '👑' : '👤'}
                        </div>
                        <div className="user-details">
                            <h3>{user.name}</h3>
                            <p className="user-role">{user.role === 'head' ? 'Family Head' : 'Family Member'}</p>
                            <p className="user-family">{user.familyName}</p>
                        </div>
                    </div>

                    {saved && (
                        <div className="success-message">
                            <span className="success-icon">✓</span>
                            <span>Income details saved successfully!</span>
                        </div>
                    )}

                    {/* Income Source */}
                    <div className="input-group">
                        <label className="input-label" htmlFor="source">
                            Income Source
                        </label>
                        <select
                            id="source"
                            name="source"
                            className="input-field"
                            value={incomeData.source}
                            onChange={handleChange}
                            required
                        >
                            <option value="">Select income source</option>
                            <option value="salary">Salary</option>
                            <option value="business">Business</option>
                            <option value="freelance">Freelance</option>
                            <option value="investment">Investment</option>
                            <option value="pension">Pension</option>
                            <option value="rental">Rental Income</option>
                            <option value="other">Other</option>
                        </select>
                    </div>

                    {/* Income Inputs */}
                    <div className="income-grid">
                        <div className="income-input-card">
                            <div className="income-card-header">
                                <span className="income-icon">📅</span>
                                <h4>Daily Income</h4>
                            </div>
                            <div className="income-input-wrapper">
                                <span className="currency-symbol">₹</span>
                                <input
                                    type="number"
                                    name="daily"
                                    className="income-input"
                                    placeholder="0"
                                    value={incomeData.daily}
                                    onChange={(e) => handleDailyChange(e.target.value)}
                                    min="0"
                                    step="0.01"
                                />
                            </div>
                            <p className="income-hint">Average daily earnings</p>
                        </div>

                        <div className="income-input-card">
                            <div className="income-card-header">
                                <span className="income-icon">📆</span>
                                <h4>Monthly Income</h4>
                            </div>
                            <div className="income-input-wrapper">
                                <span className="currency-symbol">₹</span>
                                <input
                                    type="number"
                                    name="monthly"
                                    className="income-input"
                                    placeholder="0"
                                    value={incomeData.monthly}
                                    onChange={(e) => handleMonthlyChange(e.target.value)}
                                    min="0"
                                    step="0.01"
                                />
                            </div>
                            <p className="income-hint">Monthly salary/earnings</p>
                        </div>

                        <div className="income-input-card">
                            <div className="income-card-header">
                                <span className="income-icon">📊</span>
                                <h4>Annual Income</h4>
                            </div>
                            <div className="income-input-wrapper">
                                <span className="currency-symbol">₹</span>
                                <input
                                    type="number"
                                    name="annual"
                                    className="income-input"
                                    placeholder="0"
                                    value={incomeData.annual}
                                    onChange={(e) => handleAnnualChange(e.target.value)}
                                    min="0"
                                    step="0.01"
                                />
                            </div>
                            <p className="income-hint">Yearly total income</p>
                        </div>
                    </div>

                    {/* Income Summary */}
                    <div className="income-summary">
                        <h4 className="summary-title">Income Summary</h4>
                        <div className="summary-grid">
                            <div className="summary-item">
                                <span className="summary-label">Daily</span>
                                <span className="summary-value">{formatCurrency(incomeData.daily)}</span>
                            </div>
                            <div className="summary-item">
                                <span className="summary-label">Monthly</span>
                                <span className="summary-value">{formatCurrency(incomeData.monthly)}</span>
                            </div>
                            <div className="summary-item">
                                <span className="summary-label">Annual</span>
                                <span className="summary-value">{formatCurrency(incomeData.annual)}</span>
                            </div>
                        </div>
                    </div>

                    {/* Notes */}
                    <div className="input-group">
                        <label className="input-label" htmlFor="notes">
                            Additional Notes (Optional)
                        </label>
                        <textarea
                            id="notes"
                            name="notes"
                            className="input-field textarea-field"
                            placeholder="Add any additional information about your income..."
                            value={incomeData.notes}
                            onChange={handleChange}
                            rows="4"
                        />
                    </div>

                    {/* Action Buttons */}
                    <div className="income-actions">
                        <button type="submit" className="btn btn-primary">
                            <span>💾</span>
                            <span>Save Income Details</span>
                        </button>
                    </div>
                </form>

                {/* Info Panel */}
                <div className="income-info-panel">
                    <div className="info-card">
                        <h3>💡 Quick Tips</h3>
                        <ul className="tips-list">
                            <li>Enter income in any field - others auto-calculate</li>
                            <li>Update your income anytime</li>
                            <li>Only you can modify your income</li>
                            <li>Family members can view aggregated data</li>
                        </ul>
                    </div>

                    <div className="info-card">
                        <h3>👨‍👩‍👧‍👦 Family Info</h3>
                        <div className="family-info">
                            <p><strong>Family:</strong> {user.familyName}</p>
                            <p><strong>Your Role:</strong> {user.role === 'head' ? 'Family Head' : 'Member'}</p>
                            <p><strong>Family Code:</strong> <code>{user.familyCode}</code></p>
                        </div>
                    </div>

                    <div className="info-card privacy-card">
                        <h3>🔒 Privacy</h3>
                        <p>Your income details are private and can only be modified by you. Family members can see combined family income for better financial planning.</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default IncomeManagement;
