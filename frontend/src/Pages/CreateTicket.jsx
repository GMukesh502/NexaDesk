
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";
import "./CreateTicket.css";

function CreateTicket() {

    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        title: "",
        description: "",
        category: "",
        priority: "MEDIUM"
    });

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setMessage("");
        setError("");
        setSubmitting(true);

        try {
            await API.post("tickets/", formData);

            window.dispatchEvent(new Event("ticketCreated"));

            setMessage("Ticket created successfully!");

            setFormData({
                title: "",
                description: "",
                category: "",
                priority: "MEDIUM"
            });

            setTimeout(() => {
                navigate("/dashboard");
            }, 1000);

        } catch (err) {
            setError(
                err.response?.data?.detail ||
                "Unable to create ticket. Please try again."
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="ticket-container">

            <h2>Create Support Ticket</h2>

            <p>Describe your issue and our support team will help you.</p>

            {message && (
                <p className="success-message">{message}</p>
            )}

            {error && (
                <p className="error-message">{error}</p>
            )}

            <form onSubmit={handleSubmit}>

                <label>Ticket Title</label>

                <input
                    type="text"
                    name="title"
                    placeholder="Enter ticket title"
                    value={formData.title}
                    onChange={handleChange}
                    required
                />

                <label>Description</label>

                <textarea
                    name="description"
                    placeholder="Describe your problem..."
                    value={formData.description}
                    onChange={handleChange}
                    required
                />

                <label>Category</label>

                <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    required
                >
                    <option value="">Select Category</option>
                    <option value="Technical">Technical</option>
                    <option value="Payment">Payment</option>
                    <option value="Account">Account</option>
                    <option value="Other">Other</option>
                </select>

                <label>Priority</label>

                <select
                    name="priority"
                    value={formData.priority}
                    onChange={handleChange}
                >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                </select>

                <button type="submit" disabled={submitting}>
                    {submitting ? "Creating..." : "Submit Ticket"}
                </button>

            </form>

        </div>
    );
}

export default CreateTicket;
