
import React, { useEffect, useState } from "react";
import API from "../api/axios.js";
import ConversationPanel from "./ConversationPanel";
import "./AgentDashboard.css";

const AgentDashboard = () => {

    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [priorityFilter, setPriorityFilter] = useState("ALL");
    const [selectedTicket, setSelectedTicket] = useState(null);

    const fetchTickets = async () => {
        try {
            const response = await API.get("tickets/agent/");
            setTickets(response.data);
        } catch (error) {
            console.error("Error fetching tickets:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTickets();
    }, []);

    const updateStatus = async (id, status) => {
        try {
            await API.patch(`tickets/agent/${id}/`, { status });

            await fetchTickets();

            setSelectedTicket(prev =>
                prev && prev.id === id
                    ? { ...prev, status }
                    : prev
            );

        } catch (error) {
            console.error("Error updating status:", error);
            alert("Unable to update ticket status");
        }
    };

    const totalTickets = tickets.length;

    const openTickets = tickets.filter(
        ticket => ticket.status === "OPEN"
    ).length;

    const inProgressTickets = tickets.filter(
        ticket => ticket.status === "IN_PROGRESS"
    ).length;

    const resolvedTickets = tickets.filter(
        ticket => ticket.status === "RESOLVED"
    ).length;

    const filteredTickets = tickets.filter(ticket => {

        const matchesStatus =
            statusFilter === "ALL" ||
            ticket.status === statusFilter;

        const matchesPriority =
            priorityFilter === "ALL" ||
            ticket.priority === priorityFilter;

        return matchesStatus && matchesPriority;
    });

    if (loading) {
        return <h2>Loading tickets...</h2>;
    }

    return (
        <div className="agent-dashboard">

            <h2>Agent Dashboard</h2>

            <p>Manage and track customer support tickets.</p>

            <div className="dashboard-stats">

                <div className="stat-card">
                    <h3>Total Tickets</h3>
                    <h2>{totalTickets}</h2>
                </div>

                <div className="stat-card">
                    <h3>Open Tickets</h3>
                    <h2>{openTickets}</h2>
                </div>

                <div className="stat-card">
                    <h3>In Progress</h3>
                    <h2>{inProgressTickets}</h2>
                </div>

                <div className="stat-card">
                    <h3>Resolved</h3>
                    <h2>{resolvedTickets}</h2>
                </div>

            </div>

            <div className="ticket-filters">

                <select
                    value={statusFilter}
                    onChange={e => setStatusFilter(e.target.value)}
                >
                    <option value="ALL">All Status</option>
                    <option value="OPEN">Open</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="RESOLVED">Resolved</option>
                    <option value="CLOSED">Closed</option>
                </select>

                <select
                    value={priorityFilter}
                    onChange={e => setPriorityFilter(e.target.value)}
                >
                    <option value="ALL">All Priorities</option>
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                    <option value="URGENT">Urgent</option>
                </select>

            </div>

            <div className="ticket-table-container">

                <table className="ticket-table">

                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Title</th>
                            <th>Customer</th>
                            <th>Category</th>
                            <th>Priority</th>
                            <th>Status</th>
                            <th>Update Status</th>
                        </tr>
                    </thead>

                    <tbody>

                        {filteredTickets.map(ticket => (

                            <tr key={ticket.id}>

                                <td>#{ticket.id}</td>

                                <td>
                                    <button
                                        className="ticket-title-btn"
                                        onClick={() => setSelectedTicket(ticket)}
                                    >
                                        {ticket.title}
                                    </button>
                                </td>

                                <td>{ticket.customer_name}</td>

                                <td>
                                    {ticket.category || "Uncategorized"}
                                </td>

                                <td>
                                    <span className={`priority ${ticket.priority.toLowerCase()}`}>
                                        {ticket.priority}
                                    </span>
                                </td>

                                <td>
                                    <span className={`status ${ticket.status.toLowerCase()}`}>
                                        {ticket.status.replace("_", " ")}
                                    </span>
                                </td>

                                <td>
                                    <select
                                        value={ticket.status}
                                        onChange={e =>
                                            updateStatus(ticket.id, e.target.value)
                                        }
                                    >
                                        <option value="OPEN">Open</option>
                                        <option value="IN_PROGRESS">In Progress</option>
                                        <option value="RESOLVED">Resolved</option>
                                        <option value="CLOSED">Closed</option>
                                    </select>
                                </td>

                            </tr>

                        ))}

                    </tbody>

                </table>

                {filteredTickets.length === 0 && (
                    <p>No tickets found for the selected filters.</p>
                )}

            </div>

            {selectedTicket && (
                <ConversationPanel
                    ticket={selectedTicket}
                    onClose={() => setSelectedTicket(null)}
                />
            )}

        </div>
    );
};

export default AgentDashboard;
