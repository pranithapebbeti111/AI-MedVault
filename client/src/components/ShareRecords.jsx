import { useEffect, useState } from "react";
import { QRCodeCanvas } from "qrcode.react";

function ShareRecords() {
    const [records, setRecords] = useState([]);
    const [selectedRecords, setSelectedRecords] = useState([]);
    const [durationMinutes, setDurationMinutes] = useState(15);
    const [purpose, setPurpose] = useState("Medical consultation");

    const [shareToken, setShareToken] = useState("");
    const [expiresAt, setExpiresAt] = useState("");

    const [loading, setLoading] = useState(true);
    const [sharing, setSharing] = useState(false);
    const [message, setMessage] = useState("");

    const [shares, setShares] = useState([]);

    const token = localStorage.getItem("token");

    useEffect(() => {
        fetchRecords();
        fetchShares();
    }, []);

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

            if (!response.ok) {
                throw new Error(data.message || "Unable to fetch records");
            }

            setRecords(data.records || []);
        } catch (error) {
            setMessage(error.message);
        } finally {
            setLoading(false);
        }
    };
const fetchShares = async () => {
    try {
        const response = await fetch(
            "http://localhost:5000/api/protected/share/my-shares",
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (response.ok) {
            setShares(data.shares || []);
        }
    } catch (error) {
        console.error("Unable to fetch sharing history:", error);
    }
};
    const handleRecordSelection = (recordId) => {
        setSelectedRecords((previous) =>
            previous.includes(recordId)
                ? previous.filter((id) => id !== recordId)
                : [...previous, recordId]
        );
    };

    const handleCreateShare = async () => {
        if (selectedRecords.length === 0) {
            setMessage("Please select at least one medical record.");
            return;
        }

        setSharing(true);
        setMessage("");
        setShareToken("");

        try {
            const response = await fetch(
                "http://localhost:5000/api/protected/share/create",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        records: selectedRecords,
                        durationMinutes,
                        purpose
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to create sharing access");
            }

            setShareToken(data.shareToken);
            setExpiresAt(data.expiresAt);
            fetchShares();
            setMessage("Sharing permission created successfully!");
            setSelectedRecords([]);

        } catch (error) {
            setMessage(error.message);
        } finally {
            setSharing(false);
        }
    };
const handleRevoke = async (shareId) => {
    const confirmRevoke = window.confirm(
        "Are you sure you want to revoke this sharing permission?"
    );

    if (!confirmRevoke) return;

    try {
        const response = await fetch(
            `http://localhost:5000/api/protected/share/revoke/${shareId}`,
            {
                method: "PATCH",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to revoke access");
        }

        setMessage("Sharing access revoked successfully!");
        fetchShares();

    } catch (error) {
        setMessage(error.message);
    }
};
    if (loading) {
        return <p>Loading medical records...</p>;
    }

    return (
        <div className="share-records-page">
            <h2>Share Medical Records</h2>
            <p>Select the records you want to share with a doctor.</p>

            {message && <p>{message}</p>}

            <div className="share-record-list">
                {records.length === 0 ? (
                    <p>No medical records available.</p>
                ) : (
                    records.map((record) => (
                        <label key={record._id} className="share-record-item">
                            <input
                                type="checkbox"
                                checked={selectedRecords.includes(record._id)}
                                onChange={() => handleRecordSelection(record._id)}
                            />

                            <span>
                                <strong>{record.title}</strong>
                                <br />
                                {record.documentType}
                            </span>
                        </label>
                    ))
                )}
            </div>

            <div className="share-settings">
                <label>
                    Access Duration

                    <select
                        value={durationMinutes}
                        onChange={(e) =>
                            setDurationMinutes(Number(e.target.value))
                        }
                    >
                        <option value={15}>15 Minutes</option>
                        <option value={60}>1 Hour</option>
                        <option value={1440}>24 Hours</option>
                    </select>
                </label>

                <label>
                    Purpose

                    <input
                        type="text"
                        value={purpose}
                        onChange={(e) => setPurpose(e.target.value)}
                        placeholder="Enter sharing purpose"
                    />
                </label>

                <button
                    onClick={handleCreateShare}
                    disabled={sharing || records.length === 0}
                >
                    {sharing ? "Generating..." : "Generate QR Code"}
                </button>
            </div>

            {shareToken && (
                <div className="generated-qr">
                    <h3>Sharing QR Code</h3>

                    <p>Ask the doctor to scan this QR code.</p>

                    <QRCodeCanvas
                        value={`http://localhost:5173/doctor/share/${shareToken}`}
                        size={220}
                    />

                    <p>
                        Expires at: {new Date(expiresAt).toLocaleString()}
                    </p>
                </div>
            )}
            <div className="sharing-history">
    <h3>Sharing History</h3>

    {shares.length === 0 ? (
        <p>No sharing permissions created yet.</p>
    ) : (
        shares.map((share) => (
            <div className="sharing-history-card" key={share._id}>

                <div>
                    <h4>{share.purpose}</h4>

                    <p>
                        Records shared: {share.records.length}
                    </p>

                    <p>
                        Created:{" "}
                        {new Date(share.createdAt).toLocaleString()}
                    </p>

                    <p>
                        Expires:{" "}
                        {new Date(share.expiresAt).toLocaleString()}
                    </p>

                    <span className={`share-status ${share.status.toLowerCase()}`}>
                        {share.status}
                    </span>
                </div>

                {share.status === "Active" && (
                    <button
                        onClick={() => handleRevoke(share._id)}
                    >
                        Revoke Access
                    </button>
                )}

            </div>
        ))
    )}
</div>
        </div>
    );
}

export default ShareRecords;