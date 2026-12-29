import { useState } from "react";
import { FiBookOpen, FiClock, FiUsers } from "react-icons/fi";
import "./CourseList.css";

export function Cover({ src }) {
  const [failed, setFailed] = useState(null);
  return <div className="catalog-art">
    {src && failed !== src ?
      <img loading="lazy" src={src} alt="" onError={() => setFailed(src)} /> :
      <FiBookOpen aria-hidden="true" />}
  </div>;
}

export function priceLabel(price) {
  if (price == null) return "Price unavailable";
  return Number(price) === 0 ? "Free" : "₹" + Number(price).toLocaleString("en-IN");
}

export function CourseMeta({ course }) {
  const count = course.enrolled?.length ?? 0;
  return <div className="catalog-meta">
    {course.duration > 0 && <span><FiClock /> {course.duration} {course.duration === 1 ? "month" : "months"}</span>}
    <span><FiUsers /> {count} {count === 1 ? "student" : "students"}</span>
  </div>;
}
