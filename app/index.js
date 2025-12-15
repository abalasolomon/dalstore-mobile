// import React, { useEffect } from "react";
// import { View, FlatList, Text, TouchableOpacity, ActivityIndicator } from "react-native";
// import { useRouter } from "expo-router";
// import { useDispatch, useSelector } from "react-redux";
// import { fetchProducts } from "../src/store/slices/productSlice";
// import ProductCard from "../components/ProductCard";

// export default function HomeScreen() {
//   const router = useRouter();
//   const dispatch = useDispatch();
//   const { items, loading, error } = useSelector((state) => state.products);

//   useEffect(() => {
//     dispatch(fetchProducts());
//   }, [dispatch]);

//   if (loading) return <ActivityIndicator size="large" />;
//   if (error) return <Text>Error: {error}</Text>;

//   return (
//     <View style={{ flex: 1, padding: 10 }}>
//       <FlatList
//         data={items}
//         keyExtractor={(item) => item.id.toString()}
//         renderItem={({ item }) => (
//           <TouchableOpacity onPress={() => router.push(`/product/${item.slug}`)}>
//             <ProductCard product={item} />
//           </TouchableOpacity>
//         )}
//       />
//     </View>
//   );
// }

// import React, { useEffect, useState } from "react";
// import {
//   View,
//   Text,
//   TouchableOpacity,
//   ActivityIndicator,
//   StyleSheet,
//   ScrollView,
//   Image,
//   StatusBar,
//   Dimensions
// } from "react-native";
// import { SafeAreaView } from "react-native-safe-area-context";
// import { useRouter } from "expo-router";
// import { useDispatch, useSelector } from "react-redux";
// import { fetchProducts } from "../src/store/slices/productSlice";
// import ProductCard from "../components/ProductCard";
// import { Ionicons } from "@expo/vector-icons";
// import { listCategories } from "../redux/actions/categoryActions";
// import { listProducts } from "../redux/actions/productActions";
// const { width } = Dimensions.get("window");

// export default function HomeScreen() {
//   const router = useRouter();
//   const dispatch = useDispatch();
//   const { products, loading, error } = useSelector((state) => state.productList || {});
//   const [searchQuery, setSearchQuery] = useState("");
//   const [featuredProducts, setFeaturedProducts] = useState([]);

//   const categoryList = useSelector((state) => state.categoryList || {});
//   const { categories, loading: loadingCategories, error: categoryError } = categoryList;
//   useEffect(() => {
//     dispatch(listProducts());
//     dispatch(listCategories());
//   }, [dispatch]);

//   useEffect(() => {
//     // Set first 4 products as featured
//     if (products.length > 0) {
//       setFeaturedProducts(products.slice(0, 4));
//     }
//   }, [products]);

//   const filteredProducts = products.filter(item =>
//     item.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
//     item.category?.toLowerCase().includes(searchQuery.toLowerCase())
//   );

//   if (loading) {
//     return (
//       <View style={styles.loadingContainer}>
//         <ActivityIndicator size="large" color="#cc5200" />
//         <Text style={styles.loadingText}>Discovering amazing products...</Text>
//       </View>
//     );
//   }

//   if (error) {
//     return (
//       <View style={styles.errorContainer}>
//         <Ionicons name="sad-outline" size={64} color="#999" />
//         <Text style={styles.errorText}>Oops! Something went wrong</Text>
//         <Text style={styles.errorSubText}>{error}</Text>
//         <TouchableOpacity style={styles.retryButton} onPress={() => dispatch(fetchProducts())}>
//           <Text style={styles.retryButtonText}>Try Again</Text>
//         </TouchableOpacity>
//       </View>
//     );
//   }

//   return (
//     <SafeAreaView style={styles.container}>
//       <StatusBar barStyle="dark-content" backgroundColor="#fff" />
//       <ScrollView showsVerticalScrollIndicator={false}>
//         {/* Categories */}
//         <View style={styles.section}>
//           <View style={styles.sectionHeader}>
//             <Text style={styles.sectionTitle}>Categories</Text>
//           </View>
//           <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoriesScroll}>
//             {categories?.length > 0 && categories.map((category) => (
//               <TouchableOpacity key={category.id} style={styles.categoryCard}>
//                 <View style={styles.categoryIcon}>
//                   <Image
//                     source={{ uri: category?.image }}
//                     style={styles.categoryImage}
//                     resizeMode="cover"
//                   />
//                 </View>
//                 <Text style={styles.categoryName}>{category.name}</Text>
//               </TouchableOpacity>
//             ))}
//           </ScrollView>
//         </View>


