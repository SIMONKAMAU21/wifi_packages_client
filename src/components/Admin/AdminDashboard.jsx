import React, { useState, useEffect } from "react";
import {
  LayoutDashboard,
  Wifi,
  Ticket,
  Receipt,
  LogOut,
  TrendingUp,
  Users,
  Database,
  ArrowUpRight,
  Plus,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import PackageManager from "./PackageManager";
import VoucherGenerator from "./VoucherGenerator";
import TransactionHistory from "./TransactionHistory";

export default function AdminDashboard({ adminUser, onLogout }) {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  const fetchStats = async () => {
    setLoading(true);
    try {
      const response = await fetch(
        `${import.meta.env.VITE_BASE_URL}/admin/stats`,
        {
          headers: {
            Authorization: `Bearer ${adminUser.token}`,
          },
        },
      );
      const data = await response.json();
      if (response.ok) {
        setStats(data);
      } else {
        setErrorMsg(data.message || "Failed to load dashboard statistics");
      }
    } catch (err) {
      setErrorMsg("Failed to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (adminUser?.token) {
      fetchStats();
    }
  }, [adminUser, activeTab]); // Re-fetch on tab change to sync updates

  if (loading && !stats) {
    return (
      <div
        style={{
          display: "flex",
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          minHeight: "100vh",
        }}
      >
        <div
          className="spinner spinner-lg"
          style={{ color: "var(--accent-primary)" }}
        />
      </div>
    );
  }

  const COLORS = ["#8b5cf6", "#06b6d4", "#10b981", "#f59e0b", "#ef4444"];

  return (
    <div
      style={{
        display: "flex",
        minHeight: "100vh",
        background: "var(--bg-primary)",
      }}
    >
      {/* Sidebar */}
      <aside
        style={{
          width: "260px",
          background: "var(--bg-secondary)",
          borderRight: "1px solid var(--border-light)",
          display: "flex",
          flexDirection: "column",
          padding: "24px 16px",
          position: "sticky",
          top: 0,
          height: "100vh",
        }}
      >
        {/* Logo */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            marginBottom: "32px",
            paddingLeft: "8px",
          }}
        >
          <div
            style={{
              width: "36px",
              height: "36px",
              borderRadius: "8px",
              background:
                "linear-gradient(135deg, var(--accent-primary) 0%, var(--accent-secondary) 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#fff",
            }}
          >
            <Wifi size={18} />
          </div>
          <span
            style={{
              fontSize: "20px",
              fontWeight: "800",
              fontFamily: "var(--font-heading)",
            }}
            className="gradient-text"
          >
            WiFi Admin
          </span>
        </div>

        {/* Navigation Items */}
        <nav
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "8px",
            flex: 1,
          }}
        >
          <button
            className={`btn ${activeTab === "dashboard" ? "btn-primary" : "btn-secondary"}`}
            style={{ justifyContent: "flex-start", padding: "12px 16px" }}
            onClick={() => setActiveTab("dashboard")}
          >
            <LayoutDashboard size={18} /> Dashboard
          </button>

          <button
            className={`btn ${activeTab === "packages" ? "btn-primary" : "btn-secondary"}`}
            style={{ justifyContent: "flex-start", padding: "12px 16px" }}
            onClick={() => setActiveTab("packages")}
          >
            <Wifi size={18} /> WiFi Packages
          </button>

          <button
            className={`btn ${activeTab === "vouchers" ? "btn-primary" : "btn-secondary"}`}
            style={{ justifyContent: "flex-start", padding: "12px 16px" }}
            onClick={() => setActiveTab("vouchers")}
          >
            <Ticket size={18} /> Vouchers
          </button>

          <button
            className={`btn ${activeTab === "transactions" ? "btn-primary" : "btn-secondary"}`}
            style={{ justifyContent: "flex-start", padding: "12px 16px" }}
            onClick={() => setActiveTab("transactions")}
          >
            <Receipt size={18} /> Transactions
          </button>
        </nav>

        {/* Footer info & Logout */}
        <div
          style={{
            borderTop: "1px solid var(--border-light)",
            paddingTop: "16px",
            marginTop: "auto",
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "4px",
              marginBottom: "16px",
              paddingLeft: "8px",
              textAlign: "left",
            }}
          >
            <span
              style={{ fontSize: "14px", fontWeight: "600", color: "#fff" }}
            >
              {adminUser.username}
            </span>
            <span
              className="badge badge-success"
              style={{
                width: "fit-content",
                padding: "2px 8px",
                fontSize: "10px",
              }}
            >
              Administrator
            </span>
          </div>
          <button
            onClick={onLogout}
            className="btn btn-secondary"
            style={{
              width: "100%",
              justifyContent: "center",
              color: "var(--danger)",
            }}
          >
            <LogOut size={16} /> Log Out
          </button>
        </div>
      </aside>

      {/* Main Panel Content Area */}
      <main
        style={{ flex: 1, padding: "40px", overflowY: "auto", height: "100vh" }}
      >
        {activeTab === "dashboard" && stats && (
          <div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "32px",
              }}
            >
              <div>
                <h1 style={{ fontSize: "28px", margin: 0, fontWeight: "800" }}>
                  System Dashboard
                </h1>
                <p style={{ color: "var(--text-secondary)", fontSize: "14px" }}>
                  Overview of WiFi connections and revenue statistics.
                </p>
              </div>
              <button
                onClick={fetchStats}
                className="btn btn-secondary"
                style={{ padding: "8px 16px" }}
              >
                Refresh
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

            {/* Metrics cards grid */}
            <div className="admin-grid">
              <div className="glass-panel metric-card">
                <div className="metric-info">
                  <h3>Total Revenue</h3>
                  <p>KES {stats.metrics.totalRevenue}</p>
                </div>
                <div
                  className="metric-icon"
                  style={{
                    background: "rgba(16, 185, 129, 0.15)",
                    color: "var(--success)",
                    borderColor: "rgba(16, 185, 129, 0.25)",
                  }}
                >
                  <TrendingUp size={20} />
                </div>
              </div>

              <div className="glass-panel metric-card">
                <div className="metric-info">
                  <h3>Active Users</h3>
                  <p>{stats.metrics.activeUsers}</p>
                </div>
                <div
                  className="metric-icon"
                  style={{
                    background: "rgba(6, 182, 212, 0.15)",
                    color: "var(--accent-secondary)",
                    borderColor: "rgba(6, 182, 212, 0.25)",
                  }}
                >
                  <Users size={20} />
                </div>
              </div>

              <div className="glass-panel metric-card">
                <div className="metric-info">
                  <h3>Unused Vouchers</h3>
                  <p>{stats.metrics.unusedVouchers}</p>
                </div>
                <div className="metric-icon">
                  <Ticket size={20} />
                </div>
              </div>

              <div className="glass-panel metric-card">
                <div className="metric-info">
                  <h3>WiFi Packages</h3>
                  <p>{stats.metrics.totalPackages}</p>
                </div>
                <div
                  className="metric-icon"
                  style={{
                    background: "rgba(245, 158, 11, 0.15)",
                    color: "var(--warning)",
                    borderColor: "rgba(245, 158, 11, 0.25)",
                  }}
                >
                  <Database size={20} />
                </div>
              </div>
            </div>

            {/* Charts Grid */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(360px, 1fr))",
                gap: "24px",
                marginBottom: "32px",
              }}
            >
              {/* Sales history Area Chart */}
              <div
                className="glass-panel"
                style={{
                  padding: "24px",
                  height: "360px",
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <h3
                  style={{
                    fontSize: "16px",
                    marginBottom: "20px",
                    color: "var(--text-secondary)",
                    textTransform: "uppercase",
                  }}
                >
                  Revenue History (Last 7 Days)
                </h3>
                <div style={{ flex: 1 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={stats.salesHistory}>
                      <defs>
                        <linearGradient
                          id="colorRevenue"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="5%"
                            stopColor="var(--accent-primary)"
                            stopOpacity={0.4}
                          />
                          <stop
                            offset="95%"
                            stopColor="var(--accent-primary)"
                            stopOpacity={0}
                          />
                        </linearGradient>
                      </defs>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="rgba(255,255,255,0.05)"
                      />
                      <XAxis
                        dataKey="date"
                        stroke="var(--text-muted)"
                        fontSize={12}
                      />
                      <YAxis stroke="var(--text-muted)" fontSize={12} />
                      <Tooltip
                        contentStyle={{
                          background: "var(--bg-secondary)",
                          borderColor: "var(--border-light)",
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="revenue"
                        stroke="var(--accent-primary)"
                        fillOpacity={1}
                        fill="url(#colorRevenue)"
                        strokeWidth={2}
                        name="Revenue (KES)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Package Popularity Pie Chart */}
              <div
                className="glass-panel"
                style={{
                  padding: "24px",
                  height: "360px",
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <h3
                  style={{
                    fontSize: "16px",
                    marginBottom: "20px",
                    color: "var(--text-secondary)",
                    textTransform: "uppercase",
                  }}
                >
                  Plan Popularity (Sales)
                </h3>
                <div
                  style={{
                    flex: 1,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {stats.popularity.length === 0 ? (
                    <span style={{ color: "var(--text-secondary)" }}>
                      No transactions processed yet.
                    </span>
                  ) : (
                    <>
                      <div style={{ width: "200px", height: "200px" }}>
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={stats.popularity}
                              cx="50%"
                              cy="50%"
                              innerRadius={60}
                              outerRadius={80}
                              paddingAngle={5}
                              dataKey="count"
                            >
                              {stats.popularity.map((entry, index) => (
                                <Cell
                                  key={`cell-${index}`}
                                  fill={COLORS[index % COLORS.length]}
                                />
                              ))}
                            </Pie>
                            <Tooltip
                              contentStyle={{
                                background: "var(--bg-secondary)",
                                borderColor: "var(--border-light)",
                              }}
                            />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          gap: "8px",
                          marginLeft: "20px",
                          textAlign: "left",
                        }}
                      >
                        {stats.popularity.map((entry, index) => (
                          <div
                            key={entry.name}
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "8px",
                              fontSize: "13px",
                            }}
                          >
                            <div
                              style={{
                                width: "12px",
                                height: "12px",
                                borderRadius: "50%",
                                background: COLORS[index % COLORS.length],
                              }}
                            />
                            <span style={{ color: "var(--text-secondary)" }}>
                              {entry.name} ({entry.count})
                            </span>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Recent Transactions List */}
            <div className="glass-panel" style={{ padding: "24px" }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "20px",
                }}
              >
                <h3 style={{ fontSize: "18px" }}>Recent Transactions</h3>
                <button
                  onClick={() => setActiveTab("transactions")}
                  className="btn btn-secondary"
                  style={{ padding: "6px 12px", fontSize: "13px" }}
                >
                  View All <ArrowUpRight size={14} />
                </button>
              </div>

              <div className="table-container">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>Reference</th>
                      <th>User</th>
                      <th>Plan</th>
                      <th>Amount</th>
                      <th>Method</th>
                      <th>Status</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.recentTransactions.length === 0 ? (
                      <tr>
                        <td
                          colSpan="7"
                          style={{
                            textAlign: "center",
                            color: "var(--text-secondary)",
                            padding: "24px",
                          }}
                        >
                          No transactions completed yet.
                        </td>
                      </tr>
                    ) : (
                      stats.recentTransactions.map((tx) => (
                        <tr key={tx._id}>
                          <td style={{ fontWeight: "600", color: "#fff" }}>
                            {tx.reference}
                          </td>
                          <td>{tx.userId?.username || "Guest User"}</td>
                          <td>{tx.packageId?.name || "Deleted Plan"}</td>
                          <td>KES {tx.amount}</td>
                          <td>{tx.paymentMethod}</td>
                          <td>
                            <span
                              className={`badge ${tx.status === "completed" ? "badge-success" : tx.status === "pending" ? "badge-warning" : "badge-danger"}`}
                            >
                              {tx.status}
                            </span>
                          </td>
                          <td
                            style={{
                              color: "var(--text-secondary)",
                              fontSize: "13px",
                            }}
                          >
                            {new Date(tx.createdAt).toLocaleString()}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === "packages" && (
          <PackageManager adminToken={adminUser.token} />
        )}

        {activeTab === "vouchers" && (
          <VoucherGenerator adminToken={adminUser.token} />
        )}

        {activeTab === "transactions" && (
          <TransactionHistory adminToken={adminUser.token} />
        )}
      </main>
    </div>
  );
}
