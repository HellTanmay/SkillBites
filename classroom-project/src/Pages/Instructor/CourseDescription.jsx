import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  FiArrowLeft,
  FiArrowRight,
  FiClipboard,
  FiHelpCircle,
  FiPlayCircle,
} from "react-icons/fi";
import { toast } from "react-hot-toast";
import Layout from "../../Components/Layout/Layout";
import {
  fetchContents,
  fetchCourseById,
} from "../../Components/Store/CourseSlice";
import {
  createPayment,
  validatePayment,
} from "../../Components/Store/PaymentSlice";
import { Cover, CourseMeta, priceLabel } from "../CourseInfo";

const types = {
  lecture: "Lessons",
  assignment: "Assignments",
  quiz: "Quizzes",
};

function Syllabus({ id }) {
  const dispatch = useDispatch();
  const [items, setItems] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const [filter, setFilter] = useState("");

  useEffect(() => {
    let current = true;
    dispatch(fetchContents(id)).then(({ payload }) => {
      if (current)
        setItems(Array.isArray(payload?.data) ? payload.data : false);
    });
    return () => {
      current = false;
    };
  }, [dispatch, id, attempt]);

  const visible = (items || []).filter(
    (item) => !filter || item.type === filter,
  );
  return (
    <section className="library-panel">
      <h2>Course syllabus</h2>
      {items === null ? (
        <p role="status">Loading syllabus…</p>
      ) : items === false ? (
        <div role="alert">
          Couldn’t load the syllabus.{" "}
          <button
            className="btn btn-link"
            onClick={() => {
              setItems(null);
              setAttempt((value) => value + 1);
            }}
          >
            Try again
          </button>
        </div>
      ) : !items.length ? (
        <p>No materials have been published yet.</p>
      ) : (
        <>
          <div className="syllabus-filters">
            <button aria-pressed={!filter} onClick={() => setFilter("")}>
              All ({items.length})
            </button>
            {Object.entries(types).map(([key, label]) => {
              const count = items.filter((item) => item.type === key).length;
              return (
                count > 0 && (
                  <button
                    key={key}
                    aria-pressed={filter === key}
                    onClick={() => setFilter(key)}
                  >
                    {label} ({count})
                  </button>
                )
              );
            })}
          </div>
          <ol className="syllabus-list">
            {visible.map((item, index) => {
              const seconds = Math.floor(item.duration);
              const duration =
                Number.isFinite(seconds) && seconds > 0
                  ? Math.floor(seconds / 60) +
                    ":" +
                    String(seconds % 60).padStart(2, "0")
                  : "Video";
              return (
                <li key={index}>
                  {item.type === "lecture" ? (
                    <FiPlayCircle />
                  ) : item.type === "assignment" ? (
                    <FiClipboard />
                  ) : (
                    <FiHelpCircle />
                  )}
                  <span>{item.title}</span>
                  <small>
                    {item.type === "lecture"
                      ? duration
                      : item.type === "quiz"
                        ? item.length == null ? "Quiz" : item.length +
                          (item.length === 1 ? " question" : " questions")
                        : "Assignment"}
                  </small>
                </li>
              );
            })}
          </ol>
        </>
      )}
    </section>
  );
}

export default function CourseDescription() {
  const { id } = useParams();
  return <CourseDetails key={id} id={id} />;
}

function CourseDetails({ id }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { role, userData } = useSelector((state) => state.User);
  const [course, setCourse] = useState(null);
  const [paying, setPaying] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const catalog = location.state?.catalog;
  const admin = role === "Admin";

  useEffect(() => {
    let current = true;
    dispatch(fetchCourseById(id)).then(({ payload }) => {
      if (current) setCourse(payload?.data?.title ? payload.data : false);
    });
    return () => {
      current = false;
    };
  }, [dispatch, id, attempt]);

  async function checkout() {
    if (paying) return;
    if (!window.Razorpay)
      return toast.error("Checkout is unavailable. Please reload the page.");
    setPaying(true);
    try {
      const { payload } = await dispatch(
        createPayment({ id, amount: course.price, currency: "INR" }),
      );
      if (!payload?.success || !payload.data?.id) {
        setPaying(false);
        return toast.error(payload?.message || "Couldn’t start checkout.");
      }
      const order = payload.data;
      const payment = new window.Razorpay({
        key: process.env.REACT_APP_RAZORPAY_API_KEY,
        amount: order.amount,
        currency: order.currency,
        order_id: order.id,
        receipt: order.receipt,
        name: course.title,
        description: course.summary,
        image: course.cover,
        prefill: {
          name: userData.username,
          email: userData.email,
        },
        theme: { color: "#5432bf" },
        modal: { ondismiss: () => setPaying(false) },
        handler: async (body) => {
          const result = await dispatch(validatePayment({ id, body }));
          setPaying(false);
          if (result.payload?.success)
            navigate(`/order-success?payment_id=${result.payload.payment_id}`);
          else
            toast.error(
              "Payment confirmation failed. Check your purchases before retrying.",
            );
        },
      });
      payment.on("payment.failed", () =>
        toast.error("Payment failed. Please try again."),
      );
      payment.open();
    } catch {
      setPaying(false);
      toast.error("Couldn’t open checkout.");
    }
  }

  const enrolled =
    userData?._id &&
    course?.enrolled?.some((row) => row.student === userData._id);
  const owner =
    role === "Instructor" &&
    userData?._id &&
    course?.author?._id === userData._id;
  return (
    <Layout>
      <main className="library course-detail-page">
        <Link
          className="library-back"
          to={
            admin
              ? "/Admin/courses"
              : catalog
                ? "/course?" + catalog
                : "/course"
          }
        >
          <FiArrowLeft /> {admin ? "Manage courses" : "Explore courses"}
        </Link>
        {course === null ? (
          <p role="status">Loading course…</p>
        ) : !course ? (
          <section className="library-empty" role="alert">
            <h1>Course unavailable</h1>
            <button
              className="btn btn-primary"
              onClick={() => {
                setCourse(null);
                setAttempt((value) => value + 1);
              }}
            >
              Try again
            </button>
          </section>
        ) : (
          <div className="detail-layout">
            <header className="detail-intro">
              <h1>{course.title}</h1>
              <p>{course.summary}</p>
              <div className="detail-author">
                {course.author?.photo && (
                  <img src={course.author.photo} alt="" />
                )}
                <span>
                  By <strong>{course.author?.username || "Instructor"}</strong>
                </span>
              </div>
              <CourseMeta course={course} />
            </header>
            <aside className="detail-offer">
              <Cover src={course.cover} />
              <div>
                <strong>
                  {enrolled ? "Enrolled" : priceLabel(course.price)}
                </strong>
                {enrolled || owner ? (
                  <Link className="btn btn-primary" to={`/myCourse/view/${id}`}>
                    {owner ? "Manage lessons" : "Continue learning"}{" "}
                    <FiArrowRight />
                  </Link>
                ) : role === "Student" ? (
                  <button
                    className="btn btn-primary"
                    disabled={paying || !userData?._id}
                    onClick={checkout}
                  >
                    {paying
                      ? "Opening checkout…"
                      : course.price === 0
                        ? "Enroll"
                        : "Buy course"}
                  </button>
                ) : (
                  admin && (
                    <span>
                      {course.approved ? "Approved" : "Pending approval"}
                    </span>
                  )
                )}
              </div>
            </aside>
            <section className="library-panel detail-description">
              <h2>About this course</h2>
              <div dangerouslySetInnerHTML={{ __html: course.content || "" }} />
            </section>
            <Syllabus id={id} />
          </div>
        )}
      </main>
    </Layout>
  );
}
