import "./AssetsPage.css";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  createAsset,
  createRenewal,
  deleteAsset,
  listAssets,
  updateAsset,
} from "../api.js";
import { STATUSES } from "../assetOptions.js";
import AssetFilters from "../components/AssetFilters.jsx";
import AssetForm from "../components/AssetForm.jsx";
import AssetList from "../components/AssetList.jsx";
import PageHeader from "../components/PageHeader.jsx";
import Pagination from "../components/Pagination.jsx";
import RenewAssetForm from "../components/RenewAssetForm.jsx";
import SidePanel from "../components/SidePanel.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { formatDate } from "../dates.js";

const PAGE_SIZE = 10;
const FILTER_DELAY_MS = 300;
const DEFAULT_FILTERS = {
  q: "",
  type: "",
  environment: "",
  owner: "",
  status: "",
  sort: "expiresAt",
};

// The dashboard cards link here with ?status=..., which seeds the filter.
function filtersFromUrl(searchParams) {
  const status = searchParams.get("status");
  return STATUSES.some((option) => option.value === status)
    ? { ...DEFAULT_FILTERS, status }
    : DEFAULT_FILTERS;
}

function AssetsPage() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const [filters, setFilters] = useState(() => filtersFromUrl(searchParams));
  const [appliedFilters, setAppliedFilters] = useState(filters);
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  // null when the side panel is closed, otherwise { mode, asset } where mode
  // is "add", "edit" or "renew".
  const [panel, setPanel] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [notice, setNotice] = useState(null);
  const editing = panel?.mode === "edit" ? panel.asset : null;

  // Wait until typing pauses before querying the server.
  useEffect(() => {
    const timer = setTimeout(() => setAppliedFilters(filters), FILTER_DELAY_MS);
    return () => clearTimeout(timer);
  }, [filters]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    listAssets({ ...appliedFilters, page, limit: PAGE_SIZE })
      .then((data) => {
        if (!active) return;
        // After deleting the last item on the last page, step back a page.
        if (data.items.length === 0 && page > 1 && data.totalPages > 0) {
          setPage(data.totalPages);
          return;
        }
        setResult(data);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.errors ?? [err.message]);
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [appliedFilters, page, reloadKey]);

  // SidePanel returns focus to the button that opened it.
  function openPanel(mode, asset = null) {
    setNotice(null);
    setPanel({ mode, asset });
  }

  function closePanel() {
    setPanel(null);
  }

  function handleFiltersChange(next) {
    setFilters(next);
    setPage(1);
  }

  function handleReset() {
    setFilters(DEFAULT_FILTERS);
    setPage(1);
  }

  async function handleSave(values) {
    if (editing) {
      const saved = await updateAsset(editing.id, values);
      setNotice(`Saved changes to “${saved.name}”.`);
    } else {
      const saved = await createAsset(values);
      setNotice(`Added “${saved.name}”.`);
    }
    closePanel();
    setReloadKey((key) => key + 1);
  }

  async function handleUpdateExpiry(values) {
    const saved = await updateAsset(panel.asset.id, values);
    setNotice(
      `Marked “${saved.name}” as renewed. It now expires on ${formatDate(saved.expiresAt)}.`,
    );
    closePanel();
    setReloadKey((key) => key + 1);
  }

  async function handleDelete(asset) {
    setBusyId(asset.id);
    setNotice(null);
    setError(null);
    try {
      await deleteAsset(asset.id);
      setNotice(`Deleted “${asset.name}”.`);
      setReloadKey((key) => key + 1);
    } catch (err) {
      setError(err.errors ?? [err.message]);
    } finally {
      setBusyId(null);
    }
  }

  const panelTitle = !panel
    ? ""
    : panel.mode === "add"
      ? "Add an asset"
      : panel.mode === "edit"
        ? `Edit “${panel.asset.name}”`
        : `Mark “${panel.asset.name}” as renewed`;

  return (
    <div className="assets-page">
      <PageHeader
        title="Assets"
        description="Every certificate, domain, API key and license you track."
        action={
          <button
            type="button"
            className="btn-approve"
            onClick={() => openPanel("add")}
          >
            <span aria-hidden="true">+</span> Add asset
          </button>
        }
      />

      <section className="panel" aria-label="Filters">
        <AssetFilters
          filters={filters}
          onChange={handleFiltersChange}
          onReset={handleReset}
        />
      </section>

      <div role="status" aria-live="polite">
        {notice && <p className="alert alert-success">{notice}</p>}
      </div>
      {error && (
        <div className="alert alert-error" role="alert">
          <p>Something went wrong:</p>
          <ul>
            {error.map((message) => (
              <li key={message}>{message}</li>
            ))}
          </ul>
        </div>
      )}

      <section className="panel" aria-label="Asset list">
        {loading && !result && (
          <p className="page-message" role="status">
            Loading assets…
          </p>
        )}
        {result && result.items.length === 0 && !loading && (
          <p className="page-message" role="status">
            No assets match these filters. Change the filters or add an asset.
          </p>
        )}
        {result && result.items.length > 0 && (
          <div className="assets-page-table" aria-busy={loading}>
            {loading && (
              <p className="visually-hidden" role="status">
                Updating the list…
              </p>
            )}
            <AssetList
              assets={result.items}
              editingId={panel?.asset?.id ?? null}
              busyId={busyId}
              onRenew={(asset) => openPanel("renew", asset)}
              onEdit={(asset) => openPanel("edit", asset)}
              onDelete={handleDelete}
            />
          </div>
        )}
        {result && result.total > 0 && (
          <Pagination
            page={result.page}
            totalPages={result.totalPages}
            total={result.total}
            onPageChange={setPage}
          />
        )}
      </section>

      <SidePanel
        open={panel !== null}
        title={panelTitle}
        initialFocusId={
          panel?.mode === "renew" ? "renew-renewedAt" : "asset-name"
        }
        onClose={closePanel}
      >
        {panel?.mode === "renew" ? (
          <RenewAssetForm
            key={panel.asset.id}
            asset={panel.asset}
            defaultRenewedBy={user.name}
            onLogRenewal={createRenewal}
            onUpdateExpiry={handleUpdateExpiry}
            onCancel={closePanel}
          />
        ) : (
          <AssetForm
            key={editing?.id ?? "new"}
            asset={editing}
            onSave={handleSave}
            onCancel={closePanel}
          />
        )}
      </SidePanel>
    </div>
  );
}

AssetsPage.propTypes = {};

export default AssetsPage;
