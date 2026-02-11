import React from "react";
import {
  StyleSheet,
  Text,
  View,
  Pressable,
  Platform,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons, Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import Colors from "@/constants/colors";
import { useAuth } from "@/contexts/AuthContext";

export function LockScreen() {
  const insets = useSafeAreaInsets();
  const { isLoading, biometricType, authenticate, biometricAvailable } = useAuth();

  if (isLoading) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <LinearGradient
          colors={["#0A5C68", "#0F7B8A", "#1A9BAA"]}
          style={StyleSheet.absoluteFill}
        />
        <ActivityIndicator size="large" color="#FFFFFF" />
        <Text style={styles.loadingText}>Verifying identity...</Text>
      </View>
    );
  }

  const iconName =
    biometricType === "Face ID"
      ? "scan-outline"
      : biometricType === "Fingerprint"
        ? "finger-print-outline"
        : "lock-closed-outline";

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <LinearGradient
        colors={["#0A5C68", "#0F7B8A", "#1A9BAA"]}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <Ionicons name={iconName as any} size={64} color="#FFFFFF" />
        </View>

        <Text style={styles.title}>MedChart</Text>
        <Text style={styles.subtitle}>Electronic Patient Records</Text>

        <View style={styles.lockInfo}>
          <Feather name="shield" size={16} color="rgba(255,255,255,0.7)" />
          <Text style={styles.lockText}>
            Protected with {biometricType || "Biometric Authentication"}
          </Text>
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.authButton,
            pressed && { opacity: 0.85, transform: [{ scale: 0.98 }] },
          ]}
          onPress={authenticate}
        >
          <Ionicons name={iconName as any} size={22} color={Colors.light.teal} />
          <Text style={styles.authButtonText}>
            {biometricAvailable
              ? `Unlock with ${biometricType || "Biometrics"}`
              : "Unlock"}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    fontFamily: "Inter_500Medium",
    color: "rgba(255,255,255,0.8)",
  },
  content: {
    alignItems: "center",
    paddingHorizontal: 40,
  },
  iconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "rgba(255,255,255,0.15)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
  },
  title: {
    fontSize: 32,
    fontFamily: "Inter_700Bold",
    color: "#FFFFFF",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.7)",
    marginBottom: 40,
  },
  lockInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 32,
  },
  lockText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.7)",
  },
  authButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 28,
    paddingVertical: 16,
    borderRadius: 16,
    gap: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  authButtonText: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    color: Colors.light.teal,
  },
});
