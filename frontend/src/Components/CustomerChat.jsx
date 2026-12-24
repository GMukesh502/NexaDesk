
import React, { useState, useEffect, useRef } from "react";
import API from "../api/axios";
import "./CustomerChat.css";

const CustomerChat = () => {
    const [message, setMessage] = useState("");
    const [messages, setMessages] = useState([]);
    const [conversationId, setConversationId] = useState(null);
    const [loading, setLoading] = useState(false);
    const [initialLoading, setInitialLoading] = useState(true);
    const [error, setError] = useState("");

    const messagesEndRef = useRef(null);

    useEffect(() => {
        initializeChat();
    }, []);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({
            behavior: "smooth"
        });
    }, [messages, loading]);

    const initializeChat = async () => {
        try {
            setInitialLoading(true);
            setError("");

            const response = await API.get("conversations/");

            const conversations = Array.isArray(response.data)
                ? response.data
                : response.data.results || [];

            let conversation = conversations.find(
                (item) => item.status === "OPEN"
            );

            if (!conversation) {
                const createResponse = await API.post(
                    "conversations/create/",
                    {}
                );

                conversation =
                    createResponse.data.conversation ||
                    createResponse.data;
            }

            if (!conversation?.id) {
                throw new Error("Conversation ID was not returned.");
            }

            setConversationId(conversation.id);

            await loadMessages(conversation.id);

        } catch (error) {
            console.error("Chat initialization error:", error);

            setError(
                error.response?.data?.detail ||
                error.response?.data?.error ||
                error.message ||
                "Unable to load conversation."
            );

        } finally {
            setInitialLoading(false);
        }
    };

    const loadMessages = async (id) => {
        const response = await API.get(
            `conversations/${id}/messages/`
        );

        const previousMessages = Array.isArray(response.data)
            ? response.data
            : response.data.results || [];

        setMessages(previousMessages);
    };

    const sendMessage = async (e) => {
        e.preventDefault();

        if (!message.trim() || loading || !conversationId) {
            return;
        }

        const userMessage = message.trim();

        setMessage("");
        setLoading(true);
        setError("");

        try {
            const response = await API.post(
                `conversations/${conversationId}/send/`,
                {
                    message: userMessage
                }
            );

            const newMessages = [
                response.data.customer_message,
                ...(response.data.ai_reply
                    ? [response.data.ai_reply]
                    : [])
            ].filter(Boolean);

            setMessages((previousMessages) => {
                const existingIds = new Set(
                    previousMessages.map((item) => item.id)
                );

                return [
                    ...previousMessages,
                    ...newMessages.filter(
                        (item) => !existingIds.has(item.id)
                    )
                ];
            });

        } catch (error) {
            console.error(
                "Message sending error:",
                error.response?.data || error
            );

            setMessage(userMessage);

            setError(
                error.response?.data?.detail ||
                error.response?.data?.error ||
                "Unable to send message. Please try again."
            );

        } finally {
            setLoading(false);
        }
    };

    const getMessageRole = (msg) => {
        return msg.sender_type === "CUSTOMER" ? "user" : "ai";
    };

    if (initialLoading) {
        return (
            <div className="customer-chat">
                <div className="chat-messages">
                    Loading your conversation...
                </div>
            </div>
        );
    }

    return (
        <div className="customer-chat">

            <div className="chat-header">
                <div className="chat-avatar">
                    AI
                </div>

                <div>
                    <h2>AI Customer Support</h2>
                    <p>Online • Powered by Gemini AI + RAG</p>
                </div>
            </div>

            <div className="chat-messages">

                {messages.length === 0 && (
                    <div className="chat-message ai">
                        <div className="message-content">
                            <div className="message-label">
                                Support Assistant
                            </div>

                            <div className="message-bubble">
                                Hello! Welcome to NexaDesk.
                                How can I help you today?
                            </div>
                        </div>
                    </div>
                )}

                {messages.map((msg) => (
                    <div
                        key={msg.id}
                        className={`chat-message ${getMessageRole(msg)}`}
                    >
                        <div className="message-content">

                            <div className="message-label">
                                {msg.sender_type === "CUSTOMER"
                                    ? "You"
                                    : msg.sender_type === "AI"
                                    ? "Support Assistant"
                                    : msg.sender_name || "Support Agent"}
                            </div>

                            <div className="message-bubble">
                                {msg.message}
                            </div>

                        </div>
                    </div>
                ))}

                {loading && (
                    <div className="typing-indicator">
                        Support Assistant is thinking...
                    </div>
                )}

                <div ref={messagesEndRef} />

            </div>

            {error && (
                <div className="chat-error">
                    {error}
                </div>
            )}

            <form
                className="chat-input-area"
                onSubmit={sendMessage}
            >

                <input
                    type="text"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Ask anything about our policies..."
                    disabled={loading}
                />

                <button
                    type="submit"
                    disabled={
                        loading ||
                        !message.trim() ||
                        !conversationId
                    }
                >
                    {loading ? "Sending..." : "Send"}
                </button>

            </form>

            {!conversationId && (
                <p className="chat-error">
                    Conversation is unavailable. Please refresh the page.
                </p>
            )}

        </div>
    );
};

export default CustomerChat;
