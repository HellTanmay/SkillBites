
import { useState } from "react";
import Layout from "../../Components/Layout/Layout";
import { useDispatch } from "react-redux";
import { AddContact } from "../../Components/Store/ExtraSlice";
import {toast} from 'react-hot-toast'

const Contact = () => {
  const dispatch=useDispatch()
  const [contact,setContact]=useState({
    'username':'',
    'email':'',
    'message':'',
})
function handleInput(e){
  setContact({...contact, [e.target.name]: e.target.value, 
  }) 
}

async function contactData(e){
  e.preventDefault()
  const res=await dispatch(AddContact(contact))
  if(res.payload.success){
    toast.success('Submitted successfully')
    setContact({'username':'',
                'email':'',
                'message':''})
  }else{
    toast.error(res.payload.message)
  }
  
}
  return (
  <Layout>
    <div className="contact-wrapper">

      <div className="contact-container">

        {/* Left */}

        <div className="contact-info">

          <span className="contact-badge">
            Contact Us
          </span>

          <h1>
            We'd love to
            <span> hear from you.</span>
          </h1>

          <p>
            Have a question, suggestion, or need help with your courses?
            Our team is here to help. Send us a message and we'll get back
            to you as soon as possible.
          </p>

          <div className="info-card">

            <h4>📧 Email</h4>

            <p>support@skillbyte.com</p>

          </div>

          <div className="info-card">

            <h4>📞 Phone</h4>

            <p>+91 XXXXX XXXXX</p>

          </div>

          <div className="info-card">

            <h4>🕒 Working Hours</h4>

            <p>Monday - Friday (9:00 AM - 6:00 PM)</p>

          </div>

        </div>

        {/* Right */}

        <div className="contact-form-card">

          <h2>Send us a Message</h2>

          <form onSubmit={contactData}>

            <div className="form-group">

              <label htmlFor="contact-name">Name</label>

              <input
                type="text"
                name="username" id="contact-name" autoComplete="name" required
                value={contact.username}
                onChange={handleInput}
                placeholder="Enter your name"
              />

            </div>

            <div className="form-group">

              <label htmlFor="contact-email">Email</label>

              <input
                type="email"
                name="email" id="contact-email" autoComplete="email" required
                value={contact.email}
                onChange={handleInput}
                placeholder="Enter your email"
              />

            </div>

            <div className="form-group">

              <label htmlFor="contact-message">Message</label>

              <textarea
                rows="6"
                name="message" id="contact-message" required
                value={contact.message}
                onChange={handleInput}
                placeholder="Write your message..."
              />

            </div>

            <button className="contact-btn">

              Send Message

            </button>

          </form>

        </div>

      </div>

    </div>
  </Layout>
);
};

export default Contact;
