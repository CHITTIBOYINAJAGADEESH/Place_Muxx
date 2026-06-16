import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";
import { logout } from "../../store/authSlice";
import { authApi } from "../../api/authApi";
import "./Navbar.css";

const Navbar = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user, isAuthenticated, refreshToken } = useAppSelector((s) => s.auth);

  const handleLogout = async () => {
    try {
      await authApi.logout(refreshToken || undefined);
    } catch {
      /* ignore */
    }
    dispatch(logout());
    navigate("/login");
  };

  return (
    <header className="navbar" role="banner">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand" aria-label="PlaceMux Home">
          <span className="navbar-logo">PM</span>
          <span className="navbar-name">PlaceMux</span>
        </Link>

        <nav className="navbar-actions" aria-label="User navigation">
          {isAuthenticated ? (
            <>
              <div className="navbar-user">
                <div className="navbar-avatar" aria-hidden>
                  {user?.full_name?.[0]?.toUpperCase() ||
                    user?.email?.[0]?.toUpperCase() ||
                    "U"}
                </div>
                <div className="navbar-user-info">
                  <span className="navbar-user-name">
                    {user?.full_name || "User"}
                  </span>
                  <span className="navbar-user-role">{user?.role}</span>
                </div>
              </div>
              <button
                className="navbar-logout-btn"
                onClick={handleLogout}
                aria-label="Logout"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="navbar-link">
                Sign in
              </Link>
              <Link to="/register" className="navbar-link navbar-link--primary">
                Get Started
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
