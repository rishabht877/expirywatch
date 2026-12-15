import "./PageHeader.css";
import PropTypes from "prop-types";

// The page's h1 with its main action right beside it, top left. The h1 has
// tabIndex -1 so the app can move focus to it after each navigation.
function PageHeader({ title, description, action }) {
  return (
    <header className="page-header">
      <div className="page-header-top">
        <h1 tabIndex={-1}>{title}</h1>
        {action}
      </div>
      {description && <p className="page-header-description">{description}</p>}
    </header>
  );
}

PageHeader.propTypes = {
  title: PropTypes.string.isRequired,
  description: PropTypes.node,
  action: PropTypes.node,
};

export default PageHeader;
