// Pages/Buyer/OrderDetail.js
import React, { useState, useEffect } from "react";
import { View, Text, ScrollView, TouchableOpacity, StatusBar, ActivityIndicator, Alert } from "react-native";
import { useFonts, Poppins_400Regular, Poppins_500Medium, Poppins_600SemiBold, Poppins_700Bold, Poppins_800ExtraBold } from "@expo-google-fonts/poppins";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Ionicons } from "@expo/vector-icons";
import { BASE_URL } from "../../config";

const THEME = { primary:"#4a6741",primaryDark:"#2e5c29",primaryBg:"#e8f5e9",gold:"#b07d00",bg:"#f7f9f4",card:"#ffffff",border:"#dce8dc",textDark:"#1c3d1a",textMid:"#4a6741",textLight:"#7a9e76" };

const STATUS_CONFIG = {
  pending:    {bg:"#fff8e1",color:"#b07d00",label:"Pending",    icon:"clock-outline"},
  confirmed:  {bg:"#e3f2fd",color:"#1565c0",label:"Confirmed",  icon:"check-circle-outline"},
  dispatched: {bg:"#f3e5f5",color:"#6a1b9a",label:"Dispatched", icon:"truck-delivery"},
  completed:  {bg:"#e8f5ee",color:"#1a7a3c",label:"Completed",  icon:"check-all"},
  cancelled:  {bg:"#ffebee",color:"#c62828",label:"Cancelled",  icon:"close-circle-outline"},
};

