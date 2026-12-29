import { useEffect, useState } from "react";
import { fetchWithAuth } from "./Store/fetchRequest";
import { useNavigate, useSearchParams } from "react-router-dom";
import Layout from "./Layout/Layout";

export default function PdfViewer() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const source = params.get("source")?.replaceAll("\\", "/");
  const [documentUrl, setUrl] = useState(null);
  const [message, setMessage] = useState("Loading document...");
  useEffect(() => {
    let active = true;
    let url;
    setUrl(null);
    if (!source || !/^pdf\/[a-z0-9_.-]+\.pdf$/i.test(source)) {
      setMessage("No document was selected.");
      return;
    }
    fetchWithAuth("/" + source).then(async response => {
      if (!response.ok || !response.headers.get("content-type")?.startsWith("application/pdf")) throw new Error();
      const blob = await response.blob();
      if (active) {
        url = URL.createObjectURL(blob);
        setUrl(url);
      }
    }).catch(() => { if (active) setMessage("Document unavailable."); });
    return () => { active = false; if (url) URL.revokeObjectURL(url); };
  }, [source]);

  return (
    <Layout hideFooter>
      <main className="document-page">
        <header>
          <h1>Course document</h1>
          <div className="d-flex flex-wrap gap-2">
            <button type="button" className="btn btn-outline-secondary" onClick={() => navigate(-1)}>Go back</button>
            {documentUrl && <a className="btn btn-primary" href={documentUrl} target="_blank" rel="noreferrer">Open PDF</a>}
          </div>
        </header>
        {documentUrl ? (
          <object data={documentUrl} type="application/pdf" title="Course document">
            <p>This browser can’t preview the document. <a href={documentUrl}>Open the PDF</a>.</p>
          </object>
        ) : <p role="status">{message}</p>}
      </main>
    </Layout>
  );
}
