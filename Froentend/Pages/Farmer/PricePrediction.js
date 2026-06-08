// Pages/Farmer/PricePrediction.js
import React, { useState, useEffect } from "react";
import {
  View, Text, ScrollView, TouchableOpacity, StatusBar,
  ActivityIndicator, Dimensions, StyleSheet,
} from "react-native";
import {
  useFonts, Poppins_400Regular, Poppins_500Medium,
  Poppins_600SemiBold, Poppins_700Bold, Poppins_800ExtraBold,
} from "@expo-google-fonts/poppins";
import { Ionicons } from "@expo/vector-icons";
import { BASE_URL } from "../../config";

const { width } = Dimensions.get("window");

const THEME = {
  primary:"#4a6741", primaryBg:"#e8f5e9", gold:"#b07d00",
  bg:"#f7f9f4", card:"#ffffff", border:"#dce8dc",
  textDark:"#1c3d1a", textMid:"#4a6741", textLight:"#7a9e76",
  red:"#c0392b", redBg:"#fdecea", amber:"#b07d00", amberBg:"#fff8e1",
};

// ─── MOCK PREDICTION DATA ─────────────────────────────────────────────────────
// Real API ready වූ විට BASE_URL/predictions endpoint ගෙන් ගන්නවා
const VEGETABLES = ["Carrot","Tomato","Broccoli","Leeks","Beetroot","Cabbage","Potato","Beans"];

function getMockPrediction(vegName) {
  const seed = vegName.charCodeAt(0);
  const base = 80 + (seed % 200);
  const trend = seed % 3 === 0 ? "up" : seed % 3 === 1 ? "down" : "stable";
  const weeks = ["W1","W2","W3","W4","W5","W6","W7","W8"];
  const history = weeks.map((w, i) => ({
    week: w,
    price: Math.round(base + Math.sin(i + seed) * 40 + i * (trend === "up" ? 8 : trend === "down" ? -5 : 2)),
  }));
  const predicted = Math.round(history[history.length - 1].price * (trend === "up" ? 1.12 : trend === "down" ? 0.88 : 1.03));
  const confidence = 72 + (seed % 20);
  const demand = seed % 3 === 0 ? "High" : seed % 3 === 1 ? "Low" : "Medium";
  const tips = {
    up:     "Prices are rising. Good time to harvest and sell soon.",
    down:   "Prices dropping. Consider storage or value-added processing.",
    stable: "Prices are stable. Steady supply recommended.",
  };
  return { history, predicted, confidence, trend, demand, tip: tips[trend], currentPrice: history[history.length - 1].price };
}

// ─── MINI BAR CHART ──────────────────────────────────────────────────────────
function BarChart({ data, predicted }) {
  const allPrices = [...data.map(d => d.price), predicted];
  const maxPrice  = Math.max(...allPrices);
  const chartH    = 120;
  const barW      = (width - 56) / (data.length + 1) - 6;

  return (
    <View style={{ flexDirection:"row", alignItems:"flex-end", height: chartH + 24, gap: 6, paddingTop: 8 }}>
      {data.map((d, i) => {
        const h = Math.round((d.price / maxPrice) * chartH);
        return (
          <View key={i} style={{ alignItems:"center", flex: 1 }}>
            <Text style={{ fontSize: 9, color: THEME.textLight, marginBottom: 2 }}>
              {d.price}
            </Text>
            <View style={{ width: barW, height: h, backgroundColor: THEME.primary, borderRadius: 4, opacity: 0.7 + i * 0.04 }} />
            <Text style={{ fontSize: 8, color: THEME.textLight, marginTop: 3 }}>{d.week}</Text>
          </View>
        );
      })}
      {/* Predicted bar */}
      <View style={{ alignItems:"center", flex: 1 }}>
        <Text style={{ fontSize: 9, color: THEME.gold, fontFamily:"Poppins_700Bold", marginBottom: 2 }}>
          {predicted}
        </Text>
        <View style={{
          width: barW, height: Math.round((predicted / maxPrice) * chartH),
          backgroundColor: THEME.gold, borderRadius: 4,
          borderWidth: 1.5, borderColor: THEME.gold, borderStyle: "dashed",
        }} />
        <Text style={{ fontSize: 8, color: THEME.gold, marginTop: 3, fontFamily:"Poppins_600SemiBold" }}>Next</Text>
      </View>
    </View>
  );
}

