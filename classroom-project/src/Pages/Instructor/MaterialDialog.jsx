import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import { FiDownload, FiX } from "react-icons/fi";
import { toast } from "react-hot-toast";
import { addAssignments, fetchAssignments } from "../../Components/Store/AssignmentSlice";
import { addLecture, getLectures } from "../../Components/Store/RecordSlice";
import { addQuiz, DisplayQuizz } from "../../Components/Store/QuizzSlice";
import { Description, hasText, mediaError } from "./EditorFields";

const materials = {
  lesson: { name: "video", label: "Lesson video", accept: "video/*", save: addLecture, load: getLectures },
  assignment: { name: "pdf", label: "Assignment PDF (optional)", accept: ".pdf", save: addAssignments, load: fetchAssignments },
  quiz: { name: "excel", label: "Questions spreadsheet", accept: ".xlsx", save: addQuiz, load: DisplayQuizz },
};

export default function MaterialDialog({ type, closeModal }) {
  const { id } = useParams();
  const dispatch = useDispatch();
  const dialog = useRef(null);
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const material = materials[type];

  useEffect(() => {
    const node = dialog.current;
    node.showModal();
    return () => node.close();
  }, []);

  async function submit(event) {
    event.preventDefault();
    if (saving) return;
    const data = new FormData(event.currentTarget);
    const file = data.get(material.name);
    data.set("title", data.get("title").trim());
    if (type === "lesson") {
      const issue = mediaError(file, "video");
      if (issue) return setError(issue);
      if (!hasText(description)) return setError("Add a lesson description.");
      data.set("description", description);
    } else if (!file.name && type === "assignment") {
      data.delete("pdf");
    } else if (!file.size || !file.name.toLowerCase().endsWith(material.accept)) {
      return setError(`Choose a nonempty ${material.accept} file.`);
    }
    setError("");
    setSaving(true);
    const { payload } = await dispatch(material.save({ c_id: id, formData: data }));
    if (!payload?.success) {
      setSaving(false);
      setError(payload?.message || "Couldn’t save this material. Check the file and try again.");
      return;
    }
    const refreshed = await dispatch(material.load(id));
    if (Array.isArray(refreshed.payload?.data)) toast.success(`Added “${data.get("title")}”`);
    else toast.error("Saved successfully. Reload the course to see the update.");
    closeModal();
  }

  return (
    <dialog ref={dialog} className="material-dialog" aria-labelledby="material-title"
      onCancel={event => { event.preventDefault(); if (!saving) closeModal(); }}>
      <form className="author-form" onSubmit={submit}>
        <header>
          <h2 id="material-title">Add {type}</h2>
          <button type="button" className="author-close" aria-label="Close" disabled={saving} onClick={closeModal}><FiX /></button>
        </header>
        <label>Title<input name="title" required pattern=".*\S.*" autoFocus /></label>
        {type === "lesson" && <Description label="Lesson description" value={description} onChange={setDescription} />}
        {type === "assignment" && <label>Instructions<textarea name="description" rows={4} placeholder="Explain what students should submit" /></label>}
        {type !== "lesson" && <div className="author-pair">
          <label>{type === "quiz" ? "Marks per question" : "Total marks"}<input name="marks" type="number" min="1" defaultValue="1" required /></label>
          {type === "quiz" && <label>Duration (minutes)<input name="duration" type="number" min="1" defaultValue="10" required /></label>}
        </div>}
        {type === "quiz" && <a href="/Assets/ExcelFormat.xlsx" download><FiDownload /> Download quiz template</a>}
        <label>{material.label}
          <input type="file" name={material.name} accept={material.accept} required={type !== "assignment"} />
          <small>{type === "lesson" ? "Video up to 50 MB" : type === "quiz" ? "Use the template and upload an .xlsx workbook." : "PDF files only"}</small>
        </label>
        {error && <p role="alert">{error}</p>}
        <footer>
          <button type="button" className="btn btn-outline-secondary" disabled={saving} onClick={closeModal}>Cancel</button>
          <button className="btn btn-primary" disabled={saving}>{saving ? "Saving…" : `Add ${type}`}</button>
        </footer>
      </form>
    </dialog>
  );
}
