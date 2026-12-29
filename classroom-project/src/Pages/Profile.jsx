import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import Layout from "../Components/Layout/Layout";
import { fetchUser } from "../Components/Store/UserSlice";
import "./Profile.css";

export default function Profile() {
  const dispatch = useDispatch();
  const { userData: user, profileError, isLoggedIn } = useSelector(state => state.User);
  return (
    <Layout>
      <main className="account-view">
        <header className="workspace-heading">
          <h1>My profile</h1>
          {user?.username && <Link className="btn btn-primary" to="/profile/edit">Edit profile</Link>}
        </header>
        {profileError || !isLoggedIn ? (
          <section className="page-message" role="alert">
            <p>We couldn't load your profile.</p>
            {isLoggedIn && <button className="btn btn-primary" onClick={() => dispatch(fetchUser())}>Try again</button>}
          </section>
        ) : !user?.username ? <p role="status">Loading profile...</p> : (
          <div className="account-grid">
            <section className="account-identity">
              <div className="account-photo">
                {user.photo ? <img src={user.photo} alt="" /> : user.username[0].toUpperCase()}
              </div>
              <h2>{user.username}</h2>
              <span>{user.role}</span>
              <p>{user.bio || "Add a short bio to introduce yourself."}</p>
            </section>
            <section>
              <h2>Personal details</h2>
              <dl>
                {[["Email", user.email], ["Phone", user.phone], ["Gender", user.gender], ["Address", user.address]].map(([label, value]) => (
                  <div key={label}><dt>{label}</dt><dd>{value || "Not provided"}</dd></div>
                ))}
              </dl>
            </section>
          </div>
        )}
      </main>
    </Layout>
  );
}
