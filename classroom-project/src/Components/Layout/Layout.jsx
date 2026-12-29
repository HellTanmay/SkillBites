import { useEffect, useRef, useState } from "react";
import { NavLink } from "react-router-dom";
import { FiX } from "react-icons/fi";
import { useDispatch, useSelector } from "react-redux";
import Navbar from "../Navbar/Navbar";
import Footer from "../Footer";
import { Data, StudentData, TeachData } from "../../Extras/SidebarData";
import { fetchUser } from "../Store/UserSlice";
import "./Layout.css";
import "./PageStyles.css";

const navigation = { Admin: Data, Student: StudentData, Instructor: TeachData };

export default function Layout({ children, hideFooter }) {
  const [open, setOpen] = useState(false);
  const drawer = useRef(null);
  const { userData, role, isLoggedIn } = useSelector(state => state.User);
  const dispatch = useDispatch();

  useEffect(() => {
    if (isLoggedIn) dispatch(fetchUser());
  }, [dispatch, isLoggedIn]);

  useEffect(() => {
    if (open && isLoggedIn) drawer.current.showModal();
    else if (drawer.current.open) drawer.current.close();
  }, [open, isLoggedIn]);

  return (
    <>
      <Navbar onIcon={() => setOpen(true)} sidebarOpen={open} />
      <dialog id="account-navigation" ref={drawer} className="workspace-drawer" aria-label="Workspace"
        onClose={() => setOpen(false)} onClick={event => { if (event.target === drawer.current) setOpen(false); }}>
        <div className="workspace-body">
          <header>
            <strong>Workspace</strong>
            <button type="button" aria-label="Close workspace" onClick={() => setOpen(false)}><FiX /></button>
          </header>
          <div className="workspace-identity">
            {userData?.photo ? <img src={userData.photo} alt="" /> : <span>{(userData?.username || role || "?")[0]}</span>}
            <div><strong>{userData?.username || "My account"}</strong><small>{role}</small></div>
          </div>
          <nav aria-label="Workspace pages">
            {navigation[role]?.map(item => (
              <NavLink key={item.Link} to={item.Link} onClick={() => setOpen(false)}>
                <span aria-hidden="true">{item.icon}</span>{item.title}
              </NavLink>
            ))}
          </nav>
        </div>
      </dialog>
      <div className="site-content">{children}</div>
      {!hideFooter && <Footer />}
    </>
  );
}
