import { Link } from "react-router-dom";
import { FiArrowUpRight, FiBookOpen, FiCreditCard, FiUsers } from "react-icons/fi";
import { fetchStats } from "../../Components/Store/ExtraSlice";
import { fetchCourse } from "../../Components/Store/CourseSlice";
import { AdminPage, money, RequestState, useAdminData } from "./AdminPage";

export default function AdminDashboard() {
  const stats = useAdminData(fetchStats, undefined, null);
  const courses = useAdminData(fetchCourse);
  const { studentCount = 0, instructorCount = 0, courseCount = 0, totalRevenue } = stats.result || {};
  const people = studentCount + instructorCount;
  const pending = (courses.result || []).filter(course => !course.approved);
  const share = people ? studentCount / people * 100 : 0;

  return (
    <AdminPage title="Overview" refresh={() => { stats.refresh(); courses.refresh(); }}>
      <RequestState {...stats} />
      {stats.result && <div className="admin-metrics">
        <Link to="/Admin/students"><FiUsers /> Students<strong>{studentCount}</strong></Link>
        <Link to="/Admin/instructors"><FiUsers /> Instructors<strong>{instructorCount}</strong></Link>
        <Link to="/Admin/courses"><FiBookOpen /> Approved courses<strong>{courseCount}</strong></Link>
        <Link to="/Admin/payments"><FiCreditCard /> Captured revenue<strong>{money(totalRevenue)}</strong><small>Latest 100 payment records</small></Link>
      </div>}
      <div className="admin-overview">
        <section className="admin-panel admin-review">
          <header><h2>Awaiting approval</h2><Link to="/Admin/courses?status=Pending">Review all <FiArrowUpRight /></Link></header>
          <RequestState {...courses} />
          {courses.result && (pending.length ? pending.slice(0, 5).map(course =>
            <Link className="admin-review-row" key={course._id} to={`/course/${course._id}`}>
              <span><strong>{course.title}</strong><small>{course.author?.username || "Unknown instructor"}</small></span>
              <FiArrowUpRight />
            </Link>) : <p className="admin-state">No courses awaiting approval.</p>)}
        </section>
        {stats.result && <section className="admin-panel admin-people">
          <h2>Accounts</h2>
          <div className="admin-ring" style={{ "--share": `${share}%`, "--rest": people ? "#bbabf7" : "#ece8f4" }}>
            <div><strong>{people}</strong> Total</div>
          </div>
          <p>Students <strong>{studentCount}</strong></p>
          <p>Instructors <strong>{instructorCount}</strong></p>
        </section>}
      </div>
    </AdminPage>
  );
}
