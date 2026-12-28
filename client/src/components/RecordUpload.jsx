import { useState } from "react";

function RecordUpload() {
    const [file, setFile] = useState(null);
    const [title, setTitle] = useState("");
    const [documentType, setDocumentType] = useState("Lab Report");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const handleUpload = async (e) => {
        e.preventDefault();

        if (!file) {
            setMessage("Please select a PDF file");
            return;
        }

        const token = localStorage.getItem("token");

        if (!token) {
            setMessage("Please login first");
            return;
        }

        const formData = new FormData();

        formData.append("file", file);
        formData.append("title", title);
        formData.append("documentType", documentType);

        try {
            setLoading(true);
            setMessage("");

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
                setMessage(data.message);
                setFile(null);
                setTitle("");
            } else {
                setMessage(data.message || "Upload failed");
            }

        } catch (error) {
            setMessage("Unable to connect to server");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <h2>Upload Medical Record</h2>

            <form onSubmit={handleUpload}>
                <div>
                    <label>Document Title</label>
                    <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Enter document title"
                        required
                    />
                </div>

                <div>
                    <label>Document Type</label>
                    <select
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

                <div>
                    <label>Select PDF</label>
                    <input
                        type="file"
                        accept=".pdf,application/pdf"
                        onChange={(e) => setFile(e.target.files[0])}
                        required
                    />
                </div>

                <button type="submit" disabled={loading}>
                    {loading ? "Uploading..." : "Upload Record"}
                </button>
            </form>

            {message && <p>{message}</p>}
        </div>
    );
}

export default RecordUpload;