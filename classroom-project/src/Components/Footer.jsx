import { Link } from "react-router-dom";

export default function Footer({ style }) {
  return (
    <footer className="site-footer" style={style}>
      <div className="site-footer-inner">
        <Link to="/" className="site-brand"><img src="/skillbites-192.png" alt="" width="30" height="30" />SkillBites</Link>
        <small>© {new Date().getFullYear()} SkillBites</small>
        <Link to="/contact">Contact</Link>
      </div>
    </footer>
  );
}
