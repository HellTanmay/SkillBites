import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { FiArrowUpRight, FiGrid, FiMenu, FiX } from "react-icons/fi";
import { useDispatch, useSelector } from "react-redux";
import { LoggedOut } from "../Store/UserSlice";
import "./Navbar.css";
import { toast } from "react-hot-toast";

export default function Navbar({ onIcon, sidebarOpen }) {
  const dispatch = useDispatch();
  const location = useLocation();
  const [expanded, setExpanded] = useState(false);
  const { isLoggedIn, loading, role } = useSelector((state) => state.User);



  useEffect(() => {
    setExpanded(false);
  }, [location.pathname]);

  function closeMenu() {
    setExpanded(false);
  }

  async function logout() {
    const result = await dispatch(LoggedOut());

    if (result.payload?.success) {
      window.location.href = "/";
    } else toast.error("Could not sign out. Please retry.");
  }

  return (
    <nav className="site-nav" aria-label="Main navigation" onKeyDown={(event) => {
      if (event.key === "Escape" && expanded) {
        closeMenu();
        event.currentTarget.querySelector(".site-menu-toggle").focus();
      }
    }}>
      <div className="site-nav-inner">
        <NavLink className="site-brand" to="/" end onClick={closeMenu}>
          <img src="/skillbites-36.png" srcSet="/skillbites-192.png 2x" alt="" width="36" height="36" />
          <span>SkillBites</span>
        </NavLink>

        <button
          type="button"
          className="site-menu-toggle"
          aria-expanded={expanded}
          aria-controls="site-navigation-links"
          aria-label={expanded ? "Close navigation" : "Open navigation"}
          onClick={() => setExpanded((open) => !open)}
        >
          {expanded ? <FiX aria-hidden="true" /> : <FiMenu aria-hidden="true" />}
        </button>

        <div className={`site-nav-links${expanded ? " is-open" : ""}`} id="site-navigation-links">
          <div className="site-nav-pages">
            <NavLink to="/" end onClick={closeMenu}>Home</NavLink>
            {role !== "Admin" && <>
              <NavLink to="/course" end onClick={closeMenu}>
                Courses
              </NavLink>
              <NavLink to="/contact" onClick={closeMenu}>Contact</NavLink>
            </>}
          </div>

          <div className="site-nav-account">
            {isLoggedIn ? (
              <>
                <button type="button" aria-expanded={sidebarOpen} aria-controls="account-navigation" onClick={() => {
                  setExpanded(false);
                  onIcon();
                }}>
                  <FiGrid aria-hidden="true" /> Workspace
                </button>
                <button type="button" className="site-nav-cta" onClick={logout} disabled={loading}>Log out</button>
              </>
            ) : (
              <>
                <NavLink to="/Login" onClick={closeMenu}>Log in</NavLink>
                <NavLink className="site-nav-cta" to="/Signup" onClick={closeMenu}>Sign up <FiArrowUpRight aria-hidden="true" /></NavLink>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
