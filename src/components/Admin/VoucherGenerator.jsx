import React, { useState, useEffect } from "react";
import {
  Download,
  RefreshCw,
  Plus,
  Ticket,
  FileSpreadsheet,
} from "lucide-react";

export default function VoucherGenerator({ adminToken }) {
  const [vouchers, setVouchers] = useState([]);
  const [packages, setPackages] = useState([]);

  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Bulk Gen Inputs
  const [selectedPkgId, setSelectedPkgId] = useState("");
  const [quantity, setQuantity] = useState("10");
  const [prefix, setPrefix] = useState("WIFI");
  const [generating, setGenerating] = useState(false);

  // Filters
  const [statusFilter, setStatusFilter] = useState("all");

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch Vouchers
      const vRes = await fetch(`${import.meta.env.VITE_BASE_URL}/vouchers`, {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      const vData = await vRes.json();
      if (vRes.ok) {
        setVouchers(vData);
      }

      // Fetch Packages for dropdown
      const pRes = await fetch(`${import.meta.env.VITE_BASE_URL}/packages`, {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      const pData = await pRes.json();
      if (pRes.ok) {
        setPackages(pData);
        if (pData.length > 0) {
          setSelectedPkgId(pData[0]._id);
        }
      }
    } catch (err) {
      setErrorMsg("Failed to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [adminToken]);

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!selectedPkgId) return;

    setGenerating(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const response = await fetch(
        "http://localhost:5000/api/vouchers/generate",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${adminToken}`,
          },
          body: JSON.stringify({
            packageId: selectedPkgId,
            quantity: parseInt(quantity),
            prefix,
          }),
        },
      );

      const data = await response.json();
      if (response.ok) {
        setSuccessMsg(data.message);
        fetchData(); // reload list
      } else {
        setErrorMsg(data.message || "Failed to generate vouchers");
      }
    } catch (err) {
      setErrorMsg("Connection error.");
    } finally {
      setGenerating(false);
    }
  };

  const handleExportMikroTik = async () => {
    try {
      const response = await fetch(
        "http://localhost:5000/api/vouchers/export-mikrotik",
        {
          headers: {
            Authorization: `Bearer ${adminToken}`,
          },
        },
      );

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "mikrotik_vouchers.rsc";
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.URL.revokeObjectURL(url);
      } else {
        const errData = await response.json();
        alert(
          errData.message ||
            "Export failed. Make sure there are unused vouchers.",
        );
      }
    } catch (err) {
      alert("Error occurred while generating download file.");
    }
  };

  const filteredVouchers = vouchers.filter((v) => {
    if (statusFilter === "all") return true;
    return v.status === statusFilter;
  });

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
            Vouchers Manager
          </h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "14px" }}>
            Generate prepaid vouchers and export them as MikroTik commands.
          </p>
        </div>

        <div style={{ display: "flex", gap: "12px" }}>
          <button
            onClick={fetchData}
            className="btn btn-secondary"
            title="Reload data"
          >
            <RefreshCw size={16} />
          </button>

          <button onClick={handleExportMikroTik} className="btn btn-accent">
            <Download size={16} /> Export for MikroTik (.rsc)
          </button>
        </div>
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
            textAlign: "left",
          }}
        >
          {errorMsg}
        </div>
      )}

      {successMsg && (
        <div
          style={{
            padding: "16px",
            background: "rgba(16, 185, 129, 0.15)",
            border: "1px solid rgba(16, 185, 129, 0.25)",
            borderRadius: "var(--radius-md)",
            color: "var(--success)",
            marginBottom: "24px",
            textAlign: "left",
          }}
        >
          {successMsg}
        </div>
      )}

      {/* Main Grid: Generate panel on left, vouchers list on right */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
          gap: "24px",
        }}
      >
        {/* Bulk Generator Card */}
        <div
          className="glass-panel"
          style={{ padding: "28px", height: "fit-content", textAlign: "left" }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              marginBottom: "20px",
            }}
          >
            <Ticket size={20} style={{ color: "var(--accent-primary)" }} />
            <h3 style={{ fontSize: "18px" }}>Bulk Generator</h3>
          </div>

          <form
            onSubmit={handleGenerate}
            style={{ display: "flex", flexDirection: "column", gap: "16px" }}
          >
            <div className="input-group" style={{ marginBottom: 0 }}>
              <label className="input-label">Select Package Plan</label>
              <select
                className="input-control"
                value={selectedPkgId}
                onChange={(e) => setSelectedPkgId(e.target.value)}
                required
                style={{ width: "100%" }}
              >
                {packages.length === 0 ? (
                  <option value="">No Packages Available</option>
                ) : (
                  packages.map((pkg) => (
                    <option key={pkg._id} value={pkg._id}>
                      {pkg.name} - KES {pkg.price}
                    </option>
                  ))
                )}
              </select>
            </div>

            <div style={{ display: "flex", gap: "12px" }}>
              <div className="input-group" style={{ flex: 1, marginBottom: 0 }}>
                <label className="input-label">Quantity</label>
                <input
                  type="number"
                  className="input-control"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  min="1"
                  max="500"
                  required
                />
              </div>

              <div className="input-group" style={{ flex: 1, marginBottom: 0 }}>
                <label className="input-label">Code Prefix</label>
                <input
                  type="text"
                  className="input-control"
                  value={prefix}
                  onChange={(e) => setPrefix(e.target.value.toUpperCase())}
                  maxLength="8"
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: "100%", marginTop: "8px" }}
              disabled={generating || !selectedPkgId}
            >
              {generating ? <div className="spinner" /> : "Generate Vouchers"}
            </button>
          </form>
        </div>

        {/* Vouchers Table Card */}
        <div
          className="glass-panel"
          style={{ padding: "28px", display: "flex", flexDirection: "column" }}
        >
          {/* Filters Bar */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "20px",
              flexWrap: "wrap",
              gap: "12px",
            }}
          >
            <h3 style={{ fontSize: "18px" }}>Voucher Audit Log</h3>
            <div style={{ display: "flex", gap: "8px" }}>
              <button
                onClick={() => setStatusFilter("all")}
                className={`btn ${statusFilter === "all" ? "btn-primary" : "btn-secondary"}`}
                style={{ padding: "4px 10px", fontSize: "12px" }}
              >
                All
              </button>
              <button
                onClick={() => setStatusFilter("unused")}
                className={`btn ${statusFilter === "unused" ? "btn-primary" : "btn-secondary"}`}
                style={{ padding: "4px 10px", fontSize: "12px" }}
              >
                Unused
              </button>
              <button
                onClick={() => setStatusFilter("used")}
                className={`btn ${statusFilter === "used" ? "btn-primary" : "btn-secondary"}`}
                style={{ padding: "4px 10px", fontSize: "12px" }}
              >
                Used
              </button>
            </div>
          </div>

          {/* Vouchers Table */}
          <div
            className="table-container"
            style={{ flex: 1, maxHeight: "400px" }}
          >
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>WiFi Plan</th>
                  <th>Status</th>
                  <th>Redeemed By</th>
                </tr>
              </thead>
              <tbody>
                {filteredVouchers.length === 0 ? (
                  <tr>
                    <td
                      colSpan="4"
                      style={{
                        textAlign: "center",
                        color: "var(--text-secondary)",
                        padding: "24px",
                      }}
                    >
                      No matching vouchers found.
                    </td>
                  </tr>
                ) : (
                  filteredVouchers.map((v) => (
                    <tr key={v._id}>
                      <td style={{ fontWeight: "700", color: "#fff" }}>
                        {v.code}
                      </td>
                      <td>{v.packageId?.name || "Deleted Plan"}</td>
                      <td>
                        <span
                          className={`badge ${v.status === "unused" ? "badge-success" : "badge-warning"}`}
                        >
                          {v.status}
                        </span>
                      </td>
                      <td
                        style={{
                          fontSize: "13px",
                          color: "var(--text-secondary)",
                        }}
                      >
                        {v.status === "used" && v.usedBy
                          ? `${v.usedBy.username} (${new Date(v.usedAt).toLocaleDateString()})`
                          : "-"}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
