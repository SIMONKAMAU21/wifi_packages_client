import React, { useState } from "react";
import { X, Smartphone, ShieldCheck } from "lucide-react";

export default function PaymentModal({
  isOpen,
  onClose,
  selectedPackage,
  macAddress,
  ipAddress,
}) {
  const [phone, setPhone] = useState("");
  // const [email, setEmail] = useState("");
  const [step, setStep] = useState("input"); // input, redirecting, error
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  if (!isOpen || !selectedPackage) return null;

  const handlePay = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    // if (!email || !email.includes("@")) {
    //   setErrorMsg(
    //     "Please enter a valid email — Paystack sends your receipt here.",
    //   );
    //   return;
    // }

    setLoading(true);
    setStep("redirecting");

    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_VITE_BASE_URL}/payments/checkout`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            packageId: selectedPackage._id,
            phone,
            // email,
            macAddress,
            ipAddress,
          }),
        },
      );

      const data = await response.json();

      if (response.ok && data.success && data.authorization_url) {
        // Persist context so the callback page can pick things up after Paystack redirects back
        sessionStorage.setItem("pendingPaymentReference", data.reference);
        sessionStorage.setItem("gatewayUrl", window.__gatewayUrl || "");
        sessionStorage.setItem("linkorig", window.__linkorig || "");

        // Send the user to Paystack's hosted payment page
        window.location.href = data.authorization_url;
      } else {
        setErrorMsg(data.message || "Payment initialization failed");
        setStep("error");
        setLoading(false);
      }
    } catch (err) {
      setErrorMsg("Server connection failed. Make sure server is running.");
      setStep("error");
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content glass-panel">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "20px",
          }}
        >
          <div>
            <h3 style={{ fontSize: "20px" }}>Secure Checkout</h3>
            <p style={{ fontSize: "14px", color: "var(--text-secondary)" }}>
              Activate: {selectedPackage.name} - KES {selectedPackage.price}
            </p>
          </div>
          {step !== "redirecting" && (
            <button
              onClick={onClose}
              style={{
                background: "none",
                border: "none",
                color: "var(--text-secondary)",
                cursor: "pointer",
              }}
            >
              <X size={20} />
            </button>
          )}
        </div>

        {step === "input" && (
          <form onSubmit={handlePay}>
            {errorMsg && (
              <div
                style={{
                  padding: "12px",
                  background: "rgba(239, 68, 68, 0.15)",
                  border: "1px solid rgba(239, 68, 68, 0.25)",
                  borderRadius: "var(--radius-md)",
                  color: "var(--danger)",
                  fontSize: "14px",
                  marginBottom: "16px",
                  textAlign: "left",
                }}
              >
                {errorMsg}
              </div>
            )}

            {/* <div className="input-group">
              <label className="input-label">Email Address</label>
              <input
                type="email"
                className="input-control"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
              />
              <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>
                Paystack sends your payment receipt here.
              </span>
            </div> */}

            <div className="input-group">
              <label className="input-label">Phone Number (optional)</label>
              <input
                type="tel"
                className="input-control"
                placeholder="e.g. 0712345678"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                disabled={loading}
              />
            </div>

            <p
              style={{
                fontSize: "13px",
                color: "var(--text-secondary)",
                marginBottom: "16px",
                display: "flex",
                alignItems: "center",
                gap: "6px",
              }}
            >
              <Smartphone size={14} /> You'll choose M-Pesa or card on the next
              secure page.
            </p>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: "100%" }}
              disabled={loading}
            >
              {loading ? (
                <div className="spinner" />
              ) : (
                `Continue to Pay KES ${selectedPackage.price}`
              )}
            </button>
          </form>
        )}

        {step === "redirecting" && (
          <div style={{ textAlign: "center", padding: "20px 0" }}>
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
              Redirecting to Paystack…
            </h4>
            <p style={{ color: "var(--text-secondary)", fontSize: "14px" }}>
              You'll be taken to a secure payment page to complete checkout.
            </p>
          </div>
        )}

        {step === "error" && (
          <div style={{ textAlign: "center", padding: "20px 0" }}>
            <h4
              style={{
                fontSize: "18px",
                color: "var(--danger)",
                marginBottom: "8px",
              }}
            >
              Could Not Start Payment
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
              onClick={() => setStep("input")}
              className="btn btn-secondary"
              style={{ width: "100%" }}
            >
              Try Again
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
