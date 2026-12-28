import { useRef, useState } from "react";

function RecordUpload() {
    const [file, setFile] = useState(null);
    const [title, setTitle] = useState("");
    const [documentType, setDocumentType] = useState("Lab Report");
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("");
    const [loading, setLoading] = useState(false);

    const fileInputRef = useRef(null);

    const handleFileChange = (selectedFile) => {
        if (!selectedFile) return;

        if (
            selectedFile.type !== "application/pdf" &&
            !selectedFile.name.toLowerCase().endsWith(".pdf")
        ) {
            setMessage("Please select a valid PDF file.");
            setMessageType("error");
            return;
        }

        setFile(selectedFile);
        setMessage("");
        setMessageType("");
    };

    const handleUpload = async (e) => {
        e.preventDefault();

        if (!file) {
            setMessage("Please select a PDF file.");
            setMessageType("error");
            return;
        }

        const token = localStorage.getItem("token");

        if (!token) {
            setMessage("Please login first.");
            setMessageType("error");
            return;
        }

        const formData = new FormData();

        formData.append("file", file);
        formData.append("title", title);
        formData.append("documentType", documentType);

        try {
            setLoading(true);
            setMessage("");
            setMessageType("");

            const response = await fetch(
                "http://localhost:5000/api/protected/records/upload",
                {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${token}`
                    },
                    body: formData
                }
            );

            const data = await response.json();

            if (response.ok) {
                setMessage(data.message || "Record uploaded successfully!");
                setMessageType("success");
                setFile(null);
                setTitle("");

                if (fileInputRef.current) {
                    fileInputRef.current.value = "";
                }
            } else {
                setMessage(data.message || "Upload failed.");
                setMessageType("error");
            }

        } catch (error) {
            setMessage("Unable to connect to server.");
            setMessageType("error");
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="upload-section">

            <div className="upload-heading">
                <div>
                    <span className="section-label">DOCUMENT MANAGEMENT</span>
                    <h2>Upload Medical Record</h2>
                    <p>
                        Securely upload and store your medical documents
                        in your personal health vault.
                    </p>
                </div>

                <div className="upload-heading-icon">
                    +
                </div>
            </div>

            <div className="upload-card">

                <form onSubmit={handleUpload}>

                    <div className="upload-form-group">
                        <label htmlFor="documentTitle">
                            Document Title <span>*</span>
                        </label>

                        <input
                            id="documentTitle"
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="e.g. Complete Blood Count Report"
                            required
                        />
                    </div>

                    <div className="upload-form-group">
                        <label htmlFor="documentType">
                            Document Type <span>*</span>
                        </label>

                        <select
                            id="documentType"
                            value={documentType}
                            onChange={(e) => setDocumentType(e.target.value)}
                        >
                            <option>Lab Report</option>
                            <option>Prescription</option>
                            <option>Scan Report</option>
                            <option>Discharge Summary</option>
                            <option>Other</option>
                        </select>
                    </div>

                    <div className="upload-form-group">
                        <label>
                            Medical Document <span>*</span>
                        </label>

                        <div
                            className={`file-drop-area ${file ? "file-selected" : ""}`}
                            onClick={() => fileInputRef.current.click()}
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={(e) => {
                                e.preventDefault();
                                handleFileChange(e.dataTransfer.files[0]);
                            }}
                        >
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept=".pdf,application/pdf"
                                hidden
                                onChange={(e) =>
                                    handleFileChange(e.target.files[0])
                                }
                            />

                            {file ? (
                                <>
                                    <div className="pdf-icon">PDF</div>

                                    <div className="selected-file-details">
                                        <strong>{file.name}</strong>
                                        <span>
                                            {(file.size / 1024 / 1024).toFixed(2)} MB
                                        </span>
                                    </div>

                                    <button
                                        type="button"
                                        className="remove-file"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setFile(null);
                                            fileInputRef.current.value = "";
                                        }}
                                    >
                                        Remove
                                    </button>
                                </>
                            ) : (
                                <>
                                    <div className="upload-icon">
                                        ↑
                                    </div>

                                    <h3>Drop your PDF here</h3>

                                    <p>
                                        or <span>browse files</span> from your device
                                    </p>

                                    <small>PDF files only · Maximum size 10 MB</small>
                                </>
                            )}
                        </div>
                    </div>

                    <div className="upload-security-note">
                        <span>🔒</span>
                        <p>
                            Your document is encrypted using AES-256 before
                            being stored securely.
                        </p>
                    </div>

                    <button
                        type="submit"
                        className="upload-submit-btn"
                        disabled={loading}
                    >
                        {loading ? "Uploading..." : "Upload Medical Record"}
                        {!loading && <span> →</span>}
                    </button>

                    {message && (
                        <div className={`upload-message ${messageType}`}>
                            {message}
                        </div>
                    )}

                </form>
            </div>
        </section>
    );
}

export default RecordUpload;