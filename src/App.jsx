import React, { useState, useEffect } from "react";
import { Wifi, ShieldAlert, LogIn, Lock, User } from "lucide-react";

import LandingPage from "./components/UserPortal/LandingPage";
import UserDashboard from "./components/UserPortal/UserDashboard";
import PaymentModal from "./components/UserPortal/PaymentModal";
import AdminDashboard from "./components/Admin/AdminDashboard";

function App() {
  // 1. Router State (Detect `/admin` path or query `?admin=true`)
  const [isAdminRoute, setIsAdminRoute] = useState(
    window.location.pathname === "/admin" ||
      new URLSearchParams(window.location.search).get("admin") === "true",
  );

  // 2. Extract Hotspot parameters (MAC, IP, Gateway login, Original Link)
  const [macAddress, setMacAddress] = useState("");
  const [ipAddress, setIpAddress] = useState("");
  const [gatewayUrl, setGatewayUrl] = useState("");
  const [linkorig, setLinkorig] = useState("");

  // 3. User Portal States
  const [packages, setPackages] = useState([]);
  const [activeSubscription, setActiveSubscription] = useState(null);
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);

  // 4. Admin States
  const [adminUser, setAdminUser] = useState(() => {
    const saved = localStorage.getItem("adminUser");
    return saved ? JSON.parse(saved) : null;
  });
  const [adminUsername, setAdminUsername] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [adminLoginError, setAdminLoginError] = useState("");
  const [adminLoading, setAdminLoading] = useState(false);

  // 5. Setup Hotspot Query variables on mount
  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);

    // Read parameters from URL (MikroTik redirects them here)
    const urlMac = searchParams.get("mac") || "";
    const urlIp = searchParams.get("ip") || "";
    const urlGateway =
      searchParams.get("gateway") || searchParams.get("link-login-only") || "";
    const urlLinkOrig =
      searchParams.get("linkorig") || searchParams.get("link-orig") || "";

    setMacAddress(urlMac);
    setIpAddress(urlIp);
    setGatewayUrl(urlGateway);
    setLinkorig(urlLinkOrig);

    // Fallbacks if not provided (allows local developer testing)
    if (!urlMac) setMacAddress("70:8F:7C:12:34:56");
    if (!urlIp) setIpAddress("192.168.88.254");
    if (!urlGateway) setGatewayUrl("http://192.168.88.1/login");
    if (!urlLinkOrig) setLinkorig("https://www.google.com");

    // Listen to history popstate to handle path routing changes
    const handleLocationChange = () => {
      setIsAdminRoute(
        window.location.pathname === "/admin" ||
          new URLSearchParams(window.location.search).get("admin") === "true",
      );
    };

    window.addEventListener("popstate", handleLocationChange);
    return () => window.removeEventListener("popstate", handleLocationChange);
  }, []);

  // 6. Check Active Subscription & Load packages
  const checkActiveSubscription = async () => {
    const activeMac = macAddress || "70:8F:7C:12:34:56";
    try {
      const response = await fetch(
        `${import.meta.env.VITE_BASE_URL / subscriptions / active}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ macAddress: activeMac }),
        },
      );
      const data = await response.json();
      if (response.ok) {
        setActiveSubscription(data);
      }
    } catch (err) {
      console.warn("Could not check subscription status: Server is offline");
    }
  };

  const fetchPackages = async () => {
    try {
      const response = await fetch(
        `${import.meta.env.VITE_BASE_URL / packages}`,
      );
      const data = await response.json();
      if (response.ok) {
        setPackages(data);
      }
    } catch (err) {
      console.warn("Could not load packages: Server is offline");
    }
  };

  useEffect(() => {
    if (!isAdminRoute && macAddress) {
      checkActiveSubscription();
      fetchPackages();
    }
  }, [isAdminRoute, macAddress]);

  // 7. Handle Admin Login
  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setAdminLoginError("");
    setAdminLoading(true);

    try {
      const response = await fetch(
        `${import.meta.env.VITE_BASE_URL}/auth/login`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            username: adminUsername,
            password: adminPassword,
          }),
        },
      );
      const data = await response.json();

      if (response.ok) {
        if (data.role !== "admin") {
          setAdminLoginError("Access denied: You are not an administrator.");
          setAdminLoading(false);
          return;
        }
        localStorage.setItem("adminUser", JSON.stringify(data));
        setAdminUser(data);
      } else {
        setAdminLoginError(data.message || "Invalid admin credentials");
      }
    } catch (err) {
      setAdminLoginError(
        "Connection failed. Make sure Express server is running.",
      );
    } finally {
      setAdminLoading(false);
    }
  };

  const handleAdminLogout = () => {
    localStorage.removeItem("adminUser");
    setAdminUser(null);
    setAdminUsername("");
    setAdminPassword("");
  };

  // 8. Handle successful payments / voucher redemption
  const handleSuccessAuthentication = (credentials) => {
    setIsPaymentOpen(false);
    // Reload state after activation
    checkActiveSubscription();
  };

  // Render Admin View
  if (isAdminRoute) {
    if (!adminUser) {
      return (
        <div
          style={{
            display: "flex",
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            minHeight: "100vh",
            padding: "20px",
          }}
        >
          <div
            className="glass-panel"
            style={{ width: "100%", maxWidth: "420px", padding: "32px" }}
          >
            {/* Header */}
            <div style={{ textAlign: "center", marginBottom: "32px" }}>
              <div
                style={{
                  display: "inline-flex",
                  padding: "12px",
                  background: "rgba(139, 92, 246, 0.15)",
                  borderRadius: "50%",
                  color: "var(--accent-primary)",
                  marginBottom: "16px",
                  border: "1px solid rgba(139, 92, 246, 0.25)",
                }}
              >
                <Wifi size={32} />
              </div>
              <h2
                style={{ fontSize: "24px", fontWeight: "800", color: "#fff" }}
              >
                Admin Control Center
              </h2>
              <p
                style={{
                  fontSize: "14px",
                  color: "var(--text-secondary)",
                  marginTop: "4px",
                }}
              >
                WiFi Billing & Portal Admin login.
              </p>
            </div>

            {adminLoginError && (
              <div
                style={{
                  padding: "12px",
                  background: "rgba(239, 68, 68, 0.15)",
                  border: "1px solid rgba(239, 68, 68, 0.25)",
                  borderRadius: "var(--radius-md)",
                  color: "var(--danger)",
                  fontSize: "14px",
                  marginBottom: "20px",
                  textAlign: "left",
                }}
              >
                {adminLoginError}
              </div>
            )}

            {/* Login Form */}
            <form
              onSubmit={handleAdminLogin}
              style={{ display: "flex", flexDirection: "column", gap: "20px" }}
            >
              <div className="input-group" style={{ marginBottom: 0 }}>
                <label className="input-label">Admin Username</label>
                <div style={{ position: "relative" }}>
                  <input
                    type="text"
                    className="input-control"
                    placeholder="Enter username"
                    value={adminUsername}
                    onChange={(e) => setAdminUsername(e.target.value)}
                    required
                    style={{ width: "100%", paddingLeft: "40px" }}
                  />
                  <User
                    size={18}
                    style={{
                      position: "absolute",
                      left: "14px",
                      top: "14px",
                      color: "var(--text-muted)",
                    }}
                  />
                </div>
              </div>

              <div className="input-group" style={{ marginBottom: 0 }}>
                <label className="input-label">Password</label>
                <div style={{ position: "relative" }}>
                  <input
                    type="password"
                    className="input-control"
                    placeholder="Enter password"
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    required
                    style={{ width: "100%", paddingLeft: "40px" }}
                  />
                  <Lock
                    size={18}
                    style={{
                      position: "absolute",
                      left: "14px",
                      top: "14px",
                      color: "var(--text-muted)",
                    }}
                  />
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: "100%", marginTop: "8px" }}
                disabled={adminLoading}
              >
                {adminLoading ? <div className="spinner" /> : "Log In"}
              </button>
            </form>
          </div>
        </div>
      );
    }

    return (
      <AdminDashboard adminUser={adminUser} onLogout={handleAdminLogout} />
    );
  }

  // Render User Portal View
  return (
    <div
      style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}
    >
      {/* Dynamic Content */}
      {activeSubscription?.active ? (
        <UserDashboard
          activeSubscription={activeSubscription}
          packages={packages}
          macAddress={macAddress}
          ipAddress={ipAddress}
          onBuyClick={(pkg) => {
            setSelectedPackage(pkg);
            setIsPaymentOpen(true);
          }}
          onRedeemVoucher={handleSuccessAuthentication}
          onCheckSubscription={checkActiveSubscription}
        />
      ) : (
        <LandingPage
          packages={packages}
          macAddress={macAddress}
          ipAddress={ipAddress}
          onBuyClick={(pkg) => {
            setSelectedPackage(pkg);
            setIsPaymentOpen(true);
          }}
          onRedeemVoucher={handleSuccessAuthentication}
        />
      )}

      {/* Payment Dialog Modal */}
      <PaymentModal
        isOpen={isPaymentOpen}
        onClose={() => setIsPaymentOpen(false)}
        selectedPackage={selectedPackage}
        macAddress={macAddress}
        ipAddress={ipAddress}
        gatewayUrl={gatewayUrl}
        linkorig={linkorig}
        onSuccess={handleSuccessAuthentication}
      />

      {/* Footer bar */}
      <footer
        style={{
          marginTop: "auto",
          borderTop: "1px solid var(--border-light)",
          padding: "20px",
          background: "var(--bg-secondary)",
          textAlign: "center",
        }}
      >
        <p style={{ fontSize: "13px", color: "var(--text-muted)" }}>
          © {new Date().getFullYear()} WiFi Billing System. Powered by Simon
          Kamau Hotspots.
        </p>
      </footer>
    </div>
  );
}

export default App;
