import "./RenewAssetForm.css";
import PropTypes from "prop-types";
import { useState } from "react";
import { formatDate, toDateInputValue } from "../dates.js";

const DATE_INPUT = /^\d{4}-\d{2}-\d{2}$/;

// One year after the current expiry or after today, whichever is later.
function defaultNewExpiry(expiresAt) {
  const base = new Date(Math.max(Date.parse(expiresAt), Date.now()));
  base.setUTCFullYear(base.getUTCFullYear() + 1);
  return toDateInputValue(base.toISOString());
}

// Same limits as backend/lib/renewalValidation.js.
function validate(values) {
  const errors = {};
  if (!DATE_INPUT.test(values.renewedAt)) {
    errors.renewedAt = "Choose the renewal date.";
  }
  if (!DATE_INPUT.test(values.newExpiryDate)) {
    errors.newExpiryDate = "Choose the new expiry date.";
  } else if (
    DATE_INPUT.test(values.renewedAt) &&
    values.newExpiryDate <= values.renewedAt
  ) {
    errors.newExpiryDate = "New expiry date must be after the renewal date.";
  }
  const renewedBy = values.renewedBy.trim();
  if (renewedBy.length < 1 || renewedBy.length > 80) {
    errors.renewedBy = "Renewed by must be between 1 and 80 characters.";
  }
  if (values.notes.trim().length > 1000) {
    errors.notes = "Notes must be at most 1000 characters.";
  }
  return errors;
}

function messagesOf(err) {
  return err.errors ?? [err.message];
}

// Records a renewal in two steps: log it (POST /api/renewals), then move the
// asset's expiry date (PUT /api/assets/:id). If only the first step worked,
// the form locks and offers Retry, which repeats just the second step.
function RenewAssetForm({
  asset,
  defaultRenewedBy,
  onLogRenewal,
  onUpdateExpiry,
  onCancel,
}) {
  const [values, setValues] = useState(() => ({
    renewedAt: toDateInputValue(new Date().toISOString()),
    newExpiryDate: defaultNewExpiry(asset.expiresAt),
    renewedBy: defaultRenewedBy.slice(0, 80),
    notes: "",
  }));
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverErrors, setServerErrors] = useState([]);
  const [logged, setLogged] = useState(false);
  const [updateErrors, setUpdateErrors] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  }

  async function updateExpiry() {
    setUpdateErrors([]);
    try {
      // PUT replaces the whole asset, so every field is sent.
      await onUpdateExpiry({
        name: asset.name,
        type: asset.type,
        environment: asset.environment,
        owner: asset.owner,
        expiresAt: values.newExpiryDate,
        notes: asset.notes ?? "",
      });
    } catch (err) {
      setUpdateErrors(messagesOf(err));
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    try {
      if (!logged) {
        const errors = validate(values);
        setFieldErrors(errors);
        setServerErrors([]);
        if (Object.keys(errors).length > 0) {
          return;
        }
        try {
          await onLogRenewal({
            assetName: asset.name,
            type: asset.type,
            newExpiryDate: values.newExpiryDate,
            renewedBy: values.renewedBy.trim(),
            renewedAt: values.renewedAt,
            notes: values.notes.trim(),
          });
        } catch (err) {
          setServerErrors(messagesOf(err));
          return;
        }
        setLogged(true);
      }
      await updateExpiry();
    } finally {
      setSubmitting(false);
    }
  }

  function fieldProps(name) {
    const error = fieldErrors[name];
    return {
      id: `renew-${name}`,
      name,
      value: values[name],
      onChange: handleChange,
      disabled: logged,
      "aria-invalid": Boolean(error),
      "aria-describedby": error ? `renew-${name}-error` : undefined,
    };
  }

  function errorFor(name) {
    return (
      fieldErrors[name] && (
        <p id={`renew-${name}-error`} className="field-error">
          {fieldErrors[name]}
        </p>
      )
    );
  }

  function requiredLabel(name, text) {
    return (
      <label htmlFor={`renew-${name}`}>
        {text} <span className="field-required">(required)</span>
      </label>
    );
  }

  return (
    <form className="renew-asset-form" onSubmit={handleSubmit} noValidate>
      <p className="renew-asset-form-summary">
        <strong>{asset.name}</strong> currently expires on{" "}
        {formatDate(asset.expiresAt)}.
      </p>

      {serverErrors.length > 0 && (
        <div className="alert alert-error renew-asset-form-alert" role="alert">
          <p>The renewal was not logged:</p>
          <ul>
            {serverErrors.map((message) => (
              <li key={message}>{message}</li>
            ))}
          </ul>
        </div>
      )}

      {updateErrors.length > 0 && (
        <div className="alert alert-error renew-asset-form-alert" role="alert">
          <p>
            The renewal was logged, but the expiry date of “{asset.name}” was
            not updated. Press Retry to update it.
          </p>
          <ul>
            {updateErrors.map((message) => (
              <li key={message}>{message}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="form-row">
        <div className="field">
          {requiredLabel("renewedAt", "Renewal date")}
          <input
            type="date"
            required
            aria-required="true"
            {...fieldProps("renewedAt")}
          />
          {errorFor("renewedAt")}
        </div>

        <div className="field">
          {requiredLabel("newExpiryDate", "New expiry date")}
          <input
            type="date"
            required
            aria-required="true"
            {...fieldProps("newExpiryDate")}
          />
          {errorFor("newExpiryDate")}
        </div>
      </div>

      <div className="field">
        {requiredLabel("renewedBy", "Renewed by")}
        <input
          type="text"
          required
          aria-required="true"
          autoComplete="name"
          {...fieldProps("renewedBy")}
        />
        {errorFor("renewedBy")}
      </div>

      <div className="field">
        <label htmlFor="renew-notes">Notes (optional)</label>
        <textarea rows={3} {...fieldProps("notes")} />
        {errorFor("notes")}
      </div>

      <div className="form-actions">
        <button type="submit" className="btn-approve" disabled={submitting}>
          {submitting ? "Saving…" : logged ? "Retry" : "Log renewal"}
        </button>
        <button
          type="button"
          className="btn-cancel"
          onClick={onCancel}
          disabled={submitting}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

RenewAssetForm.propTypes = {
  asset: PropTypes.shape({
    id: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
    type: PropTypes.string.isRequired,
    environment: PropTypes.string.isRequired,
    owner: PropTypes.string.isRequired,
    expiresAt: PropTypes.string.isRequired,
    notes: PropTypes.string,
  }).isRequired,
  defaultRenewedBy: PropTypes.string.isRequired,
  onLogRenewal: PropTypes.func.isRequired,
  onUpdateExpiry: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
};

export default RenewAssetForm;
