// src/pages/NotFound.jsx
import { Link } from "react-router-dom";

/**
 * NotFound
 * 404 page component:
 * - Shown when no route matches
 * - Displays error message and link back to home
 *
 * @returns {JSX.Element}
 */
export default function NotFound() {
    return (
        <div className="d-flex flex-column justify-content-center align-items-center vh-100 bg-light">
            <div className="text-center p-5 shadow rounded bg-white">
                <div style={{ fontSize: "5rem" }}>😕</div>
                <h1 className="display-4 fw-bold mt-3 mb-2 text-danger">404</h1>
                <h2 className="mb-3">Oops! Page Not Found</h2>
                <p className="text-muted mb-4">
                    The page you are looking for doesn’t exist or has been moved.
                </p>
                <Link to="/" className="btn btn-lg btn-primary px-4">
                    Back to Home
                </Link>
            </div>
        </div>
    );
}
