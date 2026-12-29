import { useEffect, useState } from "react";

function DoctorShare() {
    const [shareData, setShareData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");
    const [openingRecord, setOpeningRecord] = useState(null);

    const token = localStorage.getItem("token");

    const shareToken = decodeURIComponent(
        window.location.pathname.split("/").pop()
    );

    useEffect(() => {
        validateShare();
    }, []);

    const validateShare = async () => {
        try {
            const response = await fetch(
                "http://localhost:5000/api/protected/share/validate",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({ shareToken })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Access validation failed");
            }

            setShareData(data);

        } catch (error) {
            setMessage(error.message);
        } finally {
            setLoading(false);
        }
    };


    // View or download a shared document
    const handleDocumentAccess = async (recordId, mode) => {
        setOpeningRecord(recordId);

        let previewWindow = null;

        if (mode === "view") {
            previewWindow = window.open("", "_blank");

            if (!previewWindow) {
                alert("Please allow pop-ups to preview the document.");
                setOpeningRecord(null);
                return;
            }

            previewWindow.document.write("Loading medical document...");
        }

        try {
            const response = await fetch(
                "http://localhost:5000/api/protected/share/record/view",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        shareToken,
                        recordId,
                        disposition: mode === "download"
                            ? "attachment"
                            : "inline"
                    })
                }
            );

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.message || "Unable to access document");
            }

            const blob = await response.blob();

            const fileURL = URL.createObjectURL(blob);

            if (mode === "view") {
                previewWindow.location.href = fileURL;
            } else {
                const link = document.createElement("a");

                link.href = fileURL;
                link.download = "Medical_Record.pdf";

                document.body.appendChild(link);
                link.click();
                link.remove();
            }

            setTimeout(() => {
                URL.revokeObjectURL(fileURL);
            }, 60000);

        } catch (error) {
            if (previewWindow) {
                previewWindow.close();
            }

            alert(error.message);

        } finally {
            setOpeningRecord(null);
        }
    };


    if (loading) {
        return (
            <div className="doctor-share-page">
                <h2>Validating Sharing Permission...</h2>
                <p>Please wait while we verify access.</p>
            </div>
        );
    }


    if (!shareData) {
        return (
            <div className="doctor-share-page">
                <h2>Access Denied</h2>
                <p>{message}</p>
            </div>
        );
    }


    return (
        <div className="doctor-share-page">

            <div className="doctor-share-header">
                <h2>Patient Medical Records</h2>
                <p>Securely shared through AI-MedVault</p>
            </div>


            <div className="patient-share-info">

                <h3>Patient Information</h3>

                <p>
                    <strong>Name:</strong> {shareData.patient.name}
                </p>

                <p>
                    <strong>Email:</strong> {shareData.patient.email}
                </p>

                <p>
                    <strong>Purpose:</strong> {shareData.purpose}
                </p>

                <p>
                    <strong>Access Expires:</strong>{" "}
                    {new Date(shareData.expiresAt).toLocaleString()}
                </p>

            </div>


            <div className="doctor-shared-records">

                <h3>Shared Medical Records</h3>

                {shareData.records.length === 0 ? (
                    <p>No records were shared.</p>
                ) : (

                    shareData.records.map(record => (

                        <div
                            className="doctor-record-card"
                            key={record._id}
                        >

                            <div>
                                <h4>{record.title}</h4>

                                <p>
                                    Type: {record.documentType}
                                </p>

                                <p>
                                    File: {record.originalName}
                                </p>

                                <p>
                                    Uploaded:{" "}
                                    {new Date(
                                        record.createdAt
                                    ).toLocaleDateString()}
                                </p>
                            </div>


                            <div className="doctor-record-actions">

                                <button
                                    disabled={openingRecord === record._id}
                                    onClick={() =>
                                        handleDocumentAccess(
                                            record._id,
                                            "view"
                                        )
                                    }
                                >
                                    {openingRecord === record._id
                                        ? "Opening..."
                                        : "View PDF"}
                                </button>

                                <button
                                    disabled={openingRecord === record._id}
                                    onClick={() =>
                                        handleDocumentAccess(
                                            record._id,
                                            "download"
                                        )
                                    }
                                >
                                    Download
                                </button>

                            </div>

                        </div>

                    ))

                )}

            </div>


            <div className="doctor-security-notice">
                🔒 Access is temporary and controlled by the patient.
            </div>

        </div>
    );
}

export default DoctorShare;