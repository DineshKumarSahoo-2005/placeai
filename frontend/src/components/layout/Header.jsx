import { Bell, Search, Menu, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const displayName = user?.name || "User";
  const displayRole = user?.role || "Member";

  return (
    <header className="topbar">
      <button
        className="mobile-menu-button"
        type="button"
        aria-label="Open menu"
      >
        <Menu size={20} />
      </button>

      <div className="topbar-search">
        <Search size={18} />

        <input
          type="text"
          placeholder="Search students, companies, drives..."
          aria-label="Search PlaceAI"
        />

        <kbd>⌘ K</kbd>
      </div>

      <div className="topbar-actions">
        <button
          className="notification-button"
          type="button"
          aria-label="Notifications"
        >
          <Bell size={19} />
          <span className="notification-dot" />
        </button>

        <div className="topbar-divider" />

        <div className="topbar-user">
          <div className="profile-avatar topbar-avatar">
            {displayName.charAt(0).toUpperCase()}
          </div>

          <div className="topbar-user-info">
            <strong>{displayName}</strong>
            <span>{displayRole}</span>
          </div>
        </div>

        <button
          className="header-logout-button"
          type="button"
          onClick={handleLogout}
          title="Logout"
          aria-label="Logout"
        >
          <LogOut size={18} />
        </button>
      </div>
    </header>
  );
}
