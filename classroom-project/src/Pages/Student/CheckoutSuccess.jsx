import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import Layout from "../../Components/Layout/Layout";
import { getPayment } from "../../Components/Store/PaymentSlice";
import "../AccountPages.css";

function Receipt({ payment }) {
  const paper = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const { orders: order, courses } = payment;
  const purchase = courses?.[0];
  const amount = new Intl.NumberFormat("en-IN", {
    style: "currency", currency: order.currency || "INR"
  }).format(order.amount / 100);
  const date = order.created_at && new Date(order.created_at * 1000).toLocaleDateString("en-IN", {
    day: "numeric", month: "long", year: "numeric"
  });

  async function download() {
    setBusy(true);
    setError(false);
    try {
      const [{ jsPDF }, { default: render }] = await Promise.all([import("jspdf"), import("html2canvas")]);
      if (!paper.current) return;
      const canvas = await render(paper.current, {
        scale: 2, windowWidth: 1100, logging: false,
        onclone: (_, copy) => {
          copy.style.width = "760px";
          copy.style.boxShadow = "none";
        }
      });
      const pdf = new jsPDF({ compress: true });
      const ratio = Math.min(186 / canvas.width, 273 / canvas.height);
      const width = canvas.width * ratio;
      pdf.addImage(canvas, "PNG", (210 - width) / 2, 12, width, canvas.height * ratio);
      pdf.save("SkillBites-receipt-" + order.id + ".pdf");
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="account-actions">
        <h1>Purchase receipt</h1>
        <button className="btn btn-primary" disabled={busy} onClick={download}>
          {busy ? "Preparing PDF..." : "Download receipt (PDF)"}
        </button>
      </div>
      {error && <p role="alert">Unable to create the PDF. Please try again.</p>}
      <article ref={paper} className="account-paper receipt-sheet">
        <header>
          <img src="/skillbites-192.png" width="42" height="42" alt="" />
          <strong>SkillBites</strong>
          <span>Payment receipt</span>
        </header>
        <dl>
          {[
            ["Purchased by", purchase?.userId?.username], ["Purchase date", date],
            ["Email", order.email], ["Mobile", order.contact],
            ["Order ID", order.order_id], ["Payment ID", order.id],
            ["Payment method", order.method?.toUpperCase()], ["Status", order.status === "captured" ? "Paid" : order.status]
          ].map(([key, value]) => <div key={key}><dt>{key}</dt><dd>{value || "Unavailable"}</dd></div>)}
        </dl>
        <section>
          <span>Course</span>
          <strong>{purchase?.courseId?.title || "Course no longer available"}</strong>
        </section>
        <footer><strong>Total</strong><strong>{amount}</strong></footer>
      </article>
    </>
  );
}

export default function CheckoutSuccess() {
  const dispatch = useDispatch();
  const [params] = useSearchParams();
  const id = params.get("payment_id");
  const [result, setResult] = useState(null);
  useEffect(() => {
    if (!id) return;
    const request = dispatch(getPayment(id));
    request.then(({ payload, meta }) => {
      if (!meta.aborted) setResult({ id, payment: payload?.data?.find(item => item.orders?.id === id) });
    });
    return () => request.abort();
  }, [dispatch, id]);

  return (
    <Layout>
      <main className="account-document">
        <Link to="/orders">&larr; My purchases</Link>
        {id && result?.id !== id ? <p role="status">Loading receipt...</p>
          : id && result?.payment ? <Receipt payment={result.payment} key={id} />
          : <section className="page-message"><h1>Receipt unavailable</h1><p>Open your purchases to select a receipt.</p></section>}
      </main>
    </Layout>
  );
}

