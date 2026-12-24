
import React, { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import "./Home.css";

const NeuralNetwork = () => {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d");

        let width = 0;
        let height = 0;
        let animationId;
        let particles = [];
        let animationTime = 0;

        const isMobile = window.innerWidth < 768;
        const particleCount = isMobile ? 38 : 75;
        const connectionDistance = isMobile ? 115 : 155;

        const createParticles = () => {
            particles = Array.from({ length: particleCount }, () => ({
                x: Math.random() * width,
                y: Math.random() * height,
                z: Math.random() * 0.8 + 0.2,
                vx: (Math.random() - 0.5) * 0.35,
                vy: (Math.random() - 0.5) * 0.3,
                radius: Math.random() * 1.8 + 1,
                phase: Math.random() * Math.PI * 2
            }));
        };

        const resizeCanvas = () => {
            const rect = canvas.getBoundingClientRect();

            width = rect.width;
            height = rect.height;

            const dpr = Math.min(window.devicePixelRatio || 1, 2);

            canvas.width = width * dpr;
            canvas.height = height * dpr;

            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            createParticles();
        };

        const drawNetwork = (timestamp = 0) => {
            ctx.clearRect(0, 0, width, height);

            animationTime = timestamp * 0.001;

            particles.forEach((particle) => {
                particle.x += particle.vx * particle.z;
                particle.y += particle.vy * particle.z;

                if (particle.x < -10) particle.x = width + 10;
                if (particle.x > width + 10) particle.x = -10;
                if (particle.y < -10) particle.y = height + 10;
                if (particle.y > height + 10) particle.y = -10;
            });

            // Draw network connections
            particles.forEach((particle, index) => {
                for (let j = index + 1; j < particles.length; j++) {
                    const other = particles[j];

                    const dx = particle.x - other.x;
                    const dy = particle.y - other.y;
                    const distance = Math.sqrt(dx * dx + dy * dy);

                    if (distance < connectionDistance) {
                        const opacity =
                            (1 - distance / connectionDistance) *
                            0.34 *
                            Math.min(particle.z, other.z);

                        ctx.beginPath();
                        ctx.moveTo(particle.x, particle.y);
                        ctx.lineTo(other.x, other.y);

                        ctx.strokeStyle = `rgba(139, 92, 246, ${opacity})`;
                        ctx.lineWidth = 0.7 + particle.z * 0.4;
                        ctx.stroke();

                        // Moving light pulse along selected connections
                        if ((index + j) % 5 === 0) {
                            const progress =
                                (animationTime * 0.32 +
                                    particle.phase / (Math.PI * 2)) % 1;

                            const pulseX =
                                particle.x + dx * progress;

                            const pulseY =
                                particle.y + dy * progress;

                            ctx.beginPath();
                            ctx.arc(pulseX, pulseY, 2, 0, Math.PI * 2);
                            ctx.fillStyle = `rgba(124, 58, 237, ${opacity * 2.5})`;
                            ctx.shadowBlur = 10;
                            ctx.shadowColor = "#8b5cf6";
                            ctx.fill();
                            ctx.shadowBlur = 0;
                        }
                    }
                }
            });

            // Draw glowing network nodes
            particles.forEach((particle) => {
                const pulse =
                    0.75 + Math.sin(animationTime * 2 + particle.phase) * 0.25;

                const radius = particle.radius * particle.z * pulse;

                const gradient = ctx.createRadialGradient(
                    particle.x,
                    particle.y,
                    0,
                    particle.x,
                    particle.y,
                    radius * 5
                );

                gradient.addColorStop(0, "rgba(139, 92, 246, 0.85)");
                gradient.addColorStop(0.35, "rgba(167, 139, 250, 0.28)");
                gradient.addColorStop(1, "rgba(167, 139, 250, 0)");

                ctx.beginPath();
                ctx.arc(
                    particle.x,
                    particle.y,
                    radius * 5,
                    0,
                    Math.PI * 2
                );
                ctx.fillStyle = gradient;
                ctx.fill();

                ctx.beginPath();
                ctx.arc(
                    particle.x,
                    particle.y,
                    radius,
                    0,
                    Math.PI * 2
                );

                ctx.fillStyle = "#a78bfa";
                ctx.shadowBlur = 12;
                ctx.shadowColor = "#8b5cf6";
                ctx.fill();
                ctx.shadowBlur = 0;
            });
        };

        const animate = (timestamp) => {
            drawNetwork(timestamp);
            animationId = requestAnimationFrame(animate);
        };

        resizeCanvas();

        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        );

        if (reducedMotion.matches) {
            drawNetwork();
        } else {
            animationId = requestAnimationFrame(animate);
        }

        const handleMotionChange = () => {
            cancelAnimationFrame(animationId);

            if (reducedMotion.matches) {
                drawNetwork();
            } else {
                animationId = requestAnimationFrame(animate);
            }
        };

        window.addEventListener("resize", resizeCanvas);
        reducedMotion.addEventListener("change", handleMotionChange);

        return () => {
            cancelAnimationFrame(animationId);
            window.removeEventListener("resize", resizeCanvas);
            reducedMotion.removeEventListener("change", handleMotionChange);
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            className="neural-network-canvas"
            aria-hidden="true"
        />
    );
};

