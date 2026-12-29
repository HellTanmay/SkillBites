import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { FiArrowRight, FiSearch } from "react-icons/fi";
import Layout from "../Components/Layout/Layout";
import { fetchCourse } from "../Components/Store/CourseSlice";
import { fetchCategory } from "../Components/Store/CategorySlice";
import { Cover, CourseMeta, priceLabel } from "./CourseInfo";

export default function CourseList() {
  const dispatch = useDispatch();
  const [params, setParams] = useSearchParams();
  const [courses, setCourses] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const categories = useSelector(state => state.Categories.category?.data) ?? [];
  const userId = useSelector(state => state.User.userData?._id);
  const query = params.get("q") || "";
  const category = params.get("category") || "";
  const sort = params.get("sort") || "";
  const term = query.trim().toLowerCase();
  const names = new Map(categories.map(item => [item._id, item.name]));

  useEffect(() => {
    let current = true;
    dispatch(fetchCategory());
    dispatch(fetchCourse()).then(({ payload }) => {
      if (current) setCourses(Array.isArray(payload?.data) ? payload.data : false);
    });
    return () => { current = false; };
  }, [dispatch, attempt]);

  function update(key, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  }

  const items = (courses || []).filter(course => {
    const ids = course.category ?? [];
    return (!category || ids.includes(category)) &&
      [course.title, course.summary, course.author?.username, ...ids.map(id => names.get(id))]
        .some(value => value?.toLowerCase().includes(term));
  });
  if (sort === "title") items.sort((a, b) => a.title.localeCompare(b.title));
  if (sort === "low") items.sort((a, b) => a.price - b.price);
  if (sort === "high") items.sort((a, b) => b.price - a.price);
  if (sort === "popular") items.sort((a, b) => (b.enrolled?.length ?? 0) - (a.enrolled?.length ?? 0));

  return (
    <Layout>
      <main className="catalog-page library">
        <header className="library-head">
          <h1>Explore courses</h1>
          <Link to="/myCourse">My courses <FiArrowRight /></Link>
        </header>
        <section className="library-tools" aria-label="Course filters">
          <label><span>Search</span>
            <div><FiSearch /><input type="search" placeholder="Topic, course or instructor" value={query} onChange={event => update("q", event.target.value)} /></div>
          </label>
          <label>Category<select value={category} onChange={event => update("category", event.target.value)}>
            <option value="">All categories</option>
            {categories.map(item => <option key={item._id} value={item._id}>{item.name}</option>)}
          </select></label>
          <label>Sort by<select value={sort} onChange={event => update("sort", event.target.value)}>
            <option value="">Newest first</option>
            <option value="popular">Most enrolled</option>
            <option value="title">Title A–Z</option>
            <option value="low">Price low to high</option>
            <option value="high">Price high to low</option>
          </select></label>
        </section>
        <div className="library-results">
          <strong role="status">{courses === null ? "Loading courses…" : courses === false ? "Catalog unavailable" :
            items.length + (items.length === 1 ? " course" : " courses")}</strong>
          {(query || category || sort) && <button onClick={() => setParams({}, { replace: true })}>Reset filters</button>}
        </div>
        {courses === false ? <div className="library-empty" role="alert">
          <p>Couldn’t load courses.</p>
          <button className="btn btn-primary" onClick={() => { setCourses(null); setAttempt(value => value + 1); }}>Try again</button>
        </div> : courses && !items.length ? <div className="library-empty">
          <h2>{term || category ? "No matching courses" : "No courses available yet"}</h2>
          {(term || category) && <button className="btn btn-primary" onClick={() => setParams({})}>Show all courses</button>}
        </div> : <section className="library-grid" aria-label="Course results">
          {items.map(course => {
            const tags = (course.category ?? []).map(id => names.get(id)).filter(Boolean);
            const enrolled = userId && course.enrolled?.some(row => row.student === userId);
            return <Link className="library-card" key={course._id} to={`/course/${course._id}`} state={{ catalog: params.toString() }}>
              <Cover src={course.cover} />
              <div className="library-copy">
                {tags.length > 0 && <small>{tags.join(" · ")}</small>}
                <h2>{course.title}</h2>
                <span>{course.author?.username || "Instructor"}</span>
                <p>{course.summary}</p>
                <CourseMeta course={course} />
                <div className="library-price"><strong>{enrolled ? "Enrolled" : priceLabel(course.price)}</strong><span>View course <FiArrowRight /></span></div>
              </div>
            </Link>;
          })}
        </section>}
      </main>
    </Layout>
  );
}
