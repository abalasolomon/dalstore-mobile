import React from "react";
import { View, Button, Alert } from "react-native";
import { PaystackProvider, usePaystack } from "react-native-paystack-webview";

const Payment = () =>{
  const {popup} = usePaystack();
  const paynow = () => {
    popup.newTransaction({
      email: "abalasolomon@gmail.com",
      amount: 300,
      reference: `TXN_${Date.now()}`,
      onSuccess: async (res) =>{
        console.log("Success")
      },
      onCancel: () => console.log("user cancelled"),
      onLoad: (res) => console.log("weview loaded"),
      onError: (res) => console.log("Webview error")
    })
  }
}
export default function PaystackPay(props) {
  return (
      <PaystackProvider
        debug
        paystackKey="pk_test_6f6f116d5666efaed6554f154531dfca64096ff0"
        currency="NGN"
        activityIndicatorColor="orange"
      >
        <Payment {...props} />
      </PaystackProvider>
  );
}


// import React from "react";
// import { View, Button, Alert } from "react-native";
// import { PaystackProvider, usePaystack } from "react-native-paystack-webview";

// const PaystackButton = ({ amount, email, name, onSuccess, onCancel }) => {
//   const paystack = usePaystack();
//   const startPayment = async () => {
//     console.log("new paystack", paystack)
//     try {
//       const response = await paystack.newTransaction({
//         key: "pk_test_6f6f116d5666efaed6554f154531dfca64096ff0",
//         amount: amount,
//         email: email,
//         name: name,
//         channels: ["card", "bank", "ussd"],
//       });

//       if (response.status === "success") {
//         Alert.alert("✅ Payment Successful");
//         onSuccess?.(response);
//       } else {
//         Alert.alert("❌ Payment Cancelled");
//         onCancel?.();
//       }
//     } catch (err) {
//       console.error("Paystack Error:", err);
//       Alert.alert("Error processing payment");
//     }
//   };

//   return <Button title="Pay with Paystack" onPress={startPayment} />;
// };

// const PaystackPay = (props) => {
//   return (
//     <PaystackProvider
//       debug
//       publicKey="pk_test_6f6f116d5666efaed6554f154531dfca64096ff0"
//       currency="NGN"
//       defaultChannels={["card", "ussd", "bank_transfer", "qr"]}
//     >
//       <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
//         <PaystackButton {...props} />
//       </View>
//     </PaystackProvider>
//   );
// };

// export default PaystackPay;


// components/PaystackPay.js
// import React, { useState, useRef } from "react";
// import { View, Button, Alert, Modal, ActivityIndicator } from "react-native";
// import { WebView } from "react-native-webview";

// const PaystackPay = ({ amount, email, name, onSuccess, onCancel }) => {
//   const [showModal, setShowModal] = useState(false);
//   const [loading, setLoading] = useState(true);
//   const webViewRef = useRef(null);

//   const paystackUrl = `https://checkout.paystack.com?amount=${amount * 100}&email=${email}&name=${name}&currency=NGN&key=pk_test_6f6f116d5666efaed6554f154531dfca64096ff0`;

//   const handleNavigationChange = (event) => {
//     const { url } = event;
//     if (url.includes("https://checkout.paystack.com/close")) {
//       Alert.alert("Payment cancelled");
//       setShowModal(false);
//       onCancel && onCancel();
//     }
//     if (url.includes("success")) {
//       Alert.alert("Payment successful ✅");
//       setShowModal(false);
//       onSuccess && onSuccess({ reference: "MOCK_REFERENCE_" + Date.now() });
//     }
//   };

//   return (
//     <View>
//       <Button title="Pay with Paystack" onPress={() => setShowModal(true)} />

//       <Modal visible={showModal} animationType="slide">
//         <View style={{ flex: 1 }}>
//           {loading && <ActivityIndicator size="large" style={{ marginTop: 20 }} />}
//           <WebView
//             ref={webViewRef}
//             source={{ uri: paystackUrl }}
//             onNavigationStateChange={handleNavigationChange}
//             onLoadEnd={() => setLoading(false)}
//           />
//           <Button title="Close" onPress={() => setShowModal(false)} />
//         </View>
//       </Modal>
//     </View>
//   );
// };

// export default PaystackPay;
