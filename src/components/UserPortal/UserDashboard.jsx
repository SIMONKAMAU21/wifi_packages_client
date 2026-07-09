import React, { useState, useEffect } from "react";
import {
  Wifi,
  Clock,
  ArrowRightLeft,
  ShieldCheck,
  HelpCircle,
} from "lucide-react";

export default function UserDashboard({
  activeSubscription,
  packages,
  macAddress,
  ipAddress,
  onBuyClick,
  onRedeemVoucher,
  onCheckSubscription,
}) {
  const [voucherCode, setVoucherCode] = useState("");
  const [redeeming, setRedeeming] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Countdown states
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [totalSeconds, setTotalSeconds] = useState(0);

  useEffect(() => {
    if (activeSubscription?.active) {
      const sub = activeSubscription.subscription;
      setSecondsLeft(sub.remainingSeconds);

      // Calculate total duration in seconds
      const start = new Date(sub.startTime);
      const end = new Date(sub.endTime);
      const durationSec = Math.floor((end.getTime() - start.getTime()) / 1000);
      setTotalSeconds(durationSec || 3600);
    }
  }, [activeSubscription]);

  // Tick timer
  useEffect(() => {
    if (!activeSubscription?.active || secondsLeft <= 0) return;

    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          onCheckSubscription(); // reload state
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [activeSubscription, secondsLeft]);

  const handleVoucherSubmit = async (e) => {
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
        setSuccessMsg("Voucher redeemed successfully!");
        setVoucherCode("");
        // Reload parent connection status
        setTimeout(() => {
          onRedeemVoucher(data.credentials);
        }, 1500);
      } else {
        setErrorMsg(data.message || "Failed to redeem voucher");
      }
    } catch (err) {
      setErrorMsg("Failed to connect to the server.");
    } finally {
      setRedeeming(false);
    }
  };

  // Convert seconds to HH:MM:SS format
  const formatTime = (secs) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  // SVG Circumference calculations for countdown circle
  const radius = 90;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    totalSeconds > 0
      ? circumference - (secondsLeft / totalSeconds) * circumference
      : 0;

  return (
    <div style={{ maxWidth: "800px", margin: "0 auto", padding: "20px" }}>
      {/* Top Welcome banner */}
      <div
        className="glass-panel"
        style={{
          padding: "24px",
          marginBottom: "24px",
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "16px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
            textAlign: "left",
          }}
        >
          <div
            className="pulse-glow"
            style={{
              width: "48px",
              height: "48px",
              borderRadius: "50%",
              background: activeSubscription?.active
                ? "rgba(16, 185, 129, 0.15)"
                : "rgba(239, 68, 68, 0.15)",
              border: activeSubscription?.active
                ? "1px solid var(--success)"
                : "1px solid var(--danger)",
              display: "flex",
              alignItems: "center",
              justifyItems: "center",
              paddingLeft: "14px",
              color: activeSubscription?.active
                ? "var(--success)"
                : "var(--danger)",
            }}
          >
            <Wifi size={20} />
          </div>
          <div>
            <h2 style={{ fontSize: "22px" }}>
              {activeSubscription?.active ? "Connected" : "Access Restricted"}
            </h2>
            <p style={{ color: "var(--text-secondary)", fontSize: "14px" }}>
              IP: {ipAddress || "Unknown"} | MAC: {macAddress || "Unknown"}
            </p>
          </div>
        </div>

        {activeSubscription?.active ? (
          <span className="badge badge-success">Online</span>
        ) : (
          <span className="badge badge-danger">Offline</span>
        )}
      </div>

      {/* Main Grid: Timer on left, Redeem form on right */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: activeSubscription?.active
            ? "repeat(auto-fit, minmax(320px, 1fr))"
            : "1fr",
          gap: "24px",
          marginBottom: "32px",
        }}
      >
        {/* Timer Card */}
        {activeSubscription?.active && (
          <div
            className="glass-panel"
            style={{ padding: "32px", textAlign: "center" }}
          >
            <h3
              style={{
                fontSize: "18px",
                marginBottom: "24px",
                color: "var(--text-secondary)",
              }}
            >
              Remaining Internet Time
            </h3>

            <div className="timer-container">
              <svg className="timer-svg" width="220" height="220">
                <circle
                  className="timer-circle-bg"
                  cx="110"
                  cy="110"
                  r={radius}
                />
                <circle
                  className="timer-circle-progress"
                  cx="110"
                  cy="110"
                  r={radius}
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                />
              </svg>
              <div className="timer-content">
                <div className="timer-time">{formatTime(secondsLeft)}</div>
                <div className="timer-label">
                  {activeSubscription.subscription.packageName}
                </div>
              </div>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-around",
                borderTop: "1px solid var(--border-light)",
                paddingTop: "16px",
              }}
            >
              <div>
                <span
                  style={{
                    display: "block",
                    fontSize: "12px",
                    color: "var(--text-secondary)",
                  }}
                >
                  Speed Limit
                </span>
                <span style={{ fontSize: "15px", fontWeight: "700" }}>
                  {activeSubscription.subscription.bandwidthLimitMbps > 0
                    ? `${activeSubscription.subscription.bandwidthLimitMbps} Mbps`
                    : "Unlimited"}
                </span>
              </div>
              <div style={{ borderLeft: "1px solid var(--border-light)" }} />
              <div>
                <span
                  style={{
                    display: "block",
                    fontSize: "12px",
                    color: "var(--text-secondary)",
                  }}
                >
                  Data Volume
                </span>
                <span style={{ fontSize: "15px", fontWeight: "700" }}>
                  {activeSubscription.subscription.dataLimitMB > 0
                    ? `${activeSubscription.subscription.dataLimitMB} MB`
                    : "Unlimited"}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Voucher Redemption Form */}
        <div
          className="glass-panel"
          style={{
            padding: "32px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
          }}
        >
          <h3
            style={{ fontSize: "18px", marginBottom: "8px", textAlign: "left" }}
          >
            Redeem WiFi Voucher
          </h3>
          <p
            style={{
              color: "var(--text-secondary)",
              fontSize: "14px",
              marginBottom: "20px",
              textAlign: "left",
            }}
          >
            Already bought a prepaid scratch card or code? Input it below to
            activate instant access.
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
                textAlign: "left",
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
                textAlign: "left",
              }}
            >
              {successMsg}
            </div>
          )}

          <form
            onSubmit={handleVoucherSubmit}
            style={{ display: "flex", flexDirection: "column", gap: "16px" }}
          >
            <div className="input-group" style={{ marginBottom: "0" }}>
              <input
                type="text"
                className="input-control"
                placeholder="e.g. WIFI-AAAA-BBBB"
                value={voucherCode}
                onChange={(e) => setVoucherCode(e.target.value)}
                style={{ textTransform: "uppercase" }}
                disabled={redeeming}
              />
            </div>
            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: "100%" }}
              disabled={redeeming || !voucherCode.trim()}
            >
              {redeeming ? <div className="spinner" /> : "Redeem Voucher"}
            </button>
          </form>
        </div>
      </div>

      {/* Available Packages */}
      <h3 style={{ fontSize: "20px", marginBottom: "16px", textAlign: "left" }}>
        Purchase Another Package
      </h3>

      {packages.length === 0 ? (
        <div
          className="glass-panel"
          style={{
            padding: "32px",
            textAlign: "center",
            color: "var(--text-secondary)",
          }}
        >
          No internet packages are currently available. Please contact
          administrator.
        </div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "20px",
          }}
        >
          {packages.map((pkg) => (
            <div
              key={pkg._id}
              className="glass-panel-interactive"
              style={{
                padding: "24px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                height: "100%",
              }}
            >
              <div>
                <h4 style={{ fontSize: "18px", marginBottom: "8px" }}>
                  {pkg.name}
                </h4>
                <p
                  style={{
                    fontSize: "28px",
                    fontWeight: "800",
                    color: "#fff",
                    marginBottom: "12px",
                    fontFamily: "var(--font-heading)",
                  }}
                >
                  KES {pkg.price}
                </p>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "6px",
                    fontSize: "13px",
                    color: "var(--text-secondary)",
                    marginBottom: "20px",
                  }}
                >
                  <span>
                    ⏱ Validity:{" "}
                    {pkg.durationMinutes >= 1440
                      ? `${pkg.durationMinutes / 1440} Day(s)`
                      : `${pkg.durationMinutes / 60} Hour(s)`}
                  </span>
                  <span>
                    ⚡ Speed limit:{" "}
                    {pkg.bandwidthLimitMbps > 0
                      ? `${pkg.bandwidthLimitMbps} Mbps`
                      : "Unlimited"}
                  </span>
                  <span>
                    📦 Data quota:{" "}
                    {pkg.dataLimitMB > 0
                      ? `${pkg.dataLimitMB} MB`
                      : "Unlimited"}
                  </span>
                </div>
              </div>
              <button
                onClick={() => onBuyClick(pkg)}
                className="btn btn-secondary"
                style={{ width: "100%", padding: "10px" }}
              >
                Select Package
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
