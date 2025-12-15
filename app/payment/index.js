import React from "react";
import { PaystackProvider } from "react-native-paystack-webview";
import Payment from "../../components/Payment";

export default function PaystackPay() {
  return (
    <PaystackProvider
      debug
      publicKey="pk_test_8f8bba41c278c6468f465b207bbe88f7a941f34f"
      currency="NGN"
      activityIndicatorColor="orange"
    >
      <Payment
        email="abalasolomon@gmail.com"
        name="Abala Solomon"
        amount={200} // ₦500
      />
    </PaystackProvider>
  );
}
