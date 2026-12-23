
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

            setMessage("Your support ticket has been created successfully!");

            setFormData({
                title: "",
                description: "",
                category: "",
                priority: "MEDIUM"
            });

            setTimeout(() => {
                navigate("/dashboard");
            }, 1200);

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
        <div className="create-ticket-page">

            <div className="ticket-page-header">
                <div className="ticket-breadcrumb">
                    <span>Workspace</span>
                    <span>/</span>
                    <span>Create Ticket</span>
                </div>

                <div className="ticket-page-heading">
                    <div>
                        <span className="ticket-eyebrow">
                            WE'RE HERE TO HELP
                        </span>
                        <h1>Create a Support Ticket</h1>
                        <p>
                            Tell us what went wrong. Our support team
                            will work with you to resolve it.
                        </p>
                    </div>

                    <div className="ticket-heading-icon">
                        <span>✦</span>
                    </div>
                </div>
            </div>

            <div className="ticket-content-layout">

                <section className="ticket-form-card">

                    <div className="ticket-form-heading">
                        <div className="form-heading-icon">✎</div>
                        <div>
                            <h2>Ticket Information</h2>
                            <p>Fill in the details about your issue.</p>
                        </div>
                    </div>

                    {message && (
                        <div className="ticket-alert ticket-success">
                            <span>✓</span>
                            {message}
                        </div>
                    )}

                    {error && (
                        <div className="ticket-alert ticket-error">
                            <span>!</span>
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>

                        <div className="ticket-form-group">
                            <label htmlFor="ticket-title">
                                Ticket Title <span>*</span>
                            </label>

                            <input
                                id="ticket-title"
                                type="text"
                                name="title"
                                placeholder="e.g. Unable to access my account"
                                value={formData.title}
                                onChange={handleChange}
                                required
                                maxLength={150}
                            />

                            <small>
                                Give your issue a short and clear title.
                            </small>
                        </div>

                        <div className="ticket-form-group">
                            <label htmlFor="ticket-description">
                                Describe Your Issue <span>*</span>
                            </label>

                            <textarea
                                id="ticket-description"
                                name="description"
                                placeholder="Explain what happened, what you expected, and any steps you've already tried..."
                                value={formData.description}
                                onChange={handleChange}
                                required
                                rows={6}
                            />

                            <small>
                                Include as much detail as possible to help us assist you.
                            </small>
                        </div>

                        <div className="ticket-form-row">

                            <div className="ticket-form-group">
                                <label htmlFor="ticket-category">
                                    Category <span>*</span>
                                </label>

                                <select
                                    id="ticket-category"
                                    name="category"
                                    value={formData.category}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="">Choose category</option>
                                    <option value="TECHNICAL">Technical</option>
                                    <option value="PAYMENT">Payment</option>
                                    <option value="REFUND">Refund</option>
                                    <option value="ORDER">Order</option>
                                    <option value="DELIVERY">Delivery</option>
                                    <option value="OTHER">Other</option>
                                </select>
                            </div>

                            <div className="ticket-form-group">
                                <label htmlFor="ticket-priority">
                                    Priority
                                </label>

                                <select
                                    id="ticket-priority"
                                    name="priority"
                                    value={formData.priority}
                                    onChange={handleChange}
                                >
                                    <option value="LOW">Low</option>
                                    <option value="MEDIUM">Medium</option>
                                    <option value="HIGH">High</option>
                                    <option value="URGENT">Urgent</option>
                                </select>
                            </div>

                        </div>

                        <div className="ticket-form-note">
                            <span>ⓘ</span>
                            Our support team may adjust the priority
                            based on the nature of your issue.
                        </div>

                        <div className="ticket-form-actions">
                            <button
                                type="button"
                                className="ticket-cancel-button"
                                onClick={() => navigate("/dashboard")}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="ticket-submit-button"
                                disabled={submitting}
                            >
                                {submitting ? (
                                    <>
                                        <span className="button-spinner"></span>
                                        Creating Ticket...
                                    </>
                                ) : (
                                    <>
                                        Submit Ticket
                                        <span>→</span>
                                    </>
                                )}
                            </button>
                        </div>

                    </form>
                </section>

                <aside className="ticket-sidebar">

                    <div className="ticket-help-card">
                        <div className="help-card-icon">✦</div>

                        <span className="help-card-label">
                            NEXADESK SUPPORT
                        </span>

                        <h2>We're here for you.</h2>

                        <p>
                            Our support team is ready to help you
                            resolve your issues and get back on track.
                        </p>

                        <div className="help-divider"></div>

                        <div className="help-feature">
                            <span className="help-feature-icon">✓</span>
                            <div>
                                <h3>Dedicated Support</h3>
                                <p>Get assistance from our support team.</p>
                            </div>
                        </div>

                        <div className="help-feature">
                            <span className="help-feature-icon">◷</span>
                            <div>
                                <h3>Track Your Requests</h3>
                                <p>Monitor the progress of your tickets.</p>
                            </div>
                        </div>

                        <div className="help-feature">
                            <span className="help-feature-icon">✧</span>
                            <div>
                                <h3>AI-Powered Assistance</h3>
                                <p>Find answers through our knowledge assistant.</p>
                            </div>
                        </div>
                    </div>

                    <div className="ticket-tip-card">
                        <div className="tip-icon">💡</div>
                        <div>
                            <h3>Helpful Tip</h3>
                            <p>
                                A descriptive title and detailed explanation
                                help our team understand and resolve your
                                issue more efficiently.
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        className="ticket-back-link"
                        onClick={() => navigate("/dashboard")}
                    >
                        ← Back to Dashboard
                    </button>

                </aside>

            </div>

        </div>
    );
}

export default CreateTicket;
