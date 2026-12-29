import { useState } from "react";
import { useDispatch } from "react-redux";
import { Link, useSearchParams } from "react-router-dom";
import { FiTrash2 } from "react-icons/fi";
import { toast } from "react-hot-toast";
import {
  approved,
  deleteCourse,
  fetchCourse,
} from "../../Components/Store/CourseSlice";
import {
  AdminPage,
  dateLabel,
  money,
  Records,
  useAdminData,
} from "./AdminPage";

export default function AdminCourse() {
  const data = useAdminData(fetchCourse);
  const [params] = useSearchParams();
  const [busy, setBusy] = useState(false);
  const dispatch = useDispatch();

  async function change(course, remove = false) {
    if (
      busy ||
      (remove &&
        !window.confirm(`Delete “${course.title}”? This cannot be undone.`))
    )
      return;
    setBusy(true);
    const action = remove
      ? deleteCourse(course._id)
      : approved({ c_id: course._id, status: true });
    const { payload } = await dispatch(action);
    setBusy(false);
    if (!payload?.success)
      return toast.error(payload?.message || "Couldn’t update the course.");
    toast.success(remove ? "Course deleted" : "Course approved");
    data.refresh();
  }

  return (
    <AdminPage title="Courses" refresh={data.refresh}>
      <Records
        data={data}
        noun="courses"
        placeholder="Search title, instructor or ID"
        search={(course) => [course.title, course.author?.username, course._id]}
        filters={["Pending", "Approved"]}
        initialFilter={params.get("status") === "Pending" ? "Pending" : ""}
        status={(course) => (course.approved ? "Approved" : "Pending")}
        columns={[
          "Course",
          "Instructor",
          "Students",
          "Price",
          "Est. income",
          "Status",
          "Actions",
        ]}
      >
        {(course) => (
          <tr key={course._id}>
            <td data-label="Course">
              <Link to={`/course/${course._id}`}>{course.title}</Link>
              <small>{dateLabel(course.createdAt)}</small>
              <small>{course._id}</small>
            </td>
            <td data-label="Instructor">{course.author?.username || "—"}</td>
            <td data-label="Students">{course.enrolled?.length ?? 0}</td>
            <td data-label="Price">{money(course.price)}</td>
            <td data-label="Est. income">{money(course.price * (course.enrolled?.length ?? 0))}</td>
            <td data-label="Status">
              <span
                className={course.approved ? "admin-status good" : "admin-status"}
              >
                {course.approved ? "Approved" : "Pending"}
              </span>
            </td>
            <td data-label="Actions">
              <div className="admin-actions">
                <Link className="admin-button" to={`/course/${course._id}`}>
                  Preview
                </Link>
                {!course.approved && (
                  <button
                    className="admin-button primary"
                    disabled={busy}
                    onClick={() => change(course)}
                  >
                    Approve
                  </button>
                )}
                <button
                  className="admin-button danger"
                  disabled={busy}
                  aria-label={`Delete ${course.title}`}
                  onClick={() => change(course, true)}
                >
                  <FiTrash2 />
                </button>
              </div>
            </td>
          </tr>
        )}
      </Records>
    </AdminPage>
  );
}
