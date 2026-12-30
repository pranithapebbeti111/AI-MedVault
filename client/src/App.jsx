import { useState, useEffect } from "react";
import Login from "./components/Login";
import RecordUpload from "./components/RecordUpload";
import MyRecords from "./components/MyRecords";
import ShareRecords from "./components/ShareRecords";
import DoctorShare from "./components/DoctorShare";
import AuditLogs from "./components/AuditLogs";
import DoctorActivity from "./components/DoctorActivity";

function App() {
    const [isLoggedIn, setIsLoggedIn] = useState(
        Boolean(localStorage.getItem("token"))
    );

    const [activePage, setActivePage] = useState("Overview");
    const [records, setRecords] = useState([]);
    const [recordsLoading, setRecordsLoading] = useState(true);

    const user = JSON.parse(localStorage.getItem("user") || "{}");
    const currentPath = window.location.pathname;

const isDoctorShareRoute = currentPath.startsWith("/doctor/share/");
useEffect(() => {
    const fetchRecords = async () => {
        if (!isLoggedIn || user.role !== "patient") return;

        try {
            const token = localStorage.getItem("token");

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
                setRecords(data.records || []);
            }
        } catch (error) {
            console.error("Unable to fetch dashboard records:", error);
        } finally {
            setRecordsLoading(false);
        }
    };

    fetchRecords();
}, [isLoggedIn, user.role]);
    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setIsLoggedIn(false);
    };

    if (!isLoggedIn) {
    return <Login onLogin={() => setIsLoggedIn(true)} />;
}


// Doctor QR access page
if (isDoctorShareRoute) {

    if (user.role !== "doctor") {
        return (
            <div className="access-denied-page">
                <h2>Doctor Access Required</h2>
                <p>Please log in using a doctor account to view these records.</p>

                <button onClick={handleLogout}>
                    Logout
                </button>
            </div>
        );
    }

    return <DoctorShare />;
}

if (user.role === "doctor") {
    return (
        <div className="dashboard-layout">
            <aside className="sidebar">
                <div className="sidebar-brand">
                    <div className="sidebar-logo">M</div>
                    <span>AI-MedVault</span>
                </div>
                <div className="sidebar-menu">
                    <p className="menu-heading">DOCTOR PORTAL</p>
                    <div className="sidebar-item active">
                        <span className="sidebar-icon">◷</span>
                        My Activity
                    </div>
                </div>
                <div className="sidebar-bottom">
                    <div className="sidebar-security">
                        <span>🔒</span>
                        <div>
                            <strong>Private activity</strong>
                            <small>Only your activity is shown</small>
                        </div>
                    </div>
                    <button className="sidebar-logout" onClick={handleLogout}>
                        ↪ Logout
                    </button>
                </div>
            </aside>
            <main className="dashboard-main">
                <header className="dashboard-topbar">
                    <div>
                        <span className="topbar-label">SECURE CLINICAL ACCESS</span>
                        <h3>My Activity</h3>
                    </div>
                    <div className="dashboard-user">
                        <div className="user-avatar">
                            {user.name ? user.name.charAt(0).toUpperCase() : "D"}
                        </div>
                        <div className="user-info">
                            <strong>{user.name || "Doctor"}</strong>
                            <span>Doctor</span>
                        </div>
                    </div>
                </header>
                <div className="dashboard-content">
                    <DoctorActivity />
                </div>
            </main>
        </div>
    );
}

