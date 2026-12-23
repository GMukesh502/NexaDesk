
import React, { useEffect, useState, useCallback } from "react";
import { useNavigate, Link } from "react-router-dom";
import API from "../api/axios";
import "./Dashboard.css";

const Dashboard = () => {
    const navigate = useNavigate();

    const [user, setUser] = useState(null);
    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchTickets = useCallback(async () => {
        try {
            const response = await API.get("tickets/");
            const data = response.data;
            setTickets(Array.isArray(data) ? data : data.results || []);
        } catch (error) {
            console.log("Ticket fetching error:", error.response?.data || error.message);
        }
    }, []);

    useEffect(() => {
        const fetchDashboard = async () => {
            const token = localStorage.getItem("access");

            if (!token) {
                navigate("/login");
                return;
            }

            try {
                const response = await API.get("accounts/profile/");
                const profile = response.data;
                setUser(profile);

                if (profile.role === "CUSTOMER") {
                    await fetchTickets();
                }
            } catch (error) {
                console.log(error.response?.data || error.message);

                if (error.response?.status === 401) {
                    localStorage.removeItem("access");
                    localStorage.removeItem("refresh");
                    localStorage.removeItem("user");
                    window.dispatchEvent(new Event("authChanged"));
                    navigate("/login");
                }
            } finally {
                setLoading(false);
            }
        };

        fetchDashboard();
    }, [navigate, fetchTickets]);

    useEffect(() => {
        const refreshDashboard = () => {
            if (user?.role === "CUSTOMER") {
                fetchTickets();
            }
        };

        window.addEventListener("ticketCreated", refreshDashboard);

        return () => {
            window.removeEventListener("ticketCreated", refreshDashboard);
        };
    }, [user, fetchTickets]);

    if (loading) {
        return (
            <div className="dashboard-loading">
                <div className="dashboard-spinner"></div>
                <p>Preparing your dashboard...</p>
            </div>
        );
    }

    if (!user) return null;

    const isCustomer = user.role === "CUSTOMER";
    const isAdmin = user.role === "ADMIN";

    const totalTickets = tickets.length;

    const resolvedTickets = tickets.filter(
        ticket => ticket.status === "RESOLVED"
    ).length;

    const openTickets = tickets.filter(
        ticket => ["OPEN", "IN_PROGRESS"].includes(ticket.status)
    ).length;

    const recentTickets = [...tickets]
        .sort((a, b) =>
            new Date(b.created_at || 0) - new Date(a.created_at || 0)
        )
        .slice(0, 5);

    const getStatusClass = status => {
        switch (status) {
            case "RESOLVED": return "status-resolved";
            case "IN_PROGRESS": return "status-progress";
            case "OPEN": return "status-open";
            default: return "status-default";
        }
    };

    const getPriorityClass = priority => {
        switch ((priority || "").toUpperCase()) {
            case "URGENT": return "priority-urgent";
            case "HIGH": return "priority-high";
            case "MEDIUM": return "priority-medium";
            case "LOW": return "priority-low";
            default: return "priority-default";
        }
    };

    return (
        <div className="dashboard-container">

            {isAdmin && (
                <aside className="sidebar">
                    <h2>NexaDesk</h2>
                    <p className="sidebar-label">WORKSPACE</p>

                    <ul>
                        <li><Link to="/dashboard" className="active"><span>▦</span> Overview</Link></li>
                        <li><Link to="/tickets"><span>▤</span> All Tickets</Link></li>
                        <li><Link to="/live-chat"><span>◉</span> Live Chat</Link></li>
                        <li><Link to="/knowledge-base"><span>▣</span> Knowledge Base</Link></li>
                        <li><Link to="/analytics"><span>▥</span> Analytics</Link></li>
                    </ul>
                </aside>
            )}

            <main className="dashboard-main">

                <header className="dashboard-topbar">
                    <div>
                        <span className="breadcrumb">WORKSPACE / OVERVIEW</span>
                        <h1>Dashboard</h1>
                    </div>

                    <div className="dashboard-user">
                        <div className="user-avatar">
                            {(user.username || "U").charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <strong>{user.username}</strong>
                            <span>{user.role}</span>
                        </div>
                    </div>
                </header>

                <section className="welcome-banner">
                    <div className="welcome-content">
                        <span className="welcome-label">YOUR SUPPORT CENTER</span>
                        <h2>Welcome back, {user.username}!</h2>
                        <p>
                            Manage your support requests, track progress,
                            and get assistance whenever you need it.
                        </p>

                        <Link
                            to={isCustomer ? "/create-ticket" : "/tickets"}
                            className="welcome-button"
                        >
                            {isCustomer ? "+ Create New Ticket" : "View All Tickets"}
                        </Link>
                    </div>

                    <div className="welcome-decoration">
                        <div className="decoration-circle">
                            <span>✦</span>
                        </div>
                    </div>
                </section>

                {isCustomer && (
                    <>
                        <section className="dashboard-section">
                            <div className="section-heading">
                                <div>
                                    <h2>Support Overview</h2>
                                    <p>Here's an overview of your support activity.</p>
                                </div>
                                <Link to="/my-tickets" className="view-all-link">
                                    View all tickets →
                                </Link>
                            </div>

                            <div className="dashboard-cards">

                                <div className="dashboard-card">
                                    <div className="stat-icon purple-icon">▤</div>
                                    <div>
                                        <p>Total Tickets</p>
                                        <h3>{totalTickets}</h3>
                                        <span>All support requests</span>
                                    </div>
                                </div>

                                <div className="dashboard-card">
                                    <div className="stat-icon orange-icon">◷</div>
                                    <div>
                                        <p>Open Tickets</p>
                                        <h3>{openTickets}</h3>
                                        <span>Awaiting resolution</span>
                                    </div>
                                </div>

                                <div className="dashboard-card">
                                    <div className="stat-icon green-icon">✓</div>
                                    <div>
                                        <p>Resolved Tickets</p>
                                        <h3>{resolvedTickets}</h3>
                                        <span>Successfully completed</span>
                                    </div>
                                </div>

                            </div>
                        </section>

                        <section className="dashboard-section recent-section">
                            <div className="section-heading">
                                <div>
                                    <h2>Recent Tickets</h2>
                                    <p>Monitor the progress of your latest requests.</p>
                                </div>
                                <Link to="/my-tickets" className="view-all-link">
                                    View all →
                                </Link>
                            </div>

                            {recentTickets.length > 0 ? (
                                <div className="ticket-table-wrapper">
                                    <table className="ticket-table">
                                        <thead>
                                            <tr>
                                                <th>Ticket ID</th>
                                                <th>Subject</th>
                                                <th>Priority</th>
                                                <th>Status</th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {recentTickets.map(ticket => (
                                                <tr key={ticket.id}>
                                                    <td>#{ticket.id}</td>
                                                    <td className="ticket-subject">
                                                        {ticket.title || "Support Request"}
                                                    </td>
                                                    <td>
                                                        <span className={`ticket-badge ${getPriorityClass(ticket.priority)}`}>
                                                            {ticket.priority || "N/A"}
                                                        </span>
                                                    </td>
                                                    <td>
                                                        <span className={`ticket-badge ${getStatusClass(ticket.status)}`}>
                                                            {(ticket.status || "UNKNOWN").replace("_", " ")}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <div className="empty-tickets">
                                    <div className="empty-ticket-icon">▤</div>
                                    <h3>No tickets yet</h3>
                                    <p>
                                        You haven't submitted any support requests.
                                        Create your first ticket to get started.
                                    </p>
                                    <Link to="/create-ticket" className="empty-ticket-button">
                                        Create Your First Ticket
                                    </Link>
                                </div>
                            )}
                        </section>
                    </>
                )}

                {!isCustomer && (
                    <section className="dashboard-section">
                        <div className="section-heading">
                            <div>
                                <h2>Workspace</h2>
                                <p>Manage your customer support operations.</p>
                            </div>
                        </div>
                        <div className="workspace-actions">
                            <Link to="/tickets" className="workspace-card">
                                <span>▤</span>
                                <div>
                                    <h3>Manage Tickets</h3>
                                    <p>Review and manage support requests.</p>
                                </div>
                                <b>→</b>
                            </Link>

                            <Link to="/live-chat" className="workspace-card">
                                <span>◉</span>
                                <div>
                                    <h3>Live Chat</h3>
                                    <p>Manage customer conversations.</p>
                                </div>
                                <b>→</b>
                            </Link>

                            <Link to="/analytics" className="workspace-card">
                                <span>▥</span>
                                <div>
                                    <h3>Analytics</h3>
                                    <p>Explore support performance.</p>
                                </div>
                                <b>→</b>
                            </Link>
                        </div>
                    </section>
                )}

                <footer className="dashboard-footer">
                    <span>© 2026 NexaDesk</span>
                    <span>AI-Powered Customer Support Platform</span>
                </footer>

            </main>
        </div>
    );
};

export default Dashboard;