//         {/* Featured Products */}
//         <View style={styles.section}>
//           <View style={styles.sectionHeader}>
//             <Text style={styles.sectionTitle}>Featured Products</Text>
//             <TouchableOpacity>
//               <Text style={styles.seeAllText}>See All</Text>
//             </TouchableOpacity>
//           </View>
//           <ScrollView horizontal showsHorizontalScrollIndicator={false}>
//             {featuredProducts.map((product) => (
//               <TouchableOpacity
//                 key={product.id}
//                 style={styles.featuredProductCard}
//                 onPress={() => router.push(`/product/${product.slug}`)}
//               >
//                 <ProductCard product={product} featured />
//               </TouchableOpacity>
//             ))}
//           </ScrollView>
//         </View>

//         {/* All Products */}
//         <View style={styles.section}>
//           <View style={styles.sectionHeader}>
//             <Text style={styles.sectionTitle}>All Products</Text>
//             <Text style={styles.productCount}>{filteredProducts.length} items</Text>
//           </View>

//           {filteredProducts.length === 0 ? (
//             <View style={styles.noResults}>
//               <Ionicons name="search-outline" size={64} color="#ccc" />
//               <Text style={styles.noResultsText}>No products found</Text>
//               <Text style={styles.noResultsSubText}>Try adjusting your search terms</Text>
//             </View>
//           ) : (
//             <View style={styles.productsGrid}>
//               {filteredProducts.map((item) => (
//                 <TouchableOpacity
//                   key={item.id}
//                   style={styles.productCardWrapper}
//                   onPress={() => router.push(`/product/${item.slug}`)}
//                 >
//                   <ProductCard product={item} />
//                 </TouchableOpacity>
//               ))}
//             </View>
//           )}
//         </View>
//       </ScrollView>
//     </SafeAreaView>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: "#fff",
//   },
//   loadingContainer: {
//     flex: 1,
//     justifyContent: "center",
//     alignItems: "center",
//     backgroundColor: "#fff",
//   },
//   loadingText: {
//     marginTop: 16,
//     fontSize: 16,
//     color: "#666",
//   },
//   errorContainer: {
//     flex: 1,
//     justifyContent: "center",
//     alignItems: "center",
//     backgroundColor: "#fff",
//     padding: 20,
//   },
//   errorText: {
//     fontSize: 18,
//     fontWeight: "600",
//     color: "#333",
//     marginTop: 16,
//   },
//   errorSubText: {
//     fontSize: 14,
//     color: "#666",
//     marginTop: 8,
//     textAlign: "center",
//   },
//   retryButton: {
//     backgroundColor: "#cc5200",
//     paddingHorizontal: 24,
//     paddingVertical: 12,
//     borderRadius: 8,
//     marginTop: 20,
//   },
//   retryButtonText: {
//     color: "#fff",
//     fontWeight: "600",
//   },
//   header: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     paddingHorizontal: 20,
//     paddingVertical: 16,
//   },
//   greeting: {
//     fontSize: 24,
//     fontWeight: "700",
//     color: "#000",
//   },
//   subtitle: {
//     fontSize: 16,
//     color: "#666",
//     marginTop: 4,
//   },
//   cartButton: {
//     padding: 8,
//     position: "relative",
//   },
//   cartBadge: {
//     position: "absolute",
//     top: 0,
//     right: 0,
//     backgroundColor: "#FF3B30",
//     borderRadius: 10,
//     width: 20,
//     height: 20,
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   cartBadgeText: {
//     color: "#fff",
//     fontSize: 12,
//     fontWeight: "600",
//   },
//   searchContainer: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#f8f8f8",
//     marginHorizontal: 10,
//     marginVertical: 5,
//     paddingHorizontal: 16,
//     paddingVertical: 5,
//     borderRadius: 12,
//   },
//   searchIcon: {
//     marginRight: 12,
//   },
//   searchInput: {
//     flex: 1,
//     fontSize: 16,
//     color: "#000",
//   },
//   section: {
//     marginVertical: 16,
//   },
//   sectionHeader: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     paddingHorizontal: 20,
//     marginBottom: 16,
//   },
//   sectionTitle: {
//     fontSize: 20,
//     fontWeight: "700",
//     color: "#000",
//   },
//   seeAllText: {
//     fontSize: 14,
//     color: "#cc5200",
//     fontWeight: "600",
//   },
//   productCount: {
//     fontSize: 14,
//     color: "#666",
//   },
//   categoriesScroll: {
//     paddingLeft: 20,
//   },
//   categoryCard: {
//     alignItems: "center",
//     marginRight: 16,
//   },
//   categoryIcon: {
//     width: 60,
//     height: 60,
//     backgroundColor: "#f8f8f8",
//     borderRadius: 30,
//     justifyContent: "center",
//     alignItems: "center",
//     marginBottom: 8,
//   },
//   categoryName: {
//     fontSize: 12,
//     fontWeight: "500",
//     color: "#333",
//   },
//   featuredProductCard: {
//     marginLeft: 20,
//     marginRight: 10,
//     width: width * 0.4,
//   },
//   productsGrid: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//     paddingHorizontal: 10,
//     justifyContent: "space-between",
//   },
//   productCardWrapper: {
//     width: "48%",
//     marginBottom: 16,
//   },
//   noResults: {
//     alignItems: "center",
//     paddingVertical: 40,
//     paddingHorizontal: 20,
//   },
//   noResultsText: {
//     fontSize: 18,
//     fontWeight: "600",
//     color: "#666",
//     marginTop: 16,
//   },
//   noResultsSubText: {
//     fontSize: 14,
//     color: "#999",
//     marginTop: 8,
//     textAlign: "center",
//   },
//   categoryImage: {
//     width: 40,
//     height: 40,
//     borderRadius: 20,
//   },

// }); 

import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  ScrollView,
  Image,
  StatusBar,
  Dimensions
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useDispatch, useSelector } from "react-redux";
import { fetchProducts } from "../src/store/slices/productSlice";
import ProductCard from "../components/ProductCard";
import { Ionicons } from "@expo/vector-icons";
import { listCategories } from "../redux/actions/categoryActions";
import { listProducts } from "../redux/actions/productActions";
import Header from "../components/Header";

