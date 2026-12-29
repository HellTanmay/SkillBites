import { useEffect, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { FiArrowLeft, FiBarChart2, FiCheck, FiClipboard, FiHelpCircle, FiPlay, FiPlus, FiTrash2 } from "react-icons/fi";
import { toast } from "react-hot-toast";
import Layout from "../../Components/Layout/Layout";
import { fetchCourseById } from "../../Components/Store/CourseSlice";
import { deleteLecture, getLectures, updateLecture } from "../../Components/Store/RecordSlice";
import { deleteAssign, fetchAssignments } from "../../Components/Store/AssignmentSlice";
import { DisplayQuizz, deleteQuizz } from "../../Components/Store/QuizzSlice";
import { submitAssign } from "../../Components/Store/SubmitSlice";
import StudentAssigns from "../Instructor/StudentAssigns";
import DisplayQuiz from "./DisplayQuiz";
import Performance from "./Performance";
import "./viewCourse.css";
import "./CourseViewer.css";
import MaterialDialog from "../Instructor/MaterialDialog";

const sections = [
  { key: "lessons", label: "Lessons", item: "lesson", param: "lecture_id", icon: FiPlay, load: getLectures },
  { key: "assignments", label: "Assignments", item: "assignment", param: "assignment_id", icon: FiClipboard, load: fetchAssignments },
  { key: "quizzes", label: "Quizzes", item: "quiz", param: "quizz_id", icon: FiHelpCircle, load: DisplayQuizz },
];
const sectionByKey = Object.fromEntries(sections.map(section => [section.key, section]));
const asList = (data) => Array.isArray(data) ? data : [];

function dateParts(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? { date: "—", time: "" } : {
    date: date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }),
    time: date.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" }),
  };
}

