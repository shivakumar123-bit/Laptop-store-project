import "./Loader.css";

function Loader() {
  return (
    <div className="loader-container">
      <div className="spinner-border text-primary" role="status">
        <span className="visually-hidden">Loading...</span>
      </div>
      <p>Loading laptops...</p>
    </div>
  );
}

export default Loader;