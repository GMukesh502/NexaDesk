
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

            setTickets(
                Array.isArray(data) ? data : data.results || []
            );
        } catch (error) {
            console.log(
                "Ticket fetching error:",
                error.response?.data || error.message
            );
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
        return <h2>Loading dashboard...</h2>;
    }

    if (!user) {
        return null;
    }

    const isCustomer = user.role === "CUSTOMER";
    const isAdmin = user.role === "ADMIN";

    const totalTickets = tickets.length;

    const resolvedTickets = tickets.filter(
        ticket => ticket.status === "RESOLVED"
    ).length;

    const openTickets = tickets.filter(
        ticket =>
            ticket.status === "OPEN" ||
            ticket.status === "IN_PROGRESS"
    ).length;

    return (
        <div className="dashboard-container">

            {isAdmin && (
                <aside className="sidebar">

                    <h2>SupportAI</h2>

                    <ul>
                        <li>
                            <Link to="/dashboard">Overview</Link>
                        </li>

                        <li>
                            <Link to="/tickets">All Tickets</Link>
                        </li>

                        <li>
                            <Link to="/live-chat">Live Chat</Link>
                        </li>

                        <li>
                            <Link to="/knowledge-base">Knowledge Base</Link>
                        </li>

                        <li>
                            <Link to="/analytics">Analytics</Link>
                        </li>
                    </ul>

                </aside>
            )}

            <main className="dashboard-main">

                <h1>Dashboard</h1>

                <p>Welcome back, {user.username}!</p>
                <p>Email: {user.email}</p>
                <p>Role: {user.role}</p>

                <div className="dashboard-cards">

                    {isCustomer ? (
                        <>
                            <div className="dashboard-card">
                                <h3>My Tickets</h3>
                                <h2>{totalTickets}</h2>
                            </div>

                            <div className="dashboard-card">
                                <h3>Resolved Tickets</h3>
                                <h2>{resolvedTickets}</h2>
                            </div>

                            <div className="dashboard-card">
                                <h3>Open Tickets</h3>
                                <h2>{openTickets}</h2>
                            </div>
                        </>
                    ) : (
                        <>
                            <div className="dashboard-card">
                                <h3>Total Tickets</h3>
                                <h2>128</h2>
                            </div>

                            <div className="dashboard-card">
                                <h3>Resolved Tickets</h3>
                                <h2>96</h2>
                            </div>

                            <div className="dashboard-card">
                                <h3>Pending Tickets</h3>
                                <h2>32</h2>
                            </div>

                            <div className="dashboard-card">
                                <h3>Conversations</h3>
                                <h2>54</h2>
                            </div>
                        </>
                    )}

                </div>

            </main>

        </div>
    );
};

export default Dashboard;
