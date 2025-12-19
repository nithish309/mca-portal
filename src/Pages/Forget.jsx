import React, { useState, useEffect } from "react";
import axios from "axios";
import "./Forget.css";
import { useNavigate } from "react-router-dom";

function ForgetPassword() {
    const [email, setEmail] = useState("");
    const [otp, setOtp] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [message, setMessage] = useState("");
    const [showOtpBox, setShowOtpBox] = useState(false);
    const [showPasswordBox, setShowPasswordBox] = useState(false);
    const [loading, setLoading] = useState(false);
    const [timer, setTimer] = useState(0);
    const navigate = useNavigate();

    useEffect(() => {
        let interval = null;
        if (showOtpBox && timer > 0) {
            interval = setInterval(() => {
                setTimer((prev) => prev - 1);
            }, 1000);
        } else if (timer === 0) {
            clearInterval(interval);
            setShowOtpBox(false);
        }
        return () => clearInterval(interval);
    }, [showOtpBox, timer]);

    useEffect(() => {
        if (message) {
            const timer = setTimeout(() => setMessage(""), 2000);
            return () => clearTimeout(timer);
        }
    }, [message]);

    const handleSendOtp = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage("");

        try {
            const checkRes = await axios.post("https://portal-mca-sign-in-backend.onrender.com/api/forget-password/check", { email });
            if (checkRes.status === 200) {
                const otpRes = await axios.post("https://portal-mca-sign-in-backend.onrender.com/api/send-otp", { email });
                setMessage(otpRes.data.message);
                setShowOtpBox(true);
                setTimer(60);
            }
        } catch (err) {
            setMessage(err.response?.data?.message || "Error sending OTP");
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOtp = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage("");

        try {
            const res = await axios.post("https://portal-mca-sign-in-backend.onrender.com/api/verify-otp", { email, otp });
            if (res.status === 200) {
                setMessage("OTP verified successfully!");
                setShowPasswordBox(true);
                setShowOtpBox(false);
            }
        } catch (err) {
            setMessage(err.response?.data?.message || "Invalid OTP");
        } finally {
            setLoading(false);
        }
    };

    const handleUpdatePassword = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage("");

        if (newPassword !== confirmPassword) {
            setMessage("Passwords do not match");
            setLoading(false);
            return;
        }

        try {
            const res = await axios.post("https://portal-mca-sign-in-backend.onrender.com/api/forget-password/update", {
                email,
                newPassword,
                confirmPassword,
            });
            setMessage(res.data.message);
            setEmail("");
            setOtp("");
            setNewPassword("");
            setConfirmPassword("");
            setShowOtpBox(false);
            setShowPasswordBox(false);
            setTimer(0);
            setTimeout(() => {
                navigate("/")
            }, 2000
            );

        } catch (err) {
            setMessage(err.response?.data?.message || "Error updating password");
        } finally {
            setLoading(false);

        }
    };

    const formatTimer = (seconds) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    };

    return (
        <div className="forget-wrapper">
            <div className="forget-container">
                {message && <h2 style={{ marginTop: "20px", color: "red" }} className="font-bold">{message}</h2>}

                <h2 className="text-2xl font-bold">Forget Password</h2>
                <h3 className="text-blue-600">The entered email which was already registered</h3>

                <form onSubmit={handleSendOtp} autoComplete="on">
                    <input
                        name="email"
                        type="email"
                        value={email}
                        placeholder="Enter your email"
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        disabled={showOtpBox || showPasswordBox}
                        autoComplete="email"
                    />
                    {!showOtpBox && !showPasswordBox && (
                        <button type="submit" disabled={loading}>
                            {loading ? "Sending OTP..." : "Send OTP"}
                        </button>
                    )}
                </form>

                {showOtpBox && (
                    <form onSubmit={handleVerifyOtp}>
                        <input
                            name="otp"
                            type="text"
                            value={otp}
                            placeholder="Enter OTP"
                            onChange={(e) => setOtp(e.target.value)}
                            autoComplete="one-time-code"
                            required
                        />
                        <p style={{ marginTop: "5px", color: "red" }}>OTP expires in {formatTimer(timer)}</p>
                        <button type="submit" disabled={loading}>
                            {loading ? "Verifying..." : "Verify OTP"}
                        </button>
                    </form>
                )}

                {showPasswordBox && (
                    <form onSubmit={handleUpdatePassword}>
                        <input
                            name="password"
                            type="password"
                            value={newPassword}
                            placeholder="Enter new password"
                            onChange={(e) => setNewPassword(e.target.value)}
                            autoComplete="new-password"
                            pattern="^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$"
                            title="Password must be 8 characters, include uppercase, lowercase, a digit, and a special character."
                            required
                        />
                        <input
                            name="confirmPassword"
                            type="password"
                            value={confirmPassword}
                            placeholder="Confirm password"
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            autoComplete="new-password"
                            required
                        />
                        <button type="submit" disabled={loading}>
                            {loading ? "Updating..." : "Update Password"}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
};

export default ForgetPassword;
