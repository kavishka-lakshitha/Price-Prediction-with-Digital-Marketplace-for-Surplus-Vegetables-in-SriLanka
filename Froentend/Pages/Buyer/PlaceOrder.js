import React, { useState } from "react";
import {
  View, Text, TouchableOpacity, ScrollView,
  StatusBar, ActivityIndicator, Alert, Linking,
} from "react-native";
import {
  useFonts, Poppins_400Regular, Poppins_500Medium,
  Poppins_600SemiBold, Poppins_700Bold, Poppins_800ExtraBold,
} from "@expo-google-fonts/poppins";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { BASE_URL } from "../../config";

const THEME = {
  primary:"#4a6741", primaryDark:"#2e5c29", primaryBg:"#e8f5e9",
  gold:"#b07d00", bg:"#f4f7f1", card:"#ffffff", border:"#dce8dc",
  textDark:"#1c3d1a", textMid:"#4a6741", textLight:"#7a9e76",
};

function getVegEmoji(name = "") {
  const n = name.toLowerCase();
  if (n.includes("carrot"))   return { emoji:"🥕", bg:"#fff8e1" };
  if (n.includes("tomato"))   return { emoji:"🍅", bg:"#ffebee" };
  if (n.includes("cabbage"))  return { emoji:"🥬", bg:"#f1f8e9" };
  if (n.includes("potato"))   return { emoji:"🥔", bg:"#efebe9" };
  if (n.includes("onion"))    return { emoji:"🧅", bg:"#f3e5f5" };
  if (n.includes("bean"))     return { emoji:"🫘", bg:"#f9fbe7" };
  if (n.includes("broccoli")) return { emoji:"🥦", bg:"#e8f5e9" };
  return                             { emoji:"🥗", bg:"#e8f5e9" };
}

