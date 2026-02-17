import { useState } from 'react';
import './Header.css';

const Header = ({ currentView, setCurrentView, user, onLogout }) => {
    const [showUserMenu, setShowUserMenu] = useState(false);

    return (
        <header className="header">
            <div className="container">
                <div className="header-content">
                    <div className="logo-section">
                        <div className="logo-icon">💰</div>
                        <div className="logo-container">
                            <h1 className="logo-text">ExpenseTracker</h1>
                            {user && (
                                <p className="user-role-indicator">
                                    {user.role === 'head' ? 'Family Head' : 'Family Member'} ({user.familyName})
                                </p>
                            )}
                        </div>
                    </div>

                    <nav className="nav-menu">
                        <button
                            className={`nav-item ${currentView === 'dashboard' ? 'active' : ''}`}
                            onClick={() => setCurrentView('dashboard')}
                        >
                            <span className="nav-icon">📊</span>
                            <span className="nav-label">Dashboard</span>
                        </button>
                        <button
                            className={`nav-item ${currentView === 'transactions' ? 'active' : ''}`}
                            onClick={() => setCurrentView('transactions')}
                        >
                            <span className="nav-icon">📝</span>
                            <span className="nav-label">Transactions</span>
                        </button>
                        <button
                            className={`nav-item ${currentView === 'reports' ? 'active' : ''}`}
                            onClick={() => setCurrentView('reports')}
                        >
                            <span className="nav-icon">📈</span>
                            <span className="nav-label">Reports</span>
                        </button>
                        <button
                            className="nav-item btn-add"
                            onClick={() => setCurrentView('add')}
                        >
                            <span className="nav-icon">➕</span>
                            <span className="nav-label">Add New</span>
                        </button>

                        {/* User Profile Dropdown */}
                        {user && (
                            <div className="user-menu-container">
                                <button
                                    className="user-profile-btn"
                                    onClick={() => setShowUserMenu(!showUserMenu)}
                                >
                                    <span className="user-avatar">{user.role === 'head' ? '👑' : '👤'}</span>
                                    <span className="user-name">{user.name}</span>
                                    <span className="dropdown-arrow">{showUserMenu ? '▲' : '▼'}</span>
                                </button>

                                {showUserMenu && (
                                    <div className="user-dropdown">
                                        <div className="dropdown-header">
                                            <p className="dropdown-user-name">{user.name}</p>
                                            <p className="dropdown-user-role">
                                                {user.role === 'head' ? 'Family Head' : 'Family Member'}
                                            </p>
                                            <p className="dropdown-family-name">{user.familyName}</p>
                                        </div>
                                        <div className="dropdown-divider"></div>
                                        <button
                                            className="dropdown-item"
                                            onClick={() => {
                                                setCurrentView('income');
                                                setShowUserMenu(false);
                                            }}
                                        >
                                            <span>💰</span>
                                            <span>Income Management</span>
                                        </button>
                                        <button
                                            className="dropdown-item"
                                            onClick={() => {
                                                setShowUserMenu(false);
                                                alert(`Your Family Code: ${user.familyCode}\n\nShare this code with family members to join your group!`);
                                            }}
                                        >
                                            <span>👨‍👩‍👧‍👦</span>
                                            <span>Family Code</span>
                                        </button>
                                        <div className="dropdown-divider"></div>
                                        <button
                                            className="dropdown-item logout-item"
                                            onClick={() => {
                                                setShowUserMenu(false);
                                                if (window.confirm('Are you sure you want to logout?')) {
                                                    onLogout();
                                                }
                                            }}
                                        >
                                            <span>🚪</span>
                                            <span>Logout</span>
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}
                    </nav>
                </div>
            </div>
        </header>
    );
};

export default Header;