const { width } = Dimensions.get("window");

export default function HomeScreen() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { products, loading, error } = useSelector((state) => state.productList || {});
  const [featuredProducts, setFeaturedProducts] = useState([]);

  const categoryList = useSelector((state) => state.categoryList || {});
  const { categories, loading: loadingCategories, error: categoryError } = categoryList;
  
  useEffect(() => {
    dispatch(listProducts());
    dispatch(listCategories());
  }, [dispatch]);

  useEffect(() => {
    if (products.length > 0) {
      setFeaturedProducts(products.slice(0, 4));
    }
  }, [products]);

  // Minimal banner data
  const banners = [
    {
      id: 1,
      title: "New Collection",
      subtitle: "Elevate Your Style",
      image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800",
    },
    {
      id: 2,
      title: "Summer Essentials",
      subtitle: "Fresh & Modern",
      image: "https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=800",
    }
  ];

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <ScrollView showsVerticalScrollIndicator={false} style={styles.scrollView}>
      
        {/* Header */}
        {/* Minimal Hero Banner */}
        <View style={styles.heroBanner}>
          <Image
            source={{ uri: banners[0].image }}
            style={styles.heroImage}
            resizeMode="cover"
          />
          <View style={styles.heroOverlay}>
            <Text style={styles.heroSubtitle}>{banners[0].subtitle}</Text>
            <Text style={styles.heroTitle}>{banners[0].title}</Text>
            <TouchableOpacity style={styles.heroCta}>
              <Text style={styles.heroCtaText}>Explore</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Categories */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Categories</Text>
            <TouchableOpacity onPress={() => router.push("/categories")}>
              <Text style={styles.seeAllText}>View all</Text>
            </TouchableOpacity>
          </View>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false} 
            style={styles.categoriesScroll}
            contentContainerStyle={styles.categoriesContent}
          >
            {categories?.length > 0 && categories.map((category) => (
              <TouchableOpacity 
              key={category.id} 
              style={styles.categoryCard}
              onPress={() => router.push(`/categories/${category?.slug}`)}
              >
                <View style={styles.categoryIcon}>
                  <Image
                    source={{ uri: category?.image }}
                    style={styles.categoryImage}
                    resizeMode="cover"
                  />
                </View>
                <Text style={styles.categoryName}>{category.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Featured Products */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Featured</Text>
            {/* <TouchableOpacity>
              <Text style={styles.seeAllText}>See all</Text>
            </TouchableOpacity> */}
          </View>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.featuredContent}
          >
            {featuredProducts.map((product) => (
              <TouchableOpacity
                key={product.id}
                style={styles.featuredProductCard}
                onPress={() => router.push(`/product/${product.slug}`)}
              >
                <ProductCard product={product} featured />
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Promo Banner */}
        <View style={styles.promoBanner}>
          <View style={styles.promoContent}>
            <Text style={styles.promoTitle}>Special Offer</Text>
            <Text style={styles.promoText}>Limited time deals on selected items</Text>
            <TouchableOpacity style={styles.promoButton}>
              <Text style={styles.promoButtonText}>Shop Now</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* All Products */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>All Products</Text>
            <Text style={styles.productCount}>{products.length} items</Text>
          </View>
          <View style={styles.productsGrid}>
            {products.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={styles.productCardWrapper}
                onPress={() => router.push(`/product/${item.slug}`)}
              >
                <ProductCard product={item} />
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  scrollView: {
    flex: 1,
  },
  // Header
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingVertical: 16,
    paddingTop: 8,
  },
  greeting: {
    fontSize: 28,
    fontWeight: "300",
    color: "#000",
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 16,
    color: "#666",
    marginTop: 2,
    fontWeight: "400",
  },
  cartButton: {
    padding: 8,
  },
  // Hero Banner
  heroBanner: {
    height: 200,
    marginHorizontal: 24,
    marginVertical: 16,
    borderRadius: 16,
    overflow: "hidden",
    position: "relative",
  },
  heroImage: {
    width: "100%",
    height: "100%",
  },
  heroOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.3)",
    justifyContent: "center",
    padding: 24,
  },
  heroSubtitle: {
    fontSize: 14,
    color: "rgba(255,255,255,0.9)",
    fontWeight: "500",
    marginBottom: 4,
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "#fff",
    marginBottom: 16,
  },
  heroCta: {
    backgroundColor: "#fff",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    alignSelf: "flex-start",
  },
  heroCtaText: {
    color: "#000",
    fontWeight: "600",
    fontSize: 14,
  },
  // Sections
  section: {
    marginVertical: 24,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#000",
    letterSpacing: -0.5,
  },
  seeAllText: {
    fontSize: 14,
    color: "#cc5200",
    fontWeight: "500",
  },
  productCount: {
    fontSize: 14,
    color: "#666",
    fontWeight: "400",
  },
  // Categories
  categoriesScroll: {
    paddingLeft: 24,
  },
  categoriesContent: {
    paddingRight: 24,
  },
  categoryCard: {
    alignItems: "center",
    marginRight: 20,
  },
  categoryIcon: {
    width: 70,
    height: 70,
    backgroundColor: "#f8f8f8",
    borderRadius: 35,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
    borderWidth: 1,
    borderColor: "#f0f0f0",
  },
  categoryImage: {
    width: 35,
    height: 35,
    borderRadius: 17.5,
  },
  categoryName: {
    fontSize: 13,
    fontWeight: "500",
    color: "#333",
    textAlign: "center",
  },
  // Featured Products
  featuredContent: {
    paddingHorizontal: 20,
  },
  featuredProductCard: {
    marginRight: 12,
    width: width * 0.38,
  },
  // Promo Banner
  promoBanner: {
    backgroundColor: "#f8f8f8",
    marginHorizontal: 24,
    marginVertical: 16,
    borderRadius: 12,
    padding: 24,
  },
  promoContent: {
    alignItems: "center",
  },
  promoTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#000",
    marginBottom: 4,
  },
  promoText: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
    marginBottom: 16,
  },
  promoButton: {
    backgroundColor: "#000",
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 20,
  },
  promoButtonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14,
  },
  // Products Grid
  productsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 20,
    justifyContent: "space-between",
  },
  productCardWrapper: {
    width: "48%",
    marginBottom: 16,
  },
  // Loading and Error states (keep your existing ones)
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: "#666",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 20,
  },
  errorText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
    marginTop: 16,
  },
  errorSubText: {
    fontSize: 14,
    color: "#666",
    marginTop: 8,
    textAlign: "center",
  },
  retryButton: {
    backgroundColor: "#cc5200",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 20,
  },
  retryButtonText: {
    color: "#fff",
    fontWeight: "600",
  },
});