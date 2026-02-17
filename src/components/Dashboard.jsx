import { useMemo, useState } from 'react';
import './Dashboard.css';

const Dashboard = ({ user, transactions, setCurrentView, onUpdateMembers, onUpdateUser }) => {
    const [isAddingMember, setIsAddingMember] = useState(false);
    const [newMember, setNewMember] = useState({ name: '', contact: '' });
    const [copySuccess, setCopySuccess] = useState(false);
    const [isEditingJob, setIsEditingJob] = useState(false);
    const [isEditingPartTime, setIsEditingPartTime] = useState(false);
    const [myJobDetails, setMyJobDetails] = useState({
        jobTitle: user.jobTitle || '',
        location: user.location || '',
        salary: user.salary || ''
    });

    const [partTimeEntry, setPartTimeEntry] = useState({
        workName: '',
        amount: '',
        hours: ''
    });

    // Helper to calculate days since registration
    const getDaysSinceRegistration = (regDate) => {
        if (!regDate) return 1;
        const start = new Date(regDate);
        const today = new Date();
        const diffTime = Math.abs(today - start);
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) || 1;
    };

    // Logic to check if part-time needs refresh (Daily refresh at 12:00 AM)
    const getUpdatedPartTimeData = useMemo(() => {
        const today = new Date().toISOString().split('T')[0];
        const data = user.partTimeData || { lastUpdated: '', currentDayAmount: 0, entries: [] };

        if (data.lastUpdated !== today) {
            return {
                ...data,
                lastUpdated: today,
                currentDayAmount: 0 // Refresh for new day
            };
        }
        return data;
    }, [user.partTimeData]);

    const handleSaveJobDetails = (e) => {
        e.preventDefault();
        onUpdateUser(myJobDetails);
        setIsEditingJob(false);
    };

    const handleAddPartTimeEntry = (e) => {
        e.preventDefault();
        const today = new Date().toISOString().split('T')[0];

        const newEntry = {
            id: Date.now().toString(),
            date: today,
            workName: partTimeEntry.workName,
            amount: parseFloat(partTimeEntry.amount) || 0,
            hours: partTimeEntry.hours
        };

        const currentEntries = user.partTimeData?.entries || [];
        const newEntries = [...currentEntries, newEntry];

        // Calculate total for today
        const todayTotal = newEntries
            .filter(en => en.date === today)
            .reduce((sum, en) => sum + en.amount, 0);

        const updatedData = {
            partTimeData: {
                lastUpdated: today,
                currentDayAmount: todayTotal,
                entries: newEntries
            }
        };

        onUpdateUser(updatedData);
        setPartTimeEntry({ workName: '', amount: '', hours: '' });
    };

    const handleDeletePartTimeEntry = (entryId) => {
        const entry = user.partTimeData.entries.find(e => e.id === entryId);
        const today = new Date().toISOString().split('T')[0];

        if (entry.date !== today) {
            alert("You can only delete or modify entries on the day they were created.");
            return;
        }

        const newEntries = user.partTimeData.entries.filter(e => e.id !== entryId);
        const todayTotal = newEntries
            .filter(en => en.date === today)
            .reduce((sum, en) => sum + en.amount, 0);

        onUpdateUser({
            partTimeData: {
                ...user.partTimeData,
                currentDayAmount: todayTotal,
                entries: newEntries
            }
        });
    };

    // Logic to get family members and their status
    const familyMembers = useMemo(() => {
        if (!user) return [];

        const families = JSON.parse(localStorage.getItem('registeredFamilies') || '[]');
        const allUsers = JSON.parse(localStorage.getItem('registeredUsers') || '[]');

        const family = families.find(f => f.code === user.familyCode);
        if (!family) return [];

        const currentMonth = new Date().getMonth();
        const currentYear = new Date().getFullYear();

        return (family.membersList || []).map(member => {
            const registeredUser = allUsers.find(u =>
                u.familyCode === user.familyCode &&
                u.name.toLowerCase() === member.name.toLowerCase() &&
                (u.email === member.contact || u.phone === member.contact)
            );

            // Calculate business logic for part-time average based on registration date
            const ptEntries = registeredUser?.partTimeData?.entries || [];
            const ptTotalLifetime = ptEntries.reduce((sum, e) => sum + e.amount, 0);
            const daysActive = getDaysSinceRegistration(registeredUser?.registrationDate);
            const ptAverage = ptTotalLifetime / daysActive;

            // Monthly total for display
            const ptMonthlyTotal = ptEntries.filter(e => {
                const d = new Date(e.date);
                return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
            }).reduce((sum, e) => sum + e.amount, 0);

            return {
                ...member,
                status: registeredUser ? 'Verified' : 'Unidentified',
                jobTitle: registeredUser?.jobTitle || 'Not provided',
                location: registeredUser?.location || 'Not provided',
                salary: parseFloat(registeredUser?.salary) || 0,
                userId: registeredUser?.id,
                ptDaily: registeredUser?.partTimeData?.currentDayAmount || 0,
                ptMonthlyTotal: ptMonthlyTotal,
                ptAverage: ptAverage
            };
        });
    }, [user, isAddingMember]);

    const handleAddMember = (e) => {
        e.preventDefault();
        if (!newMember.name || !newMember.contact) return;

        const families = JSON.parse(localStorage.getItem('registeredFamilies') || '[]');
        const family = families.find(f => f.code === user.familyCode);

        const updatedMembers = [...(family.membersList || []), { ...newMember }];
        onUpdateMembers(updatedMembers);

        setNewMember({ name: '', contact: '' });
        setIsAddingMember(false);
    };

    const handleRemoveMember = (memberToRemove) => {
        if (!window.confirm(`Are you sure you want to remove ${memberToRemove.name}?`)) return;

        const families = JSON.parse(localStorage.getItem('registeredFamilies') || '[]');
        const family = families.find(f => f.code === user.familyCode);

        const updatedMembers = family.membersList.filter(m =>
            !(m.name === memberToRemove.name && m.contact === memberToRemove.contact)
        );
        onUpdateMembers(updatedMembers);

        // Trigger re-render
        setIsAddingMember(prev => !prev);
    };

    const handleCopyCode = () => {
        navigator.clipboard.writeText(user.familyCode);
        setCopySuccess(true);
        setTimeout(() => setCopySuccess(false), 2000);
    };

    const stats = useMemo(() => {
        const currentMonth = new Date().getMonth();
        const currentYear = new Date().getFullYear();
        const daysInMonth = new Date().getDate();

        const allUsers = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
        const familyUsers = allUsers.filter(u => u.familyCode === user.familyCode);

        const monthlyTransactions = transactions.filter(t => {
            const tDate = new Date(t.date);
            return tDate.getMonth() === currentMonth && tDate.getFullYear() === currentYear;
        });

        const totalTransactionIncome = monthlyTransactions
            .filter(t => t.type === 'income')
            .reduce((sum, t) => sum + t.amount, 0);

        const totalExpense = monthlyTransactions
            .filter(t => t.type === 'expense')
            .reduce((sum, t) => sum + t.amount, 0);

        // Unified income calculation for all registered family members
        const incomeStats = familyUsers.map(u => {
            const ptEntries = u.partTimeData?.entries || [];
            const ptTotalMonthly = ptEntries.filter(e => {
                const d = new Date(e.date);
                return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
            }).reduce((sum, e) => sum + e.amount, 0);

            const ptTotalLifetime = ptEntries.reduce((sum, e) => sum + e.amount, 0);
            const daysActive = getDaysSinceRegistration(u.registrationDate);
            const ptAverage = ptTotalLifetime / daysActive;

            return {
                id: u.id,
                name: u.name,
                role: u.role,
                salary: parseFloat(u.salary) || 0,
                ptTotal: ptTotalMonthly,
                ptAverage: ptAverage
            };
        });

        const totalFamilySalaries = incomeStats.reduce((sum, u) => sum + u.salary, 0);
        const totalFamilyPTMonthly = incomeStats.reduce((sum, u) => sum + u.ptTotal, 0);
        const totalMonthlyCombined = totalFamilySalaries + totalFamilyPTMonthly;
        const netSavings = totalMonthlyCombined - totalExpense;

        // Separate Head and Members for the breakdown table
        const headIncome = incomeStats.find(s => s.role === 'head');
        const memberIncomes = incomeStats.filter(s => s.role !== 'head');

        // Categories breakdown
        const categoryTotals = {};
        monthlyTransactions
            .filter(t => t.type === 'expense')
            .forEach(t => {
                categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
            });

        const topCategories = Object.entries(categoryTotals)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5);

        // My own PT stats for the header card
        const myIncome = incomeStats.find(s => s.id === user.id);

        return {
            totalTransactionIncome,
            totalExpense,
            netSavings,
            transactionCount: monthlyTransactions.length,
            topCategories,
            totalFamilySalaries,
            totalFamilyPTMonthly,
            totalMonthlyCombined,
            headIncome,
            memberIncomes,
            myPTAverage: myIncome?.ptAverage || 0,
            myMonthlyPT: myIncome?.ptTotal || 0
        };
    }, [transactions, familyMembers, user.id, user.familyCode]);

    const getCategoryIcon = (category) => {
        const icons = {
            Food: '🍔',
            Travel: '✈️',
            Shopping: '🛍️',
            Bills: '📄',
            Salary: '💰',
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

    const recentTransactions = transactions.slice(0, 5);

    return (
        <div className="dashboard-layout container">
            {/* Family Members Sidebar */}
            <aside className="members-sidebar">
                <div className="card sidebar-card">
                    <div className="card-header">
                        <div className="card-title-row">
                            <h3 className="card-title">Family Members</h3>
                            {user.role === 'head' && (
                                <button
                                    className="add-member-toggle"
                                    onClick={() => setIsAddingMember(!isAddingMember)}
                                    title="Add Member"
                                >
                                    {isAddingMember ? '✕' : '➕'}
                                </button>
                            )}
                        </div>
                        <p className="card-subtitle">Member status & professional info</p>
                    </div>

                    {isAddingMember && user.role === 'head' && (
                        <form className="add-member-form" onSubmit={handleAddMember}>
                            <input
                                type="text"
                                placeholder="Name"
                                value={newMember.name}
                                onChange={(e) => setNewMember({ ...newMember, name: e.target.value })}
                                required
                                className="sidebar-input"
                            />
                            <input
                                type="text"
                                placeholder="Email/Phone"
                                value={newMember.contact}
                                onChange={(e) => setNewMember({ ...newMember, contact: e.target.value })}
                                required
                                className="sidebar-input"
                            />
                            <button type="submit" className="btn btn-primary mini-btn">Save</button>
                        </form>
                    )}

                    <div className="members-list">
                        {familyMembers.length > 0 ? (
                            familyMembers.map((member, index) => (
                                <div key={index} className="member-status-item-complex">
                                    <div className="member-main-info">
                                        <div className="member-avatar-mini">
                                            👤
                                        </div>
                                        <div className="member-info">
                                            <p className="member-name-text">{member.name}</p>
                                            <span className={`status-badge ${member.status.toLowerCase()}`}>
                                                {member.status === 'Verified' ? '✅ Verified' : '🔘 Unidentified'}
                                            </span>
                                        </div>
                                        {user.role === 'head' && (
                                            <button
                                                className="remove-member-btn"
                                                onClick={() => handleRemoveMember(member)}
                                                title="Remove Member"
                                            >
                                                🗑️
                                            </button>
                                        )}
                                    </div>

                                    {member.status === 'Verified' && user.role === 'head' && (
                                        <div className="member-professional-details">
                                            <p>💼 <span>{member.jobTitle}</span></p>
                                            <p>📍 <span>{member.location}</span></p>
                                            <p>💰 <span>{formatCurrency(member.salary)}/mo</span></p>
                                            <p className="pt-info">⏱️ <span>{formatCurrency(member.ptDaily)} today</span> <span className="pt-avg">({formatCurrency(member.ptAverage)} avg)</span></p>
                                        </div>
                                    )}
                                </div>
                            ))
                        ) : (
                            <div className="empty-state-mini">
                                <p>No members added</p>
                            </div>
                        )}
                    </div>
                </div>

                <div className="card family-code-card">
                    <h4>Invite Members</h4>
                    <p>Share your code to add family</p>
                    <div className="code-display-mini">
                        <code>{user?.familyCode}</code>
                        <button
                            className={`copy-btn ${copySuccess ? 'success' : ''}`}
                            onClick={handleCopyCode}
                        >
                            {copySuccess ? '✅' : '📋'}
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main Content Area */}
            <div className="dashboard-content">
                <div className="dashboard-header-row">
                    <div className="dashboard-header-text">
                        <h2 className="dashboard-title">Financial Overview</h2>
                        <p className="dashboard-subtitle">Track your income and expenses effortlessly</p>
                    </div>

                    <div className="professional-header-cards">
                        {/* Full Time Info Card */}
                        <div className="professional-info-mini-card">
                            {!isEditingJob ? (
                                <div className="job-display">
                                    <div className="job-info">
                                        <span className="info-label">Full-Time</span>
                                        <h4 className="job-name">{user.jobTitle || 'Job Title Not Set'}</h4>
                                        <p className="job-meta">📍 {user.location || 'Location Not Set'} • 💰 {formatCurrency(user.salary || 0)}/mo</p>
                                    </div>
                                    <button className="edit-job-btn" onClick={() => setIsEditingJob(true)}>✏️</button>
                                </div>
                            ) : (
                                <form className="job-edit-form" onSubmit={handleSaveJobDetails}>
                                    <input
                                        type="text"
                                        placeholder="Job Title"
                                        value={myJobDetails.jobTitle}
                                        onChange={(e) => setMyJobDetails({ ...myJobDetails, jobTitle: e.target.value })}
                                        required
                                    />
                                    <input
                                        type="text"
                                        placeholder="Location"
                                        value={myJobDetails.location}
                                        onChange={(e) => setMyJobDetails({ ...myJobDetails, location: e.target.value })}
                                        required
                                    />
                                    <input
                                        type="number"
                                        placeholder="Monthly Salary"
                                        value={myJobDetails.salary}
                                        onChange={(e) => setMyJobDetails({ ...myJobDetails, salary: e.target.value })}
                                        required
                                    />
                                    <div className="job-edit-actions">
                                        <button type="submit" className="save-job-btn">Save</button>
                                        <button type="button" className="cancel-job-btn" onClick={() => setIsEditingJob(false)}>Cancel</button>
                                    </div>
                                </form>
                            )}
                        </div>

                        {/* Part Time Info Card */}
                        <div className={`professional-info-mini-card part-time-card ${isEditingPartTime ? 'expanded' : ''}`}>
                            {!isEditingPartTime ? (
                                <div className="job-display">
                                    <div className="job-info">
                                        <span className="info-label">Part-Time (Daily)</span>
                                        <h4 className="job-name">Today's Earnings</h4>
                                        <p className="job-meta">💰 {formatCurrency(getUpdatedPartTimeData.currentDayAmount)} today • 📈 Avg: {formatCurrency(stats.myPTAverage)}/day</p>
                                    </div>
                                    <button className="edit-job-btn" onClick={() => setIsEditingPartTime(true)}>🏠</button>
                                </div>
                            ) : (
                                <div className="pt-expanded-view">
                                    <div className="pt-header">
                                        <h4>Detailed Part-Time Record</h4>
                                        <button className="close-pt-btn" onClick={() => setIsEditingPartTime(false)}>✕</button>
                                    </div>

                                    <form className="pt-entry-form" onSubmit={handleAddPartTimeEntry}>
                                        <div className="pt-input-row">
                                            <input
                                                type="text"
                                                placeholder="Work Name"
                                                value={partTimeEntry.workName}
                                                onChange={(e) => setPartTimeEntry({ ...partTimeEntry, workName: e.target.value })}
                                                required
                                            />
                                            <input
                                                type="number"
                                                placeholder="Salary"
                                                value={partTimeEntry.amount}
                                                onChange={(e) => setPartTimeEntry({ ...partTimeEntry, amount: e.target.value })}
                                                required
                                            />
                                            <input
                                                type="text"
                                                placeholder="Hours"
                                                value={partTimeEntry.hours}
                                                onChange={(e) => setPartTimeEntry({ ...partTimeEntry, hours: e.target.value })}
                                                required
                                            />
                                            <button type="submit" className="add-pt-btn">Add Entry</button>
                                        </div>
                                    </form>

                                    <div className="pt-table-container">
                                        <table className="pt-table">
                                            <thead>
                                                <tr>
                                                    <th>S.No</th>
                                                    <th>Date</th>
                                                    <th>Work Name</th>
                                                    <th>Salary</th>
                                                    <th>Hours</th>
                                                    <th>Action</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {(user.partTimeData?.entries || []).slice().reverse().map((entry, index, array) => (
                                                    <tr key={entry.id}>
                                                        <td>{array.length - index}</td>
                                                        <td>{entry.date}</td>
                                                        <td>{entry.workName}</td>
                                                        <td>{formatCurrency(entry.amount)}</td>
                                                        <td>{entry.hours}</td>
                                                        <td>
                                                            {entry.date === new Date().toISOString().split('T')[0] ? (
                                                                <button
                                                                    className="delete-entry-btn"
                                                                    onClick={() => handleDeletePartTimeEntry(entry.id)}
                                                                >
                                                                    🗑️
                                                                </button>
                                                            ) : (
                                                                <span className="lock-icon" title="Cannot edit past entries">🔒</span>
                                                            )}
                                                        </td>
                                                    </tr>
                                                ))}
                                                {(!user.partTimeData?.entries || user.partTimeData.entries.length === 0) && (
                                                    <tr>
                                                        <td colSpan="6" className="empty-pt">No entries recorded</td>
                                                    </tr>
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Family Income Overview (Head Only) */}
                {user.role === 'head' && (
                    <div className="card family-income-card">
                        <div className="card-header">
                            <h3 className="card-title">Family Income Breakdown</h3>
                            <p className="card-subtitle">Aggregate monthly earnings and part-time averages</p>
                        </div>
                        <div className="family-income-grid">
                            <div className="income-breakdown-list">
                                {stats.headIncome && (
                                    <div className="income-item head-income">
                                        <span className="member-name">{stats.headIncome.name} (Head)</span>
                                        <div className="member-income-details">
                                            <span className="monthly-label">Full: {formatCurrency(stats.headIncome.salary)}</span>
                                            <span className="pt-label">PT Avg: {formatCurrency(stats.headIncome.ptAverage)}</span>
                                        </div>
                                    </div>
                                )}
                                {stats.memberIncomes.length > 0 ? (
                                    stats.memberIncomes.map((m, i) => (
                                        <div key={i} className="income-item">
                                            <span className="member-name">{m.name}</span>
                                            <div className="member-income-details">
                                                <span className="monthly-label">Full: {formatCurrency(m.salary)}</span>
                                                <span className="pt-label">PT Avg: {formatCurrency(m.ptAverage)}</span>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="empty-income-state">No verified member income data</div>
                                )}
                                <div className="income-total-row">
                                    <span>Total Monthly Estimate</span>
                                    <span className="total-amount">{formatCurrency(stats.totalMonthlyCombined)}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* New Summary Cards Grid (5 Cards, 3 per row) */}
                <div className="summary-cards-grid">
                    <div className="summary-card">
                        <span className="summary-icon">🏢</span>
                        <div className="summary-info">
                            <p className="summary-label">Monthly Salary</p>
                            <h4 className="summary-value">{formatCurrency(stats.totalFamilySalaries)}</h4>
                        </div>
                    </div>
                    <div className="summary-card">
                        <span className="summary-icon">⏰</span>
                        <div className="summary-info">
                            <p className="summary-label">Part-time Income</p>
                            <h4 className="summary-value">{formatCurrency(stats.totalFamilyPTMonthly)}</h4>
                        </div>
                    </div>
                    <div className="summary-card">
                        <span className="summary-icon">💰</span>
                        <div className="summary-info">
                            <p className="summary-label">Total Income</p>
                            <h4 className="summary-value">{formatCurrency(stats.totalMonthlyCombined)}</h4>
                        </div>
                    </div>
                    <div className="summary-card">
                        <span className="summary-icon">📉</span>
                        <div className="summary-info">
                            <p className="summary-label">Total Expenses</p>
                            <h4 className="summary-value">{formatCurrency(stats.totalExpense)}</h4>
                        </div>
                    </div>
                    <div className="summary-card highlight">
                        <span className="summary-icon">💹</span>
                        <div className="summary-info">
                            <p className="summary-label">Net Savings</p>
                            <h4 className="summary-value">{formatCurrency(stats.netSavings)}</h4>
                        </div>
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="quick-actions">
                    <h3 className="section-title">Quick Actions</h3>
                    <div className="action-buttons">
                        <button className="action-btn" onClick={() => setCurrentView('add')}>
                            <span className="action-icon">➕</span>
                            <span className="action-text">Add Transaction</span>
                        </button>
                        <button className="action-btn" onClick={() => setCurrentView('transactions')}>
                            <span className="action-icon">📝</span>
                            <span className="action-text">View All</span>
                        </button>
                        <button className="action-btn" onClick={() => setCurrentView('reports')}>
                            <span className="action-icon">📈</span>
                            <span className="action-text">View Reports</span>
                        </button>
                    </div>
                </div>

                {/* Two Column Layout */}
                <div className="dashboard-grid">
                    {/* Recent Transactions */}
                    <div className="card recent-transactions">
                        <div className="card-header">
                            <h3 className="card-title">Recent Transactions</h3>
                            <button className="view-all-btn" onClick={() => setCurrentView('transactions')}>
                                View All →
                            </button>
                        </div>
                        <div className="transaction-list">
                            {recentTransactions.length > 0 ? (
                                recentTransactions.map((transaction) => (
                                    <div key={transaction.id} className="transaction-item">
                                        <div className="transaction-icon">
                                            {getCategoryIcon(transaction.category)}
                                        </div>
                                        <div className="transaction-details">
                                            <p className="transaction-description">{transaction.description}</p>
                                            <p className="transaction-meta">
                                                {transaction.category} • {new Date(transaction.date).toLocaleDateString('en-IN')}
                                            </p>
                                        </div>
                                        <div className={`transaction-amount ${transaction.type}`}>
                                            {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="empty-state">
                                    <p>No transactions yet</p>
                                    <button className="btn btn-primary" onClick={() => setCurrentView('add')}>
                                        Add Your First Transaction
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Top Spending Categories */}
                    <div className="card top-categories">
                        <div className="card-header">
                            <h3 className="card-title">Top Spending Categories</h3>
                        </div>
                        <div className="category-list">
                            {stats.topCategories.length > 0 ? (
                                stats.topCategories.map(([category, amount], index) => {
                                    const percentage = (amount / stats.totalExpense) * 100;
                                    return (
                                        <div key={category} className="category-item">
                                            <div className="category-info">
                                                <span className="category-icon">{getCategoryIcon(category)}</span>
                                                <div className="category-details">
                                                    <p className="category-name">{category}</p>
                                                    <p className="category-amount">{formatCurrency(amount)}</p>
                                                </div>
                                            </div>
                                            <div className="category-progress">
                                                <div className="progress-bar">
                                                    <div
                                                        className="progress-fill"
                                                        style={{
                                                            width: `${percentage}%`,
                                                            background: `hsl(${260 - index * 30}, 70%, 60%)`
                                                        }}
                                                    ></div>
                                                </div>
                                                <span className="category-percentage">{percentage.toFixed(1)}%</span>
                                            </div>
                                        </div>
                                    );
                                })
                            ) : (
                                <div className="empty-state">
                                    <p>No expense data available</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