// ─── TREND BADGE ─────────────────────────────────────────────────────────────
function TrendBadge({ trend }) {
  const config = {
    up:     { icon:"trending-up",   color:"#2E7D32", bg:"#E8F5E9", label:"Rising" },
    down:   { icon:"trending-down", color: THEME.red, bg: THEME.redBg, label:"Falling" },
    stable: { icon:"remove",        color: THEME.gold, bg: THEME.amberBg, label:"Stable" },
  }[trend];

  return (
    <View style={{ flexDirection:"row", alignItems:"center", backgroundColor: config.bg,
      paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, gap: 4 }}>
      <Ionicons name={config.icon} size={14} color={config.color} />
      <Text style={{ fontSize: 12, fontFamily:"Poppins_600SemiBold", color: config.color }}>
        {config.label}
      </Text>
    </View>
  );
}

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────
export default function PricePrediction({ navigation, route }) {
  const { token, farmerId } = route?.params || {};
  const [selected, setSelected]   = useState(VEGETABLES[0]);
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading]     = useState(false);
  const [myVegs, setMyVegs]       = useState([]);

  const [fontsLoaded] = useFonts({
    Poppins_400Regular, Poppins_500Medium,
    Poppins_600SemiBold, Poppins_700Bold, Poppins_800ExtraBold,
  });

  // Try to load farmer's own vegetables from DB
  useEffect(() => {
    fetchMyVegetables();
  }, []);

  useEffect(() => {
    loadPrediction(selected);
  }, [selected]);

  async function fetchMyVegetables() {
    try {
      const res  = await fetch(`${BASE_URL}/farmers/${farmerId}/vegetables`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success && data.data?.length > 0) {
        // Use unique vegetable names from farmer's own listings
        const names = [...new Set(data.data.map(v => v.name))];
        setMyVegs(names);
        setSelected(names[0]);
      }
    } catch {
      // Fall back to generic list
    }
  }

  async function loadPrediction(vegName) {
    setLoading(true);
    try {
      // ── Real API call (uncomment when backend ready) ──────────────────
      // const res  = await fetch(`${BASE_URL}/predictions?vegetable=${vegName}&district=${farmerDistrict}`, {
      //   headers: { Authorization: `Bearer ${token}` },
      // });
      // const data = await res.json();
      // setPrediction(data);
      // ─────────────────────────────────────────────────────────────────

      // Mock (remove when API ready)
      await new Promise(r => setTimeout(r, 600));
      setPrediction(getMockPrediction(vegName));
    } catch {
      setPrediction(getMockPrediction(vegName));
    } finally {
      setLoading(false);
    }
  }

  const vegList = myVegs.length > 0 ? myVegs : VEGETABLES;

  if (!fontsLoaded) return null;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={THEME.bg} />

      {/* ── HEADER ──────────────────────────────────────────────────────── */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={THEME.textDark} />
        </TouchableOpacity>
        <View>
          <Text style={styles.headerTitle}>Price Prediction</Text>
          <Text style={styles.headerSub}>8-week market forecast</Text>
        </View>
        <View style={styles.aiBadge}>
          <Ionicons name="analytics-outline" size={14} color={THEME.gold} />
          <Text style={styles.aiText}>AI</Text>
        </View>
      </View>

      {/* ── VEGETABLE SELECTOR ──────────────────────────────────────────── */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chipScroll}
        contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}
      >
        {vegList.map(v => (
          <TouchableOpacity
            key={v}
            onPress={() => setSelected(v)}
            style={[styles.chip, selected === v && styles.chipActive]}
          >
            <Text style={[styles.chipText, selected === v && styles.chipTextActive]}>
              {v}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* ── CONTENT ─────────────────────────────────────────────────────── */}
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>

        {loading || !prediction ? (
          <View style={styles.loadingWrap}>
            <ActivityIndicator size="large" color={THEME.primary} />
            <Text style={styles.loadingText}>Analyzing market data...</Text>
          </View>
        ) : (
          <>
            {/* ── PRICE CARD ─────────────────────────────────────────── */}
            <View style={styles.card}>
              <View style={styles.priceRow}>
                <View>
                  <Text style={styles.priceLabel}>Predicted Next Week</Text>
                  <Text style={styles.priceVal}>Rs. {prediction.predicted}</Text>
                  <Text style={styles.priceSub}>Current: Rs. {prediction.currentPrice} / kg</Text>
                </View>
                <TrendBadge trend={prediction.trend} />
              </View>

              {/* Confidence bar */}
              <View style={{ marginTop: 16 }}>
                <View style={styles.confRow}>
                  <Text style={styles.confLabel}>Confidence</Text>
                  <Text style={styles.confVal}>{prediction.confidence}%</Text>
                </View>
                <View style={styles.confTrack}>
                  <View style={[styles.confFill, { width: `${prediction.confidence}%` }]} />
                </View>
              </View>
            </View>

            {/* ── CHART ──────────────────────────────────────────────── */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Price History + Forecast</Text>
              <Text style={styles.cardSub}>Rs / kg   •   <Text style={{ color: THEME.gold }}>■ predicted</Text></Text>
              <BarChart data={prediction.history} predicted={prediction.predicted} />
            </View>

            {/* ── STATS ROW ──────────────────────────────────────────── */}
            <View style={styles.statsRow}>
              <View style={[styles.statCard, { flex: 1 }]}>
                <Ionicons name="people-outline" size={20} color={THEME.primary} />
                <Text style={styles.statLabel}>Demand</Text>
                <Text style={[
                  styles.statVal,
                  prediction.demand === "High" && { color: "#2E7D32" },
                  prediction.demand === "Low"  && { color: THEME.red },
                ]}>
                  {prediction.demand}
                </Text>
              </View>
              <View style={[styles.statCard, { flex: 1 }]}>
                <Ionicons name="arrow-up-circle-outline" size={20} color={THEME.primary} />
                <Text style={styles.statLabel}>Change</Text>
                <Text style={[
                  styles.statVal,
                  prediction.trend === "up"   && { color: "#2E7D32" },
                  prediction.trend === "down" && { color: THEME.red },
                ]}>
                  {prediction.trend === "up"
                    ? `+${Math.round(((prediction.predicted - prediction.currentPrice) / prediction.currentPrice) * 100)}%`
                    : prediction.trend === "down"
                    ? `-${Math.round(((prediction.currentPrice - prediction.predicted) / prediction.currentPrice) * 100)}%`
                    : "~0%"}
                </Text>
              </View>
              <View style={[styles.statCard, { flex: 1 }]}>
                <Ionicons name="calendar-outline" size={20} color={THEME.primary} />
                <Text style={styles.statLabel}>Best Time</Text>
                <Text style={styles.statVal}>
                  {prediction.trend === "down" ? "Now" : "Next wk"}
                </Text>
              </View>
            </View>

            {/* ── TIP CARD ───────────────────────────────────────────── */}
            <View style={[styles.card, styles.tipCard]}>
              <View style={styles.tipHeader}>
                <Ionicons name="bulb-outline" size={18} color={THEME.gold} />
                <Text style={styles.tipTitle}>Farming Insight</Text>
              </View>
              <Text style={styles.tipText}>{prediction.tip}</Text>
            </View>

            {/* ── MONTHLY OVERVIEW ───────────────────────────────────── */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Monthly Market Snapshot</Text>
              {[
                { month:"January",  price: 160, note:"High demand – New Year" },
                { month:"April",    price: 210, note:"Dry season – low supply" },
                { month:"July",     price: 130, note:"Rainy season – surplus" },
                { month:"October",  price: 175, note:"Moderate demand" },
              ].map((m, i) => (
                <View key={i} style={styles.monthRow}>
                  <Text style={styles.monthName}>{m.month}</Text>
                  <View style={styles.monthBar}>
                    <View style={[styles.monthFill, { width: `${(m.price / 250) * 100}%` }]} />
                  </View>
                  <Text style={styles.monthPrice}>Rs.{m.price}</Text>
                </View>
              ))}
            </View>

            {/* ── DISCLAIMER ─────────────────────────────────────────── */}
            <View style={styles.disclaimer}>
              <Ionicons name="information-circle-outline" size={14} color={THEME.textLight} />
              <Text style={styles.disclaimerText}>
                {" "}Predictions are based on historical market data and seasonal trends.
                Actual prices may vary.
              </Text>
            </View>

            <View style={{ height: 32 }} />
          </>
        )}
      </ScrollView>
    </View>
  );
}

// ─── STYLES ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container:   { flex: 1, backgroundColor: THEME.bg },

  header: {
    flexDirection:"row", alignItems:"center",
    paddingHorizontal: 20, paddingTop: 52, paddingBottom: 14, gap: 12,
  },
  backBtn:     { marginRight: 4 },
  headerTitle: { fontSize: 20, fontFamily:"Poppins_800ExtraBold", color: THEME.textDark },
  headerSub:   { fontSize: 12, fontFamily:"Poppins_400Regular",   color: THEME.textLight },
  aiBadge: {
    marginLeft:"auto", flexDirection:"row", alignItems:"center",
    backgroundColor: THEME.amberBg, paddingHorizontal: 10, paddingVertical: 4,
    borderRadius: 20, gap: 4, borderWidth: 1, borderColor: "#f0d080",
  },
  aiText: { fontSize: 12, fontFamily:"Poppins_700Bold", color: THEME.gold },

  chipScroll:  { maxHeight: 48, marginBottom: 4 },
  chip: {
    paddingHorizontal: 16, paddingVertical: 8,
    borderRadius: 20, backgroundColor: THEME.card,
    borderWidth: 1, borderColor: THEME.border,
  },
  chipActive:     { backgroundColor: THEME.primary, borderColor: THEME.primary },
  chipText:       { fontSize: 13, fontFamily:"Poppins_500Medium", color: THEME.textMid },
  chipTextActive: { color:"#fff" },

  scroll: { padding: 16, gap: 14 },

  loadingWrap: { alignItems:"center", marginTop: 80, gap: 14 },
  loadingText: { fontSize: 14, fontFamily:"Poppins_500Medium", color: THEME.textLight },

  card: {
    backgroundColor: THEME.card, borderRadius: 18,
    padding: 16, marginBottom: 14,
    borderWidth: 1, borderColor: THEME.border,
  },
  cardTitle: { fontSize: 14, fontFamily:"Poppins_700Bold", color: THEME.textDark, marginBottom: 2 },
  cardSub:   { fontSize: 11, fontFamily:"Poppins_400Regular", color: THEME.textLight, marginBottom: 4 },

  priceRow:   { flexDirection:"row", justifyContent:"space-between", alignItems:"flex-start" },
  priceLabel: { fontSize: 12, fontFamily:"Poppins_500Medium", color: THEME.textLight, marginBottom: 4 },
  priceVal:   { fontSize: 30, fontFamily:"Poppins_800ExtraBold", color: THEME.textDark },
  priceSub:   { fontSize: 12, fontFamily:"Poppins_400Regular", color: THEME.textLight, marginTop: 2 },

  confRow:    { flexDirection:"row", justifyContent:"space-between", marginBottom: 6 },
  confLabel:  { fontSize: 12, fontFamily:"Poppins_500Medium", color: THEME.textLight },
  confVal:    { fontSize: 12, fontFamily:"Poppins_700Bold",   color: THEME.primary },
  confTrack: {
    height: 6, backgroundColor: THEME.primaryBg, borderRadius: 3, overflow:"hidden",
  },
  confFill:   { height: 6, backgroundColor: THEME.primary, borderRadius: 3 },

  statsRow:   { flexDirection:"row", gap: 10, marginBottom: 14 },
  statCard: {
    backgroundColor: THEME.card, borderRadius: 14, padding: 14,
    alignItems:"center", gap: 6,
    borderWidth: 1, borderColor: THEME.border,
  },
  statLabel:  { fontSize: 11, fontFamily:"Poppins_500Medium", color: THEME.textLight },
  statVal:    { fontSize: 15, fontFamily:"Poppins_700Bold",   color: THEME.textDark },

  tipCard:    { backgroundColor: THEME.amberBg, borderColor: "#f0d080" },
  tipHeader:  { flexDirection:"row", alignItems:"center", gap: 8, marginBottom: 8 },
  tipTitle:   { fontSize: 13, fontFamily:"Poppins_700Bold", color: THEME.gold },
  tipText:    { fontSize: 13, fontFamily:"Poppins_400Regular", color: "#7a5c00", lineHeight: 20 },

  monthRow:   { flexDirection:"row", alignItems:"center", gap: 10, marginBottom: 8 },
  monthName:  { fontSize: 12, fontFamily:"Poppins_500Medium", color: THEME.textDark, width: 72 },
  monthBar:   { flex: 1, height: 6, backgroundColor: THEME.primaryBg, borderRadius: 3, overflow:"hidden" },
  monthFill:  { height: 6, backgroundColor: THEME.primary, borderRadius: 3 },
  monthPrice: { fontSize: 11, fontFamily:"Poppins_600SemiBold", color: THEME.textMid, width: 50, textAlign:"right" },

  disclaimer: {
    flexDirection:"row", alignItems:"flex-start",
    backgroundColor: THEME.card, borderRadius: 12,
    padding: 12, marginBottom: 4,
    borderWidth: 1, borderColor: THEME.border,
  },
  disclaimerText: { fontSize: 11, fontFamily:"Poppins_400Regular", color: THEME.textLight, flex: 1, lineHeight: 18 },
});