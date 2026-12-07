import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { uploadFiles, getSimilarity } from "../api/api";
import { handleDrop, handleDragOver, handleFileChange } from "./dragdrop";
import "../styles/file.css";

import Header from "./header.jsx";
import Sidebar from "./sidebar.jsx";
import AnalysisUpload from "./AnalysisUpload.jsx";
import { useFeedback } from "./FeedbackProvider.jsx";

function File() {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const { notify, confirm } = useFeedback();

  const handleCancel = async () => {
    if (await confirm({ title: "Remove selected documents?", message: "The selected documents will be cleared from this workspace.", confirmLabel: "Remove files" })) setFiles([]);
  };

  const handleUpload = async () => {
    if (files.length === 0) {
      notify("Select at least one document to continue.", "error", "similarity-files");
      return;
    }

    setLoading(true);
    notify("Uploading documents and checking for similarities…", "info", "similarity-progress");
    const formData = new FormData();
    files.forEach((file) => formData.append("files", file));

    try {
      const uploadData = await uploadFiles(formData);
      const simData = await getSimilarity(uploadData);
      const results = simData.results || simData;
      notify("Similarity analysis is complete.", "success");
      navigate("/result", { state: { files: results } });
    } catch (error) {
      console.error("Similarity error:", error);
      notify(error.message || "Could not complete similarity analysis. Please try again.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="homepage-container similarity-page">
      <Header toggleSidebar={() => setIsSidebarOpen(true)} />
      <Sidebar isOpen={isSidebarOpen} closeSidebar={() => setIsSidebarOpen(false)} />
      <AnalysisUpload
        title="Similarity Detection"
        description="Upload student submissions to identify matching content and review possible similarities in one place."
        files={files}
        fileInputId="similarity-file-input"
        onDrop={(event) => handleDrop(event, setFiles)}
        onDragOver={handleDragOver}
        onFileChange={(event) => handleFileChange(event, setFiles)}
        onAnalyze={handleUpload}
        onRemove={handleCancel}
        analyzeLabel="Analyze similarity"
        loadingLabel="Checking for similarities..."
        loading={loading}
      />
    </div>
  );
}

export default File;
