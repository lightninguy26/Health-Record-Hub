import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode } from "react";
import * as LocalAuthentication from "expo-local-authentication";
import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface AuthContextValue {
  isAuthenticated: boolean;
  isLoading: boolean;
  biometricType: string | null;
  authenticate: () => Promise<boolean>;
  lockApp: () => void;
  biometricAvailable: boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const AUTH_KEY = "epr_biometric_enabled";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [biometricType, setBiometricType] = useState<string | null>(null);
  const [biometricAvailable, setBiometricAvailable] = useState(false);

  useEffect(() => {
    checkBiometrics();
  }, []);

  const checkBiometrics = async () => {
    try {
      if (Platform.OS === "web") {
        setIsAuthenticated(true);
        setIsLoading(false);
        return;
      }

      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();
      const types = await LocalAuthentication.supportedAuthenticationTypesAsync();

      setBiometricAvailable(hasHardware && isEnrolled);

      if (types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
        setBiometricType("Face ID");
      } else if (types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
        setBiometricType("Fingerprint");
      } else if (types.includes(LocalAuthentication.AuthenticationType.IRIS)) {
        setBiometricType("Iris");
      }

      if (hasHardware && isEnrolled) {
        const result = await LocalAuthentication.authenticateAsync({
          promptMessage: "Authenticate to access patient records",
          fallbackLabel: "Use passcode",
          disableDeviceFallback: false,
        });
        setIsAuthenticated(result.success);
      } else {
        setIsAuthenticated(true);
      }
    } catch (error) {
      console.error("Biometric check failed:", error);
      setIsAuthenticated(true);
    } finally {
      setIsLoading(false);
    }
  };

  const authenticate = async (): Promise<boolean> => {
    try {
      if (Platform.OS === "web") {
        setIsAuthenticated(true);
        return true;
      }

      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: "Authenticate to access patient records",
        fallbackLabel: "Use passcode",
        disableDeviceFallback: false,
      });

      setIsAuthenticated(result.success);
      return result.success;
    } catch {
      return false;
    }
  };

  const lockApp = () => {
    setIsAuthenticated(false);
  };

  const value = useMemo(
    () => ({
      isAuthenticated,
      isLoading,
      biometricType,
      authenticate,
      lockApp,
      biometricAvailable,
    }),
    [isAuthenticated, isLoading, biometricType, biometricAvailable]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
