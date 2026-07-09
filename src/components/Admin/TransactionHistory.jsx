import React, { useState, useEffect } from "react";
import { RefreshCw, Search } from "lucide-react";

export default function TransactionHistory({ adminToken }) {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const fetchTransactions = async () => {
    setLoading(true);
    setErrorMsg("");
    try {
      const response = await fetch(
        `${import.meta.env.VITE_BASE_URL}/subscriptions`,
        {
          headers: {
            Authorization: `Bearer ${adminToken}`,
          },
        },
      );
      const data = await response.json();
      if (response.ok) {
        // Collect transactions based on active subscription records or load directly from transactional endpoint
        // Let's call the actual all subscriptions or backend transaction endpoint.
        // Wait, in subscriptionController we defined getAllSubscriptions on GET /api/subscriptions
        // which aggregates subscriptions populated with package and user details! Let's fetch that.
        setTransactions(data);
      } else {
        setErrorMsg(data.message || "Failed to load session logs");
      }
    } catch (err) {
      setErrorMsg("Failed to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, [adminToken]);

  // Filter subscriptions based on search query (username, phone, MAC, or package name)
  const filteredTransactions = transactions.filter((tx) => {
    const query = searchQuery.toLowerCase();
    const user = tx.userId?.username?.toLowerCase() || "";
    const phone = tx.userId?.phone?.toLowerCase() || "";
    const mac = tx.macAddress?.toLowerCase() || "";
    const pkg = tx.packageId?.name?.toLowerCase() || "";
    const status = tx.status?.toLowerCase() || "";
    return (
      user.includes(query) ||
      phone.includes(query) ||
      mac.includes(query) ||
      pkg.includes(query) ||
      status.includes(query)
    );
  });

  if (loading && transactions.length === 0) {
    return (
      <div
        style={{ display: "flex", justifyContent: "center", padding: "40px" }}
      >
        <div className="spinner" />
      </div>
    );
  }

  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "32px",
          flexWrap: "wrap",
          gap: "16px",
        }}
      >
        <div>
          <h1 style={{ fontSize: "28px", margin: 0, fontWeight: "800" }}>
            Active Subscribers & Sessions
          </h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "14px" }}>
            Audit log of active users, device MAC bindings, and connection
            durations.
          </p>
        </div>
        <button onClick={fetchTransactions} className="btn btn-secondary">
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      {errorMsg && (
        <div
          style={{
            padding: "16px",
            background: "rgba(239, 68, 68, 0.15)",
            border: "1px solid rgba(239, 68, 68, 0.25)",
            borderRadius: "var(--radius-md)",
            color: "var(--danger)",
            marginBottom: "24px",
          }}
        >
          {errorMsg}
        </div>
      )}

      {/* Search Bar */}
      <div
        className="glass-panel"
        style={{
          padding: "16px",
          marginBottom: "24px",
          display: "flex",
          alignItems: "center",
          gap: "12px",
        }}
      >
        <Search size={20} style={{ color: "var(--text-muted)" }} />
        <input
          type="text"
          className="input-control"
          placeholder="Search by User, Phone, MAC Address, Plan, or Status..."
          style={{
            flex: 1,
            border: "none",
            background: "none",
            padding: "4px",
          }}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {/* Transactions Table */}
      <div className="glass-panel" style={{ padding: "24px" }}>
        <div className="table-container">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Subscriber</th>
                <th>Phone Number</th>
                <th>MAC Address</th>
                <th>WiFi Plan</th>
                <th>Start Time</th>
                <th>End Time</th>
                <th>Session Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredTransactions.length === 0 ? (
                <tr>
                  <td
                    colSpan="7"
                    style={{
                      textAlign: "center",
                      color: "var(--text-secondary)",
                      padding: "24px",
                    }}
                  >
                    No sessions or subscribers found.
                  </td>
                </tr>
              ) : (
                filteredTransactions.map((tx) => (
                  <tr key={tx._id}>
                    <td style={{ fontWeight: "600", color: "#fff" }}>
                      {tx.userId?.username || "Guest User"}
                    </td>
                    <td>{tx.userId?.phone || "-"}</td>
                    <td style={{ fontFamily: "monospace" }}>
                      {tx.macAddress || "-"}
                    </td>
                    <td>{tx.packageId?.name || "Deleted Plan"}</td>
                    <td
                      style={{
                        fontSize: "13px",
                        color: "var(--text-secondary)",
                      }}
                    >
                      {new Date(tx.startTime).toLocaleString()}
                    </td>
                    <td
                      style={{
                        fontSize: "13px",
                        color: "var(--text-secondary)",
                      }}
                    >
                      {new Date(tx.endTime).toLocaleString()}
                    </td>
                    <td>
                      <span
                        className={`badge ${tx.status === "active" ? "badge-success" : "badge-danger"}`}
                      >
                        {tx.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
