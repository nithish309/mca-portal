import { Link, useNavigate } from "react-router-dom";
import "./Sign.css";
import { useState, useEffect } from "react";

function Sign() {
  const navigate = useNavigate();
  const [message, setMessage] = useState("");
  const [type, setType] = useState("success");
  const [btndisable, setBtndisable] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [userOtp, setUserOtp] = useState("");
  const [timer, setTimer] = useState(0);
  const [timerActive, setTimerActive] = useState(false);

  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => setMessage(""), 2000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  useEffect(() => {
    let countdown;
    if (timerActive && timer > 0) {
      countdown = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    } else if (timer === 0 && otpSent) {
      setTimerActive(false);
      setMessage("OTP expired. Please resend OTP.");
      setType("error");
    }
    return () => clearInterval(countdown);
  }, [timerActive, timer, otpSent]);

  async function sendOtp(e) {
    if (e) e.preventDefault();
    if (btndisable) return;
    setBtndisable(true);

    const formData = e ? new FormData(e.target) : null;
    const email = formData ? formData.get("email") : document.querySelector('input[name="email"]').value;

    try {
      const otpRes = await fetch("https://portal-mca-sign-in-backend.onrender.com/api/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const otpData = otpRes.headers.get("content-type")?.includes("application/json")
        ? await otpRes.json()
        : {};

      if (!otpRes.ok) throw new Error(otpData.message || "OTP send failed");

      setOtpSent(true);
      setMessage("OTP sent to your email. Please verify.");
      setType("success");
      setUserOtp("");
      setTimer(60); // 60 seconds
      setTimerActive(true);
    } catch (err) {
      console.error(err);
      setMessage(err.message || "Something went wrong");
      setType("error");
    } finally {
      setBtndisable(false);
    }
  }

  async function verifyOtpAndSignup(e) {
    e.preventDefault();
    if (btndisable) return;
    setBtndisable(true);

    const formData = new FormData(e.target);
    const name = formData.get("name");
    const email = formData.get("email");
    const password = formData.get("password");

    try {
      const verifyRes = await fetch("https://portal-mca-sign-in-backend.onrender.com/api/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp: userOtp }),
      });

      const verifyData = verifyRes.headers.get("content-type")?.includes("application/json")
        ? await verifyRes.json()
        : {};

      if (!verifyRes.ok) throw new Error(verifyData.message || "Invalid OTP");

      const signupRes = await fetch("https://portal-mca-sign-in-backend.onrender.com/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      const signupData = signupRes.headers.get("content-type")?.includes("application/json")
        ? await signupRes.json()
        : {};

      if (signupRes.status === 409 || signupData.message?.toLowerCase().includes("already")) {
        setMessage("User already exists. Please login.");
        setType("error");
        e.target.reset();
        setOtpSent(false);
        setBtndisable(false);
        setUserOtp("");
        return;
      }

      if (!signupRes.ok) throw new Error(signupData.message || "Signup failed");

      setMessage("Sign Up Successful");
      setType("success");
      e.target.reset();
      setOtpSent(false);
      setUserOtp("");
      setTimer(0);
      setTimerActive(false);

      setTimeout(() => navigate("/"), 2000);
    } catch (err) {
      console.error(err);
      setMessage(err.message || "Something went wrong");
      setType("error");
    } finally {
      setBtndisable(false);
    }
  }

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-login">
      <div className="relative z-10 sign-form-section flex flex-col gap-4 w-full max-w-md bg-black/25 backdrop-blur-xs p-8 rounded-2xl shadow-lg sign-container">
        <h2 className="lg:text-3xl mb-4 text-white text-center text-xl md:text-2xl">
          Sign Up
        </h2>

        <form
          className="flex flex-col gap-7"
          autoComplete="on"
          onSubmit={otpSent && timerActive ? verifyOtpAndSignup : sendOtp}
        >
          {message && (
            <div
              role="alert"
              className={`alert ${type === "success" ? "alert-success" : "alert-error"}`}
            >
              {type === "success" ? (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-6 w-6 shrink-0 stroke-current"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M9 12l2 2 4-4"
                  />
                </svg>
              ) : (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-6 w-6 shrink-0 stroke-current"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              )}
              <span>{message}</span>
            </div>
          )}

          <input
            type="text"
            placeholder="Name"
            name="name"
            className="border border-gray-400 rounded p-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
            required
            autoComplete="name"
          />
          <input
            type="email"
            placeholder="Email"
            name="email"
            className="border border-gray-400 rounded p-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
            required
            autoComplete="email"
          />
          <input
            type="password"
            placeholder="Password"
            name="password"
            className="border border-gray-400 rounded p-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
            autoComplete="new-password"
            pattern="^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$"
            title="Password must be 8 characters, include uppercase, lowercase, a digit, and a special character."
            required
          />
          <input
            type="password"
            placeholder="Confirm Password"
            name="confirmPassword"
            className="border border-gray-400 rounded p-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
            required
            autoComplete="new-password"
          />

          {otpSent && (
            <>
              <input
                type="text"
                name="otp"
                placeholder="Enter OTP"
                value={userOtp}
                onChange={(e) => setUserOtp(e.target.value)}
                className="border border-gray-400 rounded p-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
                required
                disabled={!timerActive} // Disable input when time is over
              />
              <p className="text-sm text-yellow-300">
                {timerActive
                  ? `OTP expires in ${String(Math.floor(timer / 60)).padStart(2, "0")}:${String(timer % 60).padStart(2, "0")}`
                  : "OTP expired. Please resend OTP."}
              </p>
            </>
          )}

          <button
            type="submit"
            className="bg-blue-500 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded transition-all duration-200"
            disabled={btndisable}
          >
            {btndisable
              ? "Processing..."
              : otpSent
                ? timerActive
                  ? "Verify OTP"
                  : "Resend OTP"
                : "Sign Up"}
          </button>
        </form>

        <p className="mt-2 text-center text-white lg:text-xl">
          Already have an account?{" "}
          <Link to="/" className="mx-1 sign-link text-blue-400 hover:underline">
            Login
          </Link>
        </p>
      </div>  
    </div>
  );
}

export default Sign;