function Assignment({ item, courseId, userId, instructor }) {
  const dispatch = useDispatch();
  const [answer, setAnswer] = useState("");
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const submission = asList(item.submit).find(entry => (entry.student?._id ?? entry.student) === userId);

  async function submit(event) {
    event.preventDefault();
    if (!answer.trim() && !file) return;
    const form = event.currentTarget;
    const data = new FormData();
    data.append("description", answer.trim());
    if (file) data.append("submit", file);
    setSaving(true);
    try {
      const { payload } = await dispatch(submitAssign({ c_id: courseId, q_id: item._id, formData: data }));
      if (!payload?.success) {
        toast.error(payload?.message ?? "Could not submit your answer.");
        return;
      }
      dispatch(fetchAssignments(courseId));
      form.reset();
      setAnswer("");
      setFile(null);
      toast.success("Assignment submitted");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="cv-panel cv-assignment">
      <div className="cv-assignment-heading">
        <h2>{item.title}</h2>
        {item.marks != null && <span className="cv-chip">{item.marks} marks</span>}
      </div>
      <p className="cv-assignment-description">{item.description || "No written instructions were added."}</p>
      {item.file && <Link className="btn btn-outline-secondary" to={`/file-viewer?source=${encodeURIComponent(item.file)}`}>Open assignment PDF</Link>}
      {instructor ? (
        <div className="cv-submission"><h3>Student submissions</h3><StudentAssigns format={dateParts} c_id={courseId} q_id={item._id} /></div>
      ) : submission ? (
        <div className="cv-submission" role="status">
          <h3><FiCheck aria-hidden="true" /> Answer submitted</h3>
          <p>{submission.status === "submitted" ? "Reviewed" : "Awaiting review"}</p>
          {submission.status === "submitted" && submission.marks != null && <p>Score {submission.marks}{item.marks != null ? ` / ${item.marks}` : ""}</p>}
        </div>
      ) : (
        <form className="cv-submission" onSubmit={submit}>
          <h3>Submit your answer</h3>
          <label htmlFor="assignment-answer">Written answer</label>
          <textarea id="assignment-answer" className="form-control" rows={5} value={answer} onChange={event => setAnswer(event.target.value)} />
          <label htmlFor="assignment-file">Attach a PDF</label>
          <input id="assignment-file" className="form-control" type="file" accept=".pdf,application/pdf" onChange={event => setFile(event.target.files[0] ?? null)} />
          <button className="btn btn-primary" type="submit" disabled={saving || (!answer.trim() && !file)}>{saving ? "Submitting…" : "Submit answer"}</button>
        </form>
      )}
    </section>
  );
}

export default function ViewCourse() {
  const { id } = useParams();
  return <CourseViewer key={id} id={id} />;
}

function CourseViewer({ id }) {
  const dispatch = useDispatch();
  const [params, setParams] = useSearchParams();
  const [request, setRequest] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const [editor, setEditor] = useState(null);
  const [quizState, setQuizState] = useState(null);
  const [saving, setSaving] = useState(false);
  const [videoError, setVideoError] = useState(null);
  const stage = useRef(null);
  const { role, userData } = useSelector(state => state.User);
  const lessons = useSelector(state => state.Lecture.lectures?.data);
  const assignments = useSelector(state => state.fetchAssignments.Assignments?.data);
  const quizzes = useSelector(state => state.Quizzes.quizzes?.data);
  const userId = userData?._id;
  const instructor = role === "Instructor";
  const entries = { lessons: asList(lessons), assignments: asList(assignments), quizzes: asList(quizzes) };

  useEffect(() => {
    let current = true;
    const tasks = [
      dispatch(fetchCourseById(id)),
      ...sections.map(section => dispatch(section.load(id))),
    ];
    Promise.all(tasks).then(([course, ...materials]) => {
      if (!current) return;
      setRequest({
        title: course.payload?.data?.title,
        failed: sections.filter((_, index) => !Array.isArray(materials[index].payload?.data)).map(section => section.key),
      });
    });
    return () => {
      current = false;
      tasks.forEach(task => task.abort());
    };
  }, [dispatch, id, attempt]);

  const linkedSection = sections.find(section => params.has(section.param));
  const selectedSection = params.get("section");
  const firstAvailable = sections.find(section => !request?.failed.includes(section.key) && entries[section.key].length);
  const activeKey = linkedSection?.key ?? (selectedSection === "progress" || Object.hasOwn(sectionByKey, selectedSection) ? selectedSection : firstAvailable?.key ?? "lessons");
  const active = sectionByKey[activeKey];
  const activeEntries = active && request && !request.failed.includes(active.key) ? entries[active.key] : [];
  const requestedItem = active && params.get(active.param);
  const item = requestedItem ? activeEntries.find(entry => entry._id === requestedItem) : activeEntries[0];
  const watched = Boolean(userId && asList(item?.watched).includes(userId));
  const quizRunning = role === "Student" && activeKey === "quizzes" && quizState === "Quizz";

  function choose(section, selected) {
    if (quizRunning) return;
    const next = new URLSearchParams(params);
    for (const { param } of sections) next.delete(param);
    next.set("section", typeof section === "string" ? section : section.key);
    if (selected) next.set(section.param, selected._id);
    setQuizState(null);
    setVideoError(null);
    setParams(next, { replace: true });
    if (selected && window.matchMedia("(max-width: 760px)").matches) stage.current?.focus();
  }

  async function markWatched() {
    if (!item || !userId || watched || saving || role !== "Student") return;
    setSaving(true);
    try {
      const { payload } = await dispatch(updateLecture({ courseId: id, lectureId: item._id }));
      if (payload?.success) await dispatch(getLectures(id));
      else toast.error(payload?.message ?? "Could not save your progress.");
    } finally {
      setSaving(false);
    }
  }

  async function remove(section, entry) {
    const title = entry.title ?? entry.filename;
    if (!window.confirm(`Delete “${title}”?`)) return;
    const action = section.key === "lessons" ? deleteLecture({ courseId: id, lectureId: entry._id })
      : section.key === "assignments" ? deleteAssign({ courseId: id, assignId: entry._id })
      : deleteQuizz({ c_id: id, quizz_id: entry._id });
    const { payload } = await dispatch(action);
    if (!payload?.success) {
      toast.error(payload?.message ?? "Could not delete this item.");
      return;
    }
    if (item?._id === entry._id) choose(section);
    await dispatch(section.load(id));
    toast.success(`Deleted ${section.item}`);
  }

  const sectionFailed = active && request?.failed.includes(active.key);

  return (
    <Layout hideFooter>
      <main className="course-viewer">
        <header className="cv-header">
          <Link to="/myCourse" className="cv-back"><FiArrowLeft aria-hidden="true" /> My courses</Link>
          <h1>{request?.title || "Course viewer"}</h1>
          <nav className="cv-sections" aria-label="Course sections">
            {[...sections, { key: "progress", label: "Progress", icon: FiBarChart2 }].map(section => {
              const Icon = section.icon;
              return <button type="button" key={section.key} onClick={() => choose(section.key)}
                aria-current={activeKey === section.key ? "true" : undefined}
                disabled={quizRunning && activeKey !== section.key}>
                <Icon aria-hidden="true" /> {section.label}
                {request && entries[section.key] && !request.failed.includes(section.key) &&
                  <span className="cv-count">{entries[section.key].length}</span>}
              </button>;
            })}
          </nav>
        </header>

        {!request ? <div className="cv-panel cv-empty" role="status">Loading course materials…</div> : (
          <div className={`cv-grid${activeEntries.length ? "" : " cv-grid-full"}`}>
            <div className="cv-stage" ref={stage} tabIndex={-1}>
              {activeKey === "progress" ? <section className="cv-panel"><Performance /></section> :
                sectionFailed ? <section className="cv-panel cv-empty" role="alert">
                  <h2>Couldn’t load {active.label.toLowerCase()}</h2>
                  <p>Try again to reload the course materials.</p>
                  <button type="button" className="btn btn-primary" onClick={() => { setRequest(null); setAttempt(value => value + 1); }}>Try again</button>
                </section> : !item ? <section className="cv-panel cv-empty">
                  <h2>{activeEntries.length ? `This ${active.item} is unavailable` : `No ${active.label.toLowerCase()} yet`}</h2>
                  <p>{activeEntries.length ? "Choose another item from the list." : instructor ? `Add a ${active.item} to get started.` : "Course materials will appear here when your instructor adds them."}</p>
                  {instructor && <button type="button" className="btn btn-primary" onClick={() => setEditor(active)}><FiPlus aria-hidden="true" /> Add {active.item}</button>}
                </section> : activeKey === "lessons" ? (
                  <article className="cv-panel cv-lesson">
                    {item.file?.secure_url && videoError !== item._id ? (
                      <video key={item._id} src={item.file.secure_url} controls playsInline preload="metadata"
                        disablePictureInPicture controlsList="nodownload" onEnded={markWatched} onError={() => setVideoError(item._id)} />
                    ) : <div className="cv-video-empty" role="status"><FiPlay aria-hidden="true" /> Video unavailable</div>}
                    <div className="cv-lesson-body">
                      <div className="cv-assignment-heading">
                        <h2>{item.filename || "Untitled lesson"}</h2>
                        {role === "Student" && <button type="button" className="btn btn-outline-secondary"
                          onClick={markWatched} disabled={watched || saving || !item.file?.secure_url || !userId}>
                          {watched ? <><FiCheck aria-hidden="true" /> Watched</> : saving ? "Saving…" : "Mark as watched"}
                        </button>}
                      </div>
                      {item.description && <div className="cv-notes" dangerouslySetInnerHTML={{ __html: item.description }} />}
                    </div>
                  </article>
                ) : activeKey === "assignments" ? <Assignment key={item._id} item={item} courseId={id} userId={userId} instructor={instructor} /> :
                  <section className="cv-panel cv-quiz"><DisplayQuiz key={item._id} quizz_id={item._id} tests={item} states={setQuizState} /></section>}
            </div>

            {activeEntries.length > 0 && <aside className="cv-panel cv-outline" aria-label={active.label}>
              <header>
                <div><h2>{active.label}</h2><p>{activeEntries.length} {activeEntries.length === 1 ? active.item : active.label.toLowerCase()}</p></div>
                {instructor && activeEntries.length > 0 && <button type="button" className="cv-add-material" aria-label={`Add ${active.item}`} onClick={() => setEditor(active)} disabled={quizRunning}><FiPlus aria-hidden="true" /> Add</button>}
              </header>
              <ol>
                {activeEntries.map((entry, index) => {
                  const title = entry.title ?? entry.filename ?? `Untitled ${active.item}`;
                  const pending = instructor && activeKey === "assignments" ? asList(entry.submit).filter(row => row.status === "pending").length : 0;
                  return <li key={entry._id} className={item?._id === entry._id ? "cv-current" : undefined}>
                    <button type="button" className="cv-item" aria-current={item?._id === entry._id ? "true" : undefined}
                      onClick={() => choose(active, entry)} disabled={quizRunning}>
                      <span className="cv-item-index">{activeKey === "lessons" && userId && asList(entry.watched).includes(userId) ? <FiCheck aria-label="Watched" /> : index + 1}</span>
                      <span>{title}{pending > 0 && <small>{pending} awaiting review</small>}</span>
                    </button>
                    {instructor && <button type="button" className="cv-icon cv-remove" aria-label={`Delete ${title}`}
                      onClick={() => remove(active, entry)} disabled={quizRunning}><FiTrash2 /></button>}
                  </li>;
                })}
              </ol>
            </aside>}
          </div>
        )}
        {editor && <MaterialDialog type={editor.item} closeModal={() => setEditor(null)} />}
      </main>
    </Layout>
  );
}