function formatDate(d) { return new Date(d).toLocaleDateString("en-US",{day:"numeric",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"}); }

function DetailRow({label,value,bold}) {
  return (
    <View style={{flexDirection:"row",justifyContent:"space-between",alignItems:"center",paddingVertical:10,borderBottomWidth:1,borderBottomColor:"#f0f5f0"}}>
      <Text style={{fontSize:13,fontFamily:"Poppins_400Regular",color:THEME.textLight}}>{label}</Text>
      <Text style={{fontSize:13,fontFamily:bold?"Poppins_700Bold":"Poppins_600SemiBold",color:bold?THEME.primary:THEME.textDark}}>{value}</Text>
    </View>
  );
}

export default function OrderDetail({navigation,route}) {
  const {orderId,token}=route?.params||{};
  const [order,setOrder]=useState(null);
  const [loading,setLoading]=useState(true);
  const [cancelling,setCancelling]=useState(false);
  const [fontsLoaded]=useFonts({Poppins_400Regular,Poppins_500Medium,Poppins_600SemiBold,Poppins_700Bold,Poppins_800ExtraBold});

  useEffect(()=>{ fetchOrder(); },[]);

  async function fetchOrder(){
    try{const res=await fetch(`${BASE_URL}/orders/${orderId}`,{headers:{Authorization:`Bearer ${token}`}});const data=await res.json();if(data.success)setOrder(data.data);}
    catch(err){console.error(err.message);}finally{setLoading(false);}
  }

  async function handleCancel(){
    Alert.alert("Cancel Order","Are you sure you want to cancel this order?",[
      {text:"No",style:"cancel"},
      {text:"Yes, Cancel",style:"destructive",onPress:async()=>{
        setCancelling(true);
        try{
          const res=await fetch(`${BASE_URL}/orders/${orderId}/cancel`,{method:"PATCH",headers:{Authorization:`Bearer ${token}`}});
          const data=await res.json();
          if(data.success){Alert.alert("Success","Order cancelled successfully");fetchOrder();}
          else Alert.alert("Error",data.error);
        }catch{Alert.alert("Error","Could not cancel order");}
        finally{setCancelling(false);}
      }},
    ]);
  }

  if(!fontsLoaded||loading) return <View style={{flex:1,alignItems:"center",justifyContent:"center",backgroundColor:THEME.bg}}><ActivityIndicator size="large" color={THEME.primary}/></View>;
  if(!order) return <View style={{flex:1,alignItems:"center",justifyContent:"center"}}><Text>Order not found</Text></View>;

  const cfg=STATUS_CONFIG[order.status]||{bg:"#f0f0f0",color:"#666",label:order.status,icon:"help"};
  const canCancel=["pending","confirmed"].includes(order.status);

  return (
    <View style={{flex:1,backgroundColor:THEME.bg}}>
      <StatusBar barStyle="dark-content" backgroundColor={THEME.bg}/>
      <View style={{flexDirection:"row",alignItems:"center",paddingHorizontal:20,paddingTop:52,paddingBottom:16}}>
        <TouchableOpacity onPress={()=>navigation.goBack()} style={{marginRight:12}}><Ionicons name="arrow-back" size={22} color={THEME.textDark}/></TouchableOpacity>
        <Text style={{fontSize:20,fontFamily:"Poppins_800ExtraBold",color:THEME.textDark}}>Order #{order.id}</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{paddingHorizontal:20,paddingBottom:40}}>
        {/* Status Banner */}
        <View style={{backgroundColor:cfg.bg,borderRadius:16,padding:16,flexDirection:"row",alignItems:"center",gap:12,marginBottom:20,borderWidth:1,borderColor:cfg.color+"33"}}>
          <View style={{width:44,height:44,borderRadius:12,backgroundColor:cfg.color+"22",alignItems:"center",justifyContent:"center"}}>
            <MaterialCommunityIcons name={cfg.icon} size={24} color={cfg.color}/>
          </View>
          <View>
            <Text style={{fontSize:15,fontFamily:"Poppins_700Bold",color:cfg.color}}>{cfg.label}</Text>
            <Text style={{fontSize:12,fontFamily:"Poppins_400Regular",color:cfg.color+"aa"}}>Placed on {formatDate(order.created_at)}</Text>
          </View>
        </View>

        {/* Order Summary */}
        <View style={{backgroundColor:THEME.card,borderRadius:16,padding:16,borderWidth:1,borderColor:THEME.border,marginBottom:16}}>
          <Text style={{fontSize:13,fontFamily:"Poppins_700Bold",color:THEME.textDark,marginBottom:8}}>Order Summary</Text>
          <DetailRow label="Vegetable"    value={order.vegetable_name}/>
          <DetailRow label="Quantity"     value={`${order.quantity_kg} kg`}/>
          <DetailRow label="Price per kg" value={`Rs.${order.price_per_kg}`}/>
          <DetailRow label="Total Amount" value={`Rs.${parseFloat(order.total_amount).toLocaleString()}`} bold/>
        </View>

        {/* Farmer Info */}
        <View style={{backgroundColor:THEME.card,borderRadius:16,padding:16,borderWidth:1,borderColor:THEME.border,marginBottom:16}}>
          <Text style={{fontSize:13,fontFamily:"Poppins_700Bold",color:THEME.textDark,marginBottom:8}}>Farmer Details</Text>
          <DetailRow label="Farm"     value={order.farm_name}/>
          <DetailRow label="Farmer"   value={order.farmer_name}/>
          <DetailRow label="District" value={order.farmer_district}/>
          <DetailRow label="Mobile"   value={order.farmer_mobile}/>
        </View>

        {/* Delivery */}
        {order.delivery_address&&(
          <View style={{backgroundColor:THEME.card,borderRadius:16,padding:16,borderWidth:1,borderColor:THEME.border,marginBottom:16}}>
            <Text style={{fontSize:13,fontFamily:"Poppins_700Bold",color:THEME.textDark,marginBottom:8}}>Delivery Address</Text>
            <Text style={{fontSize:13,fontFamily:"Poppins_400Regular",color:THEME.textMid,lineHeight:20}}>{order.delivery_address}</Text>
          </View>
        )}

        {/* Notes */}
        {order.notes&&(
          <View style={{backgroundColor:THEME.card,borderRadius:16,padding:16,borderWidth:1,borderColor:THEME.border,marginBottom:16}}>
            <Text style={{fontSize:13,fontFamily:"Poppins_700Bold",color:THEME.textDark,marginBottom:8}}>Notes</Text>
            <Text style={{fontSize:13,fontFamily:"Poppins_400Regular",color:THEME.textMid}}>{order.notes}</Text>
          </View>
        )}

        {/* Actions */}
        <View style={{gap:12,marginTop:8}}>
          {order.status==="pending"&&(
            <TouchableOpacity activeOpacity={0.85}
              onPress={()=>navigation.navigate("PaymentScreen",{order,token})}
              style={{backgroundColor:THEME.gold,borderRadius:16,paddingVertical:14,alignItems:"center",flexDirection:"row",justifyContent:"center",gap:8}}>
              <MaterialCommunityIcons name="credit-card-outline" size={18} color="#fff"/>
              <Text style={{fontSize:14,fontFamily:"Poppins_700Bold",color:"#fff"}}>Pay Now</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity activeOpacity={0.8}
            onPress={()=>navigation.navigate("ChatScreen",{farmerId:order.farmer_id,farmerName:order.farm_name,token,orderId:order.id})}
            style={{backgroundColor:THEME.card,borderRadius:16,paddingVertical:14,alignItems:"center",flexDirection:"row",justifyContent:"center",gap:8,borderWidth:1,borderColor:THEME.border}}>
            <Ionicons name="chatbubble-outline" size={18} color={THEME.primary}/>
            <Text style={{fontSize:14,fontFamily:"Poppins_700Bold",color:THEME.primary}}>Message Farmer</Text>
          </TouchableOpacity>
          {canCancel&&(
            <TouchableOpacity activeOpacity={0.8} onPress={handleCancel} disabled={cancelling}
              style={{backgroundColor:"#ffebee",borderRadius:16,paddingVertical:14,alignItems:"center",flexDirection:"row",justifyContent:"center",gap:8,borderWidth:1,borderColor:"#ffcdd2"}}>
              {cancelling?<ActivityIndicator color="#c62828"/>:<>
                <MaterialCommunityIcons name="close-circle-outline" size={18} color="#c62828"/>
                <Text style={{fontSize:14,fontFamily:"Poppins_700Bold",color:"#c62828"}}>Cancel Order</Text>
              </>}
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </View>
  );
}