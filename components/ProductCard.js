// components/ProductCard.js
import React from "react";
import { View, Text, Image, StyleSheet } from "react-native";

export default function ProductCard({ product, featured = false }) {
  // Safe data access with fallbacks
  const productId = product?.id || product?._id || Math.random().toString();
  const productImage = product?.image || product?.images?.[0] || 'https://via.placeholder.com/150';
  const productTitle = product?.title || product?.name || 'Unknown Product';
  const productCategory = product?.category || 'Uncategorized';
  const productPrice = product?.promo_price || 0;
  const originalPrice = product?.price || product?.previousPrice;
  const rating = product?.rating || { rate: 0, count: 0 };

  return (
    <View style={[styles.card, featured && styles.featuredCard]}>
      <Image 
        source={{ uri: productImage.image }} 
        style={[styles.image, featured && styles.featuredImage]} 
        resizeMode="cover"
      />
      <View style={[styles.content, featured && styles.featuredContent]}>
        <Text style={[styles.title, featured && styles.featuredTitle]} numberOfLines={2}>
          {productTitle}
        </Text>
        <Text style={styles.category} numberOfLines={1}>
          {productCategory}
        </Text>
        <View style={styles.priceRow}>
          <Text style={styles.price}>₦{productPrice}</Text>
          {originalPrice && originalPrice > productPrice && (
            <Text style={styles.originalPrice}>₦{originalPrice}</Text>
          )}
        </View>
        <View style={styles.rating}>
          <Text style={styles.ratingText}>⭐ {rating.rate.toFixed(1)}</Text>
          <Text style={styles.ratingCount}>({rating.count})</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    height: 280, // Fixed height for consistency
  },
  featuredCard: {
    padding: 0,
    overflow: "hidden",
    height: 320, // Taller for featured items
  },
  image: {
    width: "100%",
    height: 120,
    borderRadius: 8,
    marginBottom: 8,
    backgroundColor: '#f8f8f8',
  },
  featuredImage: {
    height: 180,
    borderRadius: 0,
    marginBottom: 0,
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
  },
  featuredContent: {
    padding: 12,
  },
  title: {
    fontSize: 14,
    fontWeight: "600",
    color: "#000",
    marginBottom: 4,
  },
  featuredTitle: {
    fontSize: 16,
  },
  category: {
    fontSize: 12,
    color: "#666",
    marginBottom: 8,
    textTransform: "capitalize",
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  price: {
    fontSize: 16,
    fontWeight: "700",
    color: "#cc5200",
  },
  originalPrice: {
    fontSize: 12,
    color: "#999",
    textDecorationLine: "line-through",
    marginLeft: 8,
  },
  rating: {
    flexDirection: "row",
    alignItems: "center",
  },
  ratingText: {
    fontSize: 12,
    color: "#666",
  },
  ratingCount: {
    fontSize: 12,
    color: "#999",
    marginLeft: 4,
  },
});