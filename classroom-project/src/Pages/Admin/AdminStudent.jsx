import { fetchAllUsers } from "../../Components/Store/UserSlice";
import { AdminPage, dateLabel, Records, useAdminData } from "./AdminPage";

export function Directory({ instructors = false }) {
  const data = useAdminData(fetchAllUsers, undefined, instructors ? "data2" : "data");
  const title = instructors ? "Instructors" : "Students";
  const person = row => instructors ? row.instructor : row.user;
  const titles = row => instructors ? (row.courses || []).map(course => course.title) :
    (row.purchases || []).map(order => order.courseId?.title || "Unavailable course");

  return (
    <AdminPage title={title} refresh={data.refresh}>
      <Records data={data} noun={title.toLowerCase()} placeholder="Search name, email, ID or course"
        search={row => [person(row)?.username, person(row)?.email, person(row)?._id, ...titles(row)]}
        columns={["Account", "Gender", instructors ? "Courses created" : "Courses purchased", "Joined"]}>
        {row => {
          const user = person(row);
          const courses = titles(row);
          return <tr key={user._id}>
            <td data-label="Account"><div className="admin-person">
              {user.photo && <img src={user.photo} loading="lazy" alt="" />}
              <div><strong>{user.username}</strong><small>{user.email}</small><small>{user._id}</small></div>
            </div></td>
            <td data-label="Gender">{user.gender || "—"}</td>
            <td data-label={instructors ? "Courses created" : "Courses purchased"}>{courses.length ? <details><summary>{courses.length} {courses.length === 1 ? "course" : "courses"}</summary>
              <ul>{courses.map((name, index) => <li key={index}>{name}</li>)}</ul></details> : "0 courses"}</td>
            <td data-label="Joined">{dateLabel(user.createdAt)}</td>
          </tr>;
        }}
      </Records>
    </AdminPage>
  );
}

export default Directory;
