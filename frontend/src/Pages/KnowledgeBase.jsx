
import React, { useState } from "react";
import API from "../api/axios.js";
import "./KnowledgeBase.css";

function KnowledgeBase() {
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState("");
  const [uploadedDocument, setUploadedDocument] = useState(null);

  const [question, setQuestion] = useState("");
  const [asking, setAsking] = useState(false);
  const [answer, setAnswer] = useState("");
  const [retrievedChunks, setRetrievedChunks] = useState([]);
  const [retrievalScores, setRetrievalScores] = useState([]);
  const [error, setError] = useState("");

  const getErrorMessage = (err) => {
    const data = err.response?.data;

    if (!data) {
      return err.message || "Something went wrong.";
    }

    if (typeof data === "string") {
      return data;
    }

    if (data.error) {
      return data.error;
    }

    return JSON.stringify(data, null, 2);
  };

  const handleUpload = async (e) => {
    e.preventDefault();

    if (!title.trim() || !file) {
      setUploadMessage("Please enter a title and select a PDF.");
      return;
    }

    if (
      file.type !== "application/pdf" &&
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      setUploadMessage("Only PDF files are allowed.");
      return;
    }

    const formData = new FormData();
    formData.append("title", title.trim());
    formData.append("file", file);

    try {
      setUploading(true);
      setUploadMessage("");
      setUploadedDocument(null);

      const response = await API.post(
        "knowledge/upload/",
        formData
      );

      setUploadMessage(
        response.data.message || "PDF uploaded successfully."
      );

      setUploadedDocument(response.data.document);

      setTitle("");
      setFile(null);
      e.target.reset();

    } catch (err) {
      console.error("UPLOAD ERROR DETAILS:");
      console.error(
        JSON.stringify(err.response?.data, null, 2)
      );

      console.error("HTTP STATUS:", err.response?.status);
      console.error("ERROR MESSAGE:", err.message);

      setUploadMessage(
        getErrorMessage(err)
      );

    } finally {
      setUploading(false);
    }
  };

  const handleAsk = async (e) => {
    e.preventDefault();

    if (!question.trim()) {
      setError("Please enter a question.");
      return;
    }

    try {
      setAsking(true);
      setError("");
      setAnswer("");
      setRetrievedChunks([]);
      setRetrievalScores([]);

      const response = await API.post(
        "knowledge/ask/",
        {
          question: question.trim()
        }
      );

      setAnswer(response.data.answer || "");

      setRetrievedChunks(
        response.data.retrieved_chunks || []
      );

      setRetrievalScores(
        response.data.retrieval_scores || []
      );

    } catch (err) {
      console.error("ASK ERROR DETAILS:");
      console.error(
        JSON.stringify(err.response?.data, null, 2)
      );

      console.error("HTTP STATUS:", err.response?.status);
      console.error("ERROR MESSAGE:", err.message);

      setError(
        getErrorMessage(err)
      );

    } finally {
      setAsking(false);
    }
  };

  return (
    <div className="knowledge-container">

      <h1>Knowledge Base</h1>

      <p className="knowledge-subtitle">
        Upload PDF documents and ask questions using AI.
      </p>

      <div className="knowledge-card">

        <h2>Upload PDF Document</h2>

        <form onSubmit={handleUpload}>

          <label>Document Title</label>

          <input
            type="text"
            placeholder="Enter document title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          <label>Select PDF</label>

          <input
            type="file"
            accept=".pdf,application/pdf"
            onChange={(e) => {
              setFile(e.target.files[0] || null);
              setUploadMessage("");
            }}
          />

          <button
            type="submit"
            disabled={uploading}
          >
            {uploading ? "Uploading..." : "Upload Document"}
          </button>

        </form>

        {uploadMessage && (
          <pre className="knowledge-message">
            {uploadMessage}
          </pre>
        )}

        {uploadedDocument && (
          <div className="uploaded-document">

            <h3>Uploaded Document</h3>

            <p>
              <strong>Title:</strong>{" "}
              {uploadedDocument.title}
            </p>

            <p>
              <strong>ID:</strong>{" "}
              {uploadedDocument.id}
            </p>

          </div>
        )}

      </div>

      <div className="knowledge-card">

        <h2>Ask Knowledge Base</h2>

        <form onSubmit={handleAsk}>

          <label>Your Question</label>

          <textarea
            rows="4"
            placeholder="Ask a question about your uploaded documents..."
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
          />

          <button
            type="submit"
            disabled={asking}
          >
            {asking ? "Generating Answer..." : "Ask AI"}
          </button>

        </form>

        {error && (
          <pre className="knowledge-error">
            {error}
          </pre>
        )}

        {answer && (
          <div className="rag-answer">

            <h3>AI Answer</h3>

            <p>{answer}</p>

          </div>
        )}

        {retrievedChunks.length > 0 && (
          <div className="retrieved-chunks">

            <h3>Retrieved Information</h3>

            {retrievedChunks.map((chunk, index) => (
              <div
                className="chunk-item"
                key={index}
              >

                <strong>Chunk {index + 1}</strong>

                <p>{chunk}</p>

                {retrievalScores[index] && (
                  <small>
                    Similarity Score:{" "}
                    {retrievalScores[index].score}
                  </small>
                )}

              </div>
            ))}

          </div>
        )}

      </div>

    </div>
  );
}

export default KnowledgeBase;
