import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  ActivityIndicator,
  TextInput,
} from "react-native";
import { MP } from "./Marketpricesstyles";
import { MaterialCommunityIcons, MaterialIcons, Ionicons } from "@expo/vector-icons";
import {
  useFonts,
  Poppins_400Regular,
  Poppins_600SemiBold,
  Poppins_700Bold,
  Poppins_800ExtraBold,
} from "@expo-google-fonts/poppins";
import Svg, { Polyline, Circle, Line } from "react-native-svg";

// ── Data ───────────────────────────────────────────────────────────────────────
const VEGETABLES = [
  {
    name: "Tomato",
    emoji: "🍅",
    district: "Colombo",
    current: 120,
    predicted: 98,
    trend: "down",
    weekPrices: [130, 125, 122, 120, 115, 105, 98],
    bestSell: "Sell today",
    bestSellReason: "Price dropping this week",
    category: "Fruit Vegetables",
  },
  {
    name: "Carrot",
    emoji: "🥕",
    district: "Dambulla",
    current: 95,
    predicted: 115,
    trend: "up",
    weekPrices: [88, 90, 92, 95, 100, 108, 115],
    bestSell: "Wait 3–4 days",
    bestSellReason: "Price rising steadily",
    category: "Root Vegetables",
  },
  {
    name: "Leeks",
    emoji: "🌿",
    district: "Nuwara Eliya",
    current: 80,
    predicted: 95,
    trend: "up",
    weekPrices: [75, 76, 78, 80, 85, 90, 95],
    bestSell: "Wait 5–7 days",
    bestSellReason: "Peak price expected end of week",
    category: "Leafy Greens",
  },
  {
    name: "Cabbage",
    emoji: "🥬",
    district: "Kandy",
    current: 60,
    predicted: 55,
    trend: "down",
    weekPrices: [65, 64, 62, 60, 58, 56, 55],
    bestSell: "Sell today",
    bestSellReason: "Gradual decline expected",
    category: "Leafy Greens",
  },
  {
    name: "Beans",
    emoji: "🫘",
    district: "Dambulla",
    current: 200,
    predicted: 230,
    trend: "up",
    weekPrices: [185, 190, 195, 200, 210, 220, 230],
    bestSell: "Wait 5–7 days",
    bestSellReason: "Strong demand expected",
    category: "Other",
  },
  {
    name: "Brinjal",
    emoji: "🍆",
    district: "Kurunegala",
    current: 140,
    predicted: 140,
    trend: "stable",
    weekPrices: [138, 140, 142, 140, 139, 141, 140],
    bestSell: "Sell anytime",
    bestSellReason: "Price stable this week",
    category: "Fruit Vegetables",
  },
];

const CATEGORIES = ["All", "Fruit Vegetables", "Leafy Greens", "Root Vegetables", "Other"];

// ── Sparkline chart ────────────────────────────────────────────────────────────
function Sparkline({ prices, trend }) {
  const W = 100, H = 36;
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const range = max - min || 1;
  const pts = prices.map((p, i) => {
    const x = (i / (prices.length - 1)) * W;
    const y = H - ((p - min) / range) * (H - 6) - 3;
    return `${x},${y}`;
  }).join(" ");

  const color = trend === "up" ? "#16a34a" : trend === "down" ? "#dc2626" : "#b45309";
  const lastX = W;
  const lastY = H - ((prices[prices.length - 1] - min) / range) * (H - 6) - 3;

  return (
    <Svg width={W} height={H}>
      <Polyline points={pts} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <Circle cx={lastX} cy={lastY} r="3.5" fill={color} />
    </Svg>
  );
}

// ── Trend badge ────────────────────────────────────────────────────────────────
function TrendBadge({ trend, current, predicted }) {
  const diff = predicted - current;
  const pct = Math.abs(Math.round((diff / current) * 100));
  const cfg = {
    up:     { bg: "#dcfce7", color: "#15803d", border: "#86efac", icon: "trending-up",   label: `+${pct}%` },
    down:   { bg: "#fee2e2", color: "#dc2626", border: "#fca5a5", icon: "trending-down", label: `-${pct}%` },
    stable: { bg: "#fef9c3", color: "#b45309", border: "#fde047", icon: "trending-neutral", label: `0%` },
  }[trend];
  return (
    <View style={[MP.trendBadge, { backgroundColor: cfg.bg, borderColor: cfg.border }]}>
      <MaterialCommunityIcons name={cfg.icon} size={14} color={cfg.color} />
      <Text style={[MP.trendBadgeText, { color: cfg.color }]}>{cfg.label}</Text>
    </View>
  );
}

