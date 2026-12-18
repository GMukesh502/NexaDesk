
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../api/axios";
import "./MyTickets.css";

function MyTickets() {

    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {

        const fetchTickets = async () => {

            try {
                const response = await API.get("tickets/");

                console.log("Tickets Response:", response.data);

                setTickets(response.data);

            } catch (err) {

                console.error("Ticket Fetch Error:", err);

                setError(
                    err.response?.data?.detail ||
                    "Unable to load tickets."
                );

            } finally {
                setLoading(false);
            }
        };

        fetchTickets();

    }, []);

    if (loading) {
        return <h3>Loading tickets...</h3>;
    }

    if (error) {
        return <p className="error-message">{error}</p>;
    }

    return (
        <div className="tickets-container">

            <h2>My Tickets</h2>

            {tickets.length === 0 ? (

                <p>No tickets found.</p>

            ) : (

                <div className="tickets-list">

                    {tickets.map((ticket) => (

                        <div className="ticket-card" key={ticket.id}>

                            <h3>{ticket.title}</h3>

                            <p className="ticket-status">
                                Status: {ticket.status}
                            </p>

                            <small className="ticket-date">
                                Created: {new Date(ticket.created_at).toLocaleString()}
                            </small>

                            <div className="ticket-actions">

                                <Link
                                    to={`/ticket/${ticket.id}`}
                                    className="view-ticket-link"
                                >
                                    View Details
                                </Link>

                            </div>

                        </div>

                    ))}

                </div>

            )}

        </div>
    );
}

export default MyTickets;
