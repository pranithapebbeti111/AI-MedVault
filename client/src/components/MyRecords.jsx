import { useEffect, useState } from "react";


function MyRecords() {

    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");

    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("All");

    const token = localStorage.getItem("token");

    // Fetch records
    const fetchRecords = async () => {
        try {
            const response = await fetch(
                "http://localhost:5000/api/protected/records",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (response.ok) {
                setRecords(data.records);
                setMessage("");
            } else {
                setMessage(data.message || "Unable to fetch records");
            }

        } catch (error) {
            setMessage("Unable to connect to server");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRecords();
    }, []);

    // View PDF
    const handleView = async (id) => {

        const newTab = window.open("", "_blank");

        if (!newTab) {
            alert("Please allow pop-ups to view PDF files.");
            return;
        }

        try {
            const response = await fetch(
                `http://localhost:5000/api/protected/records/${id}/view`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (!response.ok) {
                throw new Error("Unable to view PDF");
            }

            const blob = await response.blob();
            const pdfUrl = URL.createObjectURL(blob);

            newTab.location.href = pdfUrl;

            setTimeout(() => URL.revokeObjectURL(pdfUrl), 60000);

        } catch (error) {
            newTab.close();
            alert(error.message);
        }
    };

    // Download PDF
    const handleDownload = async (id, filename) => {

        try {
            const response = await fetch(
                `http://localhost:5000/api/protected/records/${id}/download`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (!response.ok) {
                throw new Error("Unable to download PDF");
            }

            const blob = await response.blob();

            const url = URL.createObjectURL(blob);

            const link = document.createElement("a");

            link.href = url;
            link.download = filename;

            document.body.appendChild(link);
            link.click();
            link.remove();

            URL.revokeObjectURL(url);

        } catch (error) {
            alert(error.message);
        }
    };

    // Delete record
    const handleDelete = async (id) => {

        const confirmDelete = window.confirm(
            "Are you sure you want to permanently delete this medical record?"
        );

        if (!confirmDelete) return;

        try {
            const response = await fetch(
                `http://localhost:5000/api/protected/records/${id}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (response.ok) {
                setRecords(prev =>
                    prev.filter(record => record._id !== id)
                );

                alert("Medical record deleted successfully");
            } else {
                alert(data.message);
            }

        } catch (error) {
            alert("Unable to delete record");
        }
    };

    // Search and filter
    const filteredRecords = records.filter(record => {

        const matchesSearch =
            record.title.toLowerCase().includes(search.toLowerCase()) ||
            record.originalName.toLowerCase().includes(search.toLowerCase());

        const matchesFilter =
            filter === "All" || record.documentType === filter;

        return matchesSearch && matchesFilter;
    });

    if (loading) {
        return <div className="records-loading">Loading records...</div>;
    }

    return (

        <div className="records-container">

            <div className="records-header">

                <div>
                    <h2>My Medical Records</h2>
                    <p>View and manage your uploaded medical documents.</p>
                </div>

                <div className="records-count">
                    {records.length} Records
                </div>

            </div>

            {message && (
                <div className="records-error">{message}</div>
            )}

            <div className="records-controls">

                <input
                    type="text"
                    placeholder="Search by title or filename..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />

                <select
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                >
                    <option value="All">All Documents</option>
                    <option value="Lab Report">Lab Report</option>
                    <option value="Prescription">Prescription</option>
                    <option value="Scan Report">Scan Report</option>
                    <option value="Discharge Summary">Discharge Summary</option>
                    <option value="Other">Other</option>
                </select>

            </div>

            {filteredRecords.length === 0 ? (

                <div className="records-empty">
                    <h3>No medical records found</h3>
                    <p>Upload a document or try another search.</p>
                </div>

            ) : (

                <div className="records-grid">

                    {filteredRecords.map(record => (

                        <div className="record-card" key={record._id}>

                            <div className="record-icon">
                                PDF
                            </div>

                            <div className="record-details">

                                <h3>{record.title}</h3>

                                <span className="record-type">
                                    {record.documentType}
                                </span>

                                <p className="record-filename">
                                    {record.originalName}
                                </p>

                                <p>
                                    Uploaded:{" "}
                                    {new Date(
                                        record.createdAt
                                    ).toLocaleDateString()}
                                </p>

                                <p>
                                    Size:{" "}
                                    {(record.fileSize / 1024).toFixed(2)} KB
                                </p>

                            </div>

                            <div className="record-actions">

                                <button
                                    className="view-btn"
                                    onClick={() => handleView(record._id)}
                                >
                                    View PDF
                                </button>

                                <button
                                    className="download-btn"
                                    onClick={() =>
                                        handleDownload(
                                            record._id,
                                            record.originalName
                                        )
                                    }
                                >
                                    Download
                                </button>

                                <button
                                    className="delete-btn"
                                    onClick={() =>
                                        handleDelete(record._id)
                                    }
                                >
                                    Delete
                                </button>

                            </div>

                        </div>

                    ))}

                </div>

            )}

        </div>
    );
}

export default MyRecords;