import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import { fetchPerformance } from "../../Components/Store/CourseSlice";
import Certificate from "./Certificate";

const percent = value => Number.isFinite(value) ? `${Number(value.toFixed(2))}%` : "0%";

export default function Performance() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const role = useSelector(state => state.User.role);
  const [performance, setPerformance] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let current = true;
    dispatch(fetchPerformance(id)).then(({ payload }) => {
      if (current) setPerformance(payload?.success ? payload : false);
    });
    return () => { current = false; };
  }, [dispatch, id, attempt]);

  const students = Array.isArray(performance?.studentsPerformance) ? performance.studentsPerformance : [];

  return (
    <div className="cv-progress">
      <h2>{role === "Instructor" ? "Student progress" : "Your progress"}</h2>
      {performance === null ? <p role="status">Loading progress…</p> :
        performance === false ? <div role="alert">
          <p>Couldn’t load course progress.</p>
          <button type="button" className="btn btn-outline-secondary" onClick={() => {
            setPerformance(null);
            setAttempt(value => value + 1);
          }}>Try again</button>
        </div> : role === "Instructor" ? students.length > 0 ? (
          <div className="table-scroll" tabIndex={0} role="region" aria-label="Student progress">
            <table className="table">
              <thead><tr><th scope="col">Student</th><th scope="col">Email</th><th scope="col">Joined</th><th scope="col">Progress</th></tr></thead>
              <tbody>{students.map((student, index) => <tr key={student.email ?? index}>
                <th scope="row">{student.name || "Student"}</th>
                <td>{student.email || "—"}</td>
                <td>{student.joined ? new Date(student.joined).toLocaleDateString("en-IN") : "—"}</td>
                <td>{percent(student.percentage)}</td>
              </tr>)}</tbody>
            </table>
          </div>
        ) : <p>No students have enrolled in this course yet.</p> : (
          <>
            <dl className="cv-stats">
              <div><dt>Overall progress</dt><dd>{percent(performance.studentPerformance)}</dd></div>
              <div><dt>Lessons</dt><dd>{performance.noOfLectures ?? 0}</dd></div>
              <div><dt>Assignments</dt><dd>{performance.noOfAssignments ?? 0}</dd></div>
            </dl>
            {performance.studentPerformance >= 75 ? <Certificate /> : <p>Earn at least 75% to unlock your certificate.</p>}
          </>
        )}
    </div>
  );
}