export default function PlaceOrder({ navigation, route }) {
  const { listing, token, buyerId, id } = route?.params || {};
  const navParams = { token, buyerId, id: buyerId };

  const [qty, setQty]           = useState(listing?.qty || 1);
  const [loading, setLoading]   = useState(false);
  const [payMethod, setPayMethod] = useState("payhere");

  const [fontsLoaded] = useFonts({
    Poppins_400Regular, Poppins_500Medium,
    Poppins_600SemiBold, Poppins_700Bold, Poppins_800ExtraBold,
  });

  const price      = parseFloat(listing?.price || listing?.price_per_kg || 0);
  const total      = (price * qty).toFixed(2);
  const { emoji, bg } = getVegEmoji(listing?.name || "");
  const orderId    = "FL" + Date.now();

  const handlePayHere = async () => {
    setLoading(true);
    try {
      // 1. Get hash from backend
      const hashRes  = await fetch(`${BASE_URL}/payment/hash`, {
        method:  "POST",
        headers: {
          "Content-Type":  "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({
          merchant_id: "",
          order_id:    orderId,
          amount:      total,
          currency:    "LKR",
        }),
      });
      const hashData = await hashRes.json();
      if (!hashData.success) throw new Error("Hash failed");

      const merchantId = hashData.merchant_id;
      const hash       = hashData.hash;

      // 2. Build PayHere URL (sandbox)
      const isSandbox  = true;
      const baseUrl    = isSandbox
        ? "https://sandbox.payhere.lk/pay/checkout"
        : "https://www.payhere.lk/pay/checkout";

      const params = new URLSearchParams({
        merchant_id:   merchantId,
        return_url:    "freshlanka://payment-success",
        cancel_url:    "freshlanka://payment-cancel",
        notify_url:    `${BASE_URL}/payment/notify`,
        order_id:      orderId,
        items:         listing?.name || "Vegetable",
        currency:      "LKR",
        amount:        total,
        first_name:    "Buyer",
        last_name:     "",
        email:         "buyer@freshlanka.lk",
        phone:         "0771234567",
        address:       "Colombo",
        city:          "Colombo",
        country:       "Sri Lanka",
        hash:          hash,
      });

      const payUrl = `${baseUrl}?${params.toString()}`;

      // 3. Open PayHere in browser
      const supported = await Linking.canOpenURL(payUrl);
      if (supported) {
        await Linking.openURL(payUrl);
      } else {
        Alert.alert("Error", "Cannot open PayHere. Please try again.");
      }

    } catch (err) {
      console.error("PayHere error:", err);
      Alert.alert("Payment Error", "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleCOD = () => {
    Alert.alert(
      "Confirm Order",
      `Order ${listing?.name} × ${qty}kg for Rs.${total} with Cash on Delivery?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Confirm",
          onPress: () => {
            Alert.alert("Order Placed! 🎉", "Your order has been placed. Pay on delivery.", [
              { text: "OK", onPress: () => navigation.navigate("BuyerHome", navParams) },
            ]);
          },
        },
      ]
    );
  };

  if (!fontsLoaded) return (
    <View style={{ flex:1, alignItems:"center", justifyContent:"center" }}>
      <ActivityIndicator size="large" color={THEME.primary} />
    </View>
  );

  return (
    <View style={{ flex:1, backgroundColor:THEME.bg }}>
      <StatusBar barStyle="light-content" backgroundColor={THEME.primaryDark} />

      {/* Header */}
      <View style={{ backgroundColor:THEME.primaryDark, paddingHorizontal:16, paddingTop:52, paddingBottom:20 }}>
        <View style={{ flexDirection:"row", alignItems:"center", gap:12 }}>
          <TouchableOpacity onPress={() => navigation.goBack()}
            style={{ width:36, height:36, borderRadius:10, backgroundColor:"rgba(255,255,255,0.15)", alignItems:"center", justifyContent:"center" }}>
            <Ionicons name="arrow-back" size={18} color="#fff" />
          </TouchableOpacity>
          <View>
            <Text style={{ fontSize:18, fontFamily:"Poppins_800ExtraBold", color:"#fff" }}>Checkout</Text>
            <Text style={{ fontSize:11, fontFamily:"Poppins_400Regular", color:"rgba(255,255,255,0.6)" }}>
              Review and complete your order
            </Text>
          </View>
        </View>
      </View>

      <ScrollView contentContainerStyle={{ padding:16, paddingBottom:100 }} showsVerticalScrollIndicator={false}>

        {/* Order Summary Card */}
        <View style={{ backgroundColor:THEME.card, borderRadius:18, padding:16, marginBottom:14, borderWidth:0.5, borderColor:THEME.border }}>
          <Text style={{ fontSize:12, fontFamily:"Poppins_600SemiBold", color:THEME.textLight, marginBottom:12, letterSpacing:0.5 }}>
            ORDER SUMMARY
          </Text>

          {/* Veg Row */}
          <View style={{ flexDirection:"row", alignItems:"center", gap:12, marginBottom:14 }}>
            <View style={{ width:56, height:56, borderRadius:14, backgroundColor:bg, alignItems:"center", justifyContent:"center" }}>
              <Text style={{ fontSize:30 }}>{emoji}</Text>
            </View>
            <View style={{ flex:1 }}>
              <Text style={{ fontSize:14, fontFamily:"Poppins_700Bold", color:THEME.textDark }}>{listing?.name}</Text>
              <Text style={{ fontSize:11, fontFamily:"Poppins_400Regular", color:THEME.textLight }}>
                {listing?.farm_name || listing?.farmer || "Farm"} · {listing?.farmer_district || listing?.district || ""}
              </Text>
              <Text style={{ fontSize:11, fontFamily:"Poppins_500Medium", color:THEME.textMid, marginTop:2 }}>
                Rs.{price} per kg
              </Text>
            </View>
          </View>

          {/* Qty Control */}
          <View style={{
            flexDirection:"row", alignItems:"center", justifyContent:"space-between",
            backgroundColor:THEME.bg, borderRadius:12, padding:12, marginBottom:14,
            borderWidth:0.5, borderColor:THEME.border,
          }}>
            <Text style={{ fontSize:13, fontFamily:"Poppins_600SemiBold", color:THEME.textMid }}>Quantity</Text>
            <View style={{ flexDirection:"row", alignItems:"center", gap:14 }}>
              <TouchableOpacity onPress={() => setQty(q => Math.max(1, q - 1))}
                style={{ width:32, height:32, borderRadius:9, backgroundColor:THEME.primaryDark, alignItems:"center", justifyContent:"center" }}>
                <Ionicons name="remove" size={16} color="#fff" />
              </TouchableOpacity>
              <Text style={{ fontSize:16, fontFamily:"Poppins_700Bold", color:THEME.textDark, minWidth:24, textAlign:"center" }}>
                {qty} kg
              </Text>
              <TouchableOpacity
                onPress={() => setQty(q => Math.min(parseFloat(listing?.quantity || listing?.available_kg || 999), q + 1))}
                style={{ width:32, height:32, borderRadius:9, backgroundColor:THEME.primaryDark, alignItems:"center", justifyContent:"center" }}>
                <Ionicons name="add" size={16} color="#fff" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Price Breakdown */}
          <View style={{ borderTopWidth:0.5, borderTopColor:THEME.border, paddingTop:12 }}>
            <View style={{ flexDirection:"row", justifyContent:"space-between", marginBottom:6 }}>
              <Text style={{ fontSize:12, fontFamily:"Poppins_400Regular", color:THEME.textLight }}>Subtotal</Text>
              <Text style={{ fontSize:12, fontFamily:"Poppins_600SemiBold", color:THEME.textDark }}>Rs.{total}</Text>
            </View>
            <View style={{ flexDirection:"row", justifyContent:"space-between", marginBottom:10 }}>
              <Text style={{ fontSize:12, fontFamily:"Poppins_400Regular", color:THEME.textLight }}>Delivery</Text>
              <Text style={{ fontSize:12, fontFamily:"Poppins_600SemiBold", color:"#2e7d32" }}>Free</Text>
            </View>
            <View style={{ flexDirection:"row", justifyContent:"space-between", borderTopWidth:0.5, borderTopColor:THEME.border, paddingTop:10 }}>
              <Text style={{ fontSize:15, fontFamily:"Poppins_700Bold", color:THEME.textDark }}>Total</Text>
              <Text style={{ fontSize:17, fontFamily:"Poppins_800ExtraBold", color:THEME.primary }}>Rs.{total}</Text>
            </View>
          </View>
        </View>

        {/* Payment Method */}
        <Text style={{ fontSize:12, fontFamily:"Poppins_600SemiBold", color:THEME.textLight, marginBottom:10, letterSpacing:0.5 }}>
          PAYMENT METHOD
        </Text>

        {/* PayHere Option */}
        <TouchableOpacity onPress={() => setPayMethod("payhere")}
          style={{
            backgroundColor: THEME.card, borderRadius:14, padding:14, marginBottom:10,
            borderWidth: payMethod === "payhere" ? 2 : 0.5,
            borderColor: payMethod === "payhere" ? THEME.primary : THEME.border,
          }}>
          <View style={{ flexDirection:"row", alignItems:"center", gap:10, marginBottom:8 }}>
            <View style={{ width:36, height:36, borderRadius:10, backgroundColor:"#fff3ee", alignItems:"center", justifyContent:"center" }}>
              <Text style={{ fontSize:18 }}>💳</Text>
            </View>
            <View style={{ flex:1 }}>
              <View style={{ flexDirection:"row", alignItems:"center", gap:6 }}>
                <Text style={{ fontSize:13, fontFamily:"Poppins_700Bold", color:THEME.textDark }}>PayHere</Text>
                <View style={{ backgroundColor:"#ff6b35", borderRadius:6, paddingHorizontal:6, paddingVertical:2 }}>
                  <Text style={{ fontSize:9, fontFamily:"Poppins_600SemiBold", color:"#fff" }}>Secure</Text>
                </View>
              </View>
              <Text style={{ fontSize:10, fontFamily:"Poppins_400Regular", color:THEME.textLight }}>
                Visa, MasterCard, AMEX, eZ Cash
              </Text>
            </View>
            <View style={{
              width:20, height:20, borderRadius:10,
              backgroundColor: payMethod === "payhere" ? THEME.primary : "transparent",
              borderWidth:2, borderColor: payMethod === "payhere" ? THEME.primary : THEME.border,
              alignItems:"center", justifyContent:"center",
            }}>
              {payMethod === "payhere" && (
                <Ionicons name="checkmark" size={12} color="#fff" />
              )}
            </View>
          </View>
          {/* Card Logos */}
          <View style={{ flexDirection:"row", gap:6 }}>
            {["VISA","MasterCard","AMEX","eZ Cash"].map((card, i) => (
              <View key={i} style={{ backgroundColor:THEME.bg, borderRadius:6, paddingHorizontal:7, paddingVertical:3, borderWidth:0.5, borderColor:THEME.border }}>
                <Text style={{ fontSize:9, fontFamily:"Poppins_600SemiBold", color:THEME.textMid }}>{card}</Text>
              </View>
            ))}
          </View>
        </TouchableOpacity>

        {/* Cash on Delivery Option */}
        <TouchableOpacity onPress={() => setPayMethod("cod")}
          style={{
            backgroundColor:THEME.card, borderRadius:14, padding:14, marginBottom:20,
            borderWidth: payMethod === "cod" ? 2 : 0.5,
            borderColor: payMethod === "cod" ? THEME.primary : THEME.border,
            flexDirection:"row", alignItems:"center", gap:10,
          }}>
          <View style={{ width:36, height:36, borderRadius:10, backgroundColor:"#f9fbe7", alignItems:"center", justifyContent:"center" }}>
            <Text style={{ fontSize:18 }}>💵</Text>
          </View>
          <View style={{ flex:1 }}>
            <Text style={{ fontSize:13, fontFamily:"Poppins_700Bold", color:THEME.textDark }}>Cash on Delivery</Text>
            <Text style={{ fontSize:10, fontFamily:"Poppins_400Regular", color:THEME.textLight }}>Pay when you receive</Text>
          </View>
          <View style={{
            width:20, height:20, borderRadius:10,
            backgroundColor: payMethod === "cod" ? THEME.primary : "transparent",
            borderWidth:2, borderColor: payMethod === "cod" ? THEME.primary : THEME.border,
            alignItems:"center", justifyContent:"center",
          }}>
            {payMethod === "cod" && <Ionicons name="checkmark" size={12} color="#fff" />}
          </View>
        </TouchableOpacity>

      </ScrollView>

      {/* Bottom Pay Button */}
      <View style={{
        position:"absolute", bottom:0, left:0, right:0,
        backgroundColor:THEME.card, borderTopWidth:0.5, borderTopColor:THEME.border,
        padding:16,
      }}>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={payMethod === "payhere" ? handlePayHere : handleCOD}
          disabled={loading}
          style={{
            backgroundColor: THEME.primaryDark, borderRadius:16,
            paddingVertical:16, alignItems:"center", justifyContent:"center",
            flexDirection:"row", gap:8,
            opacity: loading ? 0.7 : 1,
          }}>
          {loading ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <>
              <Ionicons name="lock-closed-outline" size={16} color="#fff" />
              <Text style={{ fontSize:15, fontFamily:"Poppins_700Bold", color:"#fff" }}>
                {payMethod === "payhere"
                  ? `Pay Rs.${total} via PayHere`
                  : `Confirm Order · Rs.${total}`}
              </Text>
            </>
          )}
        </TouchableOpacity>
        <Text style={{ fontSize:10, fontFamily:"Poppins_400Regular", color:THEME.textLight, textAlign:"center", marginTop:8 }}>
          🛡️ {payMethod === "payhere" ? "Secured by PayHere · SSL Encrypted" : "Pay on delivery · Safe & Easy"}
        </Text>
      </View>
    </View>
  );
}