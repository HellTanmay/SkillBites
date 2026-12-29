import { FiBookOpen, FiEdit3 } from "react-icons/fi";
import { useState,useContext, useEffect } from "react";
import './Register.css';
import { Link, Navigate,useLocation } from "react-router-dom";
import Layout from "../Components/Layout/Layout";
import { toast } from "react-hot-toast";
import { useDispatch } from "react-redux";
import { registerUser, resendOtp, verifyEmail } from "../Components/Store/UserSlice";

export default function Register() {
  const [redirect,setRedirect]=useState(false);
  const [Regstate,setRegState]=useState('role')
  const [otp,setOtp]=useState()
  const [tokenData, setTokenData] = useState();

  const [formData, setFormData] = useState({
    username: "",
    password: "",
    email: "",
    role:'',
  });
  const changeHandler = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };
  const dispatch=useDispatch()
   const location = useLocation()

  useEffect(() => {
    if (location.state) {
      const { user} = location.state;
      
      setTokenData(user);
      setRegState('otp');
    }
  }, [location.state]);



  const handleRoleSelection = (role) => {
    setFormData({...formData,role})
    setRegState('register')
  };
 
  async function register(ev) {
    ev.preventDefault();
     try{
      const res=await dispatch(registerUser(formData))
    if(res?.payload?.success){

      setTokenData(res?.payload?.data)
      toast.success(res?.payload.message)

      setRegState('otp')
    }else{
      toast.error(res?.payload?.message)
    }
   
  } catch(err){
    console.log(err.message)
  } 
  }


async function verifyOtp(ev){
  ev.preventDefault();
  try {
   
    const res=await dispatch(verifyEmail({email:tokenData,otp}))
    if(res?.payload?.success){
      setRedirect(true)
      toast.success(res.payload.message)
    }
    else{
      toast.error(res.payload.message)
    }
  } catch (error) {
    console.log(error)
  }
}
async function resend(ev){
  ev.preventDefault();
  try {

    const res=await dispatch(resendOtp(tokenData))
    if(res?.payload?.success){
      toast.success(res.payload.message)
    }
    else{
      toast.error(res.payload.message)
    }
  } catch (error) {
    console.log(error)
  }
}
   if(redirect){
    return <Navigate to='/'></Navigate>
   } 


  return (
    <>
      <Layout hideFooter={true}>
      <div className="login-container">
        {Regstate!=='otp'&&
        <div className="member">
          <form className="Register-form" onSubmit={register}>
            <h1 className="text-center">Register</h1>
          {Regstate === "role" && (
            <>

              <div className="register-header">

                <h2>Create Your Account</h2>

                <p>
                  Choose how you want to use SkillByte.
                </p>

              </div>

              <div className="stepper">

                <div className="step active">
                  <span>1</span>
                  <p>Role</p>
                </div>

                <div className="line"></div>

                <div className="step">
                  <span>2</span>
                  <p>Details</p>
                </div>

                <div className="line"></div>

                <div className="step">
                  <span>3</span>
                  <p>Verify</p>
                </div>

              </div>

              <div className="role-selection">
                <button type="button" className="role-card" onClick={() => handleRoleSelection("Student")}>
                  <FiBookOpen aria-hidden="true" />
                  <strong>Student</strong>
                  <span>Find courses, practice with assignments, and track your progress.</span>
                </button>
                <button type="button" className="role-card" onClick={() => handleRoleSelection("Instructor")}>
                  <FiEdit3 aria-hidden="true" />
                  <strong>Instructor</strong>
                  <span>Create courses, publish lessons, and review student work.</span>
                </button>
              </div>

            </>
          )}
   
           {Regstate === "register" && (
  <>

    <div className="register-header">

      <h2>Create Your Account</h2>

      <p>
        Fill in your details to continue.
      </p>

    </div>

    <div className="stepper">

      <div className="step completed">
        <span>✓</span>
        <p>Role</p>
      </div>

      <div className="line active"></div>

      <div className="step active">
        <span>2</span>
        <p>Details</p>
      </div>

      <div className="line"></div>

      <div className="step">
        <span>3</span>
        <p>Verify</p>
      </div>

    </div>

    <div className="input-group">

      <label htmlFor="signup-username">Username</label>

      <input
        name="username" id="signup-username" autoComplete="username" required
        type="text"
        placeholder="Enter your username"
        value={formData.username}
        onChange={changeHandler}
      />

    </div>

    <div className="input-group">

      <label htmlFor="signup-email">Email</label>

      <input
        name="email" id="signup-email" autoComplete="email" required
        type="email"
        placeholder="Enter your email"
        value={formData.email}
        onChange={changeHandler}
      />

    </div>

    <div className="input-group">

      <label htmlFor="signup-password">Password</label>

      <input
        name="password" id="signup-password" autoComplete="new-password" required
        type="password"
        placeholder="Create a password"
        value={formData.password}
        onChange={changeHandler}
      />

    </div>

    <button className="register-btn">

      Create Account

    </button>

    <div className="switch-auth">

      Already have an account?

      <Link to="/Login">

        Login

      </Link>

    </div>

  </>
)}
        
          </form>
          
        </div>}
        {Regstate === "otp" && (

<div className="otp-card">

    <div className="register-header">

        <h2>Verify Email</h2>

        <p>

            We've sent a verification code to

            <strong>

                {tokenData}

            </strong>

        </p>

    </div>

    <div className="stepper">

        <div className="step completed">

            <span>✓</span>

            <p>Role</p>

        </div>

        <div className="line active"></div>

        <div className="step completed">

            <span>✓</span>

            <p>Details</p>

        </div>

        <div className="line active"></div>

        <div className="step active">

            <span>3</span>

            <p>Verify</p>

        </div>

    </div>

    <form onSubmit={verifyOtp}>

        <input
            className="otp-input"
            type="text" inputMode="numeric" autoComplete="one-time-code"
            aria-label="Verification code" required
            placeholder="Enter verification code"
            value={otp}
            onChange={(e)=>setOtp(e.target.value)}
        />

        <button
            className="register-btn"
        >

            Verify Email

        </button>

    </form>

    <button
        className="resend-btn"
        onClick={resend}
    >

        Resend OTP

    </button>

</div>

)}
        </div>
      
      </Layout>
    </>
  );
}
