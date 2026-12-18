
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../api/axios";
import "./Register.css";

const Register = () => {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        username: "",
        email: "",
        password: ""
    });

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });

        setError("");
        setMessage("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setLoading(true);
        setError("");
        setMessage("");

        try {
            const response = await API.post(
                "accounts/register/",
                formData
            );

            setMessage(
                response.data.message || "Account created successfully!"
            );

            setFormData({
                username: "",
                email: "",
                password: ""
            });

            setTimeout(() => {
                navigate("/login");
            }, 1800);

        } catch (error) {
            console.log(error.response?.data);

            const data = error.response?.data;

            if (data && typeof data === "object") {
                const errorMessages = Object.entries(data)
                    .map(([field, value]) => {
                        const message = Array.isArray(value)
                            ? value.join(", ")
                            : String(value);

                        return `${field}: ${message}`;
                    });

                setError(
                    errorMessages.join(" | ") || "Registration failed."
                );
            } else {
                setError("Registration failed. Please try again.");
            }

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="register-page">

            {/* LEFT BRANDING SECTION */}

            <div className="register-brand-section">

                <div className="register-brand-content">

                    <Link to="/" className="register-brand-logo">
                        <span className="register-logo-icon">
                            <svg viewBox="0 0 24 24" fill="none">
                                <path
                                    d="M4 5.5C4 4.67 4.67 4 5.5 4H18.5C19.33 4 20 4.67 20 5.5V15.5C20 16.33 19.33 17 18.5 17H11L6 21V17H5.5C4.67 17 4 16.33 4 15.5V5.5Z"
                                    stroke="currentColor"
                                    strokeWidth="1.8"
                                    strokeLinejoin="round"
                                />
                                <path
                                    d="M8 9H16M8 12.5H13"
                                    stroke="currentColor"
                                    strokeWidth="1.8"
                                    strokeLinecap="round"
                                />
                            </svg>
                        </span>

                        <span>
                            Nexa<span className="register-brand-highlight">Desk</span>
                        </span>
                    </Link>

                    <div className="register-brand-message">

                        <span className="register-brand-tag">
                            <span className="register-brand-dot"></span>
                            JOIN THE NEXADESK COMMUNITY
                        </span>

                        <h1>
                            Start your
                            <br />
                            journey with
                            <br />
                            <span>smarter support.</span>
                        </h1>

                        <p>
                            Create your account and experience intelligent
                            customer support with AI-powered conversations,
                            efficient ticket management, and seamless assistance.
                        </p>

                    </div>

                    <div className="register-benefits">

                        <div className="register-benefit">
                            <span className="register-benefit-icon">✓</span>
                            AI-powered customer assistance
                        </div>

                        <div className="register-benefit">
                            <span className="register-benefit-icon">✓</span>
                            Easy ticket management
                        </div>

                        <div className="register-benefit">
                            <span className="register-benefit-icon">✓</span>
                            Seamless support experience
                        </div>

                    </div>

                </div>

                <div className="register-brand-footer">
                    Intelligent Support. Faster Resolutions.
                </div>

            </div>

            {/* RIGHT REGISTER SECTION */}

            <div className="register-form-section">

                <div className="register-card">

                    <div className="register-mobile-brand">
                        <span className="register-logo-icon">
                            <svg viewBox="0 0 24 24" fill="none">
                                <path
                                    d="M4 5.5C4 4.67 4.67 4 5.5 4H18.5C19.33 4 20 4.67 20 5.5V15.5C20 16.33 19.33 17 18.5 17H11L6 21V17H5.5C4.67 17 4 16.33 4 15.5V5.5Z"
                                    stroke="currentColor"
                                    strokeWidth="1.8"
                                    strokeLinejoin="round"
                                />
                                <path
                                    d="M8 9H16M8 12.5H13"
                                    stroke="currentColor"
                                    strokeWidth="1.8"
                                    strokeLinecap="round"
                                />
                            </svg>
                        </span>

                        <span className="register-mobile-brand-name">
                            Nexa<span>Desk</span>
                        </span>
                    </div>

                    <div className="register-heading">

                        <span className="register-welcome-label">
                            GET STARTED
                        </span>

                        <h2>Create your account</h2>

                        <p>
                            Join NexaDesk and get started with smarter support.
                        </p>

                    </div>

                    <form onSubmit={handleSubmit}>

                        {/* USERNAME */}

                        <div className="register-form-group">

                            <label htmlFor="register-username">
                                Username
                            </label>

                            <div className="register-input-wrapper">

                                <svg viewBox="0 0 24 24" fill="none">
                                    <circle
                                        cx="12"
                                        cy="8"
                                        r="4"
                                        stroke="currentColor"
                                        strokeWidth="1.7"
                                    />
                                    <path
                                        d="M4 21C4 16.58 7.58 13 12 13C16.42 13 20 16.58 20 21"
                                        stroke="currentColor"
                                        strokeWidth="1.7"
                                        strokeLinecap="round"
                                    />
                                </svg>

                                <input
                                    id="register-username"
                                    type="text"
                                    name="username"
                                    placeholder="Choose a username"
                                    value={formData.username}
                                    onChange={handleChange}
                                    autoComplete="username"
                                    required
                                />

                            </div>

                        </div>

                        {/* EMAIL */}

                        <div className="register-form-group">

                            <label htmlFor="register-email">
                                Email Address
                            </label>

                            <div className="register-input-wrapper">

                                <svg viewBox="0 0 24 24" fill="none">
                                    <rect
                                        x="3"
                                        y="5"
                                        width="18"
                                        height="14"
                                        rx="2"
                                        stroke="currentColor"
                                        strokeWidth="1.7"
                                    />
                                    <path
                                        d="M3 7L12 13L21 7"
                                        stroke="currentColor"
                                        strokeWidth="1.7"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                </svg>

                                <input
                                    id="register-email"
                                    type="email"
                                    name="email"
                                    placeholder="Enter your email address"
                                    value={formData.email}
                                    onChange={handleChange}
                                    autoComplete="email"
                                    required
                                />

                            </div>

                        </div>

                        {/* PASSWORD */}

                        <div className="register-form-group">

                            <label htmlFor="register-password">
                                Password
                            </label>

                            <div className="register-input-wrapper">

                                <svg viewBox="0 0 24 24" fill="none">
                                    <rect
                                        x="4"
                                        y="10"
                                        width="16"
                                        height="11"
                                        rx="2"
                                        stroke="currentColor"
                                        strokeWidth="1.7"
                                    />
                                    <path
                                        d="M8 10V7C8 4.79 9.79 3 12 3C14.21 3 16 4.79 16 7V10"
                                        stroke="currentColor"
                                        strokeWidth="1.7"
                                        strokeLinecap="round"
                                    />
                                </svg>

                                <input
                                    id="register-password"
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    placeholder="Create a password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    autoComplete="new-password"
                                    required
                                />

                                <button
                                    type="button"
                                    className="register-password-toggle"
                                    onClick={() => setShowPassword(!showPassword)}
                                    aria-label={
                                        showPassword ? "Hide password" : "Show password"
                                    }
                                >
                                    {showPassword ? "Hide" : "Show"}
                                </button>

                            </div>

                        </div>

                        {/* SUCCESS MESSAGE */}

                        {message && (
                            <div className="register-success" role="status">
                                <span>✓</span>
                                {message}
                            </div>
                        )}

                        {/* ERROR MESSAGE */}

                        {error && (
                            <div className="register-error" role="alert">
                                <span>!</span>
                                {error}
                            </div>
                        )}

                        {/* SUBMIT */}

                        <button
                            type="submit"
                            className="register-submit-btn"
                            disabled={loading}
                        >
                            {loading ? "Creating Account..." : "Create Account"}

                            {!loading && (
                                <span className="register-submit-arrow">
                                    →
                                </span>
                            )}
                        </button>

                    </form>

                    <div className="register-divider">
                        <span></span>
                        <p>SECURE REGISTRATION</p>
                        <span></span>
                    </div>

                    <div className="register-login-link">
                        Already have an account?
                        {" "}
                        <Link to="/login">Sign in</Link>
                    </div>

                    <p className="register-security">
                        Your information is securely handled.
                    </p>

                </div>

            </div>

        </div>
    );
};

export default Register;
