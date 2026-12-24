import React, { useEffect, useState } from "react";
import { NavLink, Link, useNavigate, useLocation } from "react-router-dom";
import "./Navbar.css";
import logo from "../../assets/logo.png";

const getStoredUser = () => {
    try {
        const token = localStorage.getItem("access");
        const storedUser = localStorage.getItem("user");

        if (!token || !storedUser) {
            return null;
        }

        return JSON.parse(storedUser);
    } catch {
        return null;
    }
};

const Navbar = () => {
    const navigate = useNavigate();
    const location = useLocation();

    const [user, setUser] = useState(getStoredUser);
    const [menuOpen, setMenuOpen] = useState(false);

    const isHomePage = location.pathname === "/";

    useEffect(() => {
        const updateUser = () => {
            setUser(getStoredUser());
        };

        window.addEventListener("authChanged", updateUser);
        window.addEventListener("storage", updateUser);

        return () => {
            window.removeEventListener("authChanged", updateUser);
            window.removeEventListener("storage", updateUser);
        };
    }, []);

    useEffect(() => {
        setMenuOpen(false);
    }, [location.pathname]);

    const handleLogout = () => {
        localStorage.removeItem("access");
        localStorage.removeItem("refresh");
        localStorage.removeItem("user");

        setUser(null);
        setMenuOpen(false);

        window.dispatchEvent(new Event("authChanged"));
        navigate("/");
    };

    const closeMenu = () => {
        setMenuOpen(false);
    };

    const getInitial = () => {
        return user?.username?.charAt(0).toUpperCase() || "U";
    };

    const getDashboardPath = () => {
        if (user?.role === "AGENT") return "/agent-dashboard";
        if (user?.role === "ADMIN") return "/dashboard";
        return "/dashboard";
    };

    const navLink = (path, label) => (
        <NavLink
            to={path}
            end={path === "/"}
            onClick={closeMenu}
            className={({ isActive }) =>
                isActive ? "nav-link active" : "nav-link"
            }
        >
            {label}
        </NavLink>
    );

    return (
        <header className="nexa-navbar">
            <div className="navbar-inner">

                <Link to="/" className="navbar-logo" onClick={closeMenu}>
                    <img src={logo} alt="NexaDesk" />
                </Link>

                <button
                    type="button"
                    className={`menu-toggle ${menuOpen ? "menu-active" : ""}`}
                    onClick={() => setMenuOpen(!menuOpen)}
                    aria-label="Toggle navigation"
                    aria-expanded={menuOpen}
                >
                    <span></span>
                    <span></span>
                    <span></span>
                </button>

                <div className={`navbar-content ${menuOpen ? "show-menu" : ""}`}>

                    <nav className="navbar-links">

                        {isHomePage && (
                            <>
                                {navLink("/", "Home")}

                                {user ? (
                                    navLink(getDashboardPath(), "Dashboard")
                                ) : (
                                    <>
                                        {navLink("/login", "Login")}

                                        <Link
                                            to="/register"
                                            className="register-btn"
                                            onClick={closeMenu}
                                        >
                                            Get Started <span>→</span>
                                        </Link>
                                    </>
                                )}
                            </>
                        )}

                        {!isHomePage && !user && (
                            <>
                                {navLink("/", "Home")}
                                {navLink("/login", "Login")}

                                <Link
                                    to="/register"
                                    className="register-btn"
                                    onClick={closeMenu}
                                >
                                    Get Started <span>→</span>
                                </Link>
                            </>
                        )}

                        {!isHomePage && user?.role === "CUSTOMER" && (
                            <>
                                {navLink("/dashboard", "Dashboard")}
                                {navLink("/create-ticket", "Create Ticket")}
                                {navLink("/my-tickets", "My Tickets")}
                                {navLink("/live-chat", "Live Chat")}
                                {navLink("/knowledge-base", "Knowledge Base")}
                            </>
                        )}

                        {!isHomePage && user?.role === "AGENT" && (
                            <>
                                {navLink("/agent-dashboard", "Dashboard")}
                                {navLink("/knowledge-base", "Knowledge Base")}
                            </>
                        )}

                        {!isHomePage && user?.role === "ADMIN" && (
                            <>
                                {navLink("/dashboard", "Dashboard")}
                                {navLink("/tickets", "All Tickets")}
                                {navLink("/knowledge-base", "Knowledge Base")}
                                {navLink("/analytics", "Analytics")}
                            </>
                        )}

                    </nav>

                    {user && (
                        <div className="navbar-account">

                            <div className="navbar-profile">
                                <div className="user-avatar">
                                    {getInitial()}
                                </div>

                                <div className="user-details">
                                    <span className="user-name">
                                        {user.username}
                                    </span>

                                    <span className="user-role">
                                        {user.role}
                                    </span>
                                </div>
                            </div>

                            <button
                                type="button"
                                className="navbar-logout"
                                onClick={handleLogout}
                            >
                                <span>↪</span> Logout
                            </button>

                        </div>
                    )}

                </div>
            </div>
        </header>
    );
};

export default Navbar;