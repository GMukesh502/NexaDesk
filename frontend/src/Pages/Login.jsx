
import React, { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import API from "../api/axios";
import "./Login.css";

const Login = () => {
    const navigate = useNavigate();
    const submitting = useRef(false);

    const [formData, setFormData] = useState({
        username: "",
        password: "",
    });

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const floatingItems = [
        "orb orb-one",
        "orb orb-two",
        "orb orb-three",
        "floating-ring ring-one",
        "floating-ring ring-two",
    ];

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (submitting.current) return;

        setError("");
        setLoading(true);
        submitting.current = true;

        try {
            const response = await API.post("accounts/login/", formData);

            const { access, refresh, user } = response.data;

            localStorage.setItem("access", access);
            localStorage.setItem("refresh", refresh);
            localStorage.setItem("user", JSON.stringify(user));

            window.dispatchEvent(new Event("authChanged"));

            if (user.role === "AGENT") {
                navigate("/agent-dashboard");
            } else if (user.role === "CUSTOMER" || user.role === "ADMIN") {
                navigate("/dashboard");
            } else {
                navigate("/");
            }
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                err.response?.data?.message ||
                "Invalid username or password. Please try again."
            );
        } finally {
            setLoading(false);
            submitting.current = false;
        }
    };

    return (
        <div className="auth-page login-page">
            <div className="auth-background">
                <div className="background-grid" />

                <div className="background-glow glow-left" />
                <div className="background-glow glow-right" />
                <div className="background-glow glow-bottom" />

                {floatingItems.map((className, index) => (
                    <motion.div
                        key={className}
                        className={className}
                        animate={{
                            y: [0, -25, 0],
                            x: [0, index % 2 === 0 ? 12 : -12, 0],
                            rotate: [0, index % 2 === 0 ? 15 : -15, 0],
                        }}
                        transition={{
                            duration: 6 + index * 1.5,
                            repeat: Infinity,
                            ease: "easeInOut",
                            delay: index * 0.4,
                        }}
                    />
                ))}

                <div className="light-particles">
                    {Array.from({ length: 18 }).map((_, index) => (
                        <motion.span
                            key={index}
                            className="light-particle"
                            style={{
                                left: `${(index * 37 + 9) % 100}%`,
                                top: `${(index * 53 + 7) % 100}%`,
                            }}
                            animate={{
                                y: [0, -35, 0],
                                opacity: [0.15, 0.8, 0.15],
                                scale: [0.7, 1.3, 0.7],
                            }}
                            transition={{
                                duration: 4 + (index % 5),
                                repeat: Infinity,
                                delay: index * 0.25,
                                ease: "easeInOut",
                            }}
                        />
                    ))}
                </div>
            </div>

            <motion.div
                className="auth-shell"
                initial={{ opacity: 0, y: 35, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
            >
                <motion.section
                    className="auth-showcase"
                    initial={{ opacity: 0, x: -40 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.8, delay: 0.15 }}
                >
                    <Link to="/" className="auth-brand">
                        <span className="auth-brand-icon">N</span>
                        <span>NexaDesk</span>
                    </Link>

                    <div className="showcase-content">
                        <motion.div
                            className="showcase-tag"
                            animate={{ y: [0, -4, 0] }}
                            transition={{
                                duration: 3,
                                repeat: Infinity,
                                ease: "easeInOut",
                            }}
                        >
                            <span className="status-dot" />
                            AI-POWERED CUSTOMER SUPPORT
                        </motion.div>

                        <h1>
                            Support that
                            <br />
                            <span>moves forward.</span>
                        </h1>

                        <p className="showcase-description">
                            One intelligent workspace to manage conversations,
                            resolve customer issues, and deliver better support
                            experiences.
                        </p>

                        <div className="showcase-features">
                            <motion.div
                                className="showcase-feature"
                                initial={{ opacity: 0, x: -15 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.4 }}
                            >
                                <span className="feature-icon">✦</span>
                                <div>
                                    <h3>Intelligent assistance</h3>
                                    <p>Get answers with AI-powered support.</p>
                                </div>
                            </motion.div>

                            <motion.div
                                className="showcase-feature"
                                initial={{ opacity: 0, x: -15 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.55 }}
                            >
                                <span className="feature-icon">◈</span>
                                <div>
                                    <h3>Organized support</h3>
                                    <p>Keep every ticket and conversation together.</p>
                                </div>
                            </motion.div>

                            <motion.div
                                className="showcase-feature"
                                initial={{ opacity: 0, x: -15 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.7 }}
                            >
                                <span className="feature-icon">⌁</span>
                                <div>
                                    <h3>Real-time collaboration</h3>
                                    <p>Connect customers and support agents.</p>
                                </div>
                            </motion.div>
                        </div>
                    </div>

                    <div className="showcase-footer">
                        <span>Intelligent support. Simplified.</span>
                        <span className="footer-decoration">NEXADESK © 2026</span>
                    </div>
                </motion.section>

                <motion.section
                    className="auth-form-section"
                    initial={{ opacity: 0, x: 40 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.8, delay: 0.25 }}
                >
                    <motion.div
                        className="auth-card"
                        whileHover={{ y: -4 }}
                        transition={{ duration: 0.3 }}
                    >
                        <div className="mobile-auth-brand">
                            <span className="auth-brand-icon">N</span>
                            <span>NexaDesk</span>
                        </div>

                        <div className="auth-card-heading">
                            <span className="auth-eyebrow">WELCOME BACK</span>
                            <h2>Sign in to NexaDesk</h2>
                            <p>Enter your details to access your workspace.</p>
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
                                        placeholder="Enter your username"
                                        value={formData.username}
                                        onChange={handleChange}
                                        autoComplete="username"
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
                                        placeholder="Enter your password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        autoComplete="current-password"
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

                            <motion.button
                                type="submit"
                                className="auth-submit"
                                disabled={loading}
                                whileHover={{ scale: loading ? 1 : 1.02 }}
                                whileTap={{ scale: loading ? 1 : 0.98 }}
                            >
                                <span>
                                    {loading ? "Signing in..." : "Sign in to your account"}
                                </span>
                                {!loading && <span className="submit-arrow">→</span>}
                            </motion.button>
                        </form>

                        <div className="auth-separator">
                            <span />
                            <p>NEW TO NEXADESK?</p>
                            <span />
                        </div>

                        <p className="auth-switch">
                            Don't have an account? <Link to="/register">Create account</Link>
                        </p>

                        <div className="auth-security">
                            <span>⌑</span>
                            Your workspace is protected
                        </div>
                    </motion.div>
                </motion.section>
            </motion.div>
        </div>
    );
};

export default Login;