const Home = () => {
    const features = [
        {
            icon: "✦",
            title: "AI-Powered Chatbot",
            description:
                "Deliver instant, intelligent responses to customer questions using your own knowledge base.",
            tag: "AI ASSISTANCE"
        },
        {
            icon: "▤",
            title: "Smart Ticket Management",
            description:
                "Create, organize, prioritize, and manage customer support tickets efficiently.",
            tag: "TICKET SYSTEM"
        },
        {
            icon: "◈",
            title: "Knowledge Base",
            description:
                "Upload support documents and let AI find relevant information to answer customer questions.",
            tag: "SMART SEARCH"
        },
        {
            icon: "▥",
            title: "Support Analytics",
            description:
                "Track ticket activity, monitor support performance, and understand customer satisfaction.",
            tag: "INSIGHTS"
        }
    ];

    const steps = [
        {
            number: "01",
            title: "Create an Account",
            description:
                "Register on NexaDesk and access your personalized support dashboard."
        },
        {
            number: "02",
            title: "Manage Support",
            description:
                "Create tickets, organize customer requests, and communicate with support agents."
        },
        {
            number: "03",
            title: "Let AI Assist",
            description:
                "Use your knowledge base and AI chatbot to provide faster customer support."
        }
    ];

    return (
        <div className="home-page">

            {/* Hero Section */}
            <section className="hero-section">

                <div className="hero-background">
                    <div className="hero-grid"></div>
                    <div className="hero-light hero-light-one"></div>
                    <div className="hero-light hero-light-two"></div>
                    <NeuralNetwork />
                </div>

                <div className="hero-container">

                    <motion.div
                        className="hero-content"
                        initial={{ opacity: 0, x: -50 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.8 }}
                    >
                        <span className="hero-badge">
                            <span className="badge-dot"></span>
                            AI-POWERED CUSTOMER SUPPORT
                        </span>

                        <h1>
                            Smarter Support.
                            <br />
                            <span>Happier Customers.</span>
                        </h1>

                        <p>
                            Transform your customer support experience with
                            intelligent automation, smart ticket management,
                            and AI-powered assistance.
                        </p>

                        <div className="hero-buttons">
                            <Link to="/register" className="primary-btn">
                                Get Started <span>→</span>
                            </Link>

                            <Link to="/login" className="secondary-btn">
                                Sign In
                            </Link>
                        </div>

                        <div className="hero-trust">
                            <span>AI Assistance</span>
                            <span>Smart Tickets</span>
                            <span>Live Support</span>
                        </div>
                    </motion.div>

                    {/* Chat Preview */}
                    <motion.div
                        className="hero-visual"
                        initial={{ opacity: 0, scale: 0.8, y: 40 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        transition={{ duration: 0.9, delay: 0.3 }}
                    >
                        <div className="chat-window">

                            <div className="chat-header">
                                <div className="chat-avatar">N</div>

                                <div>
                                    <h4>NexaDesk AI</h4>
                                    <span>
                                        <i></i> Online
                                    </span>
                                </div>

                                <div className="chat-menu">•••</div>
                            </div>

                            <div className="chat-body">
                                <div className="chat-date">
                                    TODAY
                                </div>

                                <div className="chat-message bot-message">
                                    Hello! Welcome to NexaDesk. How can I
                                    help you today?
                                </div>

                                <div className="chat-message user-message">
                                    I need help with my recent order.
                                </div>

                                <div className="chat-message bot-message">
                                    Of course! I can help you check your
                                    order status. Please share your order ID.
                                </div>

                                <div className="typing-indicator">
                                    <span></span>
                                    <span></span>
                                    <span></span>
                                </div>
                            </div>

                            <div className="chat-input">
                                <span>Type your message...</span>
                                <button type="button">↑</button>
                            </div>

                        </div>

                        <motion.div
                            className="floating-card floating-card-top"
                            animate={{ y: [0, -8, 0] }}
                            transition={{
                                duration: 3,
                                repeat: Infinity
                            }}
                        >
                            <span className="floating-icon">✦</span>
                            <div>
                                <strong>AI Assistance</strong>
                                <small>Instant responses</small>
                            </div>
                        </motion.div>

                        <motion.div
                            className="floating-card floating-card-bottom"
                            animate={{ y: [0, 8, 0] }}
                            transition={{
                                duration: 3.5,
                                repeat: Infinity
                            }}
                        >
                            <span className="success-icon">✓</span>
                            <div>
                                <strong>Ticket Resolved</strong>
                                <small>Support completed</small>
                            </div>
                        </motion.div>

                    </motion.div>
                </div>
            </section>

            {/* Features Section */}
            <section className="features-section">

                <motion.div
                    className="section-heading"
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                >
                    <span className="section-label">
                        WHAT WE OFFER
                    </span>

                    <h2>
                        Everything You Need for
                        <span> Better Support</span>
                    </h2>

                    <p>
                        Powerful tools designed to simplify customer
                        support and improve service quality.
                    </p>
                </motion.div>

                <div className="features-grid">
                    {features.map((feature, index) => (
                        <motion.div
                            className="feature-card"
                            key={feature.title}
                            initial={{ opacity: 0, y: 40 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{
                                duration: 0.5,
                                delay: index * 0.15
                            }}
                            whileHover={{ y: -10 }}
                        >
                            <div className="feature-icon">
                                {feature.icon}
                            </div>

                            <span className="feature-tag">
                                {feature.tag}
                            </span>

                            <h3>{feature.title}</h3>

                            <p>{feature.description}</p>

                            <div className="feature-arrow">↗</div>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* How It Works */}
            <section className="how-section">

                <div className="section-heading">
                    <span className="section-label">
                        SIMPLE PROCESS
                    </span>

                    <h2>
                        How <span>NexaDesk</span> Works
                    </h2>

                    <p>
                        Get started with intelligent customer support
                        in just a few simple steps.
                    </p>
                </div>

                <div className="steps-grid">
                    {steps.map((step, index) => (
                        <motion.div
                            className="step-card"
                            key={step.number}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{
                                duration: 0.5,
                                delay: index * 0.15
                            }}
                        >
                            <span className="step-number">
                                {step.number}
                            </span>

                            <h3>{step.title}</h3>

                            <p>{step.description}</p>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* CTA Section */}
            <section className="cta-section">

                <motion.div
                    className="cta-content"
                    initial={{ opacity: 0, scale: 0.95 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                >
                    <span className="section-label">
                        GET STARTED TODAY
                    </span>

                    <h2>
                        Ready to Transform Your
                        <br />
                        Customer Support?
                    </h2>

                    <p>
                        Join NexaDesk and experience a smarter way
                        to manage customer support.
                    </p>

                    <Link to="/register" className="cta-button">
                        Create Your Account <span>→</span>
                    </Link>
                </motion.div>
            </section>

            {/* Footer */}
            <footer className="home-footer">

                <div className="footer-content">

                    <div className="footer-brand">
                        <h3>NexaDesk<span>.</span></h3>

                        <p>
                            Intelligent customer support,
                            powered by AI.
                        </p>
                    </div>

                    <div className="footer-links">
                        <Link to="/login">Sign In</Link>
                        <Link to="/register">Get Started</Link>
                    </div>

                </div>

                <div className="footer-bottom">
                    <p>
                        © {new Date().getFullYear()} NexaDesk.
                        All rights reserved.
                    </p>

                    <span>
                        Built for better customer experiences.
                    </span>
                </div>

            </footer>
        </div>
    );
};

export default Home;
