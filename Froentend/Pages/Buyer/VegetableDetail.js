import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  SafeAreaView,
  ScrollView,
  ActivityIndicator,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

// ─── CONFIG ───────────────────────────────────────────────────────────────────
// ඔබේ backend URL eka දාන්න
const API_BASE_URL = "http://YOUR_API_URL/api";

// photos array empty නම් show කරන default image
const DEFAULT_IMAGE =
  "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=600";

// ─── HELPERS ──────────────────────────────────────────────────────────────────
function formatDate(dateStr) {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getInitials(firstName, lastName) {
  const f = (firstName || "?")[0].toUpperCase();
  const l = (lastName || "?")[0].toUpperCase();
  return f + l;
}

// ─── COMPONENT ────────────────────────────────────────────────────────────────
// navigation.navigate("VegetableDetail", { vegetableId: 14 })
// ─── DEMO MODE (api nathnam) ──────────────────────────────────────────────────
// Real API eka nathnam demo data use karanawa - remove karanawa API ready unama
const DEMO_DATA = {
  // vegetables table row
  id: 14,
  farmer_id: 1,
  name: "Carrot",
  category: "Root",
  price: 150,
  quantity: 50,
  harvest_date: "2026-04-15",
  district: "Kandy",
  description: "Fresh carrots directly from the farm. Rich in vitamins and natural sweetness.",
  photos: [],

  // farmers table row (joined)
  farmer: {
    id: 1,
    first_name: "Kamal",
    last_name: "Perera",
    mobile: "0771234567",
    email: "kamal@example.com",
    district: "Kandy",
    farm_name: "Perera Organic Farm",
    land_size: "5 acres",
    farming_practice: "Organic",
    surplus_capacity: 100,
  },
};

export default function VegetableDetailScreen({ navigation, route }) {
  // route.params eka ගේ vegetable id ගන්නවා
  const { vegetableId } = route?.params || { vegetableId: 14 };

  // ─── STATE ──────────────────────────────────────────────────────────────────
  const [vegetable, setVegetable] = useState(null); // vegetables table row
  const [farmer, setFarmer]       = useState(null); // farmers table row
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState(null);
  const [qty, setQty]             = useState(1);
  const [activePhoto, setActivePhoto] = useState(0);
  const [addingToCart, setAddingToCart] = useState(false);

  // ─── FETCH ──────────────────────────────────────────────────────────────────
  useEffect(() => {
    fetchVegetableDetail();
  }, [vegetableId]);

  async function fetchVegetableDetail() {
    try {
      setLoading(true);
      setError(null);

      // ─── Option 1: Single endpoint (vegetable + farmer joined) ───────────────
      // Backend query:
      //   SELECT v.*, f.first_name, f.last_name, f.mobile, f.email,
      //          f.district as farmer_district, f.farm_name,
      //          f.land_size, f.farming_practice, f.surplus_capacity
      //   FROM vegetables v
      //   JOIN farmers f ON v.farmer_id = f.id
      //   WHERE v.id = $1
      // ────────────────────────────────────────────────────────────────────────
      const res = await fetch(`${API_BASE_URL}/vegetables/${vegetableId}`);

      if (!res.ok) throw new Error(`Server error: ${res.status}`);

      const data = await res.json();

      // API response example:
      // {
      //   id, farmer_id, name, category, price, quantity,
      //   harvest_date, district, description, photos,
      //   farmer: { id, first_name, last_name, mobile, email,
      //             district, farm_name, land_size,
      //             farming_practice, surplus_capacity }
      // }

      setVegetable(data);
      setFarmer(data.farmer);

    } catch (err) {
      console.warn("API fetch failed, using demo data:", err.message);

      // API fail නම් demo data use කරනවා
      setVegetable(DEMO_DATA);
      setFarmer(DEMO_DATA.farmer);
      // Real error show කරන්න:
      // setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // ─── ADD TO CART ────────────────────────────────────────────────────────────
  async function handleAddToCart() {
    if (!vegetable) return;

    try {
      setAddingToCart(true);

      const res = await fetch(`${API_BASE_URL}/cart`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vegetable_id: vegetable.id,
          farmer_id:    vegetable.farmer_id,
          quantity:     qty,
          price:        vegetable.price,
        }),
      });

      if (!res.ok) throw new Error("Cart update failed");

      Alert.alert("Added to Cart", `${qty} kg of ${vegetable.name} added!`);
    } catch (err) {
      Alert.alert("Success (Demo)", `${qty} kg of ${vegetable?.name} added!`);
    } finally {
      setAddingToCart(false);
    }
  }

  // ─── photos array handle ─────────────────────────────────────────────────────
  function getPhotoUri() {
    if (
      vegetable?.photos &&
      Array.isArray(vegetable.photos) &&
      vegetable.photos.length > 0
    ) {
      return { uri: vegetable.photos[activePhoto] };
    }
    return { uri: DEFAULT_IMAGE };
  }

  // ─── LOADING ────────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4CAF50" />
        <Text style={styles.loadingText}>Loading...</Text>
      </SafeAreaView>
    );
  }

  // ─── ERROR ──────────────────────────────────────────────────────────────────
  if (error) {
    return (
      <SafeAreaView style={styles.errorContainer}>
        <Ionicons name="alert-circle-outline" size={48} color="#E53935" />
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryBtn} onPress={fetchVegetableDetail}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  if (!vegetable) return null;

  const hasPhotos =
    vegetable.photos && Array.isArray(vegetable.photos) && vegetable.photos.length > 0;
  const totalPrice = (vegetable.price * qty).toLocaleString();

  // ─── UI ─────────────────────────────────────────────────────────────────────
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* ── BACK BUTTON ─────────────────────────────────────────────────── */}
      <TouchableOpacity
        style={styles.backBtn}
        onPress={() => navigation?.goBack()}
      >
        <Ionicons name="chevron-back" size={24} color="#000" />
      </TouchableOpacity>

      {/* ── HARVEST DATE BADGE ───────────────────────────────────────────── */}
      <View style={styles.harvestBadge}>
        <Ionicons name="calendar-outline" size={12} color="#2E7D32" />
        <Text style={styles.harvestText}>
          {" "}Harvest: {formatDate(vegetable.harvest_date)}
        </Text>
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* ── MAIN IMAGE ────────────────────────────────────────────────── */}
        <Image source={getPhotoUri()} style={styles.bigImage} />

        {/* ── PHOTO THUMBNAILS (photos[] array) ─────────────────────────── */}
        {hasPhotos && vegetable.photos.length > 1 && (
          <View style={styles.thumbRow}>
            {vegetable.photos.map((p, i) => (
              <TouchableOpacity key={i} onPress={() => setActivePhoto(i)}>
                <Image
                  source={{ uri: p }}
                  style={[
                    styles.thumb,
                    activePhoto === i && styles.thumbActive,
                  ]}
                />
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* ── CARD ──────────────────────────────────────────────────────── */}
        <View style={styles.card}>

          {/* Title + Category badge */}
          <View style={styles.titleRow}>
            <Text style={styles.title}>{vegetable.name}</Text>
            <View style={styles.catBadge}>
              <Text style={styles.catText}>{vegetable.category}</Text>
            </View>
          </View>

          {/* District */}
          <View style={styles.metaRow}>
            <Ionicons name="location-outline" size={14} color="#4CAF50" />
            <Text style={styles.metaText}> {vegetable.district}</Text>
          </View>

          {/* Price */}
          <Text style={styles.price}>Rs. {vegetable.price.toLocaleString()} / kg</Text>

          {/* Description */}
          <Text style={styles.desc}>
            {vegetable.description || "Fresh from the farm."}
          </Text>

          {/* ── STOCK INFO ──────────────────────────────────────────────── */}
          <View style={styles.infoRow}>
            <View style={styles.infoChip}>
              <Text style={styles.chipLabel}>Available</Text>
              <Text style={styles.chipVal}>{vegetable.quantity} kg</Text>
            </View>
            <View style={styles.infoChip}>
              <Text style={styles.chipLabel}>Category</Text>
              <Text style={styles.chipVal}>{vegetable.category}</Text>
            </View>
            <View style={styles.infoChip}>
              <Text style={styles.chipLabel}>District</Text>
              <Text style={styles.chipVal}>{vegetable.district}</Text>
            </View>
          </View>

          <View style={styles.divider} />

          {/* ── FARMER CARD (farmers table) ──────────────────────────────── */}
          {farmer && (
            <>
              <Text style={styles.sectionLabel}>Farmer Details</Text>
              <View style={styles.farmerCard}>

                {/* Avatar with initials */}
                <View style={styles.farmerAvatar}>
                  <Text style={styles.avatarText}>
                    {getInitials(farmer.first_name, farmer.last_name)}
                  </Text>
                </View>

                {/* Farmer info */}
                <View style={styles.farmerInfo}>
                  <Text style={styles.farmerName}>
                    {farmer.first_name} {farmer.last_name}
                  </Text>
                  <Text style={styles.farmerMeta}>
                    {farmer.farm_name}
                  </Text>
                  <Text style={styles.farmerMeta}>
                    {farmer.district} • {farmer.farming_practice}
                  </Text>
                </View>

                {/* Call button - farmer.mobile */}
                <TouchableOpacity style={styles.callBtn}>
                  <Ionicons name="call-outline" size={18} color="#4CAF50" />
                </TouchableOpacity>

              </View>

              {/* Extra farmer stats */}
              <View style={styles.infoRow}>
                <View style={styles.infoChip}>
                  <Text style={styles.chipLabel}>Land Size</Text>
                  <Text style={styles.chipVal}>{farmer.land_size || "—"}</Text>
                </View>
                <View style={styles.infoChip}>
                  <Text style={styles.chipLabel}>Practice</Text>
                  <Text style={styles.chipVal}>{farmer.farming_practice || "—"}</Text>
                </View>
                <View style={styles.infoChip}>
                  <Text style={styles.chipLabel}>Surplus</Text>
                  <Text style={styles.chipVal}>{farmer.surplus_capacity ?? "—"} kg</Text>
                </View>
              </View>
            </>
          )}

          <View style={styles.divider} />

          {/* ── QUANTITY + CART ──────────────────────────────────────────── */}
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalPrice}>Rs. {totalPrice}</Text>
          </View>

          <View style={styles.bottom}>

            {/* Qty selector */}
            <View style={styles.qtyBox}>
              <TouchableOpacity onPress={() => setQty(Math.max(1, qty - 1))}>
                <Text style={styles.qtyBtn}>-</Text>
              </TouchableOpacity>
              <Text style={styles.qtyText}>{qty} kg</Text>
              <TouchableOpacity
                onPress={() =>
                  setQty(Math.min(vegetable.quantity, qty + 1))
                }
              >
                <Text style={styles.qtyBtn}>+</Text>
              </TouchableOpacity>
            </View>

            {/* Add to cart */}
          <TouchableOpacity
  style={[
    styles.cartBtn,
    addingToCart && styles.cartBtnDisabled,
  ]}
  onPress={async () => {
    try {
      await handleAddToCart();   // keep your API logic
      navigation.navigate("CartScreen"); // ✅ go to cart screen
    } catch (error) {
      console.log(error);
    }
  }}
  disabled={addingToCart}
>
  {addingToCart ? (
    <ActivityIndicator size="small" color="#fff" />
  ) : (
    <>
      <Ionicons name="cart-outline" size={18} color="#fff" />
      <Text style={styles.cartText}> Add to Cart</Text>
    </>
  )}
</TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── STYLES ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#E8F5E9",
  },

  // Loading / Error
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#E8F5E9",
    gap: 12,
  },
  loadingText: {
    color: "#4CAF50",
    fontSize: 14,
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#E8F5E9",
    padding: 24,
    gap: 12,
  },
  errorText: {
    fontSize: 14,
    color: "#E53935",
    textAlign: "center",
  },
  retryBtn: {
    backgroundColor: "#4CAF50",
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 10,
  },
  retryText: {
    color: "#fff",
    fontWeight: "600",
  },

  // Back button
  backBtn: {
    position: "absolute",
    top: 50,
    left: 20,
    zIndex: 10,
    backgroundColor: "#fff",
    padding: 8,
    borderRadius: 10,
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },

  // Harvest date badge
  harvestBadge: {
    position: "absolute",
    top: 52,
    right: 20,
    zIndex: 10,
    backgroundColor: "rgba(255,255,255,0.92)",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    flexDirection: "row",
    alignItems: "center",
    elevation: 3,
  },
  harvestText: {
    fontSize: 11,
    color: "#2E7D32",
    fontWeight: "500",
  },

  // Scroll
  scroll: {
    flex: 1,
  },

  // Main image (photos[])
  bigImage: {
    width: "100%",
    height: 300,
    resizeMode: "cover",
  },

  // Photo thumbnails
  thumbRow: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 8,
    backgroundColor: "#E8F5E9",
  },
  thumb: {
    width: 52,
    height: 52,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: "transparent",
  },
  thumbActive: {
    borderColor: "#4CAF50",
  },

  // Card
  card: {
    flex: 1,
    backgroundColor: "#fff",
    marginTop: -24,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 22,
    elevation: 8,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 15,
    shadowOffset: { width: 0, height: -4 },
  },

  // Title row
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 6,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    flex: 1,
  },
  catBadge: {
    backgroundColor: "#E8F5E9",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    marginLeft: 8,
  },
  catText: {
    fontSize: 11,
    color: "#2E7D32",
    fontWeight: "600",
  },

  // Meta
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  metaText: {
    fontSize: 13,
    color: "#4CAF50",
    fontWeight: "500",
  },

  price: {
    fontSize: 22,
    fontWeight: "700",
    marginVertical: 6,
  },

  desc: {
    fontSize: 14,
    color: "#666",
    lineHeight: 22,
    marginVertical: 10,
  },

  // Info chips
  infoRow: {
    flexDirection: "row",
    gap: 8,
    marginVertical: 10,
  },
  infoChip: {
    flex: 1,
    backgroundColor: "#F9FBE7",
    borderRadius: 10,
    padding: 10,
    alignItems: "center",
    borderWidth: 0.5,
    borderColor: "#DCEDC8",
  },
  chipLabel: {
    fontSize: 10,
    color: "#689F38",
    marginBottom: 2,
  },
  chipVal: {
    fontSize: 13,
    fontWeight: "600",
    color: "#33691E",
  },

  divider: {
    height: 0.5,
    backgroundColor: "#eee",
    marginVertical: 14,
  },

  sectionLabel: {
    fontSize: 12,
    color: "#999",
    fontWeight: "500",
    marginBottom: 8,
  },

  // Farmer card
  farmerCard: {
    flexDirection: "row",
    backgroundColor: "#F1F8E9",
    borderRadius: 14,
    padding: 12,
    alignItems: "center",
    borderWidth: 0.5,
    borderColor: "#C8E6C9",
    marginBottom: 10,
  },
  farmerAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#4CAF50",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  avatarText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "700",
  },
  farmerInfo: {
    flex: 1,
  },
  farmerName: {
    fontSize: 14,
    fontWeight: "700",
    color: "#2E7D32",
  },
  farmerMeta: {
    fontSize: 12,
    color: "#558B2F",
    marginTop: 1,
  },
  callBtn: {
    padding: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#C8E6C9",
    backgroundColor: "#fff",
  },

  // Total
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  totalLabel: {
    fontSize: 14,
    color: "#999",
  },
  totalPrice: {
    fontSize: 20,
    fontWeight: "700",
    color: "#2E7D32",
  },

  // Bottom
  bottom: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  qtyBox: {
    flexDirection: "row",
    backgroundColor: "#f1f1f1",
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    alignItems: "center",
  },
  qtyBtn: {
    fontSize: 22,
    paddingHorizontal: 10,
    color: "#333",
  },
  qtyText: {
    fontSize: 15,
    fontWeight: "600",
    minWidth: 44,
    textAlign: "center",
  },
  cartBtn: {
    flexDirection: "row",
    backgroundColor: "#4CAF50",
    paddingHorizontal: 22,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
  },
  cartBtnDisabled: {
    backgroundColor: "#A5D6A7",
  },
  cartText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 15,
  },
});