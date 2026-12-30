import { useEffect, useState } from "react";

const ACTION_LABELS = {
    SHARE_VALIDATED: "Sharing permission validated",
    DOCUMENT_VIEWED: "Medical document viewed",
    DOCUMENT_DOWNLOADED: "Medical document downloaded"
};

function DoctorActivity() {
    const [logs, setLogs] = useState([]);
    const [pagination, setPagination] = useState({
        page: 1,
        limit: 10,
        total: 0,
        totalPages: 0
    });
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const token = localStorage.getItem("token");

    useEffect(() => {
        const controller = new AbortController();

        const fetchActivity = async () => {
            setLoading(true);
            setError("");

            try {
                const response = await fetch(
                    `http://localhost:5000/api/protected/audit/my-activity?page=${page}&limit=10`,
                    {
                        headers: { Authorization: `Bearer ${token}` },
                        signal: controller.signal
                    }
                );
                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Unable to fetch activity history");
                }

                setLogs(data.logs || []);
                setPagination(data.pagination);
            } catch (fetchError) {
                if (fetchError.name !== "AbortError") {
                    setError(fetchError.message || "Unable to connect to server");
                }
            } finally {
                if (!controller.signal.aborted) setLoading(false);
            }
        };

        fetchActivity();
        return () => controller.abort();
    }, [page, token]);

    return (
        <section className="audit-container">
            <div className="audit-header">
                <div>
                    <h2>My Activity</h2>
                    <p>Review your QR validations and access to shared medical documents.</p>
                </div>
                <span className="audit-count">{pagination.total} Activities</span>
            </div>

            {loading ? (
                <div className="records-loading" role="status">Loading your activity...</div>
            ) : error ? (
                <div className="records-error" role="alert">{error}</div>
            ) : logs.length === 0 ? (
                <div className="records-empty">
                    <h3>No activity found</h3>
                    <p>Your successful QR validations and shared-document access will appear here.</p>
                </div>
            ) : (
                <>
                    <div className="audit-list">
                        {logs.map((log) => (
                            <article className="audit-card" key={log._id}>
                                <div className="audit-card-heading">
                                    <h3>{ACTION_LABELS[log.action] || log.action}</h3>
                                    <time dateTime={log.createdAt}>
                                        {new Date(log.createdAt).toLocaleString()}
                                    </time>
                                </div>
                                <dl>
                                    {log.patient?.name && (
                                        <div>
                                            <dt>Patient</dt>
                                            <dd>{log.patient.name}</dd>
                                        </div>
                                    )}
                                    {log.medicalRecord && (
                                        <div>
                                            <dt>Medical record</dt>
                                            <dd>
                                                {log.medicalRecord.title}
                                                {log.medicalRecord.documentType
                                                    ? ` · ${log.medicalRecord.documentType}`
                                                    : ""}
                                            </dd>
                                        </div>
                                    )}
                                    <div>
                                        <dt>Details</dt>
                                        <dd>{log.details}</dd>
                                    </div>
                                </dl>
                            </article>
                        ))}
                    </div>

                    <div className="audit-pagination">
                        <span>
                            Page {pagination.page} of {Math.max(pagination.totalPages, 1)}
                        </span>
                        <div>
                            <button
                                type="button"
                                disabled={page <= 1}
                                onClick={() => setPage((current) => current - 1)}
                            >
                                Previous
                            </button>
                            <button
                                type="button"
                                disabled={page >= pagination.totalPages}
                                onClick={() => setPage((current) => current + 1)}
                            >
                                Next
                            </button>
                        </div>
                    </div>
                </>
            )}
        </section>
    );
}

export default DoctorActivity;
