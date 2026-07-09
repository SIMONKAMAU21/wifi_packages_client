import React, { useState } from "react";
import { Wifi, ShieldCheck, Ticket, KeyRound } from "lucide-react";

export default function LandingPage({
  packages,
  macAddress,
  ipAddress,
  onBuyClick,
  onRedeemVoucher,
}) {
  const [voucherCode, setVoucherCode] = useState("");
  const [redeeming, setRedeeming] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const handleVoucherRedeem = async (e) => {
    e.preventDefault();
    if (!voucherCode.trim()) return;

    setRedeeming(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const response = await fetch(
        `${import.meta.env.VITE_BASE_URL}/payments/redeem-voucher`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            code: voucherCode.trim(),
            macAddress,
            ipAddress,
          }),
        },
      );

      const data = await response.json();

      if (response.ok && data.success) {
        setSuccessMsg("Access Granted! Connecting...");
        setVoucherCode("");
        setTimeout(() => {
          onRedeemVoucher(data.credentials);
        }, 1500);
      } else {
        setErrorMsg(data.message || "Invalid voucher code. Please try again.");
      }
    } catch (err) {
      setErrorMsg("Failed to connect to authentication server.");
    } finally {
      setRedeeming(false);
    }
  };

  return (
    <div style={{ maxWidth: "800px", margin: "0 auto", padding: "40px 20px" }}>
      {/* Brand Header */}
      <div style={{ textAlign: "center", marginBottom: "40px" }}>
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            width: "72px",
            height: "72px",
            borderRadius: "50%",
            background:
              "linear-gradient(135deg, var(--accent-primary) 0%, var(--accent-secondary) 100%)",
            color: "#fff",
            marginBottom: "16px",
            boxShadow: "var(--shadow-glow)",
          }}
        >
          <Wifi size={36} />
        </div>
        <h1
          style={{ fontSize: "36px", fontWeight: "800", marginBottom: "8px" }}
          className="gradient-text"
        >
          High-Speed WiFi Portal
        </h1>
        <p
          style={{
            color: "var(--text-secondary)",
            fontSize: "16px",
            maxWidth: "480px",
            margin: "0 auto",
          }}
        >
          Select an internet plan or enter your prepaid voucher code below to
          gain instant secure internet access.
        </p>
      </div>

      {/* Device info badge */}
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          gap: "12px",
          marginBottom: "32px",
          flexWrap: "wrap",
        }}
      >
        <span className="badge badge-info">
          IP: {ipAddress || "Detecting..."}
        </span>
        <span className="badge badge-info">
          MAC: {macAddress || "Detecting..."}
        </span>
      </div>

      {/* Main Split: Voucher card vs Packages welcome card */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
          gap: "24px",
          marginBottom: "40px",
        }}
      >
        {/* Voucher card */}
        <div
          className="glass-panel"
          style={{
            padding: "32px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            textAlign: "left",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              marginBottom: "16px",
            }}
          >
            <div
              style={{
                padding: "8px",
                background: "rgba(6, 182, 212, 0.12)",
                color: "var(--accent-secondary)",
                borderRadius: "var(--radius-md)",
              }}
            >
              <Ticket size={24} />
            </div>
            <h3 style={{ fontSize: "20px" }}>Prepaid Voucher</h3>
          </div>

          <p
            style={{
              color: "var(--text-secondary)",
              fontSize: "14px",
              marginBottom: "20px",
            }}
          >
            Have a voucher or scratch card? Enter the code below to validate and
            connect instantly.
          </p>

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
              }}
            >
              {errorMsg}
            </div>
          )}

          {successMsg && (
            <div
              style={{
                padding: "12px",
                background: "rgba(16, 185, 129, 0.15)",
                border: "1px solid rgba(16, 185, 129, 0.25)",
                borderRadius: "var(--radius-md)",
                color: "var(--success)",
                fontSize: "14px",
                marginBottom: "16px",
              }}
            >
              {successMsg}
            </div>
          )}

          <form
            onSubmit={handleVoucherRedeem}
            style={{ display: "flex", flexDirection: "column", gap: "16px" }}
          >
            <input
              type="text"
              className="input-control"
              placeholder="e.g. WIFI-XXXX-XXXX"
              value={voucherCode}
              onChange={(e) => setVoucherCode(e.target.value)}
              style={{ textTransform: "uppercase" }}
              disabled={redeeming}
            />
            <button
              type="submit"
              className="btn btn-accent"
              style={{ width: "100%" }}
              disabled={redeeming || !voucherCode.trim()}
            >
              {redeeming ? <div className="spinner" /> : "Verify & Connect"}
            </button>
          </form>
        </div>

        {/* Buy instructions */}
        <div
          className="glass-panel"
          style={{
            padding: "32px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            textAlign: "left",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              marginBottom: "16px",
            }}
          >
            <div
              style={{
                padding: "8px",
                background: "rgba(139, 92, 246, 0.12)",
                color: "var(--accent-primary)",
                borderRadius: "var(--radius-md)",
              }}
            >
              <KeyRound size={24} />
            </div>
            <h3 style={{ fontSize: "20px" }}>No Voucher?</h3>
          </div>
          <p
            style={{
              color: "var(--text-secondary)",
              fontSize: "14px",
              marginBottom: "20px",
              lineHeight: "1.5",
            }}
          >
            Select any plan from the right, choose your preferred payment method
            (M-Pesa or Card), and get online in seconds. Our system will
            generate dynamic credentials for you automatically.
          </p>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              color: "var(--text-secondary)",
              fontSize: "13px",
            }}
          >
            <ShieldCheck size={16} style={{ color: "var(--success)" }} /> Secure
            SSL Payments
          </div>
        </div>
      </div>

      {/* Packages Selection */}
      <h3 style={{ fontSize: "22px", marginBottom: "20px", textAlign: "left" }}>
        Choose a WiFi Internet Package
      </h3>

      {packages.length === 0 ? (
        <div
          className="glass-panel"
          style={{
            padding: "40px",
            textAlign: "center",
            color: "var(--text-secondary)",
          }}
        >
          Loading available internet plans...
        </div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
            gap: "24px",
          }}
        >
          {packages.map((pkg) => (
            <div
              key={pkg._id}
              className="glass-panel-interactive"
              style={{
                padding: "28px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                height: "100%",
              }}
            >
              <div>
                <h4 style={{ fontSize: "19px", marginBottom: "6px" }}>
                  {pkg.name}
                </h4>
                <p
                  style={{
                    fontSize: "32px",
                    fontWeight: "800",
                    color: "#fff",
                    marginBottom: "16px",
                    fontFamily: "var(--font-heading)",
                  }}
                >
                  KES {pkg.price}
                </p>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "8px",
                    fontSize: "13px",
                    color: "var(--text-secondary)",
                    marginBottom: "24px",
                    borderTop: "1px solid var(--border-light)",
                    paddingTop: "16px",
                  }}
                >
                  <span
                    style={{ display: "flex", justifyContent: "space-between" }}
                  >
                    <span>Validity:</span>
                    <span style={{ color: "#fff", fontWeight: "600" }}>
                      {pkg.durationMinutes >= 1440
                        ? `${pkg.durationMinutes / 1440} Day(s)`
                        : `${pkg.durationMinutes / 60} Hour(s)`}
                    </span>
                  </span>
                  <span
                    style={{ display: "flex", justifyContent: "space-between" }}
                  >
                    <span>Speed:</span>
                    <span style={{ color: "#fff", fontWeight: "600" }}>
                      {pkg.bandwidthLimitMbps > 0
                        ? `${pkg.bandwidthLimitMbps} Mbps`
                        : "Unlimited"}
                    </span>
                  </span>
                  <span
                    style={{ display: "flex", justifyContent: "space-between" }}
                  >
                    <span>Volume:</span>
                    <span style={{ color: "#fff", fontWeight: "600" }}>
                      {pkg.dataLimitMB > 0
                        ? `${pkg.dataLimitMB} MB`
                        : "Unlimited"}
                    </span>
                  </span>
                </div>
              </div>
              <button
                onClick={() => onBuyClick(pkg)}
                className="btn btn-primary"
                style={{ width: "100%" }}
              >
                Buy Now
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
