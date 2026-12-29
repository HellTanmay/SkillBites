import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import Select from "react-select";
import { FiArrowLeft, FiImage } from "react-icons/fi";
import { toast } from "react-hot-toast";
import Layout from "../../Components/Layout/Layout";
import { fetchCategory } from "../../Components/Store/CategorySlice";
import { createCourse } from "../../Components/Store/CourseSlice";
import { Description, hasText, mediaError } from "./EditorFields";

export default function CreateCourse() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [categories, setCategories] = useState(null);
  const [selection, setSelection] = useState([]);
  const [attempt, setAttempt] = useState(0);
  const [content, setContent] = useState("");
  const [cover, setCover] = useState(null);
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let current = true;
    dispatch(fetchCategory()).then(({ payload }) => {
      if (current) setCategories(Array.isArray(payload?.data) ? payload.data : false);
    });
    return () => { current = false; };
  }, [dispatch, attempt]);

  useEffect(() => {
    if (!cover) return;
    const url = URL.createObjectURL(cover);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [cover]);

  async function submit(event) {
    event.preventDefault();
    if (saving) return;
    const data = new FormData(event.currentTarget);
    const issue = mediaError(cover, "image");
    if (issue) return setError(issue);
    if (!selection.length) return setError("Select at least one category.");
    if (!hasText(content)) return setError("Add a course description.");
    data.set("category", selection.map(option => option.value).join(","));
    data.set("content", content);
    data.set("summary", data.get("summary").trim());
    data.set("title", data.get("title").trim());
    if (!data.get("summary")) return setError("Enter a short summary.");
    setSaving(true);
    setError("");
    const { payload } = await dispatch(createCourse(data));
    if (payload?.success) {
      toast.success("Course submitted for admin approval.");
      navigate("/myCourse", { replace: true });
    } else {
      setSaving(false);
      setError(payload?.message || "Couldn’t submit your course. Check your connection and try again.");
    }
  }

  return (
    <Layout>
      <main className="createContainer author-page">
        <Link className="author-back" to="/myCourse"><FiArrowLeft /> My courses</Link>
        <h1>Create a course</h1>
        <form className="author-form author-grid" onSubmit={submit}>
          <section className="author-card">
            <h2>Course details</h2>
            <label>Course title<input name="title" required maxLength={35} pattern=".*\S.*" placeholder="Introduction to web design" /><small>Up to 35 characters</small></label>
            <label>Short summary<textarea name="summary" required maxLength={100} rows={3} placeholder="What will students learn?" /><small>Up to 100 characters for the course catalog</small></label>
            <div>
              <label htmlFor="course-category">Categories</label>
              <Select inputId="course-category" isMulti isLoading={categories === null} isDisabled={saving || !categories?.length}
                options={(categories || []).map(item => ({ value: item._id, label: item.name }))}
                value={selection} onChange={setSelection} placeholder="Choose categories" />
              {categories !== null && !categories?.length && <p role="status">
                {categories === false ? "Couldn’t load categories." : "An admin needs to add a category first."}
                <button type="button" className="btn btn-link" onClick={() => { setCategories(null); setAttempt(value => value + 1); }}>Reload</button>
              </p>}
            </div>
            <Description label="Course description" value={content} onChange={setContent} />
          </section>
          <aside className="author-card">
            <h2>Catalog listing</h2>
            <div className="author-cover">
              {cover && preview ? <img src={preview} alt="Course cover preview" /> : <FiImage aria-hidden="true" />}
            </div>
            <label>Cover image<input type="file" accept="image/*" name="file" required onChange={event => {
              const file = event.target.files[0];
              const issue = mediaError(file, "image");
              setError(issue);
              setCover(issue ? null : file);
            }} /><small>Image up to 50 MB</small></label>
            <div className="author-pair">
              <label>Months<input type="number" name="duration" min="1" max="12" required defaultValue="2" /></label>
              <label>Price (₹)<input type="number" name="price" min="0" max="10000" required defaultValue="0" /></label>
            </div>
            <small>Courses appear in the catalog after admin approval.</small>
            {error && <p role="alert">{error}</p>}
            <button className="btn btn-primary" disabled={saving || !categories?.length}>{saving ? "Submitting…" : "Submit for approval"}</button>
          </aside>
        </form>
      </main>
    </Layout>
  );
}
