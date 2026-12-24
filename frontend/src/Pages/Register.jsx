import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import API from "../api/axios";
import "./Register.css";

const Register = () => {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        username: "",
        email: "",
        password: "",
    });

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");
        setLoading(true);

        try {
            const response = await API.post("accounts/register/", formData);

            setSuccess(
                response.data.message || "Your account has been created successfully."
            );

            setFormData({
                username: "",
                email: "",
                password: "",
            });

            setTimeout(() => {
                navigate("/login");
            }, 1800);
        } catch (err) {
            const data = err.response?.data;

            if (data && typeof data === "object") {
                const messages = Object.entries(data)
                    .map(([field, value]) => {
                        const message = Array.isArray(value)
                            ? value.join(" ")
                            : String(value);

                        return `${field}: ${message}`;
                    })
                    .join(" ");

                setError(messages || "Registration failed. Please try again.");
            } else {
                setError("Registration failed. Please try again.");
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page register-page">
            <div className="auth-background">
                <motion.div
                    className="orb orb-one"
                    animate={{ y: [0, -30, 0], x: [0, 15, 0] }}
                    transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
                />
                <motion.div
                    className="orb orb-two"
                    animate={{ y: [0, 25, 0], x: [0, -20, 0] }}
                    transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
                />
                <motion.div
                    className="orb orb-three"
                    animate={{ rotate: [0, 180, 360], scale: [1, 1.15, 1] }}
                    transition={{ duration: 14, repeat: Infinity, ease: "linear" }}
                />
                <motion.div
                    className="floating-ring ring-one"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
                />
                <motion.div
                    className="floating-ring ring-two"
                    animate={{ rotate: -360 }}
                    transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
                />

                <div className="background-grid" />
                <div className="background-glow glow-left" />
                <div className="background-glow glow-right" />
            </div>

            <motion.div
                className="auth-shell register-shell"
                initial={{ opacity: 0, y: 35, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
            >
                <motion.section
                    className="auth-showcase"
                    initial={{ opacity: 0, x: -45 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.8, delay: 0.15 }}
                >
                    <Link to="/" className="auth-brand">
                        <span className="auth-brand-icon">N</span>
                        <span>NexaDesk</span>
                    </Link>

                    <div className="showcase-content">
                        <div className="showcase-tag">
                            <span className="status-dot" />
                            YOUR SUPPORT WORKSPACE
                        </div>

                        <h1>
                            Better support
                            <br />
                            <span>starts here.</span>
                        </h1>

                        <p className="showcase-description">
                            Create your NexaDesk account and experience a smarter
                            way to manage customer support.
                        </p>

                        <div className="register-visual">
                            <motion.div
                                className="visual-card visual-card-main"
                                animate={{ y: [0, -10, 0] }}
                                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                            >
                                <div className="visual-card-top">
                                    <span className="visual-dot" />
                                    <span className="visual-dot" />
                                    <span className="visual-dot" />
                                    <span className="visual-card-label">NEXADESK AI</span>
                                </div>
                                <div className="visual-chat-line line-long" />
                                <div className="visual-chat-line line-short" />
                                <div className="visual-ai-response">
                                    <span>✦</span>
                                    Your support assistant is ready.
                                </div>
                                <div className="visual-chat-line line-medium" />
                            </motion.div>

                            <motion.div
                                className="visual-floating-icon floating-icon-one"
                                animate={{ y: [0, -12, 0], rotate: [0, 8, 0] }}
                                transition={{ duration: 3.5, repeat: Infinity }}
                            >
                                ✦
                            </motion.div>

                            <motion.div
                                className="visual-floating-icon floating-icon-two"
                                animate={{ y: [0, 12, 0], rotate: [0, -8, 0] }}
                                transition={{ duration: 4, repeat: Infinity }}
                            >
                                ◈
                            </motion.div>
                        </div>

                        <div className="register-benefits">
                            <div className="register-benefit">
                                <span>01</span>
                                <p>Simple ticket management</p>
                            </div>
                            <div className="register-benefit">
                                <span>02</span>
                                <p>AI-powered knowledge assistance</p>
                            </div>
                            <div className="register-benefit">
                                <span>03</span>
                                <p>Connected customer conversations</p>
                            </div>
                        </div>
                    </div>

                    <div className="showcase-footer">
                        <span>Start your smarter support journey.</span>
                        <span className="footer-decoration">NEXADESK © 2026</span>
                    </div>
                </motion.section>

                <motion.section
                    className="auth-form-section"
                    initial={{ opacity: 0, x: 45 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.8, delay: 0.25 }}
                >
                    <motion.div
                        className="auth-card register-card"
                        whileHover={{ y: -3 }}
                        transition={{ duration: 0.3 }}
                    >
                        <div className="mobile-auth-brand">
                            <span className="auth-brand-icon">N</span>
                            <span>NexaDesk</span>
                        </div>

                        <div className="auth-card-heading">
                            <span className="auth-eyebrow">GET STARTED</span>
                            <h2>Create your account</h2>
                            <p>Join NexaDesk and make support simpler.</p>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="auth-input-group">
                                <label htmlFor="username">Username</label>
                                <div className="auth-input-wrap">
                                    <span className="auth-input-icon">◎</span>
                                    <input
                                        id="username"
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

                            <div className="auth-input-group">
                                <label htmlFor="email">Email address</label>
                                <div className="auth-input-wrap">
                                    <span className="auth-input-icon">✉</span>
                                    <input
                                        id="email"
                                        type="email"
                                        name="email"
                                        placeholder="Enter your email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        autoComplete="email"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="auth-input-group">
                                <label htmlFor="password">Password</label>
                                <div className="auth-input-wrap">
                                    <span className="auth-input-icon">⌑</span>
                                    <input
                                        id="password"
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
                                        className="password-toggle"
                                        onClick={() => setShowPassword(!showPassword)}
                                        aria-label={
                                            showPassword ? "Hide password" : "Show password"
                                        }
                                    >
                                        {showPassword ? "Hide" : "Show"}
                                    </button>
                                </div>
                            </div>

                            {error && (
                                <motion.div
                                    className="auth-message auth-error"
                                    initial={{ opacity: 0, y: -8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                >
                                    {error}
                                </motion.div>
                            )}

                            {success && (
                                <motion.div
                                    className="auth-message auth-success"
                                    initial={{ opacity: 0, y: -8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                >
                                    {success}
                                </motion.div>
                            )}

                            <motion.button
                                type="submit"
                                className="auth-submit"
                                disabled={loading || Boolean(success)}
                                whileHover={{ scale: loading ? 1 : 1.02 }}
                                whileTap={{ scale: loading ? 1 : 0.98 }}
                            >
                                <span>
                                    {loading ? "Creating account..." : "Create my account"}
                                </span>
                                {!loading && <span className="submit-arrow">→</span>}
                            </motion.button>
                        </form>

                        <div className="auth-separator">
                            <span />
                            <p>ALREADY A MEMBER?</p>
                            <span />
                        </div>

                        <p className="auth-switch">
                            Already have an account? <Link to="/login">Sign in</Link>
                        </p>

                        <div className="auth-security">
                            <span>⌑</span>
                            Your information is securely handled
                        </div>
                    </motion.div>
                </motion.section>
            </motion.div>
        </div>
    );
};

export default Register;