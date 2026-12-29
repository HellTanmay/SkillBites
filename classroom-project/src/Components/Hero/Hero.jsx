import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { FiArrowDown, FiArrowRight, FiAward, FiClipboard, FiPlay } from "react-icons/fi";
import Layout from "../Layout/Layout";
import "./Hero.css";

const features = [
  {
    icon: FiPlay,
    title: "Instructor-led lessons",
    description: "Watch recorded lectures on your schedule and revisit a lesson whenever you need a refresher.",
  },
  {
    icon: FiClipboard,
    title: "Hands-on practice",
    description: "Work through assignments and check your understanding with quizzes as you go.",
  },
  {
    icon: FiAward,
    title: "Course certificates",
    description: "Earn a certificate when you complete a course and keep a record of what you’ve learned.",
  },
];

export default function Hero() {
  const { role } = useSelector((state) => state.User);
  const catalogLink = role === "Admin" ? "/Admin/Dashboard" : "/course";

  return (
    <Layout>
      <main className="home-page" id="main-content">
        <section className="home-hero" aria-labelledby="home-heading">
          <div className="home-shell home-hero-grid">
            <div className="home-intro">
              <h1 id="home-heading">Build skills.<br /><em>Go further.</em></h1>
              <p>
                Learn at your own pace with instructor-led courses, practical assignments,
                and quizzes that help you put new skills to work.
              </p>
              <div className="home-actions">
                <Link className="home-primary" to={catalogLink}>
                  {role === "Admin" ? "Open dashboard" : "Explore courses"}
                  <FiArrowRight aria-hidden="true" />
                </Link>
                <a className="home-secondary" href="#how-it-works">
                  How it works <FiArrowDown aria-hidden="true" />
                </a>
              </div>
            </div>
            <div className="home-photo">
              <img
                src="/Assets/learning-together.jpg"
                alt="Three learners sharing a laptop and notebook at a table"
                width="1200"
                height="800"
                fetchPriority="high"
              />
            </div>
          </div>
        </section>

        <section className="home-features home-shell" id="how-it-works" aria-labelledby="features-heading">
          <h2 id="features-heading">How learning works</h2>
          <ul className="home-feature-grid">
            {features.map(({ icon: Icon, title, description }) => (
              <li className="home-feature" key={title}>
                <div className="home-feature-icon"><Icon aria-hidden="true" /></div>
                <h3>{title}</h3>
                <p>{description}</p>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </Layout>
  );
}
