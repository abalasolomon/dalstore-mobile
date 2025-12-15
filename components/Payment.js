// import React from "react";
// import { View, Button, Alert } from "react-native";
// import { usePaystack } from "react-native-paystack-webview";

// const Payment = ({ email, name, amount }) => {
//   const { popup } = usePaystack();

//   const paynow = () => {
//     popup.newTransaction({
//       email: email,
//       amount: amount, 
//       reference: `TXN_${Date.now()}`,
//       onSuccess: (res) => {
//         console.log("✅ Payment Success:", res);
//         Alert.alert("Success", "Payment completed successfully!");
//       },
//       onCancel: () => {
//         console.log("❌ Payment cancelled");
//         Alert.alert("Cancelled", "User cancelled payment");
//       },
//       onLoad: () => console.log("🌐 Webview loaded"),
//       onError: (err) => console.log("⚠️ Webview error", err),
//     });
//   };

//   return (
//     <View
//       style={{
//         flex: 1,
//         justifyContent: "center",
//         alignItems: "center",
//       }}
//     >
//       <Button title="Pay Now" onPress={paynow} />
//     </View>
//   );
// };

// export default Payment;

// components/Payment.js
import React from "react";
import { View, Button, Alert } from "react-native";
import { usePaystack } from "react-native-paystack-webview";
import ButtonPrimary from "./ButtonPrimary";

const Payment = ({ email, name, amount, onSuccess, disabled }) => {
  const { popup } = usePaystack();

  const paynow = () => {
    popup.newTransaction({
      email: email,
      amount: amount * 100, // Paystack expects kobo
      reference: `TXN_${Date.now()}`,
      onSuccess: (res) => {
        console.log("✅ Payment Success:", res);
        Alert.alert("Success", "Payment completed successfully!");
        if (onSuccess) onSuccess(res);
      },
      onCancel: () => {
        console.log("❌ Payment cancelled");
        Alert.alert("Cancelled", "User cancelled payment");
      },
      onLoad: () => console.log("🌐 Webview loaded"),
      onError: (err) => console.log("⚠️ Webview error", err),
    });
  };

  return (
      <ButtonPrimary title={`Pay ₦${amount}`} onPress={paynow} disabled={disabled} />
  );
};

export default Payment;
