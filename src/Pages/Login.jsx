import { Link, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import "./Login.css";
import logImg from "/aboutkec.jpg"

function Login() {
    const navigate = useNavigate();
    const [message, setMessage] = useState("");
    const [type, setType] = useState("success");
    const [role, setRole] = useState("");

    function loginDetails(e) {
        e.preventDefault();

        const formData = new FormData(e.target);
        const email = formData.get("email");
        const password = formData.get("password");

        let roles=null;
        try {
            fetch("https://portal-mca-sign-in-backend.onrender.com/api/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password }),
            }).then(async (res) => {
                const data = res.headers.get("content-type")?.includes("application/json")
                    ? await res.json()
                    : {};
                if (res.ok) {
                    roles=data.role
                    setRole(data.role);

                    setMessage(data.message);
                    // console.log(data);
                    localStorage.setItem("token", data.token);
                    localStorage.setItem("email", data.email);
                    setType("success");
                    setTimeout(() => {
                        if (roles === "admin") {
                            navigate("/Admindashboard");
                        } else if (roles === "club-coordinator") {
                            navigate("/Coordinatordashboard");
                        }
                        else {
                            navigate("/home");
                        }
                    }, 2000);
                } else {
                    setMessage(data.message);
                    setType("error");
                }
            });
        } catch (err) {
            setMessage("Login failed");
            setType("error");
        }
        e.target.reset();
    }
    useEffect(() => {
        if (message) {
            setTimeout(() => {
                setMessage("");
            }, 2000);
        }
    }, [message]);

    return (
        <div className="relative min-h-screen flex items-center justify-center overflow-hidden">
            <img src={logImg} alt="" className="absolute w-full h-full object-cover" />
            <form className="login-form" onSubmit={loginDetails} autoComplete="on">
                {/* {alert} */}
                {message && (
                    <div role="alert" className={`alert ${type === 'success' ? 'alert-success' : 'alert-error'}`}>
                        {type === 'success' ? (
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 shrink-0 stroke-current" fill="none" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4" />
                            </svg>
                        ) : (
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 shrink-0 stroke-current" fill="none" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        )}
                        <span>{role + " "+message}</span>
                    </div>
                )}

                <h2 className="lg:text-3xl text-xl mb-4 text-center text-white login-title ">Log In</h2>
                <input type="email" placeholder="Email" name="email" required autoComplete="email" />
                <input type="password" placeholder="Password" name="password" required autoComplete="current-password" />

                <div className="forgot-container">
                    <Link to="/forgot" className="forgot-link">Forgot Password?</Link>
                </div>

                <button type="submit">Login</button>

                <p className="text-white text-center lg:text-xl ">
                    If you don't have an account <Link to="/sign" className="login-link mx-1">Sign up ?</Link>
                </p>
            </form>


        </div>
    );
}

export default Login;
