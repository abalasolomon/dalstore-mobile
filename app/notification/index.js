// import React, { useEffect, useState } from "react";
// import {
//   View,
//   Text,
//   TouchableOpacity,
//   StyleSheet,
//   ActivityIndicator,
//   Animated,
//   RefreshControl,
// } from "react-native";
// import { useDispatch, useSelector } from "react-redux";
// import {
//   listNotifications,
//   markNotificationRead,
//   getNotificationCount,
// } from "../../redux/actions/notificationActions";
// import { Ionicons } from "@expo/vector-icons";

// export default function GetNotificationsScreen() {
//   const dispatch = useDispatch();
//   const [expanded, setExpanded] = useState(null);
//   const [refreshing, setRefreshing] = useState(false);
//   const fadeAnim = new Animated.Value(0);

//   const { loading, error, notifications } = useSelector(
//     (state) => state.notificationList
//   );
//   const { unread } = useSelector((state) => state.notificationCount);

//   useEffect(() => {
//     dispatch(listNotifications());
//     dispatch(getNotificationCount());
//     Animated.timing(fadeAnim, {
//       toValue: 1,
//       duration: 400,
//       useNativeDriver: true,
//     }).start();
//   }, [dispatch]);

//   const onRefresh = React.useCallback(async () => {
//     setRefreshing(true);
//     await dispatch(listNotifications());
//     await dispatch(getNotificationCount());
//     setRefreshing(false);
//   }, [dispatch]);

//   const handleExpand = (id, isRead) => {
//     setExpanded((prev) => (prev === id ? null : id));
//     if (!isRead) {
//       dispatch(markNotificationRead(id));
//     }
//   };

//   const formatTime = (dateString) => {
//     const date = new Date(dateString);
//     const now = new Date();
//     const diffInHours = (now - date) / (1000 * 60 * 60);

//     if (diffInHours < 1) {
//       return "Just now";
//     } else if (diffInHours < 24) {
//       return `${Math.floor(diffInHours)}h ago`;
//     } else {
//       return date.toLocaleDateString();
//     }
//   };

//   if (loading && !refreshing) {
//     return (
//       <View style={styles.centered}>
//         <ActivityIndicator size="large" color="#6366f1" />
//         <Text style={styles.loadingText}>Loading notifications...</Text>
//       </View>
//     );
//   }

//   if (error && !refreshing) {
//     return (
//       <View style={styles.centered}>
//         <Ionicons name="alert-circle-outline" size={48} color="#ef4444" />
//         <Text style={styles.errorText}>{error}</Text>
//         <TouchableOpacity 
//           style={styles.retryButton}
//           onPress={() => dispatch(listNotifications())}
//         >
//           <Text style={styles.retryText}>Try Again</Text>
//         </TouchableOpacity>
//       </View>
//     );
//   }

//   if (!notifications || notifications.length === 0) {
//     return (
//       <View style={styles.centered}>
//         <Ionicons name="notifications-off-outline" size={64} color="#9ca3af" />
//         <Text style={styles.emptyTitle}>No notifications</Text>
//         <Text style={styles.emptySubtitle}>
//           We'll notify you when something new arrives
//         </Text>
//       </View>
//     );
//   }

//   return (
//     <Animated.ScrollView 
//       contentContainerStyle={styles.container}
//       style={{ opacity: fadeAnim }}
//       refreshControl={
//         <RefreshControl
//           refreshing={refreshing}
//           onRefresh={onRefresh}
//           colors={["#6366f1"]}
//           tintColor="#6366f1"
//         />
//       }
//     >
//       <View style={styles.header}>
//         <View style={styles.headerRow}>
//           <Text style={styles.headerTitle}>Notifications</Text>
//           {unread > 0 && (
//             <View style={styles.badgeContainer}>
//               <Text style={styles.badgeText}>{unread}</Text>
//             </View>
//           )}
//         </View>
//         <Text style={styles.headerSubtitle}>
//           {notifications.length} total
//         </Text>
//       </View>

