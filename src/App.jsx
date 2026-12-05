import { useEffect, useState } from "react";

const API_BASE = "http://localhost:3031/api";

const boxStyle = {
  background: "#18181b",
  border: "1px solid #3f3f46",
  borderRadius: "10px",
  padding: "16px",
  marginBottom: "18px",
};

const inputStyle = {
  padding: "8px 10px",
  borderRadius: "6px",
  border: "1px solid #52525b",
  background: "#27272a",
  color: "#fff",
  flex: 1,
};

const btnStyle = {
  padding: "8px 14px",
  borderRadius: "6px",
  border: "none",
  background: "#2563eb",
  color: "#fff",
  cursor: "pointer",
  fontWeight: "600",
};

const editBtnStyle = {
  padding: "5px 10px",
  borderRadius: "6px",
  border: "1px solid #38bdf8",
  background: "transparent",
  color: "#7dd3fc",
  cursor: "pointer",
};

const saveBtnStyle = {
  padding: "5px 10px",
  borderRadius: "6px",
  border: "none",
  background: "#16a34a",
  color: "#fff",
  cursor: "pointer",
  fontWeight: "600",
};

const cancelBtnStyle = {
  padding: "5px 10px",
  borderRadius: "6px",
  border: "1px solid #71717a",
  background: "transparent",
  color: "#d4d4d8",
  cursor: "pointer",
};

const wishBtnStyle = {
  padding: "5px 10px",
  borderRadius: "6px",
  border: "1px solid #eab308",
  background: "transparent",
  color: "#fde047",
  cursor: "pointer",
};

const delBtnStyle = {
  padding: "5px 10px",
  borderRadius: "6px",
  border: "1px solid #ef4444",
  background: "transparent",
  color: "#fca5a5",
  cursor: "pointer",
};

