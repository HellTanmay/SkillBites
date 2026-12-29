import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { FiAward, FiDownload, FiX } from "react-icons/fi";
import { toast } from "react-hot-toast";
import { fetchWithAuth } from "../../Components/Store/fetchRequest";

export default function Certificate() {
  const { id } = useParams();
  const dialog = useRef(null);
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState("");
  const filename = "certificate_" + id + ".pdf";

  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  async function openCertificate(showPreview) {
    setBusy(true);
    try {
      const response = await fetchWithAuth("/certificate/" + id, { method: "POST" });
      if (!response.ok) {
        const error = await response.json();
        toast.error(error.message || "Certificate unavailable.");
        return;
      }
      const file = await response.blob();
      if (!file.type.startsWith("application/pdf")) throw new Error();
      if (!dialog.current) return;
      const url = URL.createObjectURL(file);
      if (showPreview) {
        setPreview(url);
        dialog.current.showModal();
      } else {
        const link = document.createElement("a");
        link.href = url;
        link.download = filename;
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 60000);
      }
    } catch {
      toast.error("Could not load your certificate. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="earned-certificate" aria-busy={busy}>
      <FiAward size={36} aria-hidden="true" />
      <div>
        <strong>Certificate earned</strong>
        <small>{busy ? "Preparing your PDF..." : "Your certificate of completion is ready."}</small>
      </div>
      <button className="btn btn-light" disabled={busy} onClick={() => openCertificate(true)}>Preview</button>
      <button className="btn btn-primary" disabled={busy} onClick={() => openCertificate(false)}>
        <FiDownload aria-hidden="true" /> Download certificate
      </button>
      <dialog ref={dialog} aria-label="Certificate preview" onClose={() => setPreview("")}>
        <div>
          <a href={preview || undefined} download={filename} className="btn btn-primary">Download PDF</a>
          <button className="btn btn-light" aria-label="Close preview" onClick={() => dialog.current.close()}><FiX /></button>
        </div>
        {preview && <iframe title="Certificate of completion" src={preview + "#view=Fit&toolbar=0"} />}
      </dialog>
    </section>
  );
}
