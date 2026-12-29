import { fetchContact } from "../../Components/Store/ExtraSlice";
import { AdminPage, dateLabel, Records, useAdminData } from "./AdminPage";

export default function Feedbacks() {
  const data = useAdminData(fetchContact);
  return (
    <AdminPage title="Feedback" refresh={data.refresh}>
      <Records data={data} noun="messages" placeholder="Search sender or message"
        search={row => [row.name, row.email, row.message]} columns={["Sender", "Message", "Received"]}>
        {row => <tr key={row._id}>
          <td data-label="Sender"><strong>{row.name}</strong><small>{row.email}</small></td>
          <td data-label="Message" className="admin-message">{row.message}</td>
          <td data-label="Received">{dateLabel(row.createdAt)}</td>
        </tr>}
      </Records>
    </AdminPage>
  );
}