export default function App() {
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [error, setError] = useState("");
  const [statusMsg, setStatusMsg] = useState("");

  const [userName, setUserName] = useState("");
  const [userEmail, setUserEmail] = useState("");

  const [editingUserId, setEditingUserId] = useState(null);
  const [editUserName, setEditUserName] = useState("");
  const [editUserEmail, setEditUserEmail] = useState("");

  const [productName, setProductName] = useState("");
  const [productPrice, setProductPrice] = useState("");

  const [editingProductId, setEditingProductId] = useState(null);
  const [editProductName, setEditProductName] = useState("");
  const [editProductPrice, setEditProductPrice] = useState("");

  const loadUsers = () => {
    fetch(`${API_BASE}/users`)
      .then((res) => {
        if (!res.ok) throw new Error(`Users HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => setUsers(Array.isArray(data) ? data : []))
      .catch((err) => setError(err.message));
  };

  const loadProducts = () => {
    fetch(`${API_BASE}/products`)
      .then((res) => {
        if (!res.ok) throw new Error(`Products HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => setProducts(Array.isArray(data) ? data : []))
      .catch(() => {});
  };

  useEffect(() => {
    loadUsers();
    loadProducts();
  }, []);

  const handleAddUser = async (e) => {
    e.preventDefault();
    setError("");
    setStatusMsg("");

    try {
      const res = await fetch(`${API_BASE}/users`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: userName, email: userEmail }),
      });
      if (!res.ok) throw new Error(`Add User failed (HTTP ${res.status})`);

      setUserName("");
      setUserEmail("");
      setStatusMsg("User added successfully!");
      loadUsers();
    } catch (err) {
      setError(err.message);
    }
  };

  const startEditUser = (u) => {
    const id = u.userId ?? u.id;
    setEditingUserId(id);
    setEditUserName(u.name ?? u.username ?? "");
    setEditUserEmail(u.email ?? "");
    setError("");
    setStatusMsg("");
  };

  const handleUpdateUser = async (id) => {
    if (id == null) return setError("User ID missing");
    setError("");
    setStatusMsg("");

    try {
      const res = await fetch(`${API_BASE}/users/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: editUserName, email: editUserEmail }),
      });
      if (!res.ok) throw new Error(`Update User failed (HTTP ${res.status})`);

      setEditingUserId(null);
      setStatusMsg("User updated successfully!");
      loadUsers();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteUser = async (id) => {
    if (id == null) return setError("User ID missing");
    setError("");
    setStatusMsg("");

    try {
      const res = await fetch(`${API_BASE}/users/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error(`Delete User failed (HTTP ${res.status})`);

      if (editingUserId === id) setEditingUserId(null);
      setStatusMsg("User deleted successfully!");
      loadUsers();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    setError("");
    setStatusMsg("");

    try {
      const res = await fetch(`${API_BASE}/products`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: productName,
          price: Number(productPrice),
        }),
      });
      if (!res.ok) throw new Error(`Add Product failed (HTTP ${res.status})`);

      setProductName("");
      setProductPrice("");
      setStatusMsg("Product added successfully!");
      loadProducts();
    } catch (err) {
      setError(err.message);
    }
  };

  const startEditProduct = (p) => {
    const id = p.productId ?? p.id;
    setEditingProductId(id);
    setEditProductName(p.name ?? p.productName ?? "");
    setEditProductPrice(p.price ?? "");
    setError("");
    setStatusMsg("");
  };

  const handleUpdateProduct = async (id) => {
    if (id == null) return setError("Product ID missing");
    setError("");
    setStatusMsg("");

    try {
      const updatedPrice = Number(editProductPrice);
      const res = await fetch(`${API_BASE}/products/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editProductName,
          price: updatedPrice,
        }),
      });
      if (!res.ok) throw new Error(`Update Product failed (HTTP ${res.status})`);

      setEditingProductId(null);
      setWishlist((prev) =>
        prev.map((item) =>
          (item.productId ?? item.id) === id
            ? { ...item, name: editProductName, productName: editProductName, price: updatedPrice }
            : item
        )
      );
      setStatusMsg("Product updated successfully!");
      loadProducts();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteProduct = async (id) => {
    if (id == null) return setError("Product ID missing");
    setError("");
    setStatusMsg("");

    try {
      const res = await fetch(`${API_BASE}/products/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error(`Delete Product failed (HTTP ${res.status})`);

      if (editingProductId === id) setEditingProductId(null);
      setStatusMsg("Product deleted successfully!");
      setWishlist((prev) => prev.filter((item) => (item.productId ?? item.id) !== id));
      loadProducts();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAddToWishlist = (product) => {
    const id = product.productId ?? product.id;
    const alreadyExists = wishlist.some((item) => (item.productId ?? item.id) === id);
    if (alreadyExists) {
      setStatusMsg("Already in Wishlist!");
      return;
    }
    setWishlist((prev) => [...prev, product]);
    setStatusMsg(`${product.name ?? product.productName} added to Wishlist!`);
  };

  const handleRemoveFromWishlist = (id) => {
    setWishlist((prev) => prev.filter((item) => (item.productId ?? item.id) !== id));
    setStatusMsg("Removed from Wishlist!");
  };

  const query = searchTerm.trim().toLowerCase();
  const filteredUsers = users.filter((u) => {
    const name = (u.name ?? u.username ?? "").toLowerCase();
    const email = (u.email ?? "").toLowerCase();
    return name.includes(query) || email.includes(query);
  });

  const filteredProducts = products.filter((p) => {
    const name = (p.name ?? p.productName ?? "").toLowerCase();
    return name.includes(query);
  });

  return (
    <div style={{ padding: "24px", fontFamily: "sans-serif", maxWidth: "720px", margin: "0 auto" }}>
      <h1 style={{ marginBottom: "16px" }}>Ecommerce Store</h1>
      {statusMsg && <p style={{ color: "#4ade80", fontWeight: "600" }}>{statusMsg}</p>}
      {error && <p style={{ color: "#f87171", fontWeight: "600" }}>Error: {error}</p>}

      <div style={boxStyle}>
        <input
          type="text"
          placeholder="Search users or products..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ ...inputStyle, width: "100%", boxSizing: "border-box" }}
        />
      </div>

      <div style={boxStyle}>
        <h2 style={{ marginTop: 0 }}>Add User</h2>
        <form onSubmit={handleAddUser} style={{ display: "flex", gap: "8px" }}>
          <input
            type="text"
            placeholder="Name"
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
            style={inputStyle}
            required
          />
          <input
            type="email"
            placeholder="Email"
            value={userEmail}
            onChange={(e) => setUserEmail(e.target.value)}
            style={inputStyle}
            required
          />
          <button type="submit" style={btnStyle}>Add User</button>
        </form>
      </div>

      <div style={boxStyle}>
        <h2 style={{ marginTop: 0 }}>Users ({filteredUsers.length})</h2>
        <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
          {filteredUsers.map((u, idx) => {
            const id = u.userId ?? u.id;
            const isEditing = editingUserId === id;
            return (
              <li
                key={id ?? idx}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "8px",
                  padding: "8px 0",
                  borderBottom: "1px solid #27272a",
                }}
              >
                {isEditing ? (
                  <>
                    <input
                      type="text"
                      value={editUserName}
                      onChange={(e) => setEditUserName(e.target.value)}
                      style={inputStyle}
                    />
                    <input
                      type="email"
                      value={editUserEmail}
                      onChange={(e) => setEditUserEmail(e.target.value)}
                      style={inputStyle}
                    />
                    <div style={{ display: "flex", gap: "6px" }}>
                      <button type="button" style={saveBtnStyle} onClick={() => handleUpdateUser(id)}>
                        Save
                      </button>
                      <button type="button" style={cancelBtnStyle} onClick={() => setEditingUserId(null)}>
                        Cancel
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <span>{u.name ?? u.username} — {u.email}</span>
                    <div style={{ display: "flex", gap: "8px" }}>
                      <button type="button" style={editBtnStyle} onClick={() => startEditUser(u)}>
                        Edit
                      </button>
                      <button type="button" style={delBtnStyle} onClick={() => handleDeleteUser(id)}>
                        Delete
                      </button>
                    </div>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      <div style={boxStyle}>
        <h2 style={{ marginTop: 0 }}>Add Product</h2>
        <form onSubmit={handleAddProduct} style={{ display: "flex", gap: "8px" }}>
          <input
            type="text"
            placeholder="Product Name"
            value={productName}
            onChange={(e) => setProductName(e.target.value)}
            style={inputStyle}
            required
          />
          <input
            type="number"
            placeholder="Price"
            value={productPrice}
            onChange={(e) => setProductPrice(e.target.value)}
            style={inputStyle}
            required
          />
          <button type="submit" style={btnStyle}>Add Product</button>
        </form>
      </div>

      <div style={boxStyle}>
        <h2 style={{ marginTop: 0 }}>Products ({filteredProducts.length})</h2>
        <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
          {filteredProducts.map((p, idx) => {
            const id = p.productId ?? p.id;
            const isEditing = editingProductId === id;
            return (
              <li
                key={id ?? idx}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "8px",
                  padding: "8px 0",
                  borderBottom: "1px solid #27272a",
                }}
              >
                {isEditing ? (
                  <>
                    <input
                      type="text"
                      value={editProductName}
                      onChange={(e) => setEditProductName(e.target.value)}
                      style={inputStyle}
                    />
                    <input
                      type="number"
                      value={editProductPrice}
                      onChange={(e) => setEditProductPrice(e.target.value)}
                      style={inputStyle}
                    />
                    <div style={{ display: "flex", gap: "6px" }}>
                      <button type="button" style={saveBtnStyle} onClick={() => handleUpdateProduct(id)}>
                        Save
                      </button>
                      <button type="button" style={cancelBtnStyle} onClick={() => setEditingProductId(null)}>
                        Cancel
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <span>{p.name ?? p.productName} {p.price !== undefined && p.price !== "" ? `— ₹${p.price}` : ""}</span>
                    <div style={{ display: "flex", gap: "8px" }}>
                      <button type="button" style={editBtnStyle} onClick={() => startEditProduct(p)}>
                        Edit
                      </button>
                      <button type="button" style={wishBtnStyle} onClick={() => handleAddToWishlist(p)}>
                        + Wishlist
                      </button>
                      <button type="button" style={delBtnStyle} onClick={() => handleDeleteProduct(id)}>
                        Delete
                      </button>
                    </div>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      <div style={boxStyle}>
        <h2 style={{ marginTop: 0 }}>Wishlist ({wishlist.length})</h2>
        {wishlist.length === 0 ? (
          <p style={{ color: "#a1a1aa", margin: 0 }}>No items in wishlist yet.</p>
        ) : (
          <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
            {wishlist.map((w, idx) => {
              const id = w.productId ?? w.id;
              return (
                <li
                  key={id ?? idx}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "8px 0",
                    borderBottom: "1px solid #27272a",
                  }}
                >
                  <span>{w.name ?? w.productName} {w.price !== undefined && w.price !== "" ? `— ₹${w.price}` : ""}</span>
                  <button type="button" style={delBtnStyle} onClick={() => handleRemoveFromWishlist(id)}>
                    Remove
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}