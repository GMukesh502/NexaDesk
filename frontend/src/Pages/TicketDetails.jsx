
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../api/axios";
import "./TicketDetails.css";

function TicketDetails() {

    const { id } = useParams();
    const navigate = useNavigate();

    const [ticket, setTicket] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {

        const fetchTicket = async () => {
            try {
                const response = await API.get(`tickets/${id}/`);
                setTicket(response.data);
            } catch (err) {
                console.log(err.response?.data);
                setError("Unable to load ticket details.");
            } finally {
                setLoading(false);
            }
        };

        fetchTicket();

    }, [id]);

    if (loading) return <h3>Loading ticket details...</h3>;
    if (error) return <p>{error}</p>;
    if (!ticket) return <p>Ticket not found.</p>;

    return (
        <div className="ticket-details-container">

            <button
                className="back-button"
                onClick={() => navigate("/my-tickets")}
            >
                Back to My Tickets
            </button>

            <h2>Ticket Details</h2>

            <div className="ticket-details-card">

                <div className="ticket-header">
                    <h3>{ticket.title}</h3>
                    <span className="ticket-id">#{ticket.id}</span>
                </div>

                <div className="ticket-description">
                    <h4>Description</h4>
                    <p>{ticket.description}</p>
                </div>

                <div className="ticket-details-info">

                    <div>
                        <label>Category</label>
                        <p>{ticket.category || "Not specified"}</p>
                    </div>

                    <div>
                        <label>Priority</label>
                        <p>{ticket.priority}</p>
                    </div>

                    <div>
                        <label>Status</label>
                        <p>{ticket.status}</p>
                    </div>

                    <div>
                        <label>Created At</label>
                        <p>{new Date(ticket.created_at).toLocaleString()}</p>
                    </div>

                    <div>
                        <label>Last Updated</label>
                        <p>{new Date(ticket.updated_at).toLocaleString()}</p>
                    </div>

                </div>

            </div>

        </div>
    );
}

export default TicketDetails;
