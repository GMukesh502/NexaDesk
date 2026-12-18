
import React from "react";
import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom";

import Navbar from "./Components/Navbar/Navbar";
import Home from "./Pages/Home";
import Register from "./Pages/Register";
import Login from "./Pages/Login";
import Dashboard from "./Pages/Dashboard";
import CreateTicket from "./Pages/CreateTicket";
import MyTickets from "./Pages/MyTickets";
import TicketDetails from "./Pages/TicketDetails";
import AgentDashboard from "./AgentDashboard/AgentDashboard";
import CustomerChat from "./Components/CustomerChat";
import KnowledgeBase from "./Pages/KnowledgeBase";

const getUser = () => {
    try {
        const storedUser = localStorage.getItem("user");
        return storedUser ? JSON.parse(storedUser) : null;
    } catch {
        return null;
    }
};

const ProtectedRoute = ({ children }) => {
    const user = getUser();
    const token = localStorage.getItem("access");

    if (!user || !token) {
        return <Navigate to="/login" replace />;
    }

    return children;
};

const CustomerOnlyRoute = ({ children }) => {
    const user = getUser();
    const token = localStorage.getItem("access");

    if (!user || !token) {
        return <Navigate to="/login" replace />;
    }

    if (user.role !== "CUSTOMER") {
        return <Navigate to="/agent-dashboard" replace />;
    }

    return children;
};

const AgentOnlyRoute = ({ children }) => {
    const user = getUser();
    const token = localStorage.getItem("access");

    if (!user || !token) {
        return <Navigate to="/login" replace />;
    }

    if (user.role !== "AGENT") {
        return <Navigate to="/dashboard" replace />;
    }

    return children;
};

const AdminAndCustomerRoute = ({ children }) => {
    const user = getUser();
    const token = localStorage.getItem("access");

    if (!user || !token) {
        return <Navigate to="/login" replace />;
    }

    if (!["CUSTOMER", "ADMIN"].includes(user.role)) {
        return <Navigate to="/agent-dashboard" replace />;
    }

    return children;
};

function App() {
    return (
        <BrowserRouter>
            <Navbar />

            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/register" element={<Register />} />
                <Route path="/login" element={<Login />} />

                <Route
                    path="/dashboard"
                    element={
                        <AdminAndCustomerRoute>
                            <Dashboard />
                        </AdminAndCustomerRoute>
                    }
                />

                <Route
                    path="/create-ticket"
                    element={
                        <CustomerOnlyRoute>
                            <CreateTicket />
                        </CustomerOnlyRoute>
                    }
                />

                <Route
                    path="/my-tickets"
                    element={
                        <CustomerOnlyRoute>
                            <MyTickets />
                        </CustomerOnlyRoute>
                    }
                />

                <Route
                    path="/ticket/:id"
                    element={
                        <ProtectedRoute>
                            <TicketDetails />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/customer-chat"
                    element={
                        <CustomerOnlyRoute>
                            <CustomerChat />
                        </CustomerOnlyRoute>
                    }
                />

                <Route
                    path="/live-chat"
                    element={
                        <CustomerOnlyRoute>
                            <CustomerChat />
                        </CustomerOnlyRoute>
                    }
                />

                <Route
                    path="/agent-dashboard"
                    element={
                        <AgentOnlyRoute>
                            <AgentDashboard />
                        </AgentOnlyRoute>
                    }
                />

                <Route
                    path="/knowledge-base"
                    element={
                        <ProtectedRoute>
                            <KnowledgeBase />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="*"
                    element={<Navigate to="/" replace />}
                />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
