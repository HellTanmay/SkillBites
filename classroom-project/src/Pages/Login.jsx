import { Link, useNavigate, Navigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import "./Login.css";
import Layout from "../Components/Layout/Layout";
import { toast } from "react-hot-toast";

import { useDispatch, useSelector } from "react-redux";
import { LoginUser, fetchUser } from "../Components/Store/UserSlice";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [redirect, setRedirect] = useState();
  const userInfo = useSelector((state) => state.User);
  const loading = useSelector((state) => state.User.loading);
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  useEffect(() => {
    if (userInfo?.isLoggedIn && userInfo.role) {
      redirectUser(userInfo.role);
    }
  }, [userInfo.isLoggedIn, userInfo.role]);
  
  async function login(ev) {
    ev.preventDefault();
    if (!email || !password) {
      return toast.error("Fields cannot be empty");
    }
    try {
      const response = await dispatch(LoginUser({ email, password }));

      if (response?.payload?.success === "verify") {
        navigate("/Signup", { state: { user: response?.payload.data } });
        toast.success(response?.payload?.message);
      } else if (response?.payload?.success === true) {
        redirectUser(response?.payload?.role);
        toast.success(`Welcome ${response?.payload?.role}`, {
          theme: "colored",
          position: "top-center",
        });
      } else {
        toast.error(response?.payload?.message);
      }
    } catch (err) {
      console.log(err.message);
    }
  }

  function redirectUser(role) {
    if (role !== "Admin") {
      setRedirect(
        location.state?.from?.pathname === "/course" ? "/course" : "/",
      );
    } else {
      setRedirect("/Admin/Dashboard");
    }
  }
  if (redirect) {
    return <Navigate to={redirect} />;
  }

  return (
    <Layout hideFooter={true}>
      <div className="login-page">
        <div className="login-card">
          {/* Left */}

          <div className="login-left">
            <span className="login-badge">Welcome Back 👋</span>

            <h1>
              Sign in to
              <span> SkillByte</span>
            </h1>

            <p>
              Continue your learning journey. Access your courses, track your
              progress, and learn from expert instructors.
            </p>

            <img
              src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=900"
              alt="learning"
            />
          </div>

          {/* Right */}

          <div className="login-right">
            <form className="login-form-modern" onSubmit={login}>
              <h2>Login</h2>

              <div className="input-group">
                <label htmlFor="login-email">Email address</label>

                <input
                  type="email"
                  id="login-email"
                  autoComplete="username"
                  required
                  placeholder="Enter your email"
                  value={email}
                  onChange={(ev) => setEmail(ev.target.value)}
                />
              </div>

              <div className="input-group">
                <label htmlFor="login-password">Password</label>

                <input
                  type="password"
                  id="login-password"
                  autoComplete="current-password"
                  required
                  placeholder="Enter your password"
                  value={password}
                  onChange={(ev) => setPassword(ev.target.value)}
                />
              </div>

              <button
                className="login-btn-modern"
                type="submit"
                disabled={loading}
              >
                {loading ? "Signing In..." : "Login"}
              </button>

              <p className="signup-text">
                Don't have an account?
                <Link to="/Signup">Create Account</Link>
              </p>
            </form>
          </div>
        </div>
      </div>
    </Layout>
  );
}
