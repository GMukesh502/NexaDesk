import React, { useEffect, useState } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import "./Navbar.css";

const Navbar = () => {
  const navigate = useNavigate();

  const getStoredUser = () => {
    try {
      return JSON.parse(localStorage.getItem("user")) || null;
    } catch {
      return null;
    }
  };

  const [user, setUser] = useState(getStoredUser);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const updateUser = () => {
      setUser(getStoredUser());
    };

    window.addEventListener("authChanged", updateUser);

    return () => {
      window.removeEventListener("authChanged", updateUser);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("access");
    localStorage.removeItem("refresh");
    localStorage.removeItem("user");

    setUser(null);
    setMenuOpen(false);

    window.dispatchEvent(new Event("authChanged"));
    navigate("/login");
  };

  const closeMenu = () => setMenuOpen(false);

  const getInitial = () => {
    return user?.username?.charAt(0).toUpperCase() || "U";
  };

  const navLink = (path, label) => (
    <NavLink
      to={path}
      end={path === "/"}
      onClick={closeMenu}
      className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
    >
      {label}
    </NavLink>
  );

  return (
    <nav className="navbar">
      {/* BRAND LOGO */}

      <Link to="/" className="navbar-logo" onClick={closeMenu}>
        <img src="/logo.png" alt="NexaDesk" className="logo-image" />
      </Link>

      {/* MOBILE MENU BUTTON */}

      <button
        className="menu-toggle"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label="Toggle navigation"
        aria-expanded={menuOpen}
      >
        <span className={menuOpen ? "bar open" : "bar"}></span>
        <span className={menuOpen ? "bar open" : "bar"}></span>
        <span className={menuOpen ? "bar open" : "bar"}></span>
      </button>

      {/* NAVIGATION LINKS */}

      <div className={`navbar-links ${menuOpen ? "show-menu" : ""}`}>
        {/* GUEST */}

        {!user && (
          <>
            {navLink("/", "Home")}
            {navLink("/login", "Login")}

            <Link to="/register" className="register-btn" onClick={closeMenu}>
              Get Started
            </Link>
          </>
        )}

        {/* CUSTOMER */}

        {user?.role === "CUSTOMER" && (
          <>
            {navLink("/dashboard", "Dashboard")}
            {navLink("/create-ticket", "Create Ticket")}
            {navLink("/my-tickets", "My Tickets")}
            {navLink("/live-chat", "Live Chat")}
            {navLink("/knowledge-base", "Knowledge Base")}
          </>
        )}

        {/* AGENT */}

        {user?.role === "AGENT" && (
          <>
            {navLink("/agent-dashboard", "Agent Dashboard")}
            {navLink("/knowledge-base", "Knowledge Base")}
          </>
        )}

        {/* ADMIN */}

        {user?.role === "ADMIN" && (
          <>
            {navLink("/dashboard", "Dashboard")}
            {navLink("/tickets", "All Tickets")}
            {navLink("/knowledge-base", "Knowledge Base")}
            {navLink("/analytics", "Analytics")}
          </>
        )}

        {/* USER PROFILE AND LOGOUT */}

        {user && (
          <div className="navbar-user">
            <div className="user-avatar">{getInitial()}</div>

            <div className="user-details">
              <span className="user-name">{user.username}</span>

              <span className="user-role">{user.role}</span>
            </div>

            <button className="navbar-logout" onClick={handleLogout}>
              Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
