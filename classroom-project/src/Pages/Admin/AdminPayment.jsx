import { useState } from "react";
import { getAllPayments } from "../../Components/Store/PaymentSlice";
import {
  AdminPage,
  dateLabel,
  money,
  Records,
  useAdminData,
} from "./AdminPage";

export default function AdminPayment() {
  const [id, setId] = useState("");
  const [query, setQuery] = useState("");
  const data = useAdminData(getAllPayments, id);
  const statuses = [
    ...new Set(
      (data.result || []).map((row) => row.orders?.status).filter(Boolean),
    ),
  ];

  return (
    <AdminPage title="Payments" refresh={data.refresh}>
      <form
        className="admin-tools admin-panel"
        onSubmit={(event) => {
          event.preventDefault();
          setId(query.trim());
        }}
      >
        <input
          type="search"
          aria-label="Payment ID"
          placeholder="Exact payment ID"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <button className="admin-button primary" disabled={!query.trim()}>
          Look up payment
        </button>
        {id && (
          <button
            type="button"
            className="admin-button"
            onClick={() => {
              setId("");
              setQuery("");
            }}
          >
            Show recent payments
          </button>
        )}
      </form>
      <Records
        key={id}
        data={data}
        noun="payments"
        placeholder="Search loaded payments"
        search={({ orders, courses }) => [
          orders.id,
          orders.email,
          courses?.[0]?.userId?.username,
          courses?.[0]?.courseId?.title,
        ]}
        filters={statuses}
        status={(row) => row.orders.status}
        columns={[
          "Payment ID",
          "Customer",
          "Course",
          "Amount",
          "Status",
          "Purchased",
        ]}
      >
        {({ orders, courses }) => (
          <tr key={orders.id}>
            <td data-label="Payment ID">{orders.id}</td>
            <td data-label="Customer">
              {courses?.[0]?.userId?.username || "—"}
              <small>{orders.email}</small>
            </td>
            <td data-label="Course">{courses?.[0]?.courseId?.title || "—"}</td>
            <td data-label="Amount">{orders.amount == null ? "—" : money(orders.amount / 100)}</td>
            <td data-label="Status">
              <span
                className={
                  orders.status === "captured" ? "admin-status good" : "admin-status"
                }
              >
                {orders.status}
              </span>
            </td>
            <td data-label="Purchased">{dateLabel(orders.created_at * 1000)}</td>
          </tr>
        )}
      </Records>
    </AdminPage>
  );
}