//       {notifications.map((n, index) => (
//         <TouchableOpacity
//           key={n.id}
//           onPress={() => handleExpand(n.id, n.is_read)}
//           style={[
//             styles.notificationCard,
//             !n.is_read && styles.unreadCard,
//             index === 0 && styles.firstCard,
//           ]}
//           activeOpacity={0.7}
//         >
//           <View style={styles.cardHeader}>
//             <View style={styles.titleContainer}>
//               {!n.is_read && <View style={styles.unreadDot} />}
//               <Text style={styles.title} numberOfLines={1}>
//                 {n.title}
//               </Text>
//             </View>
//             <Ionicons
//               name={expanded === n.id ? "chevron-up" : "chevron-down"}
//               size={16}
//               color="#6b7280"
//             />
//           </View>

//           <View style={styles.cardMeta}>
//             <Text style={styles.timestamp}>
//               {formatTime(n.created_at)}
//             </Text>
//           </View>

//           {expanded === n.id && (
//             <View style={styles.expandedContent}>
//               <View style={styles.divider} />
//               <Text style={styles.message}>{n.message}</Text>
//               <Text style={styles.fullTimestamp}>
//                 {new Date(n.created_at).toLocaleString()}
//               </Text>
//             </View>
//           )}
//         </TouchableOpacity>
//       ))}
//     </Animated.ScrollView>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flexGrow: 1,
//     padding: 20,
//     backgroundColor: "#f8fafc",
//   },
//   centered: {
//     flex: 1,
//     justifyContent: "center",
//     alignItems: "center",
//     padding: 20,
//     backgroundColor: "#f8fafc",
//   },
//   header: {
//     marginBottom: 24,
//   },
//   headerRow: {
//     flexDirection: "row",
//     alignItems: "center",
//     marginBottom: 4,
//   },
//   headerTitle: {
//     fontSize: 28,
//     fontWeight: "800",
//     color: "#1f2937",
//     marginRight: 12,
//   },
//   headerSubtitle: {
//     fontSize: 14,
//     color: "#6b7280",
//     fontWeight: "500",
//   },
//   badgeContainer: {
//     backgroundColor: "#ef4444",
//     borderRadius: 12,
//     minWidth: 24,
//     height: 24,
//     justifyContent: "center",
//     alignItems: "center",
//     paddingHorizontal: 6,
//   },
//   badgeText: {
//     color: "#fff",
//     fontSize: 12,
//     fontWeight: "700",
//   },
//   notificationCard: {
//     backgroundColor: "#ffffff",
//     borderRadius: 16,
//     padding: 16,
//     marginBottom: 12,
//     shadowColor: "#000",
//     shadowOffset: {
//       width: 0,
//       height: 2,
//     },
//     shadowOpacity: 0.05,
//     shadowRadius: 3.84,
//     elevation: 3,
//     borderWidth: 1,
//     borderColor: "#f1f5f9",
//   },
//   firstCard: {
//     marginTop: 4,
//   },
//   unreadCard: {
//     backgroundColor: "#fef7ff",
//     borderLeftWidth: 4,
//     borderLeftColor: "#8b5cf6",
//     shadowOpacity: 0.1,
//   },
//   cardHeader: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "flex-start",
//     marginBottom: 8,
//   },
//   titleContainer: {
//     flex: 1,
//     flexDirection: "row",
//     alignItems: "center",
//     marginRight: 8,
//   },
//   unreadDot: {
//     width: 8,
//     height: 8,
//     borderRadius: 4,
//     backgroundColor: "#8b5cf6",
//     marginRight: 8,
//   },
//   title: {
//     fontSize: 16,
//     fontWeight: "600",
//     color: "#1f2937",
//     flex: 1,
//   },
//   cardMeta: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//   },
//   timestamp: {
//     fontSize: 13,
//     color: "#9ca3af",
//     fontWeight: "500",
//   },
//   expandedContent: {
//     marginTop: 12,
//   },
//   divider: {
//     height: 1,
//     backgroundColor: "#f1f5f9",
//     marginBottom: 12,
//   },
//   message: {
//     fontSize: 14,
//     color: "#4b5563",
//     lineHeight: 20,
//     marginBottom: 8,
//   },
//   fullTimestamp: {
//     fontSize: 12,
//     color: "#9ca3af",
//     fontStyle: "italic",
//   },
//   loadingText: {
//     marginTop: 12,
//     fontSize: 14,
//     color: "#6b7280",
//   },
//   errorText: {
//     color: "#ef4444",
//     fontSize: 16,
//     textAlign: "center",
//     marginTop: 12,
//     marginBottom: 16,
//   },
//   emptyTitle: {
//     fontSize: 20,
//     fontWeight: "700",
//     color: "#374151",
//     marginTop: 16,
//     marginBottom: 8,
//   },
//   emptySubtitle: {
//     fontSize: 14,
//     color: "#6b7280",
//     textAlign: "center",
//     lineHeight: 20,
//   },
//   retryButton: {
//     backgroundColor: "#6366f1",
//     paddingHorizontal: 20,
//     paddingVertical: 10,
//     borderRadius: 8,
//     marginTop: 8,
//   },
//   retryText: {
//     color: "#fff",
//     fontSize: 14,
//     fontWeight: "600",
//   },
// });
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import {
  listNotifications,
  markNotificationRead,
  getNotificationCount,
} from "../../redux/actions/notificationActions";
import { Ionicons } from "@expo/vector-icons";

