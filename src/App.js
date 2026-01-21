import React, { useState, useRef, useEffect } from "react";
import * as mobilenet from "@tensorflow-models/mobilenet";
import "@tensorflow/tfjs";
import "./App.css";

function App() {
  const [model, setModel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [predictions, setPredictions] = useState([]);
  const [imageUploaded, setImageUploaded] = useState(false);
  const [imageSrc, setImageSrc] = useState(null);
  const imgRef = useRef();

  useEffect(() => {
    (async () => {
      const loadedModel = await mobilenet.load();
      setModel(loadedModel);
      setLoading(false);
    })();
  }, []);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const src = URL.createObjectURL(file);
    imgRef.current.src = src;
    setImageSrc(src);
    setPredictions([]);
    setImageUploaded(true); // Show the classify button
  };

  const handleBack = () => {
    // Revoke object URL to free memory
    if (imageSrc) URL.revokeObjectURL(imageSrc);
    if (imgRef.current) imgRef.current.src = "";
    setImageSrc(null);
    setPredictions([]);
    setImageUploaded(false);
  };

  const classifyImage = async () => {
    if (!model || !imgRef.current) return;
    const results = await model.classify(imgRef.current);
    setPredictions(results);
  };

  return (
    <div className="container">
      <h1 className="title">AI Image Classifier</h1>

      <div className="upload-box">
        <label className="upload-btn">
          Upload Image
          <input type="file" accept="image/*" onChange={handleImageUpload} />
        </label>
      </div>

      <div className="image-box">
        <img ref={imgRef} alt="" />
      </div>

      {/* Only show the button if image is uploaded */}
      {imageUploaded && (
        <button
          className="classify-btn"
          onClick={classifyImage}
          disabled={loading}
        >
          {loading ? "Loading Model..." : "Classify Image"}
        </button>
      )}

    

      <div className="results">
        <h2>Predictions</h2>
        {predictions.length === 0 && <p>No predictions yet.</p>}

        {predictions.length > 0 && (
          <div className="top-prediction">
            <strong>Top Prediction:</strong>
            <div className="prediction-card">
              <span className="label">{predictions[0].className}</span>
              <span className="confidence">
                {(predictions[0].probability * 100).toFixed(2)}%
              </span>
            </div>
          </div>
        )}

        {predictions.map((p, i) => (
          <div className="prediction-card" key={i}>
            <span className="label">{p.className}</span>
            <span className="confidence">
              {(p.probability * 100).toFixed(2)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
