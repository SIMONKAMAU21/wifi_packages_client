import React, { useState, useEffect } from "react";
import { ShieldCheck, Wifi } from "lucide-react";

export default function PaymentCallback({ gatewayUrl, linkorig }) {
  const [status, setStatus] = useState("verifying"); // verifying, success, error
  const [errorMsg, setErrorMsg] = useState("");
  const [credentials, setCredentials] = useState(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const reference =
      params.get("reference") ||
      params.get("trxref") ||
      sessionStorage.getItem("pendingPaymentReference");

    if (!reference) {
      setStatus("error");
      setErrorMsg("No payment reference found.");
      return;
    }

    fetch(`${import.meta.env.VITE_BASE_URL}/payments/verify/${reference}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setCredentials(data.credentials);
          setStatus("success");
          sessionStorage.removeItem("pendingPaymentReference");
        } else {
          setErrorMsg(data.message || "Payment could not be verified");
          setStatus("error");
        }
      })
      .catch(() => {
        setErrorMsg("Could not reach the server to verify payment.");
        setStatus("error");
      });
  }, []);

  const handleAutoConnect = () => {
    if (!credentials) return;

    const activeGateway =
      gatewayUrl ||
      sessionStorage.getItem("gatewayUrl") ||
      "http://192.168.88.1/login";
    const activeDst =
      linkorig ||
      sessionStorage.getItem("linkorig") ||
      "https://www.google.com";

    const form = document.createElement("form");
    form.method = "POST";
    form.action = activeGateway;
    form.style.display = "none";

    const usernameInput = document.createElement("input");
    usernameInput.type = "hidden";
    usernameInput.name = "username";
    usernameInput.value = credentials.username;
    form.appendChild(usernameInput);

    const passwordInput = document.createElement("input");
    passwordInput.type = "hidden";
    passwordInput.name = "password";
    passwordInput.value = credentials.password;
    form.appendChild(passwordInput);

    const dstInput = document.createElement("input");
    dstInput.type = "hidden";
    dstInput.name = "dst";
    dstInput.value = activeDst;
    form.appendChild(dstInput);

    document.body.appendChild(form);
    form.submit();
  };

  return (
    <div style={{ maxWidth: "480px", margin: "80px auto", padding: "20px" }}>
      <div
        className="glass-panel"
        style={{ padding: "32px", textAlign: "center" }}
      >
        {status === "verifying" && (
          <>
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                marginBottom: "20px",
              }}
            >
              <div
                className="spinner spinner-lg"
                style={{ color: "var(--accent-primary)" }}
              />
            </div>
            <h4 style={{ fontSize: "18px", marginBottom: "8px" }}>
              Verifying Payment…
            </h4>
            <p style={{ color: "var(--text-secondary)", fontSize: "14px" }}>
              Please wait while we confirm your transaction.
            </p>
          </>
        )}

        {status === "success" && (
          <>
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                color: "var(--success)",
                marginBottom: "16px",
              }}
            >
              <ShieldCheck
                size={64}
                className="pulse-glow"
                style={{ borderRadius: "50%" }}
              />
            </div>
            <h4
              style={{
                fontSize: "20px",
                marginBottom: "8px",
                color: "var(--success)",
              }}
            >
              Payment Successful!
            </h4>
            <p
              style={{
                color: "var(--text-secondary)",
                fontSize: "14px",
                marginBottom: "20px",
              }}
            >
              Your internet plan is now active.
            </p>

            {credentials && (
              <div
                style={{
                  background: "rgba(255,255,255,0.04)",
                  border: "1px solid var(--border-light)",
                  borderRadius: "var(--radius-md)",
                  padding: "16px",
                  marginBottom: "24px",
                  textAlign: "left",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginBottom: "8px",
                  }}
                >
                  <span
                    style={{ fontSize: "13px", color: "var(--text-secondary)" }}
                  >
                    WiFi Username:
                  </span>
                  <span
                    style={{
                      fontSize: "14px",
                      fontWeight: "700",
                      color: "#fff",
                    }}
                  >
                    {credentials.username}
                  </span>
                </div>
                <div
                  style={{ display: "flex", justifyContent: "space-between" }}
                >
                  <span
                    style={{ fontSize: "13px", color: "var(--text-secondary)" }}
                  >
                    WiFi Password:
                  </span>
                  <span
                    style={{
                      fontSize: "14px",
                      fontWeight: "700",
                      color: "#fff",
                    }}
                  >
                    {credentials.password}
                  </span>
                </div>
              </div>
            )}

            <button
              onClick={handleAutoConnect}
              className="btn btn-accent"
              style={{ width: "100%" }}
            >
              <Wifi size={18} /> Connect to Internet
            </button>
          </>
        )}

        {status === "error" && (
          <>
            <h4
              style={{
                fontSize: "18px",
                color: "var(--danger)",
                marginBottom: "8px",
              }}
            >
              Payment Verification Failed
            </h4>
            <p
              style={{
                color: "var(--text-secondary)",
                fontSize: "14px",
                marginBottom: "24px",
              }}
            >
              {errorMsg}
            </p>
            <button
              onClick={() => (window.location.href = "/")}
              className="btn btn-secondary"
              style={{ width: "100%" }}
            >
              Back to Portal
            </button>
          </>
        )}
      </div>
    </div>
  );
}
