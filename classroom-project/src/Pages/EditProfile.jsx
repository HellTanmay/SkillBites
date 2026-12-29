import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import Layout from "../Components/Layout/Layout";
import { fetchUser, updateUser } from "../Components/Store/UserSlice";
import "./AccountPages.css";

function ProfileForm({ user }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [photo, setPhoto] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => () => {
    if (photo) URL.revokeObjectURL(photo);
  }, [photo]);

  async function save(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    if (!photo) data.delete("avatar");
    data.set("username", data.get("username").trim());
    if (!data.get("username")) return setError("Enter your name.");
    setSaving(true);
    setError("");
    try {
      const result = await dispatch(updateUser(data)).unwrap();
      if (!result?.success) {
        setError(result?.message || "Could not save changes. Please try again.");
        return;
      }
      toast.success("Profile updated");
      navigate("/profile");
    } catch {
      setError("Could not save changes. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save} className="account-paper">
      <fieldset disabled={saving}>
        <div className="edit-avatar">
          {photo || user.photo ? <img src={photo || user.photo} alt="Profile preview" /> : <span>{user.username[0]}</span>}
          <label>Profile photo
            <input type="file" name="avatar" accept="image/*" onChange={event => {
              const file = event.target.files[0];
              setPhoto(file ? URL.createObjectURL(file) : "");
            }} />
          </label>
        </div>
        <div className="edit-fields">
          <label>Name<input name="username" required autoComplete="name" defaultValue={user.username} /></label>
          <label>Email (read only)<input type="email" readOnly value={user.email || ""} /></label>
          <label>Mobile number<input name="phone" type="tel" autoComplete="tel-national" required inputMode="numeric" pattern="[0-9]{10}" maxLength={10} placeholder="10 digits" title="Enter a 10-digit mobile number" defaultValue={user.phone} /></label>
          <label>Gender<select name="gender" defaultValue={user.gender || ""}>
            <option value="">Prefer not to say</option>
            <option>Male</option><option>Female</option>
          </select></label>
          <label>Bio<textarea name="bio" rows={3} defaultValue={user.bio} placeholder="What are you learning or teaching?" /></label>
          <label>Address<textarea name="address" autoComplete="street-address" rows={2} defaultValue={user.address} /></label>
        </div>
        {error && <p role="alert" className="text-danger">{error}</p>}
        <div className="account-actions">
          <button type="button" className="btn btn-light" onClick={() => navigate("/profile")}>Cancel</button>
          <button className="btn btn-primary">{saving ? "Saving..." : "Save changes"}</button>
        </div>
      </fieldset>
    </form>
  );
}

export default function EditProfile() {
  const { userData, profileError, isLoggedIn } = useSelector(state => state.User);
  const dispatch = useDispatch();
  return (
    <Layout>
      <main className="account-document">
        <Link to="/profile">&larr; My profile</Link>
        <h1>Edit profile</h1>
        {profileError || !isLoggedIn ? <p role="alert">Unable to load profile. <button className="btn btn-light" onClick={() => dispatch(fetchUser())}>Retry</button></p>
          : userData?.username ? <ProfileForm key={userData._id} user={userData} /> : <p role="status">Loading profile...</p>}
      </main>
    </Layout>
  );
}
