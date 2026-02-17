import { useState } from 'react';
import './Auth.css';

const Login = ({ onLogin, onSwitchToRegister, successMessage }) => {
    const [formData, setFormData] = useState({
        emailOrPhone: '',
        pin: '',
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;

        // For PIN, only allow 4 digits
        if (name === 'pin') {
            if (value.length <= 4 && /^\d*$/.test(value)) {
                setFormData(prev => ({ ...prev, [name]: value }));
            }
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        // Validation
        if (!formData.emailOrPhone) {
            setError('Please enter email or phone number');
            return;
        }

        if (formData.pin.length !== 4) {
            setError('PIN must be exactly 4 digits');
            return;
        }

        setLoading(true);

        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 800));

        const success = onLogin(formData);
        if (!success) {
            setError('Invalid email/phone or PIN. Please try again.');
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <div className="auth-header">
                    <div className="auth-logo">💰</div>
                    <h2 className="auth-title">Welcome Back!</h2>
                    <p className="auth-subtitle">Login to manage your family expenses</p>
                </div>

                <form className="auth-form" onSubmit={handleSubmit}>
                    {successMessage && !error && (
                        <div className="success-message" style={{ marginBottom: '1rem' }}>
                            <span className="success-icon">✓</span>
                            <span>{successMessage}</span>
                        </div>
                    )}

                    {error && (
                        <div className="error-message">
                            <span className="error-icon">⚠️</span>
                            <span>{error}</span>
                        </div>
                    )}

                    <div className="input-group">
                        <label className="input-label" htmlFor="emailOrPhone">
                            Email or Phone Number
                        </label>
                        <input
                            type="text"
                            id="emailOrPhone"
                            name="emailOrPhone"
                            className="input-field"
                            placeholder="Enter your email or phone"
                            value={formData.emailOrPhone}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="input-group">
                        <label className="input-label" htmlFor="pin">
                            4-Digit PIN
                        </label>
                        <input
                            type="password"
                            id="pin"
                            name="pin"
                            className="input-field pin-input"
                            placeholder="••••"
                            value={formData.pin}
                            onChange={handleChange}
                            maxLength="4"
                            pattern="\d{4}"
                            required
                        />
                        <p className="input-hint">Enter your 4-digit security PIN</p>
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary auth-submit-btn"
                        disabled={loading}
                    >
                        {loading ? (
                            <>
                                <span className="spinner"></span>
                                <span>Logging in...</span>
                            </>
                        ) : (
                            <>
                                <span>🔓</span>
                                <span>Login</span>
                            </>
                        )}
                    </button>
                </form>

                <div className="auth-footer">
                    <p className="auth-switch-text">
                        Don't have an account?{' '}
                        <button className="auth-switch-btn" onClick={onSwitchToRegister}>
                            Register here
                        </button>
                    </p>
                </div>
            </div>

            <div className="auth-features">
                <div className="feature-item">
                    <span className="feature-icon">👨‍👩‍👧‍👦</span>
                    <h4>Family Groups</h4>
                    <p>Connect with your family members</p>
                </div>
                <div className="feature-item">
                    <span className="feature-icon">💵</span>
                    <h4>Track Income</h4>
                    <p>Monitor individual and family income</p>
                </div>
                <div className="feature-item">
                    <span className="feature-icon">📊</span>
                    <h4>Analytics</h4>
                    <p>Visualize family spending patterns</p>
                </div>
            </div>
        </div>
    );
};

export default Login;
