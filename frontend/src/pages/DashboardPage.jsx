import "./DashboardPage.css";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getSummary, listAssets } from "../api.js";
import ExpiryDashboard from "../components/ExpiryDashboard.jsx";
import PageHeader from "../components/PageHeader.jsx";
import { useAuth } from "../context/AuthContext.jsx";

const ATTENTION_COUNT = 8;
const HELP_STORAGE_KEY = "expirywatch.helpOpen";

// The guide is open on a first visit and remembers the choice after that.
function readHelpOpen() {
  try {
    return localStorage.getItem(HELP_STORAGE_KEY) !== "false";
  } catch {
    return true;
  }
}

function saveHelpOpen(open) {
  try {
    localStorage.setItem(HELP_STORAGE_KEY, String(open));
  } catch {
    // Storage can be blocked; the guide still works for this visit.
  }
}

// Expiring soonest first, then the most recently expired, then the next OK
// ones, so long-expired assets do not crowd out what is about to lapse.
async function loadAttention() {
  const query = { limit: ATTENTION_COUNT };
  const [expiring, expired, ok] = await Promise.all([
    listAssets({ ...query, status: "expiring", sort: "expiresAt" }),
    listAssets({ ...query, status: "expired", sort: "-expiresAt" }),
    listAssets({ ...query, status: "ok", sort: "expiresAt" }),
  ]);
  return [...expiring.items, ...expired.items, ...ok.items].slice(
    0,
    ATTENTION_COUNT,
  );
}

function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [helpOpen, setHelpOpen] = useState(readHelpOpen);

  useEffect(() => {
    let active = true;
    Promise.all([getSummary(), loadAttention()])
      .then(([summary, attention]) => {
        if (active) setData({ summary, attention });
      })
      .catch((err) => {
        if (active) setError(err.errors ?? [err.message]);
      });
    return () => {
      active = false;
    };
  }, []);

  function toggleHelp() {
    setHelpOpen((open) => {
      saveHelpOpen(!open);
      return !open;
    });
  }

  return (
    <div className="dashboard-page">
      <PageHeader
        title="Dashboard"
        description={`Welcome, ${user.name}. Here is what expires next.`}
        action={
          <Link className="btn-approve" to="/assets">
            Manage assets
          </Link>
        }
      />

      {error && (
        <div className="alert alert-error" role="alert">
          <p>The dashboard could not be loaded:</p>
          <ul>
            {error.map((message) => (
              <li key={message}>{message}</li>
            ))}
          </ul>
        </div>
      )}
      {!error && !data && (
        <p className="page-message" role="status">
          Loading your dashboard…
        </p>
      )}
      {data && (
        <ExpiryDashboard summary={data.summary} attention={data.attention} />
      )}

      <section className="panel dashboard-help" aria-labelledby="help-heading">
        <div className="dashboard-help-header">
          <h2 id="help-heading">How to use this app</h2>
          <button
            type="button"
            className="btn-cancel btn-small"
            aria-expanded={helpOpen}
            aria-controls="help-content"
            onClick={toggleHelp}
          >
            {helpOpen ? "Hide guide" : "Show guide"}
          </button>
        </div>
        <ol id="help-content" hidden={!helpOpen}>
          <li>
            Go to <Link to="/assets">Assets</Link> and choose “Add asset” for
            each certificate, domain, API key or license, with its expiry date
            and owner.
          </li>
          <li>
            Check this dashboard: the cards count what is expired, expiring
            within 30 days or OK, and “Needs attention first” lists what to
            renew next.
          </li>
          <li>
            Use the filters on the Assets page to find items by name, type,
            environment, owner or status.
          </li>
          <li>
            When you renew something, press “Mark as renewed” on its row. That
            logs the renewal and moves the asset’s expiry date forward in one
            step.
          </li>
          <li>
            See every past renewal on the <Link to="/renewals">Renewals</Link>{" "}
            page, where you can also log or fix one by hand.
          </li>
        </ol>
      </section>
    </div>
  );
}

DashboardPage.propTypes = {};

export default DashboardPage;