// ── Vegetable Card ─────────────────────────────────────────────────────────────
function VegetableCard({ item }) {
  const isUp   = item.trend === "up";
  const isDown = item.trend === "down";

  const sellBg     = isUp   ? "#dcfce7" : isDown ? "#fff7ed" : "#fef9c3";
  const sellBorder = isUp   ? "#86efac" : isDown ? "#fed7aa" : "#fde047";
  const sellColor  = isUp   ? "#15803d" : isDown ? "#c2410c" : "#b45309";
  const sellIcon   = isUp   ? "clock-time-five-outline" : isDown ? "alarm" : "clock-outline";

  return (
    <View style={MP.card}>

      {/* ── Top row ── */}
      <View style={MP.cardTop}>
        {/* Emoji + name */}
        <View style={MP.emojiWrap}>
          <Text style={MP.emoji}>{item.emoji}</Text>
        </View>
        <View style={MP.cardTopInfo}>
          <Text style={MP.vegName}>{item.name}</Text>
          <View style={MP.districtRow}>
            <MaterialIcons name="location-on" size={12} color="#7a9e76" />
            <Text style={MP.districtText}>{item.district} Market</Text>
          </View>
        </View>
        <TrendBadge trend={item.trend} current={item.current} predicted={item.predicted} />
      </View>

      {/* ── Price row ── */}
      <View style={MP.priceRow}>
        <View style={MP.priceBlock}>
          <Text style={MP.priceLabel}>CURRENT</Text>
          <Text style={MP.priceValue}>Rs {item.current}</Text>
          <Text style={MP.priceUnit}>per kg</Text>
        </View>

        {/* Sparkline */}
        <View style={MP.sparkWrap}>
          <Sparkline prices={item.weekPrices} trend={item.trend} />
          <Text style={MP.sparkLabel}>7-day trend</Text>
        </View>

        <View style={[MP.priceBlock, MP.priceBlockRight]}>
          <Text style={MP.priceLabel}>PREDICTED</Text>
          <Text style={[
            MP.priceValue,
            { color: isUp ? "#15803d" : isDown ? "#dc2626" : "#b45309" }
          ]}>Rs {item.predicted}</Text>
          <Text style={MP.priceUnit}>per kg</Text>
        </View>
      </View>

      {/* ── Best sell suggestion ── */}
      <View style={[MP.sellBox, { backgroundColor: sellBg, borderColor: sellBorder }]}>
        <MaterialCommunityIcons name={sellIcon} size={18} color={sellColor} />
        <View style={MP.sellText}>
          <Text style={[MP.sellTitle, { color: sellColor }]}>{item.bestSell}</Text>
          <Text style={[MP.sellReason, { color: sellColor }]}>{item.bestSellReason}</Text>
        </View>
        <MaterialIcons name="lightbulb-outline" size={18} color={sellColor} />
      </View>

    </View>
  );
}

// ── Main Screen ────────────────────────────────────────────────────────────────
export default function MarketPrices({ navigation }) {
  const [fontsLoaded] = useFonts({
    Poppins_400Regular,
    Poppins_600SemiBold,
    Poppins_700Bold,
    Poppins_800ExtraBold,
  });

  const [search, setSearch]     = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  const filtered = VEGETABLES.filter(v => {
    const matchSearch   = v.name.toLowerCase().includes(search.toLowerCase());
    const matchCategory = activeCategory === "All" || v.category === activeCategory;
    return matchSearch && matchCategory;
  });

  const rising  = VEGETABLES.filter(v => v.trend === "up").length;
  const falling = VEGETABLES.filter(v => v.trend === "down").length;

  if (!fontsLoaded) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#f2f6f2" }}>
        <ActivityIndicator size="large" color="#2d7a4f" />
      </View>
    );
  }

  return (
    <View style={MP.root}>
      <StatusBar barStyle="light-content" backgroundColor="#1a4a2e" />

      {/* ── Header ── */}
      <View style={MP.header}>
        <TouchableOpacity style={MP.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={20} color="rgba(255,255,255,0.8)" />
          <Text style={MP.backText}>Back</Text>
        </TouchableOpacity>
        <Text style={MP.headerTitle}>Market Prices 📈</Text>
        <Text style={MP.headerSub}>Today's forecast · Updated just now</Text>

        {/* mini stats */}
        <View style={MP.headerStats}>
          <View style={MP.headerStat}>
            <MaterialCommunityIcons name="trending-up" size={14} color="#86efac" />
            <Text style={MP.headerStatText}>{rising} Rising</Text>
          </View>
          <View style={MP.headerStatDivider} />
          <View style={MP.headerStat}>
            <MaterialCommunityIcons name="trending-down" size={14} color="#fca5a5" />
            <Text style={MP.headerStatText}>{falling} Falling</Text>
          </View>
        </View>
      </View>

      {/* ── Search ── */}
      <View style={MP.searchWrap}>
        <MaterialIcons name="search" size={18} color="#7a9e76" />
        <TextInput
          style={MP.searchInput}
          placeholder="Search vegetable..."
          placeholderTextColor="#b0c8b0"
          value={search}
          onChangeText={setSearch}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch("")}>
            <MaterialIcons name="close" size={16} color="#7a9e76" />
          </TouchableOpacity>
        )}
      </View>

      {/* ── Category filter ── */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={MP.filterRow}
      >
        {CATEGORIES.map(cat => (
          <TouchableOpacity
            key={cat}
            style={[MP.filterChip, activeCategory === cat && MP.filterChipActive]}
            onPress={() => setActiveCategory(cat)}
          >
            <Text style={[MP.filterChipText, activeCategory === cat && MP.filterChipTextActive]}>
              {cat}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* ── Cards ── */}
      <ScrollView
        style={MP.scroll}
        contentContainerStyle={MP.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {filtered.length === 0 ? (
          <View style={MP.emptyBox}>
            <Text style={MP.emptyText}>No vegetables found</Text>
          </View>
        ) : (
          filtered.map(item => <VegetableCard key={item.name} item={item} />)
        )}
      </ScrollView>
    </View>
  );
}