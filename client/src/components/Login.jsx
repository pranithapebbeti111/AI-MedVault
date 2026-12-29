import { useState } from "react";

function Login({ onLogin }) {
    const [isRegistering, setIsRegistering] = useState(false);

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setLoading(true);
            setMessage("");
            setMessageType("");

            const endpoint = isRegistering
                ? "register"
                : "login";

            const body = isRegistering
                ? { name, email, password }
                : { email, password };

            const response = await fetch(
                `http://localhost:5000/api/auth/${endpoint}`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(body)
                }
            );

            const data = await response.json();

            if (response.ok) {
                if (isRegistering) {
                    setMessage("Account created successfully! Please sign in.");
                    setMessageType("success");

                    setIsRegistering(false);
                    setName("");
                    setPassword("");
                } else {
                    localStorage.setItem("token", data.token);
                    localStorage.setItem(
                        "user",
                        JSON.stringify(data.user)
                    );

                    onLogin();
                }
            } else {
                setMessage(data.message || "Something went wrong");
                setMessageType("error");
            }

        } catch (error) {
            setMessage("Unable to connect to server");
            setMessageType("error");
        } finally {
            setLoading(false);
        }
    };

    const switchMode = () => {
        setIsRegistering(!isRegistering);
        setMessage("");
        setMessageType("");
        setName("");
        setEmail("");
        setPassword("");
    };

    return (
        <div className="login-page">

            <div className="login-brand">
                <div className="brand-logo">M</div>
                <span>AI-MedVault</span>
            </div>

            <div className="login-layout">

                <div className="login-intro">
                    <span className="section-label">
                        YOUR PERSONAL HEALTH VAULT
                    </span>

                    <h1>
                        Your health records.
                        <br />
                        <span>Securely in one place.</span>
                    </h1>

                    <p>
                        Access, manage and protect your medical documents
                        through a secure digital health record platform.
                    </p>

                    <div className="login-features">

                        <div className="login-feature">
                            <span>✓</span>
                            <div>
                                <strong>Secure Storage</strong>
                                <p>Your documents are encrypted before storage.</p>
                            </div>
                        </div>

                        <div className="login-feature">
                            <span>✓</span>
                            <div>
                                <strong>Personal Health Records</strong>
                                <p>Keep your medical documents organized.</p>
                            </div>
                        </div>

                        <div className="login-feature">
                            <span>✓</span>
                            <div>
                                <strong>Access Control</strong>
                                <p>Manage access to your personal records.</p>
                            </div>
                        </div>

                    </div>
                </div>

                <div className="login-card">

                    <div className="login-card-heading">

                        <div className="login-card-icon">↗</div>

                        <h2>
                            {isRegistering
                                ? "Create your account"
                                : "Welcome back"}
                        </h2>

                        <p>
                            {isRegistering
                                ? "Register to get started with AI-MedVault."
                                : "Sign in to access your medical records."}
                        </p>

                    </div>

                    <form onSubmit={handleSubmit}>

                        {isRegistering && (
                            <div className="login-form-group">
                                <label htmlFor="name">Full Name</label>

                                <input
                                    id="name"
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="Enter your full name"
                                    autoComplete="name"
                                    required
                                />
                            </div>
                        )}

                        <div className="login-form-group">
                            <label htmlFor="email">Email Address</label>

                            <input
                                id="email"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="Enter your email"
                                autoComplete="email"
                                required
                            />
                        </div>

                        <div className="login-form-group">
                            <label htmlFor="password">Password</label>

                            <input
                                id="password"
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Enter your password"
                                autoComplete={
                                    isRegistering
                                        ? "new-password"
                                        : "current-password"
                                }
                                minLength={6}
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            className="login-submit-btn"
                            disabled={loading}
                        >
                            {loading
                                ? "Please wait..."
                                : isRegistering
                                    ? "Create Account"
                                    : "Sign In"}

                            {!loading && <span> →</span>}
                        </button>

                    </form>

                    {message && (
                        <div className={`login-message ${messageType}`}>
                            {message}
                        </div>
                    )}

                    <div className="login-register-switch">
                        {isRegistering
                            ? "Already have an account?"
                            : "Don't have an account?"}

                        <button
                            type="button"
                            onClick={switchMode}
                        >
                            {isRegistering ? "Sign In" : "Register"}
                        </button>
                    </div>

                    <div className="login-security">
                        <span>🔒</span>
                        Your session is protected with secure authentication.
                    </div>

                </div>

            </div>

            <footer className="login-footer">
                AI-MedVault · Secure Digital Healthcare Records
            </footer>

        </div>
    );
}

export default Login;