import { useState } from "react";
import { useDispatch } from "react-redux";
import { toast } from "react-hot-toast";
import { addCategory, deleteCategory, fetchCategory } from "../../Components/Store/CategorySlice";
import { AdminPage, Records, useAdminData } from "./AdminPage";

export default function AddCategory() {
  const data = useAdminData(fetchCategory);
  const dispatch = useDispatch();
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);

  async function save(category) {
    if (busy) return;
    if (category && !window.confirm(`Delete the category “${category.name}”?`)) return;
    if (!category && data.result.some(item => item.name.trim().toLowerCase() === name.trim().toLowerCase())) {
      return toast.error("This category already exists.");
    }
    setBusy(true);
    const { payload } = await dispatch(category ? deleteCategory(category._id) : addCategory(name.trim()));
    setBusy(false);
    if (!payload?.success) return toast.error(payload?.message || "Couldn’t save the change.");
    if (!category) setName("");
    toast.success(category ? "Category deleted" : "Category added");
    data.refresh();
  }

  return (
    <AdminPage title="Categories" refresh={data.refresh}>
      <form className="admin-tools admin-panel" onSubmit={event => { event.preventDefault(); save(); }}>
        <input value={name} onChange={event => setName(event.target.value)} required aria-label="New category name" placeholder="New category name" />
        <button className="admin-button primary" disabled={busy || !name.trim() || !data.result}>Add category</button>
      </form>
      <Records data={data} noun="categories" placeholder="Search categories" search={row => [row.name]} columns={["Category", "Actions"]}>
        {row => <tr key={row._id}><td data-label="Category">{row.name}</td>
          <td data-label="Actions"><button className="admin-button danger" disabled={busy} onClick={() => save(row)}>Delete</button></td></tr>}
      </Records>
    </AdminPage>
  );
}
