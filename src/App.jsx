const WISHLIST_API = `${API_BASE}/wishlists`;
const WISHLIST_ITEMS_API = `${API_BASE}/wishlist-items`;

const [wishlist, setWishlist] = useState(null);
const [wishlistItems, setWishlistItems] = useState([]);

const getProductId = (product) => product?.productId ?? product?.id;

// 1. Load wishlist & wishlist items from backend
const fetchWishlistData = async (currentUser) => {
  try {
    const wishRes = await fetch(WISHLIST_API);
    if (!wishRes.ok) return;
    const wishlists = await wishRes.json();

    const currentUserId = currentUser?.userId ?? currentUser?.id;
    let activeWishlist = currentUserId
      ? wishlists.find((w) => (w.user?.userId ?? w.user?.id) === currentUserId)
      : wishlists[0];

    if (!activeWishlist && currentUserId) {
      const createRes = await fetch(WISHLIST_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user: { userId: currentUserId } }),
      });
      if (createRes.ok) {
        activeWishlist = await createRes.json();
      }
    }

    setWishlist(activeWishlist || null);

    const itemsRes = await fetch(WISHLIST_ITEMS_API);
    if (!itemsRes.ok) return;
    const allItems = await itemsRes.json();

    const activeWishlistId = activeWishlist?.wishlistId ?? activeWishlist?.id;
    const filteredItems = activeWishlistId
      ? allItems.filter(
          (item) => (item.wishlist?.wishlistId ?? item.wishlist?.id) === activeWishlistId
        )
      : allItems;

    setWishlistItems(filteredItems);
  } catch (err) {
    console.error("Wishlist load error:", err);
  }
};

// 2. Add product to wishlist (POST /api/wishlist-items)
const handleAddToWishlist = async (product) => {
  const activeWishlistId = wishlist?.wishlistId ?? wishlist?.id;
  const prodId = getProductId(product);
  if (!activeWishlistId || !prodId) return;

  try {
    const res = await fetch(WISHLIST_ITEMS_API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        wishlist: { wishlistId: activeWishlistId },
        product: { id: prodId, productId: prodId },
      }),
    });
    if (res.ok) {
      const savedItem = await res.json();
      setWishlistItems((prev) => [...prev, savedItem]);
    }
  } catch (err) {
    console.error("Add wishlist item error:", err);
  }
};

// 3. Remove item from wishlist (DELETE /api/wishlist-items/{wishlistItemId})
const handleRemoveFromWishlist = async (wishlistItemId) => {
  try {
    const res = await fetch(`${WISHLIST_ITEMS_API}/${wishlistItemId}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setWishlistItems((prev) =>
        prev.filter((item) => (item.wishlistItemId ?? item.id) !== wishlistItemId)
      );
    }
  } catch (err) {
    console.error("Remove wishlist item error:", err);
  }
};