import React, { useState, useEffect } from "react";
import { Plus, Edit2, Trash2, X, Wifi } from "lucide-react";

export default function PackageManager({ adminToken }) {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  // Modal/Form State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null); // null means adding new
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [durationMinutes, setDurationMinutes] = useState("");
  const [bandwidthLimitMbps, setBandwidthLimitMbps] = useState("0");
  const [dataLimitMB, setDataLimitMB] = useState("0");
  const [description, setDescription] = useState("");

  const fetchPackages = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_BASE_URL}/packages`);
      const data = await response.json();
      if (response.ok) {
        setPackages(data);
      } else {
        setErrorMsg(data.message || "Failed to load packages");
      }
    } catch (err) {
      setErrorMsg("Failed to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPackages();
  }, []);

  const handleOpenAdd = () => {
    setEditingId(null);
    setName("");
    setPrice("");
    setDurationMinutes("");
    setBandwidthLimitMbps("0");
    setDataLimitMB("0");
    setDescription("");
    setIsModalOpen(true);
    setErrorMsg("");
  };

  const handleOpenEdit = (pkg) => {
    setEditingId(pkg._id);
    setName(pkg.name);
    setPrice(pkg.price.toString());
    setDurationMinutes(pkg.durationMinutes.toString());
    setBandwidthLimitMbps((pkg.bandwidthLimitMbps || 0).toString());
    setDataLimitMB((pkg.dataLimitMB || 0).toString());
    setDescription(pkg.description || "");
    setIsModalOpen(true);
    setErrorMsg("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (!name || !price || !durationMinutes) {
      setErrorMsg("Name, Price, and Duration are required fields");
      return;
    }

    const payload = {
      name,
      price: parseFloat(price),
      durationMinutes: parseInt(durationMinutes),
      bandwidthLimitMbps: parseFloat(bandwidthLimitMbps) || 0,
      dataLimitMB: parseInt(dataLimitMB) || 0,
      description,
    };

    const url = editingId
      ? `http://localhost:5000/api/packages/${editingId}`
      : "http://localhost:5000/api/packages";

    const method = editingId ? "PUT" : "POST";

    try {
      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (response.ok) {
        setIsModalOpen(false);
        fetchPackages();
      } else {
        setErrorMsg(data.message || "Failed to save package plan");
      }
    } catch (err) {
      setErrorMsg("Connection error. Could not reach server.");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this WiFi package?"))
      return;

    try {
      const response = await fetch(`http://localhost:5000/api/packages/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${adminToken}`,
        },
      });

      const data = await response.json();

      if (response.ok) {
        fetchPackages();
      } else {
        setErrorMsg(data.message || "Failed to delete package");
      }
    } catch (err) {
      setErrorMsg("Connection error. Could not delete package.");
    }
  };

  if (loading) {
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
        }}
      >
        <div>
          <h1 style={{ fontSize: "28px", margin: 0, fontWeight: "800" }}>
            WiFi Packages
          </h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "14px" }}>
            Configure speed plans, quotas, and pricing for your users.
          </p>
        </div>
        <button onClick={handleOpenAdd} className="btn btn-primary">
          <Plus size={18} /> Add Plan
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

      {packages.length === 0 ? (
        <div
          className="glass-panel"
          style={{
            padding: "40px",
            textAlign: "center",
            color: "var(--text-secondary)",
          }}
        >
          No billing plans configured. Click "Add Plan" to create your first
          package.
        </div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: "24px",
          }}
        >
          {packages.map((pkg) => (
            <div
              key={pkg._id}
              className="glass-panel"
              style={{
                padding: "28px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
            >
              <div style={{ textAlign: "left" }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    marginBottom: "12px",
                  }}
                >
                  <h3 style={{ fontSize: "20px" }}>{pkg.name}</h3>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <button
                      onClick={() => handleOpenEdit(pkg)}
                      style={{
                        background: "none",
                        border: "none",
                        color: "var(--text-secondary)",
                        cursor: "pointer",
                        padding: "4px",
                      }}
                      title="Edit package"
                    >
                      <Edit2 size={16} />
                    </button>
                    <button
                      onClick={() => handleDelete(pkg._id)}
                      style={{
                        background: "none",
                        border: "none",
                        color: "var(--danger)",
                        cursor: "pointer",
                        padding: "4px",
                      }}
                      title="Delete package"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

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
                    fontSize: "14px",
                    color: "var(--text-secondary)",
                    marginBottom: "16px",
                    borderTop: "1px solid var(--border-light)",
                    paddingTop: "16px",
                  }}
                >
                  <div
                    style={{ display: "flex", justifyContent: "space-between" }}
                  >
                    <span>Validity Limit:</span>
                    <span style={{ color: "#fff", fontWeight: "600" }}>
                      {pkg.durationMinutes >= 1440
                        ? `${pkg.durationMinutes / 1440} Day(s) (${pkg.durationMinutes}m)`
                        : `${pkg.durationMinutes / 60} Hour(s) (${pkg.durationMinutes}m)`}
                    </span>
                  </div>
                  <div
                    style={{ display: "flex", justifyContent: "space-between" }}
                  >
                    <span>Speed Limit:</span>
                    <span style={{ color: "#fff", fontWeight: "600" }}>
                      {pkg.bandwidthLimitMbps > 0
                        ? `${pkg.bandwidthLimitMbps} Mbps`
                        : "Unlimited"}
                    </span>
                  </div>
                  <div
                    style={{ display: "flex", justifyContent: "space-between" }}
                  >
                    <span>Data Quota:</span>
                    <span style={{ color: "#fff", fontWeight: "600" }}>
                      {pkg.dataLimitMB > 0
                        ? `${pkg.dataLimitMB} MB`
                        : "Unlimited"}
                    </span>
                  </div>
                </div>

                {pkg.description && (
                  <p
                    style={{
                      fontSize: "13px",
                      color: "var(--text-muted)",
                      lineHeight: "1.4",
                      fontStyle: "italic",
                    }}
                  >
                    "{pkg.description}"
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div
            className="modal-content glass-panel"
            style={{ maxWidth: "520px" }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "24px",
              }}
            >
              <h3 style={{ fontSize: "20px" }}>
                {editingId ? "Edit WiFi Plan" : "Add New WiFi Plan"}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                style={{
                  background: "none",
                  border: "none",
                  color: "var(--text-secondary)",
                  cursor: "pointer",
                }}
              >
                <X size={20} />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              style={{ display: "flex", flexDirection: "column", gap: "16px" }}
            >
              <div className="input-group">
                <label className="input-label">Plan Name</label>
                <input
                  type="text"
                  className="input-control"
                  placeholder="e.g. 1 Hour Unlimited"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: "flex", gap: "12px" }}>
                <div className="input-group" style={{ flex: 1 }}>
                  <label className="input-label">Price (KES)</label>
                  <input
                    type="number"
                    className="input-control"
                    placeholder="e.g. 20"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    min="0"
                    required
                  />
                </div>

                <div className="input-group" style={{ flex: 1 }}>
                  <label className="input-label">Duration (Minutes)</label>
                  <input
                    type="number"
                    className="input-control"
                    placeholder="e.g. 60"
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(e.target.value)}
                    min="1"
                    required
                  />
                </div>
              </div>

              <div style={{ display: "flex", gap: "12px" }}>
                <div className="input-group" style={{ flex: 1 }}>
                  <label className="input-label">Speed Limit (Mbps)</label>
                  <input
                    type="number"
                    className="input-control"
                    placeholder="0 for unlimited"
                    value={bandwidthLimitMbps}
                    onChange={(e) => setBandwidthLimitMbps(e.target.value)}
                    min="0"
                  />
                </div>

                <div className="input-group" style={{ flex: 1 }}>
                  <label className="input-label">Data Quota (MB)</label>
                  <input
                    type="number"
                    className="input-control"
                    placeholder="0 for unlimited"
                    value={dataLimitMB}
                    onChange={(e) => setDataLimitMB(e.target.value)}
                    min="0"
                  />
                </div>
              </div>

              <div className="input-group">
                <label className="input-label">Short Description</label>
                <input
                  type="text"
                  className="input-control"
                  placeholder="e.g. Best for standard surfing and messages."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <div style={{ display: "flex", gap: "12px", marginTop: "12px" }}>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="btn btn-secondary"
                  style={{ flex: 1 }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ flex: 1 }}
                >
                  Save Plan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
