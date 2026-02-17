import { useState } from 'react';
import './Auth.css';

const Register = ({ onRegister, onSwitchToLogin }) => {
    const [step, setStep] = useState(1); // 1: Basic Info, 2: Family Members
    const [formData, setFormData] = useState({
        familyName: '',
        name: '',
        role: 'head', // 'head' or 'member'
        email: '',
        phone: '',
        pin: '',
        confirmPin: '',
        familyCode: '', // For members joining existing family
        numberOfMembers: 1,
        members: [],
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [generatedCode, setGeneratedCode] = useState('');

    const generateFamilyCode = () => {
        const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
        let code = 'FAM';
        for (let i = 0; i < 6; i++) {
            code += characters.charAt(Math.floor(Math.random() * characters.length));
        }
        return code;
    };

    const handleChange = (e) => {
        const { name, value } = e.target;

        // For PIN fields, only allow 4 digits
        if (name === 'pin' || name === 'confirmPin') {
            if (value.length <= 4 && /^\d*$/.test(value)) {
                setFormData(prev => ({ ...prev, [name]: value }));
            }
        } else if (name === 'numberOfMembers') {
            const num = parseInt(value) || 1;
            setFormData(prev => ({
                ...prev,
                [name]: num,
                members: Array(num).fill(null).map((_, i) => prev.members[i] || { name: '', contact: '' })
            }));
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
        setError('');
    };

    const handleMemberChange = (index, field, value) => {
        const updatedMembers = [...formData.members];
        updatedMembers[index] = {
            ...updatedMembers[index],
            [field]: value
        };
        setFormData(prev => ({ ...prev, members: updatedMembers }));
    };

    const validateStep1 = () => {
        if (!formData.familyName.trim()) {
            setError('Please enter family name');
            return false;
        }
        if (!formData.name.trim()) {
            setError('Please enter your name');
            return false;
        }
        if (formData.role === 'member' && !formData.familyCode.trim()) {
            setError('Please enter family code to join');
            return false;
        }
        if (!formData.email.trim() && !formData.phone.trim()) {
            setError('Please enter email or phone number');
            return false;
        }
        if (formData.pin.length !== 4) {
            setError('PIN must be exactly 4 digits');
            return false;
        }
        if (formData.pin !== formData.confirmPin) {
            setError('PINs do not match');
            return false;
        }
        return true;
    };

    const handleNext = () => {
        if (validateStep1()) {
            if (formData.role === 'head') {
                const code = generateFamilyCode();
                setGeneratedCode(code);
                setStep(2);
            } else {
                // Members don't need to add other members
                handleSubmit();
            }
        }
    };

    const handleSubmit = async (e) => {
        if (e) e.preventDefault();

        setError('');
        setLoading(true);

        try {
            // Include members in registration data
            const registrationData = {
                ...formData,
                familyCode: formData.role === 'head' ? generatedCode : formData.familyCode
            };

            const result = onRegister(registrationData);

            if (result && result.success === false) {
                setError(result.message);
                setLoading(false);
            }
            // If result is undefined or result.success is true, App.jsx handles the view switch
        } catch (err) {
            setError('Registration failed. Please try again.');
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card register-card">
                <div className="auth-header">
                    <div className="auth-logo">💰</div>
                    <h2 className="auth-title">Create Account</h2>
                    <p className="auth-subtitle">
                        {step === 1 ? 'Join or create a family group' : 'Add family members'}
                    </p>
                </div>

                {/* Progress Indicator */}
                {formData.role === 'head' && (
                    <div className="progress-indicator">
                        <div className={`progress-step ${step >= 1 ? 'active' : ''}`}>
                            <div className="step-number">1</div>
                            <div className="step-label">Account Info</div>
                        </div>
                        <div className="progress-line"></div>
                        <div className={`progress-step ${step >= 2 ? 'active' : ''}`}>
                            <div className="step-number">2</div>
                            <div className="step-label">Family Members</div>
                        </div>
                    </div>
                )}

                <form className="auth-form" onSubmit={handleSubmit}>
                    {error && (
                        <div className="error-message">
                            <span className="error-icon">⚠️</span>
                            <span>{error}</span>
                        </div>
                    )}

                    {step === 1 && (
                        <>
                            {/* Role Selection */}
                            <div className="role-selector">
                                <button
                                    type="button"
                                    className={`role-btn ${formData.role === 'head' ? 'active' : ''}`}
                                    onClick={() => setFormData(prev => ({ ...prev, role: 'head' }))}
                                >
                                    <span className="role-icon">👑</span>
                                    <span className="role-label">Family Head</span>
                                    <span className="role-desc">Create new family group</span>
                                </button>
                                <button
                                    type="button"
                                    className={`role-btn ${formData.role === 'member' ? 'active' : ''}`}
                                    onClick={() => setFormData(prev => ({ ...prev, role: 'member' }))}
                                >
                                    <span className="role-icon">👤</span>
                                    <span className="role-label">Family Member</span>
                                    <span className="role-desc">Join existing family</span>
                                </button>
                            </div>

                            {/* Family Name */}
                            <div className="input-group">
                                <label className="input-label" htmlFor="familyName">
                                    Family Name
                                </label>
                                <input
                                    type="text"
                                    id="familyName"
                                    name="familyName"
                                    className="input-field"
                                    placeholder="e.g., The Smiths"
                                    value={formData.familyName}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            {/* Your Name */}
                            <div className="input-group">
                                <label className="input-label" htmlFor="name">
                                    Your Name
                                </label>
                                <input
                                    type="text"
                                    id="name"
                                    name="name"
                                    className="input-field"
                                    placeholder="Enter your full name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            {/* Family Code (for members) */}
                            {formData.role === 'member' && (
                                <div className="input-group">
                                    <label className="input-label" htmlFor="familyCode">
                                        Family Code
                                    </label>
                                    <input
                                        type="text"
                                        id="familyCode"
                                        name="familyCode"
                                        className="input-field code-input"
                                        placeholder="Enter family code (e.g., FAM123ABC)"
                                        value={formData.familyCode}
                                        onChange={handleChange}
                                        required
                                    />
                                    <p className="input-hint">Ask your family head for the code</p>
                                </div>
                            )}

                            {/* Email */}
                            <div className="input-group">
                                <label className="input-label" htmlFor="email">
                                    Email Address
                                </label>
                                <input
                                    type="email"
                                    id="email"
                                    name="email"
                                    className="input-field"
                                    placeholder="your.email@example.com"
                                    value={formData.email}
                                    onChange={handleChange}
                                />
                            </div>

                            {/* Phone */}
                            <div className="input-group">
                                <label className="input-label" htmlFor="phone">
                                    Phone Number
                                </label>
                                <input
                                    type="tel"
                                    id="phone"
                                    name="phone"
                                    className="input-field"
                                    placeholder="+91 98765 43210"
                                    value={formData.phone}
                                    onChange={handleChange}
                                />
                                <p className="input-hint">Provide at least email or phone</p>
                            </div>

                            {/* PIN */}
                            <div className="input-group">
                                <label className="input-label" htmlFor="pin">
                                    Create 4-Digit PIN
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
                                    required
                                />
                            </div>

                            {/* Confirm PIN */}
                            <div className="input-group">
                                <label className="input-label" htmlFor="confirmPin">
                                    Confirm PIN
                                </label>
                                <input
                                    type="password"
                                    id="confirmPin"
                                    name="confirmPin"
                                    className="input-field pin-input"
                                    placeholder="••••"
                                    value={formData.confirmPin}
                                    onChange={handleChange}
                                    maxLength="4"
                                    required
                                />
                            </div>

                            <button
                                type="button"
                                className="btn btn-primary auth-submit-btn"
                                onClick={handleNext}
                            >
                                {formData.role === 'head' ? (
                                    <>
                                        <span>Next</span>
                                        <span>→</span>
                                    </>
                                ) : (
                                    <>
                                        <span>✓</span>
                                        <span>Register</span>
                                    </>
                                )}
                            </button>
                        </>
                    )}

                    {step === 2 && (
                        <>
                            {/* Generated Family Code */}
                            <div className="family-code-display">
                                <h3>Your Family Code</h3>
                                <div className="code-box">
                                    <span className="code-value">{generatedCode}</span>
                                    <button
                                        type="button"
                                        className="copy-btn"
                                        onClick={() => {
                                            navigator.clipboard.writeText(generatedCode);
                                            alert('Family code copied to clipboard!');
                                        }}
                                    >
                                        📋 Copy
                                    </button>
                                </div>
                                <p className="code-hint">Share this code with family members to join your group</p>
                            </div>

                            {/* Number of Members */}
                            <div className="input-group">
                                <label className="input-label" htmlFor="numberOfMembers">
                                    Number of Family Members (including you)
                                </label>
                                <input
                                    type="number"
                                    id="numberOfMembers"
                                    name="numberOfMembers"
                                    className="input-field"
                                    min="1"
                                    max="20"
                                    value={formData.numberOfMembers}
                                    onChange={handleChange}
                                />
                            </div>

                            {/* Member Details */}
                            <div className="members-section">
                                <h4 className="members-title">Family Members Details</h4>
                                {formData.members.map((member, index) => (
                                    <div key={index} className="member-card">
                                        <div className="member-header">
                                            <span className="member-icon">👤</span>
                                            <span className="member-number">Member {index + 1}</span>
                                        </div>
                                        <div className="member-inputs">
                                            <input
                                                type="text"
                                                className="input-field"
                                                placeholder="Name"
                                                value={member.name || ''}
                                                onChange={(e) => handleMemberChange(index, 'name', e.target.value)}
                                            />
                                            <input
                                                type="text"
                                                className="input-field"
                                                placeholder="Contact (Email/Phone)"
                                                value={member.contact || ''}
                                                onChange={(e) => handleMemberChange(index, 'contact', e.target.value)}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="button-group">
                                <button
                                    type="button"
                                    className="btn btn-outline"
                                    onClick={() => setStep(1)}
                                >
                                    ← Back
                                </button>
                                <button
                                    type="submit"
                                    className="btn btn-primary"
                                    disabled={loading}
                                >
                                    {loading ? (
                                        <>
                                            <span className="spinner"></span>
                                            <span>Creating...</span>
                                        </>
                                    ) : (
                                        <>
                                            <span>✓</span>
                                            <span>Complete Registration</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </>
                    )}
                </form>

                <div className="auth-footer">
                    <p className="auth-switch-text">
                        Already have an account?{' '}
                        <button className="auth-switch-btn" onClick={onSwitchToLogin}>
                            Login here
                        </button>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Register;
