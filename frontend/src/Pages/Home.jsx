
import React from "react";
import { Link } from "react-router-dom";
import "./Home.css";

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
                "Organize, categorize, and track support tickets to keep every customer issue moving.",
            tag: "AUTOMATION"
        },
        {
            icon: "⌕",
            title: "Knowledge Base",
            description:
                "Upload PDF documents and let RAG-powered search provide accurate answers from your content.",
            tag: "SMART SEARCH"
        },
        {
            icon: "▥",
            title: "Support Analytics",
            description:
                "Monitor ticket activity, customer satisfaction, and support team performance.",
            tag: "INSIGHTS"
        }
    ];

    return (
        <div className="home-container">
            <section className="hero-section">
                <div className="hero-content">
                    <div className="hero-badge">
                        <span className="hero-badge-dot"></span>
                        Intelligent Customer Support Platform
                    </div>

                    <h1>
                        Customer Support,
                        <span> Reimagined with AI.</span>
                    </h1>

                    <p className="hero-description">
                        Simplify customer conversations, automate support
                        workflows, and deliver faster resolutions with
                        intelligent AI-powered assistance.
                    </p>

                    <div className="hero-buttons">
                        <Link to="/register" className="get-started">
                            Get Started <span>→</span>
                        </Link>

                        <Link to="/login" className="login-link">
                            Sign In
                        </Link>
                    </div>

                    <div className="hero-trust">
                        <span>✓</span> Smarter workflows
                        <span>✓</span> Faster responses
                        <span>✓</span> Better support
                    </div>
                </div>

                <div className="hero-visual">
                    <div className="visual-glow"></div>

                    <div className="chat-preview">
                        <div className="chat-header">
                            <div className="chat-avatar">N</div>

                            <div>
                                <h3>NexaDesk Assistant</h3>
                                <span>
                                    <i></i> AI Assistant Online
                                </span>
                            </div>

                            <div className="chat-menu">•••</div>
                        </div>

                        <div className="chat-body">
                            <div className="chat-date">TODAY</div>

                            <div className="bot-message">
                                Hello! Welcome to NexaDesk. How can I help
                                you today?
                            </div>

                            <div className="user-message">
                                I need help with my order.
                            </div>

                            <div className="bot-message">
                                Of course! I can help you with your order.
                                Please share your order details.
                            </div>

                            <div className="chat-suggestion">
                                <span>Order tracking</span>
                                <span>Payment issue</span>
                            </div>
                        </div>

                        <div className="chat-input">
                            <span>Type your message...</span>
                            <div>↑</div>
                        </div>
                    </div>

                    <div className="floating-card">
                        <div className="floating-icon">✓</div>
                        <div>
                            <strong>Response generated</strong>
                            <span>AI assistance active</span>
                        </div>
                    </div>
                </div>

                <div className="hero-decoration decoration-one"></div>
                <div className="hero-decoration decoration-two"></div>
            </section>

            <section className="features-section">
                <div className="section-heading">
                    <span className="section-label">WHAT WE OFFER</span>
                    <h2>
                        Everything you need for
                        <span> better customer support.</span>
                    </h2>
                    <p>
                        Powerful tools designed to make customer support
                        simpler, smarter, and more efficient.
                    </p>
                </div>

                <div className="features-container">
                    {features.map((feature, index) => (
                        <div className="feature-card" key={feature.title}>
                            <div className="feature-card-top">
                                <div className="feature-icon">
                                    {feature.icon}
                                </div>
                                <span className="feature-number">
                                    0{index + 1}
                                </span>
                            </div>

                            <span className="feature-tag">
                                {feature.tag}
                            </span>

                            <h3>{feature.title}</h3>

                            <p>{feature.description}</p>

                            <div className="feature-arrow">↗</div>
                        </div>
                    ))}
                </div>
            </section>

            <section className="home-cta">
                <div>
                    <span>GET STARTED WITH NEXADESK</span>
                    <h2>Ready to transform your customer support?</h2>
                    <p>
                        Bring conversations, automation, and insights
                        together in one platform.
                    </p>
                </div>

                <Link to="/register">
                    Create Your Account <span>→</span>
                </Link>
            </section>
        </div>
    );
};

export default Home;
