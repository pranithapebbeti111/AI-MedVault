import { useState } from "react";
import Login from "./components/Login";
import RecordUpload from "./components/RecordUpload";

function App() {
    const [isLoggedIn, setIsLoggedIn] = useState(
        Boolean(localStorage.getItem("token"))
    );

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setIsLoggedIn(false);
    };

    return (
        <div>
            {isLoggedIn ? (
                <>
                    <h2>Welcome to AI-MedVault</h2>
                    <button onClick={handleLogout}>Logout</button>
                    <RecordUpload />
                </>
            ) : (
                <Login onLogin={() => setIsLoggedIn(true)} />
            )}
        </div>
    );
}

export default App;