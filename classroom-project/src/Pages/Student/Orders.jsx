import { useEffect, useState } from "react";
import Layout from "../../Components/Layout/Layout";
import { fetchWithAuth } from "../../Components/Store/fetchRequest";
import { Link } from "react-router-dom";

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState("loading");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setStatus("loading");
    async function load() {
      try {
        const response = await fetchWithAuth("/myOrders");
        const result = await response.json();
        if (!response.ok || !Array.isArray(result.data)) throw new Error("Invalid orders response");
        if (active) {
          setOrders(result.data);
          setStatus("ready");
        }
      } catch {
        if (active) setStatus("error");
      }
    }
    load();
    return () => { active = false; };
  }, [attempt]);

  return (
    <Layout>
      <main className="orders">
        <header className="workspace-heading">
          <h1>Purchases</h1>
          <Link className="btn btn-primary" to="/course">Browse courses</Link>
        </header>
        {status === "error" ? (
          <section className="page-message" role="alert">
            <p>Could not load your purchases.</p>
            <button className="btn btn-primary" onClick={() => setAttempt(n => n + 1)}>Try again</button>
          </section>
        ) : status === "loading" ? <p className="page-message" role="status">Loading purchases…</p> : orders.length ? (
          <ul className="purchase-list">
            {orders.map((order) => (
              <li key={order._id}>
                {order.cover && <img src={order.cover} alt="" width="84" height="56" loading="lazy" />}
                <strong>{order.title}</strong>
                {order.createdAt && <time dateTime={order.createdAt}>{new Date(order.createdAt).toLocaleDateString()}</time>}
                {order.paymentId && (
                  <Link className="btn btn-outline-secondary" to={`/order-success?payment_id=${encodeURIComponent(order.paymentId)}`}>
                    View receipt
                  </Link>
                )}
              </li>
            ))}
          </ul>
        ) : <section className="page-message"><h2>No purchases yet</h2><p>Your courses and receipts will appear here after checkout.</p></section>}
      </main>
    </Layout>
  );
}
