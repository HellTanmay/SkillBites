import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { NavLink } from "react-router-dom";
import {
  FiChevronLeft,
  FiChevronRight,
  FiRefreshCw,
  FiSearch,
} from "react-icons/fi";
import Layout from "../../Components/Layout/Layout";
import { Data } from "../../Extras/SidebarData";
import "./Admin.css";

export const money = (value) =>
  value == null
    ? "—"
    : Number(value).toLocaleString("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 2,
      });

export function dateLabel(value) {
  const date = new Date(value);
  return !value || Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
}

export function useAdminData(action, argument, field = "data") {
  const dispatch = useDispatch();
  const [version, setVersion] = useState(0);
  const [result, setResult] = useState(null);
  useEffect(() => {
    let current = true;
    setResult(null);
    dispatch(action(argument)).then(({ payload }) => {
      if (!current) return;
      const valid =
        payload && payload.success !== false && (field ? Array.isArray(payload[field]) : payload.success);
      setResult(valid ? (field ? payload[field] : payload) : false);
    });
    return () => {
      current = false;
    };
  }, [action, argument, dispatch, field, version]);
  return { result, refresh: () => setVersion((value) => value + 1) };
}

export function AdminPage({ title, children, refresh }) {
  return (
    <Layout hideFooter>
      <main className="admin-space">
        <nav aria-label="Administration" className="admin-links">
          {Data.map((page) => (
            <NavLink key={page.Link} to={page.Link}>
              {page.icon}
              {page.title}
            </NavLink>
          ))}
        </nav>
        <section className="admin-body">
          <header className="admin-head">
            <h1>{title}</h1>
            <button type="button" className="admin-button" onClick={refresh}>
              <FiRefreshCw /> Refresh
            </button>
          </header>
          {children}
        </section>
      </main>
    </Layout>
  );
}

export function RequestState({ result, refresh }) {
  if (result === null)
    return (
      <p className="admin-state" role="status">
        Loading…
      </p>
    );
  if (result === false)
    return (
      <div className="admin-state" role="alert">
        Couldn’t load this data.{" "}
        <button className="admin-button" onClick={refresh}>
          Try again
        </button>
      </div>
    );
  return null;
}

export function Records({
  data,
  noun,
  columns,
  search,
  placeholder,
  filters,
  status,
  initialFilter = "",
  children,
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState(initialFilter);
  const [page, setPage] = useState(0);
  const term = query.trim().toLowerCase();
  const rows = (data.result || []).filter(
    (row) =>
      (!filter || status(row) === filter) &&
      search(row).join(" ").toLowerCase().includes(term),
  );
  const last = Math.max(0, Math.ceil(rows.length / 10) - 1);
  const current = Math.min(page, last);
  const start = current * 10;
  return (
    <section className="admin-panel">
      <div className="admin-tools">
        <label className="admin-search">
          <FiSearch />
          <input
            type="search"
            aria-label={placeholder}
            placeholder={placeholder}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(0);
            }}
          />
        </label>
        {filters && (
          <select
            aria-label="Filter by status"
            value={filter}
            onChange={(event) => {
              setFilter(event.target.value);
              setPage(0);
            }}
          >
            <option value="">All statuses</option>
            {filters.map((value) => (
              <option key={value}>{value}</option>
            ))}
          </select>
        )}
        {(filter || query) && (
          <button
            className="admin-button"
            onClick={() => {
              setQuery("");
              setFilter("");
              setPage(0);
            }}
          >
            Clear
          </button>
        )}
      </div>
      <RequestState {...data} />
      {data.result &&
        (rows.length === 0 ? (
          <p className="admin-state" role="status">
            {term || filter
              ? "No matching records. Try another search or clear the filters."
              : `No ${noun} yet.`}
          </p>
        ) : (
          <>
            <div
              className="admin-scroll"
              tabIndex={0}
              role="region"
              aria-label={noun}
            >
              <table>
                <thead>
                  <tr>
                    {columns.map((name) => (
                      <th scope="col" key={name}>
                        {name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.slice(start, start + 10).map(children)}
                </tbody>
              </table>
            </div>
            <footer className="admin-pagination">
              <span aria-live="polite">
                {start + 1}–{Math.min(start + 10, rows.length)} of {rows.length}
              </span>
              {last > 0 && (
                <div>
                  <button
                    className="admin-button"
                    aria-label="Previous page"
                    disabled={!current}
                    onClick={() => setPage(current - 1)}
                  >
                    <FiChevronLeft />
                  </button>
                  <button
                    className="admin-button"
                    aria-label="Next page"
                    disabled={current === last}
                    onClick={() => setPage(current + 1)}
                  >
                    <FiChevronRight />
                  </button>
                </div>
              )}
            </footer>
          </>
        ))}
    </section>
  );
}
