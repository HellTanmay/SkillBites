import { Link, useNavigate } from "react-router-dom";
import Layout from "../Components/Layout/Layout";

export default function Denied() {
  const navigate = useNavigate();

  return (
    <Layout>
      <main className="message-page">
        <section className="page-message">
          <h1>Access Denied!</h1>
          <p>Your account doesn’t have access to this page.</p>
          <div className="d-flex flex-wrap justify-content-center gap-2">
            <Link className="btn btn-primary" to="/">Go home</Link>
            <button className="btn btn-outline-secondary" type="button" onClick={() => navigate(-1)}>Go back</button>
          </div>
        </section>
      </main>
    </Layout>
  );
}
