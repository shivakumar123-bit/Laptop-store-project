
import React from "react";
import "./ErrorBoundary.css";

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      hasError: false,
    };
  }

  static getDerivedStateFromError() {
    return {
      hasError: true,
    };
  }

  componentDidCatch(error, errorInfo) {
    // Keep technical details in the developer console.
    // Do not expose stack traces to customers.
    console.error("LaptopHub application error:", error);
    console.error("Component error details:", errorInfo);
  }

  handleRetry = () => {
    this.setState({
      hasError: false,
    });
  };

  handleGoHome = () => {
    window.location.assign("/");
  };

  render() {
    if (this.state.hasError) {
      return (
        <main className="lh-error-boundary">
          <div className="lh-error-card">
            <div className="lh-error-icon" aria-hidden="true">
              <i className="bi bi-exclamation-triangle"></i>
            </div>

            <p className="lh-error-code">
              SOMETHING WENT WRONG
            </p>

            <h1>We hit an unexpected problem</h1>

            <p className="lh-error-description">
              This page couldn't be displayed properly.
              You can try loading it again or return to the
              LaptopHub homepage.
            </p>

            <div className="lh-error-actions">
              <button
                type="button"
                className="lh-error-retry"
                onClick={this.handleRetry}
              >
                <i className="bi bi-arrow-clockwise"></i>
                Try Again
              </button>

              <button
                type="button"
                className="lh-error-home"
                onClick={this.handleGoHome}
              >
                <i className="bi bi-house-door"></i>
                Go to Home
              </button>
            </div>

            <p className="lh-error-support">
              If this problem continues, please{" "}
              <a href="/contact">contact our support team</a>.
            </p>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
