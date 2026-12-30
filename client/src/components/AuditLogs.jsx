import { useEffect, useState } from "react";

const ACTION_LABELS = {
    SHARE_CREATED: "Sharing permission created",
    SHARE_VALIDATED: "Sharing permission validated",
    DOCUMENT_VIEWED: "Medical document viewed",
    DOCUMENT_DOWNLOADED: "Medical document downloaded",
    SHARE_REVOKED: "Sharing permission revoked"
};

function AuditLogs() {
    const [logs, setLogs] = useState([]);
    const [pagination, setPagination] = useState({
        page: 1,
        limit: 10,
        total: 0,
        totalPages: 0
    });
    const [page, setPage] = useState(1);
    const [action, setAction] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const token = localStorage.getItem("token");

    useEffect(() => {
        const controller = new AbortController();

        const fetchLogs = async () => {
            setLoading(true);
            setError("");

            const query = new URLSearchParams({
                page: String(page),
                limit: "10"
            });
            if (action) query.set("action", action);

            try {
                const response = await fetch(
                    `http://localhost:5000/api/protected/audit/my-logs?${query}`,
                    {
                        headers: { Authorization: `Bearer ${token}` },
                        signal: controller.signal
                    }
                );
                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Unable to fetch audit history");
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

        fetchLogs();
        return () => controller.abort();
    }, [page, action, token]);

    const handleActionChange = (event) => {
        setAction(event.target.value);
        setPage(1);
    };

    return (
        <section className="audit-container">
            <div className="audit-header">
                <div>
                    <h2>Audit History</h2>
                    <p>Review activity associated with your medical records and sharing permissions.</p>
                </div>
                <span className="audit-count">{pagination.total} Activities</span>
            </div>

            <div className="audit-controls">
                <label htmlFor="audit-action-filter">Filter by activity</label>
                <select id="audit-action-filter" value={action} onChange={handleActionChange}>
                    <option value="">All activities</option>
                    {Object.entries(ACTION_LABELS).map(([value, label]) => (
                        <option key={value} value={value}>{label}</option>
                    ))}
                </select>
            </div>

            {loading ? (
                <div className="records-loading" role="status">Loading audit history...</div>
            ) : error ? (
                <div className="records-error" role="alert">{error}</div>
            ) : logs.length === 0 ? (
                <div className="records-empty">
                    <h3>No audit activity found</h3>
                    <p>Activity will appear here when a sharing or document event occurs.</p>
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
                                    <div>
                                        <dt>Actor</dt>
                                        <dd>{log.actor?.name || "Unknown user"} ({log.actorRole})</dd>
                                    </div>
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

export default AuditLogs;