export default function GetNotificationsScreen() {
  const dispatch = useDispatch();
  const [expanded, setExpanded] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const { userInfo } = useSelector((state) => state.userLogin || {});
  const { loading, error, notifications } = useSelector(
    (state) => state.notificationList
  );
  const { unread } = useSelector((state) => state.notificationCount);

  useEffect(() => {
    dispatch(listNotifications());
    dispatch(getNotificationCount());
  }, [dispatch]);

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    await dispatch(listNotifications());
    await dispatch(getNotificationCount());
    setRefreshing(false);
  }, [dispatch]);

  const handleExpand = (id, isRead) => {
    setExpanded((prev) => (prev === id ? null : id));
    if (!isRead) {
      dispatch(markNotificationRead(id));
      dispatch(listNotifications());
      dispatch(getNotificationCount());
    }
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = (now - date) / (1000 * 60 * 60);

    if (diffInHours < 1) {
      const diffInMinutes = Math.floor(diffInHours * 60);
      return diffInMinutes < 1 ? "Just now" : `${diffInMinutes}m ago`;
    } else if (diffInHours < 24) {
      return `${Math.floor(diffInHours)}h ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  if (loading && !refreshing) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#6366f1" />
        <Text style={styles.loadingText}>Loading notifications...</Text>
      </View>
    );
  }

  if (!userInfo) {
    return (
      <View style={styles.loginContainer}>
        <Ionicons name="lock-closed-outline" size={80} color="#aaa" />
        <Text style={styles.loginTitle}>You're not logged in</Text>
        <Text style={styles.loginSubtitle}>
          Please sign in to view your notifications
        </Text>
        <TouchableOpacity
          style={styles.loginButton}
          onPress={() => router.push("/auth/login")}
        >
          <Text style={styles.loginButtonText}>Go to Login</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (error && !refreshing) {
    return (
      <View style={styles.centered}>
        <Ionicons name="alert-circle-outline" size={48} color="#ef4444" />
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={() => dispatch(listNotifications())}
        >
          <Text style={styles.retryText}>Try Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!notifications || notifications.length === 0) {
    return (
      <View style={styles.centered}>
        <Ionicons name="notifications-off-outline" size={64} color="#9ca3af" />
        <Text style={styles.emptyTitle}>No notifications</Text>
        <Text style={styles.emptySubtitle}>
          We'll notify you when something new arrives
        </Text>
      </View>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          colors={["#6366f1"]}
          tintColor="#6366f1"
        />
      }
    >
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <Text style={styles.headerTitle}>Notifications</Text>
          {unread > 0 && (
            <View style={styles.badgeContainer}>
              <Text style={styles.badgeText}>{unread}</Text>
            </View>
          )}
        </View>
        <Text style={styles.headerSubtitle}>
          {notifications.length} total
        </Text>
      </View>

      {notifications.map((n, index) => (
        <TouchableOpacity
          key={n.id}
          onPress={() => handleExpand(n.id, n.is_read)}
          style={[
            styles.notificationCard,
            !n.is_read && styles.unreadCard,
            index === 0 && styles.firstCard,
          ]}
          activeOpacity={0.7}
        >
          <View style={styles.cardHeader}>
            <View style={styles.titleContainer}>
              {!n.is_read && <View style={styles.unreadDot} />}
              <Text style={styles.title} numberOfLines={1}>
                {n.title}
              </Text>
            </View>
            <Ionicons
              name={expanded === n.id ? "chevron-up" : "chevron-down"}
              size={16}
              color="#6b7280"
            />
          </View>

          <View style={styles.cardMeta}>
            <Text style={styles.timestamp}>
              {formatTime(n.created_at)}
            </Text>
          </View>

          {expanded === n.id && (
            <View style={styles.expandedContent}>
              <View style={styles.divider} />
              <Text style={styles.message}>{n.message}</Text>
              <Text style={styles.fullTimestamp}>
                {new Date(n.created_at).toLocaleString()}
              </Text>
            </View>
          )}
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
    backgroundColor: "#f8fafc",
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#f8fafc",
  },
  header: {
    marginBottom: 24,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "800",
    color: "#1f2937",
    marginRight: 12,
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#6b7280",
    fontWeight: "500",
  },
  badgeContainer: {
    backgroundColor: "#ef4444",
    borderRadius: 12,
    minWidth: 24,
    height: 24,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 6,
  },
  badgeText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "700",
  },
  notificationCard: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 3.84,
    elevation: 3,
    borderWidth: 1,
    borderColor: "#f1f5f9",
  },
  firstCard: {
    marginTop: 4,
  },
  unreadCard: {
    backgroundColor: "#fef7ff",
    borderLeftWidth: 4,
    borderLeftColor: "#8b5cf6",
    shadowOpacity: 0.1,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 8,
  },
  titleContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    marginRight: 8,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#8b5cf6",
    marginRight: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1f2937",
    flex: 1,
  },
  cardMeta: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  timestamp: {
    fontSize: 13,
    color: "#9ca3af",
    fontWeight: "500",
  },
  expandedContent: {
    marginTop: 12,
  },
  divider: {
    height: 1,
    backgroundColor: "#f1f5f9",
    marginBottom: 12,
  },
  message: {
    fontSize: 14,
    color: "#4b5563",
    lineHeight: 20,
    marginBottom: 8,
  },
  fullTimestamp: {
    fontSize: 12,
    color: "#9ca3af",
    fontStyle: "italic",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: "#6b7280",
  },
  errorText: {
    color: "#ef4444",
    fontSize: 16,
    textAlign: "center",
    marginTop: 12,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#374151",
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: "#6b7280",
    textAlign: "center",
    lineHeight: 20,
  },
  retryButton: {
    backgroundColor: "#cc5200",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    marginTop: 8,
  },
  retryText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },

  loginContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
    paddingHorizontal: 20,
  },
  loginTitle: { fontSize: 22, fontWeight: "700", color: "#111", marginTop: 16 },
  loginSubtitle: { fontSize: 15, color: "#666", marginTop: 6, textAlign: "center" },
  loginButton: {
    backgroundColor: "#cc5200",
    paddingVertical: 14,
    paddingHorizontal: 40,
    borderRadius: 30,
    marginTop: 20,
  },
  loginButtonText: { color: "#fff", fontSize: 16, fontWeight: "600" },
});