// Prevent doctor accounts from accessing the patient dashboard
if (user.role !== "patient") {
    return (
        <div className="access-denied-page">
            <h2>Patient Dashboard</h2>
            <p>This dashboard is available to patient accounts only.</p>

            <button onClick={handleLogout}>
                Logout
            </button>
        </div>
    );
}

    const menuItems = [
    { name: "Overview", icon: "▦" },
    { name: "Upload Records", icon: "＋" },
    { name: "My Records", icon: "▤" },
    { name: "Share Records", icon: "⇧" },
    { name: "Audit History", icon: "◷" }
];
    return (
        <div className="dashboard-layout">

            {/* Sidebar */}
            <aside className="sidebar">

                <div className="sidebar-brand">
                    <div className="sidebar-logo">M</div>
                    <span>AI-MedVault</span>
                </div>

                <div className="sidebar-menu">
                    <p className="menu-heading">MAIN MENU</p>

                    {menuItems.map((item) => (
                        <button
                            key={item.name}
                            className={`sidebar-item ${
                                activePage === item.name ? "active" : ""
                            }`}
                            onClick={() => setActivePage(item.name)}
                        >
                            <span className="sidebar-icon">{item.icon}</span>
                            {item.name}
                        </button>
                    ))}
                </div>

                <div className="sidebar-bottom">
                    <div className="sidebar-security">
                        <span>🔒</span>
                        <div>
                            <strong>Secure Vault</strong>
                            <small>Your records are protected</small>
                        </div>
                    </div>

                    <button
                        className="sidebar-logout"
                        onClick={handleLogout}
                    >
                        ↪ Logout
                    </button>
                </div>

            </aside>

            {/* Main Dashboard */}
            <main className="dashboard-main">

                <header className="dashboard-topbar">
                    <div>
                        <span className="topbar-label">PERSONAL HEALTH VAULT</span>
                        <h3>{activePage}</h3>
                    </div>

                    <div className="dashboard-user">
                        <div className="user-avatar">
                            {user.name ? user.name.charAt(0).toUpperCase() : "U"}
                        </div>

                        <div className="user-info">
                            <strong>{user.name || "User"}</strong>
                            <span>{user.role || "Patient"}</span>
                        </div>
                    </div>
                </header>

                <div className="dashboard-content">

                    {activePage === "Overview" && (
                        <section className="overview-page">

                            <div className="welcome-banner">
                                <div>
                                    <span>WELCOME TO YOUR HEALTH VAULT</span>

                                    <h1>
                                        Hello, {user.name || "there"}!
                                    </h1>

                                    <p>
                                        Manage your medical records securely
                                        from one place.
                                    </p>

                                    <button
                                        onClick={() => setActivePage("Upload Records")}
                                    >
                                        Upload a Record →
                                    </button>
                                </div>

                                <div className="welcome-illustration">
                                    <div className="welcome-medical-icon">
                                        ✚
                                    </div>
                                </div>
                            </div>
<div className="dashboard-stats">

    <div className="stat-card">
        <div className="stat-icon">▤</div>
        <div>
            <p>Total Medical Records</p>
            <h2>
                {recordsLoading ? "..." : records.length}
            </h2>
        </div>
    </div>

    <div className="stat-card">
        <div className="stat-icon">📋</div>
        <div>
            <p>Lab Reports</p>
            <h2>
                {recordsLoading
                    ? "..."
                    : records.filter(r => r.documentType === "Lab Report").length}
            </h2>
        </div>
    </div>

    <div className="stat-card">
        <div className="stat-icon">💊</div>
        <div>
            <p>Prescriptions</p>
            <h2>
                {recordsLoading
                    ? "..."
                    : records.filter(r => r.documentType === "Prescription").length}
            </h2>
        </div>
    </div>

</div>
                            <h2 className="overview-title">Your Workspace</h2>

                            <div className="overview-cards">

                                <div
                                    className="overview-card"
                                    onClick={() => setActivePage("Upload Records")}
                                >
                                    <div className="overview-card-icon teal">
                                        ↑
                                    </div>
                                    <h3>Upload Medical Records</h3>
                                    <p>
                                        Add new prescriptions, lab reports
                                        and medical documents.
                                    </p>
                                    <span>Upload now →</span>
                                </div>

                                <div
                                    className="overview-card"
                                    onClick={() => setActivePage("My Records")}
                                >
                                    <div className="overview-card-icon blue">
                                        ▤
                                    </div>
                                    <h3>My Medical Records</h3>
                                    <p>
                                        View, download and manage
                                        your stored documents.
                                    </p>
                                    <span>View records →</span>
                                </div>

                            </div>

                            <div className="overview-info">
                                <span>🔐</span>
                                <div>
                                    <strong>Your privacy matters</strong>
                                    <p>
                                        Medical documents are encrypted before
                                        being stored in your personal vault.
                                    </p>
                                </div>
                            </div>

                        </section>
                    )}

                    {activePage === "Upload Records" && (
                        <RecordUpload />
                    )}

                    {activePage === "My Records" && (
                        <MyRecords />
                    )}
                    {activePage === "Share Records" && (
                        <ShareRecords />
                    )}
                    {activePage === "Audit History" && <AuditLogs />}
                </div>

            </main>

        </div>
    );
}

export default App;