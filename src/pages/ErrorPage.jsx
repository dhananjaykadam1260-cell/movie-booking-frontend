import { Link, useNavigate } from "react-router-dom";
import "./ErrorPage.css";

function ErrorPage() {
  const navigate = useNavigate();

  return (
    <div className="error-page">
      <div className="error-content">
        <div className="error-icon">🎬</div>

        <h1>404</h1>

        <h2>Oops! Page Not Found</h2>

        <p>
          Looks like this movie has disappeared from our screen.
          The page you're looking for doesn't exist.
        </p>

        <div className="error-actions">
          <Link to="/" className="error-home-btn">
            Back to Home
          </Link>

          <button
            className="error-back-btn"
            onClick={() => navigate(-1)}
          >
            Go Back
          </button>
        </div>
      </div>
    </div>
  );
}

export default ErrorPage;