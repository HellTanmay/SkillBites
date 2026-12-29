import { Link } from "react-router-dom";
import Layout from "../Components/Layout/Layout";

export default function NotFound() {
  return (
    <Layout>
      <main className="message-page">
        <section className="page-message">
          <h1>Page not found</h1>
          <p>The page may have moved or the link may be incorrect.</p>
          <Link className="btn btn-primary" to="/">Go home</Link>
        </section>
      </main>
    </Layout>
  );
}
