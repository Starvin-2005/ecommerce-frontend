import { useEffect, useState } from "react";

const API_BASE = "http://localhost:3031/api";
const WISHLIST_API = `${API_BASE}/wishlists`;
const WISHLIST_ITEMS_API = `${API_BASE}/wishlist-items`;
const CART_API = `${API_BASE}/carts`;
const CART_ITEMS_API = `${API_BASE}/cart-items`;

const getUserId = (u) => u?.userId ?? u?.id;
const getProductId = (p) => p?.productId ?? p?.id;
const getWishlistId = (w) => w?.wishlistId ?? w?.id;
const getWishlistItemId = (item) => item?.wishlistItemId ?? item?.id;
const getCartId = (c) => c?.cartId ?? c?.id;
const getCartItemId = (item) => item?.cartItemId ?? item?.id;

const parseJsonSafe = async (res) => {
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};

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

const cartBtnStyle = {
  padding: "5px 10px",
  borderRadius: "6px",
  border: "1px solid #22c55e",
  background: "transparent",
  color: "#86efac",
  cursor: "pointer",
};

const qtyBtnStyle = {
  padding: "2px 8px",
  borderRadius: "6px",
  border: "1px solid #52525b",
  background: "#27272a",
  color: "#fff",
  cursor: "pointer",
  fontWeight: "600",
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
  const [wishlist, setWishlist] = useState(null);
  const [wishlistItems, setWishlistItems] = useState([]);
  const [cart, setCart] = useState(null);
  const [cartItems, setCartItems] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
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
      .then((data) => {
        const list = Array.isArray(data) ? data : [];
        setUsers(list);
        if (list.length > 0) {
          setCurrentUser((prev) => prev ?? list[0]);
        }
      })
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

  const fetchWishlistData = async (activeUser = currentUser) => {
    try {
      const wishRes = await fetch(WISHLIST_API);
      if (!wishRes.ok) return;
      const wishlists = await wishRes.json();
      const list = Array.isArray(wishlists) ? wishlists : [];

      const activeUserId = getUserId(activeUser);
      let activeWishlist =
        activeUserId != null
          ? list.find((w) => getUserId(w.user) === activeUserId)
          : list[0];

      if (!activeWishlist && activeUserId != null) {
        const createRes = await fetch(WISHLIST_API, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ user: { userId: activeUserId } }),
        });
        if (createRes.ok) {
          activeWishlist = await parseJsonSafe(createRes);
        }
      }

      setWishlist(activeWishlist || null);

      const itemsRes = await fetch(WISHLIST_ITEMS_API);
      if (!itemsRes.ok) return;
      const allItems = await itemsRes.json();
      const itemsList = Array.isArray(allItems) ? allItems : [];

      const activeWishlistId = getWishlistId(activeWishlist);
      const filteredItems =
        activeWishlistId != null
          ? itemsList.filter(
              (item) => (item.wishlistId ?? getWishlistId(item.wishlist)) === activeWishlistId
            )
          : itemsList;

      setWishlistItems(filteredItems);
    } catch (err) {
      console.error("Wishlist load error:", err);
    }
  };

  const fetchCartData = async (activeUser = currentUser) => {
    try {
      const cartRes = await fetch(CART_API);
      if (!cartRes.ok) return;
      const carts = await cartRes.json();
      const list = Array.isArray(carts) ? carts : [];

      const activeUserId = getUserId(activeUser);
      let activeCart =
        activeUserId != null
          ? list.find((c) => getUserId(c.user) === activeUserId)
          : list[0];

      if (!activeCart && activeUserId != null) {
        const createRes = await fetch(CART_API, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            createdAt: new Date().toISOString(),
            user: { userId: activeUserId },
          }),
        });
        if (createRes.ok) {
          activeCart = await parseJsonSafe(createRes);
        }
      }

      setCart(activeCart || null);

      const itemsRes = await fetch(CART_ITEMS_API);
      if (!itemsRes.ok) return;
      const allItems = await itemsRes.json();
      const itemsList = Array.isArray(allItems) ? allItems : [];

      const activeCartId = getCartId(activeCart);
      const filteredItems =
        activeCartId != null
          ? itemsList.filter(
              (item) => (item.cartId ?? getCartId(item.cart)) === activeCartId
            )
          : itemsList;

      setCartItems(filteredItems);
    } catch (err) {
      console.error("Cart load error:", err);
    }
  };

  useEffect(() => {
    loadUsers();
    loadProducts();
    fetchWishlistData(null);
    fetchCartData(null);
  }, []);

  useEffect(() => {
    if (currentUser) {
      fetchWishlistData(currentUser);
      fetchCartData(currentUser);
    }
  }, [currentUser]);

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
    setEditingUserId(getUserId(u));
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
    setEditingProductId(getProductId(p));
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
      const res = await fetch(`${API_BASE}/products/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editProductName,
          price: Number(editProductPrice),
        }),
      });
      if (!res.ok) throw new Error(`Update Product failed (HTTP ${res.status})`);

      setEditingProductId(null);
      setStatusMsg("Product updated successfully!");
      loadProducts();
      fetchWishlistData(currentUser);
      fetchCartData(currentUser);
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
      loadProducts();
      fetchWishlistData(currentUser);
      fetchCartData(currentUser);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAddToWishlist = async (product) => {
    const prodId = getProductId(product);
    if (prodId == null) return;

    setError("");
    setStatusMsg("");

    const alreadyExists = wishlistItems.some(
      (item) => getProductId(item.product) === prodId
    );
    if (alreadyExists) {
      setStatusMsg("Already in Wishlist!");
      return;
    }

    let activeWishlistId = getWishlistId(wishlist);
    const activeUserId = getUserId(currentUser);

    try {
      if (activeWishlistId == null && activeUserId != null) {
        const createRes = await fetch(WISHLIST_API, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ user: { userId: activeUserId } }),
        });
        if (createRes.ok) {
          const created = await parseJsonSafe(createRes);
          setWishlist(created);
          activeWishlistId = getWishlistId(created);
        }
      }

      if (activeWishlistId == null) {
        setError("Active wishlist not found");
        return;
      }

      const res = await fetch(WISHLIST_ITEMS_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          wishlist: { wishlistId: activeWishlistId },
          product: { id: prodId },
        }),
      });
      if (!res.ok) throw new Error(`Add Wishlist failed (HTTP ${res.status})`);

      const savedItem = (await parseJsonSafe(res)) || {};
      const fullItem = {
        ...savedItem,
        wishlist: savedItem.wishlist ?? { wishlistId: activeWishlistId },
        product: {
          ...(savedItem.product && typeof savedItem.product === "object" ? savedItem.product : {}),
          id: prodId,
          name:
            savedItem.product?.name ??
            savedItem.product?.productName ??
            product.name ??
            product.productName,
          price: savedItem.product?.price ?? product.price,
        },
      };

      setWishlistItems((prev) => [...prev, fullItem]);
      setStatusMsg(`${product.name ?? product.productName} added to Wishlist!`);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRemoveFromWishlist = async (wishlistItemId) => {
    if (wishlistItemId == null) return;
    setError("");
    setStatusMsg("");

    try {
      const res = await fetch(`${WISHLIST_ITEMS_API}/${wishlistItemId}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error(`Remove Wishlist failed (HTTP ${res.status})`);

      setWishlistItems((prev) =>
        prev.filter((item) => getWishlistItemId(item) !== wishlistItemId)
      );
      setStatusMsg("Removed from Wishlist!");
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAddToCart = async (product) => {
    const prodId = getProductId(product);
    if (prodId == null) return;

    setError("");
    setStatusMsg("");

    const unitPrice = Number(product.price ?? 0);
    let activeCartId = getCartId(cart);
    const activeUserId = getUserId(currentUser);

    try {
      if (activeCartId == null && activeUserId != null) {
        const createRes = await fetch(CART_API, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            createdAt: new Date().toISOString(),
            user: { userId: activeUserId },
          }),
        });
        if (createRes.ok) {
          const created = await parseJsonSafe(createRes);
          setCart(created);
          activeCartId = getCartId(created);
        }
      }

      if (activeCartId == null) {
        setError("Active cart not found");
        return;
      }

      const existingItem = cartItems.find(
        (item) => getProductId(item.product) === prodId
      );

      if (existingItem) {
        const existingId = getCartItemId(existingItem);
        const nextQty = (Number(existingItem.quantity) || 1) + 1;
        const itemPrice = Number(existingItem.price ?? unitPrice);

        const res = await fetch(`${CART_ITEMS_API}/${existingId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            quantity: nextQty,
            price: itemPrice,
            cart: { cartId: activeCartId },
            product: { id: prodId },
          }),
        });
        if (!res.ok) throw new Error(`Update Cart item failed (HTTP ${res.status})`);

        const updatedItem = await parseJsonSafe(res);
        setCartItems((prev) =>
          prev.map((item) =>
            getCartItemId(item) === existingId
              ? {
                  ...item,
                  ...(updatedItem && typeof updatedItem === "object" ? updatedItem : {}),
                  quantity: updatedItem?.quantity ?? nextQty,
                  price: updatedItem?.price ?? itemPrice,
                  product: item.product,
                }
              : item
          )
        );
        setStatusMsg(`${product.name ?? product.productName} quantity updated (${nextQty}) in Cart!`);
        return;
      }

      const res = await fetch(CART_ITEMS_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          quantity: 1,
          price: unitPrice,
          cart: { cartId: activeCartId },
          product: { id: prodId },
        }),
      });
      if (!res.ok) throw new Error(`Add Cart item failed (HTTP ${res.status})`);

      const savedItem = (await parseJsonSafe(res)) || {};
      const fullItem = {
        ...savedItem,
        quantity: savedItem.quantity ?? 1,
        price: savedItem.price ?? unitPrice,
        cart: savedItem.cart ?? { cartId: activeCartId },
        product: {
          ...(savedItem.product && typeof savedItem.product === "object" ? savedItem.product : {}),
          id: prodId,
          name:
            savedItem.product?.name ??
            savedItem.product?.productName ??
            product.name ??
            product.productName,
          price: savedItem.product?.price ?? unitPrice,
        },
      };

      setCartItems((prev) => [...prev, fullItem]);
      setStatusMsg(`${product.name ?? product.productName} added to Cart!`);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleUpdateCartQuantity = async (item, delta) => {
    const itemId = getCartItemId(item);
    if (itemId == null) return;

    setError("");
    setStatusMsg("");

    const currentQty = Number(item.quantity) || 1;
    const nextQty = currentQty + delta;

    if (nextQty < 1) {
      await handleRemoveFromCart(itemId);
      return;
    }

    const activeCartId = item.cartId ?? getCartId(item.cart) ?? getCartId(cart);
    const prodId = getProductId(item.product) ?? item.productId;
    const unitPrice = Number(item.price ?? item.product?.price ?? 0);

    try {
      const res = await fetch(`${CART_ITEMS_API}/${itemId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          quantity: nextQty,
          price: unitPrice,
          ...(activeCartId != null ? { cart: { cartId: activeCartId } } : {}),
          ...(prodId != null ? { product: { id: prodId } } : {}),
        }),
      });
      if (!res.ok) throw new Error(`Update Cart quantity failed (HTTP ${res.status})`);

      const updated = (await parseJsonSafe(res)) || {};
      setCartItems((prev) =>
        prev.map((ci) =>
          getCartItemId(ci) === itemId
            ? {
                ...ci,
                ...(typeof updated === "object" ? updated : {}),
                quantity: updated.quantity ?? nextQty,
                price: updated.price ?? unitPrice,
                product: ci.product,
              }
            : ci
        )
      );
      setStatusMsg(`Cart quantity updated (${nextQty})!`);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRemoveFromCart = async (cartItemId) => {
    if (cartItemId == null) return;

    setError("");
    setStatusMsg("");

    try {
      const res = await fetch(`${CART_ITEMS_API}/${cartItemId}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error(`Remove Cart item failed (HTTP ${res.status})`);

      setCartItems((prev) =>
        prev.filter((item) => getCartItemId(item) !== cartItemId)
      );
      setStatusMsg("Removed from Cart!");
    } catch (err) {
      setError(err.message);
    }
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

  const cartTotal = cartItems.reduce((sum, item) => {
    const qty = Number(item.quantity) || 1;
    const unitPrice = Number(item.price ?? item.product?.price ?? 0);
    return sum + qty * unitPrice;
  }, 0);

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
            const id = getUserId(u);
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
            const id = getProductId(p);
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
                      <button type="button" style={cartBtnStyle} onClick={() => handleAddToCart(p)}>
                        + Cart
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
        <h2 style={{ marginTop: 0 }}>Wishlist ({wishlistItems.length})</h2>
        {wishlistItems.length === 0 ? (
          <p style={{ color: "#a1a1aa", margin: 0 }}>No items in wishlist yet.</p>
        ) : (
          <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
            {wishlistItems.map((item, idx) => {
              const itemId = getWishlistItemId(item);
              const prod = item.product ?? item;
              const prodName = prod.name ?? prod.productName ?? "Item";
              const prodPrice = prod.price;
              return (
                <li
                  key={itemId ?? idx}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "8px 0",
                    borderBottom: "1px solid #27272a",
                  }}
                >
                  <span>{prodName} {prodPrice !== undefined && prodPrice !== "" ? `— ₹${prodPrice}` : ""}</span>
                  <button type="button" style={delBtnStyle} onClick={() => handleRemoveFromWishlist(itemId)}>
                    Remove
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div style={boxStyle}>
        <h2 style={{ marginTop: 0 }}>Cart ({cartItems.length})</h2>
        {cartItems.length === 0 ? (
          <p style={{ color: "#a1a1aa", margin: 0 }}>No items in cart yet.</p>
        ) : (
          <>
            <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
              {cartItems.map((item, idx) => {
                const itemId = getCartItemId(item);
                const prod = item.product ?? item;
                const prodName = prod.name ?? prod.productName ?? "Item";
                const qty = Number(item.quantity) || 1;
                const unitPrice = Number(item.price ?? prod.price ?? 0);
                const subtotal = qty * unitPrice;

                return (
                  <li
                    key={itemId ?? idx}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "8px",
                      padding: "8px 0",
                      borderBottom: "1px solid #27272a",
                    }}
                  >
                    <span>
                      {prodName} — ₹{unitPrice} × {qty} = <strong>₹{subtotal}</strong>
                    </span>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                      <button
                        type="button"
                        style={qtyBtnStyle}
                        onClick={() => handleUpdateCartQuantity(item, -1)}
                      >
                        -
                      </button>
                      <span>{qty}</span>
                      <button
                        type="button"
                        style={qtyBtnStyle}
                        onClick={() => handleUpdateCartQuantity(item, 1)}
                      >
                        +
                      </button>
                      <button
                        type="button"
                        style={delBtnStyle}
                        onClick={() => handleRemoveFromCart(itemId)}
                      >
                        Remove
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
            <p style={{ marginTop: "12px", marginBottom: 0, fontWeight: "700", textAlign: "right" }}>
              Total: ₹{cartTotal}
            </p>
          </>
        )}
      </div>
    </div>
  );
}