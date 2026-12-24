
import React, { useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../api/axios";
import "./Login.css";

const Login = () => {
    const navigate = useNavigate();
    const submitting = useRef(false);

    const [formData, setFormData] = useState({
        username: "",
        password: ""
    });

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData(prev => ({
            ...prev,
            [name]: value
        }));

        if (error) setError("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (submitting.current) return;

        const username = formData.username.trim();
        const password = formData.password;

        if (!username || !password) {
            setError("Please enter your username and password.");
            return;
        }

        submitting.current = true;
        setLoading(true);
        setError("");

        try {
            const response = await API.post(
                "accounts/login/",
                {
                    username,
                    password
                }
            );

            const { access, refresh, user } = response.data;

            if (!access || !refresh || !user) {
                throw new Error("Invalid login response from server.");
            }

            localStorage.setItem("access", access);
            localStorage.setItem("refresh", refresh);
            localStorage.setItem("user", JSON.stringify(user));

            window.dispatchEvent(new Event("authChanged"));

            if (user.role === "AGENT") {
                navigate("/agent-dashboard", { replace: true });
            } else if (
                user.role === "CUSTOMER" ||
                user.role === "ADMIN"
            ) {
                navigate("/dashboard", { replace: true });
            } else {
                navigate("/", { replace: true });
            }

        } catch (err) {
            console.error("Login error:", err);

            if (err.response) {
                setError(
                    err.response.data?.detail ||
                    err.response.data?.error ||
                    "Invalid username or password. Please try again."
                );
            } else if (err.message === "Invalid login response from server.") {
                setError(err.message);
            } else {
                setError(
                    "Unable to connect to the server. Please try again."
                );
            }

        } finally {
            submitting.current = false;
            setLoading(false);
        }
    };

    return (
        <div className="login-page">
            <div className="login-background-shape shape-one"></div>
            <div className="login-background-shape shape-two"></div>

            <div className="login-layout">

                <div className="login-intro">
                    <Link to="/" className="login-brand">
                        <div className="brand-symbol">N</div>
                        <span>NexaDesk</span>
                    </Link>

                    <div className="intro-content">
                        <span className="intro-label">
                            WELCOME BACK
                        </span>

                        <h1>
                            Great support
                            <span> starts here.</span>
                        </h1>

                        <p>
                            Manage conversations, resolve customer issues,
                            and deliver better experiences with intelligent
                            customer support.
                        </p>

                        <div className="intro-points">
                            <div>
                                <span className="point-check">✓</span>
                                AI-powered customer assistance
                            </div>

                            <div>
                                <span className="point-check">✓</span>
                                Centralized ticket management
                            </div>

                            <div>
                                <span className="point-check">✓</span>
                                Smarter support analytics
                            </div>
                        </div>
                    </div>

                    <div className="intro-footer">
                        Intelligent Support. Faster Resolutions.
                    </div>
                </div>

                <div className="login-form-area">
                    <div className="login-card">

                        <div className="mobile-brand">
                            <div className="brand-symbol">N</div>
                            <span>NexaDesk</span>
                        </div>

                        <div className="login-heading">
                            <span className="form-label">YOUR ACCOUNT</span>
                            <h2>Sign in</h2>
                            <p>
                                Enter your credentials to access your account.
                            </p>
                        </div>

                        {error && (
                            <div className="login-error" role="alert">
                                <span>!</span>
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit}>
                            <div className="login-field">
                                <label htmlFor="username">Username</label>

                                <div className="login-input-wrapper">
                                    <span className="input-icon">
                                        <svg viewBox="0 0 24 24">
                                            <circle cx="12" cy="8" r="4" />
                                            <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
                                        </svg>
                                    </span>

                                    <input
                                        id="username"
                                        type="text"
                                        name="username"
                                        placeholder="Enter your username"
                                        value={formData.username}
                                        onChange={handleChange}
                                        autoComplete="username"
                                        disabled={loading}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="login-field">
                                <label htmlFor="password">Password</label>

                                <div className="login-input-wrapper">
                                    <span className="input-icon">
                                        <svg viewBox="0 0 24 24">
                                            <rect x="4" y="10" width="16" height="11" rx="2" />
                                            <path d="M8 10V7a4 4 0 0 1 8 0v3" />
                                        </svg>
                                    </span>

                                    <input
                                        id="password"
                                        type={showPassword ? "text" : "password"}
                                        name="password"
                                        placeholder="Enter your password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        autoComplete="current-password"
                                        disabled={loading}
                                        required
                                    />

                                    <button
                                        type="button"
                                        className="password-toggle"
                                        onClick={() => setShowPassword(prev => !prev)}
                                        disabled={loading}
                                    >
                                        {showPassword ? "Hide" : "Show"}
                                    </button>
                                </div>
                            </div>

                            <button
                                type="submit"
                                className="login-submit"
                                disabled={loading}
                            >
                                {loading ? "Signing in..." : "Sign In"}
                                {!loading && <span>→</span>}
                            </button>
                        </form>

                        <div className="login-divider">
                            <span></span>
                            <p>NEW TO NEXADESK?</p>
                            <span></span>
                        </div>

                        <p className="register-prompt">
                            Don't have an account?
                            <Link to="/register"> Create account</Link>
                        </p>

                    </div>

                    <p className="login-copyright">
                        © {new Date().getFullYear()} NexaDesk. All rights reserved.
                    </p>
                </div>

            </div>
        </div>
    );
};

export default Login;
