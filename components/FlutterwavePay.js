import React from "react";
import { Alert, Button } from "react-native";
import { FlutterwaveInit } from "flutterwave-react-native";

const FlutterwavePay = ({ amount, email, name, onSuccess }) => {
  console.log(" flutterwave details ",amount, email, name)
  const handlePay = async () => {
    try {
      const response = await FlutterwaveInit({
        tx_ref: Date.now().toString(),
        authorization: "FLWPUBK_TEST-adba8a6a2cda1599b93ce17b87103b89-X", // Replace with your live key later
        amount: amount.toString(),
        currency: "NGN",
        payment_options: "card, mobilemoney, ussd",
        customer: {
          email,
          name,
        },
        customizations: {
          title: "Dalstore Payment",
          description: "Payment for items in cart",
          logo: "https://via.placeholder.com/150",
        },
      });

      if (response?.status === "successful" || response?.status === "completed") {
        Alert.alert("Payment Successful ✅");
        onSuccess(response);
      } else {
        Alert.alert("Payment cancelled ❌");
      }
    } catch (error) {
      console.error("Flutterwave Error:", error);
      Alert.alert("Error processing payment");
    }
  };

  return <Button title="Pay with Flutterwave" onPress={handlePay} />;
};

export default FlutterwavePay;

// import React from "react";
// import { Alert, Button } from "react-native";
// import { FlutterwaveCheckout } from "flutterwave-react-native";

// const FlutterwavePay = ({ amount, email, name, onSuccess }) => {
//   const handlePay = async () => {
//     try {
//       const response = await FlutterwaveCheckout({
//         public_key: "FLWPUBK_TEST-adba8a6a2cda1599b93ce17b87103b89-X",
//         tx_ref: Date.now().toString(),
//         amount: amount.toString(),
//         currency: "NGN",
//         payment_options: "card, mobilemoney, ussd",
//         customer: {
//           email,
//           name,
//         },
//         customizations: {
//           title: "Dalstore Payment",
//           description: "Payment for items in cart",
//           logo: "https://via.placeholder.com/150",
//         },
//       });

//       if (response?.status === "successful" || response?.status === "completed") {
//         Alert.alert("Payment Successful ✅");
//         onSuccess(response);
//       } else {
//         Alert.alert("Payment cancelled ❌");
//       }
//     } catch (error) {
//       console.error("Flutterwave Error:", error);
//       Alert.alert("Error processing payment");
//     }
//   };

//   return <Button title="Pay with Flutterwave" onPress={handlePay} />;
// };

// export default FlutterwavePay;
