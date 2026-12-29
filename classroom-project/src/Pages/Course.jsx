import { Link } from "react-router-dom";
import { FaUserGraduate } from "react-icons/fa6";
import { toast } from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";
import { deleteCourse, fetchMyCourse } from "../Components/Store/CourseSlice";
import { RiDeleteBin2Line } from "react-icons/ri";


export default function Course({
  title,
  summary,
  cover,
  price,
  author,
  _id,
  approved,
  source,
}) {
  const dispatch = useDispatch();
  const role = useSelector((state) => state.User.role);

  async function handleDelete(courseId) {
    if (window.confirm("Delete this course?")) {
      const res = await dispatch(deleteCourse(courseId));
      if (res?.payload?.success) {
        dispatch(fetchMyCourse());
        toast.success(res?.payload?.message, { position: "top-center" });
      }
    }
  }

  const link =
    source === "myCourse" ? `/myCourse/view/${_id}` : `/course/${_id}`;
  return (
  <div className="course-card-modern">

    <div className="course-image">

      <img
        loading="lazy"
        src={cover}
        alt={title}
      />

      {!approved && source === "myCourse" && (
        <span className="course-status">

          Pending

        </span>
      )}

    </div>

    <div className="course-body">

      <div className="course-header">

        <h3>{title}</h3>

        {source === "myCourse" &&
          role === "Instructor" && (

          <button
            aria-label={`Delete ${title}`}
            className="delete-btn"
            onClick={() => handleDelete(_id)}
          >

            <RiDeleteBin2Line />

          </button>

        )}

      </div>

      <div className="course-author">

        <FaUserGraduate />

        <span>

          {author?.username || "Instructor"}

        </span>

      </div>

      {source === "myCourse" && !approved ?

      (

        <div className="pending-course">

          <img
            src="/Assets/pending.gif"
            alt="Pending"
          />

          <p>

            Waiting for approval

          </p>

        </div>

      )

      :

      (

        <p className="course-summary">

          {summary}

        </p>

      )}

      <div className="course-footer">

        <span className="course-price">

          {price == null ? "" : Number(price) === 0 ? "Free" : `₹${Number(price).toLocaleString("en-IN")}`}

        </span>

        <Link
          to={link}
          className="course-btn"
        >

          {source === "myCourse"

            ? "Watch"

            : "Explore"}

        </Link>

      </div>

    </div>

  </div>
);
}
