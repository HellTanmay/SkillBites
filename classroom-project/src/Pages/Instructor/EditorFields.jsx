import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";
import "./Authoring.css";

export function hasText(html) {
  return Boolean(new DOMParser().parseFromString(html, "text/html").body.textContent.trim());
}

export function mediaError(file, type) {
  if (!file?.type.startsWith(type + "/")) return `Choose a valid ${type} file.`;
  if (!file.size || file.size > 50 * 1024 * 1024) return "Choose a nonempty file up to 50 MB.";
  return "";
}

export function Description({ label, value, onChange }) {
  return (
    <div>
      <span className="author-label">{label}</span>
      <ReactQuill theme="snow" value={value} onChange={onChange} placeholder={label}
        ref={instance => instance?.getEditor().root.setAttribute("aria-label", label)} />
    </div>
  );
}
