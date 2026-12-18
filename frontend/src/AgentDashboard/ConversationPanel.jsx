
import React, { useEffect, useState } from "react";
import API from "../api/axios.js";
import "./ConversationPanel.css";

const ConversationPanel = ({ ticket, onClose }) => {
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState("");
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);

    const fetchMessages = async () => {
        if (!ticket.conversation) {
            setMessages([]);
            setLoading(false);
            return;
        }

        try {
            const response = await API.get(
                `conversations/${ticket.conversation}/messages/`
            );

            setMessages(response.data);
        } catch (error) {
            console.error("Error fetching messages:", error);
            alert("Unable to load conversation messages");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMessages();
    }, [ticket.conversation]);

    const sendMessage = async (e) => {
        e.preventDefault();

        if (!newMessage.trim()) {
            return;
        }

        if (!ticket.conversation) {
            alert("No conversation is linked to this ticket.");
            return;
        }

        try {
            setSending(true);

            await API.post(
                `conversations/${ticket.conversation}/send/`,
                {
                    message: newMessage.trim()
                }
            );

            setNewMessage("");

            await fetchMessages();

        } catch (error) {
            console.error("Error sending message:", error);

            alert(
                error.response?.data?.error ||
                "Unable to send message"
            );
        } finally {
            setSending(false);
        }
    };

    return (
        <div className="conversation-overlay">

            <div className="conversation-panel">

                <div className="conversation-header">

                    <div>
                        <h2>Ticket Conversation</h2>
                        <p>Ticket #{ticket.id} - {ticket.title}</p>
                    </div>

                    <button
                        className="conversation-close"
                        onClick={onClose}
                    >
                        ×
                    </button>

                </div>

                <div className="conversation-ticket-info">

                    <p>
                        <strong>Customer:</strong>{" "}
                        {ticket.customer_name}
                    </p>

                    <p>
                        <strong>Category:</strong>{" "}
                        {ticket.category || "Uncategorized"}
                    </p>

                    <p>
                        <strong>Priority:</strong>{" "}
                        {ticket.priority}
                    </p>

                    <p>
                        <strong>Status:</strong>{" "}
                        {ticket.status}
                    </p>

                </div>

                <div className="conversation-messages">

                    {loading ? (
                        <p>Loading messages...</p>
                    ) : !ticket.conversation ? (
                        <p>No conversation is linked to this ticket.</p>
                    ) : messages.length === 0 ? (
                        <p>No messages available.</p>
                    ) : (
                        messages.map((msg) => (

                            <div
                                key={msg.id}
                                className={`message-row ${msg.sender_type?.toLowerCase()}`}
                            >

                                <div className="message-bubble">

                                    <span className="message-sender">
                                        {msg.sender_type === "AI"
                                            ? "AI Assistant"
                                            : msg.sender_type === "AGENT"
                                            ? "Agent"
                                            : "Customer"}
                                    </span>

                                    <p>{msg.message}</p>

                                    {msg.created_at && (
                                        <small>
                                            {new Date(
                                                msg.created_at
                                            ).toLocaleString()}
                                        </small>
                                    )}

                                </div>

                            </div>

                        ))
                    )}

                </div>

                <form
                    className="conversation-input"
                    onSubmit={sendMessage}
                >

                    <input
                        type="text"
                        placeholder="Type your reply..."
                        value={newMessage}
                        onChange={(e) =>
                            setNewMessage(e.target.value)
                        }
                        disabled={sending || !ticket.conversation}
                    />

                    <button
                        type="submit"
                        disabled={sending || !newMessage.trim()}
                    >
                        {sending ? "Sending..." : "Send"}
                    </button>

                </form>

            </div>

        </div>
    );
};

export default ConversationPanel;
