import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "../../src/index.css";
import "../../src/App.css";
import "../../src/cloud/cloud.css";
import { ParentApp } from "../../src/cloud/ParentApp";
import { createLocalApi } from "../../src/cloud/localApi";

// docs/features/family-account-delete: the real parents' app, its demo family, on the in-page server.
// "יציאה" or a finished deletion lands on a plain "signed out" card.
let token: string | undefined;
const api = createLocalApi({ parent: () => token, child: () => undefined });

function Page() {
  const [ready, setReady] = useState(false);
  const [out, setOut] = useState(false);
  useEffect(() => {
    api.seedDemo().then((l) => { token = l.parents[0].token; setReady(true); });
  }, []);
  if (out) return <div className="cloud"><div className="cloud-card"><h1>יצאתם</h1><p style={{ textAlign: "center" }}>(כאן נפתח מסך הכניסה)</p></div></div>;
  if (!ready) return <div className="cloud"><div className="cloud-card"><h1>רגע…</h1></div></div>;
  return <ParentApp api={api} joinCode="" onSignOut={() => setOut(true)} />;
}
createRoot(document.getElementById("root")!).render(<div className="pv-phone-wrap" dir="rtl"><Page /></div>);
