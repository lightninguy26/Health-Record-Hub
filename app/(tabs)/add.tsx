import React, { useState, useRef } from "react";
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  Pressable,
  ScrollView,
  Platform,
  Alert,
  KeyboardAvoidingView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons, Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { addPatient, WARDS, BLOOD_TYPES, Patient } from "@/lib/patient-data";

type FormField = {
  label: string;
  key: string;
  placeholder: string;
  keyboardType?: "default" | "phone-pad" | "numeric";
};

const GENDERS: Patient["gender"][] = ["Male", "Female", "Other"];
const STATUSES: Patient["status"][] = ["Active", "Critical"];

export default function AddPatientScreen() {
  const insets = useSafeAreaInsets();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [gender, setGender] = useState<Patient["gender"]>("Male");
  const [ward, setWard] = useState(WARDS[0]);
  const [roomNumber, setRoomNumber] = useState("");
  const [bloodType, setBloodType] = useState(BLOOD_TYPES[0]);
  const [allergiesText, setAllergiesText] = useState("");
  const [emergencyContact, setEmergencyContact] = useState("");
  const [emergencyPhone, setEmergencyPhone] = useState("");
  const [diagnosis, setDiagnosis] = useState("");
  const [status, setStatus] = useState<Patient["status"]>("Active");
  const [saving, setSaving] = useState(false);

  const webTopInset = Platform.OS === "web" ? 67 : 0;

  const handleSave = async () => {
    if (!firstName.trim() || !lastName.trim()) {
      Alert.alert("Required Fields", "Please enter patient's first and last name.");
      return;
    }
    if (!dateOfBirth.trim()) {
      Alert.alert("Required Fields", "Please enter date of birth (YYYY-MM-DD).");
      return;
    }
    if (!roomNumber.trim()) {
      Alert.alert("Required Fields", "Please enter room number.");
      return;
    }

    setSaving(true);
    try {
      const allergies = allergiesText
        .split(",")
        .map((a) => a.trim())
        .filter((a) => a.length > 0);

      const patient = await addPatient({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        dateOfBirth: dateOfBirth.trim(),
        gender,
        ward,
        roomNumber: roomNumber.trim(),
        bloodType,
        allergies,
        emergencyContact: emergencyContact.trim(),
        emergencyPhone: emergencyPhone.trim(),
        admissionDate: new Date().toISOString().split("T")[0],
        diagnosis: diagnosis.trim(),
        status,
      });

      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }

      setFirstName("");
      setLastName("");
      setDateOfBirth("");
      setGender("Male");
      setWard(WARDS[0]);
      setRoomNumber("");
      setBloodType(BLOOD_TYPES[0]);
      setAllergiesText("");
      setEmergencyContact("");
      setEmergencyPhone("");
      setDiagnosis("");
      setStatus("Active");

      router.push({ pathname: "/patient/[id]", params: { id: patient.id } });
    } catch {
      Alert.alert("Error", "Failed to register patient. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={90}
    >
      <View style={[styles.container, { paddingTop: insets.top + webTopInset }]}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Register Patient</Text>
          <Pressable
            style={({ pressed }) => [
              styles.saveButton,
              pressed && { opacity: 0.85 },
              saving && { opacity: 0.5 },
            ]}
            onPress={handleSave}
            disabled={saving}
          >
            <Feather name="check" size={18} color="#FFFFFF" />
            <Text style={styles.saveButtonText}>
              {saving ? "Saving..." : "Save"}
            </Text>
          </Pressable>
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: insets.bottom + 100 },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Personal Information</Text>
            <View style={styles.row}>
              <View style={styles.halfField}>
                <Text style={styles.label}>First Name *</Text>
                <TextInput
                  style={styles.input}
                  value={firstName}
                  onChangeText={setFirstName}
                  placeholder="John"
                  placeholderTextColor={Colors.light.textTertiary}
                />
              </View>
              <View style={styles.halfField}>
                <Text style={styles.label}>Last Name *</Text>
                <TextInput
                  style={styles.input}
                  value={lastName}
                  onChangeText={setLastName}
                  placeholder="Doe"
                  placeholderTextColor={Colors.light.textTertiary}
                />
              </View>
            </View>

            <Text style={styles.label}>Date of Birth * (YYYY-MM-DD)</Text>
            <TextInput
              style={styles.input}
              value={dateOfBirth}
              onChangeText={setDateOfBirth}
              placeholder="1990-01-15"
              placeholderTextColor={Colors.light.textTertiary}
            />

            <Text style={styles.label}>Gender</Text>
            <View style={styles.chipRow}>
              {GENDERS.map((g) => (
                <Pressable
                  key={g}
                  style={[
                    styles.chip,
                    gender === g && styles.chipActive,
                  ]}
                  onPress={() => setGender(g)}
                >
                  <Text
                    style={[
                      styles.chipText,
                      gender === g && styles.chipTextActive,
                    ]}
                  >
                    {g}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Admission Details</Text>

            <Text style={styles.label}>Ward</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.chipScrollView}
            >
              <View style={styles.chipRow}>
                {WARDS.map((w) => (
                  <Pressable
                    key={w}
                    style={[
                      styles.chip,
                      ward === w && styles.chipActive,
                    ]}
                    onPress={() => setWard(w)}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        ward === w && styles.chipTextActive,
                      ]}
                    >
                      {w}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </ScrollView>

            <View style={styles.row}>
              <View style={styles.halfField}>
                <Text style={styles.label}>Room Number *</Text>
                <TextInput
                  style={styles.input}
                  value={roomNumber}
                  onChangeText={setRoomNumber}
                  placeholder="201A"
                  placeholderTextColor={Colors.light.textTertiary}
                />
              </View>
              <View style={styles.halfField}>
                <Text style={styles.label}>Status</Text>
                <View style={styles.chipRow}>
                  {STATUSES.map((s) => (
                    <Pressable
                      key={s}
                      style={[
                        styles.chip,
                        status === s && {
                          backgroundColor: s === "Critical" ? Colors.light.coral : Colors.light.green,
                          borderColor: s === "Critical" ? Colors.light.coral : Colors.light.green,
                        },
                      ]}
                      onPress={() => setStatus(s)}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          status === s && styles.chipTextActive,
                        ]}
                      >
                        {s}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            </View>

            <Text style={styles.label}>Diagnosis</Text>
            <TextInput
              style={[styles.input, styles.multilineInput]}
              value={diagnosis}
              onChangeText={setDiagnosis}
              placeholder="Primary diagnosis"
              placeholderTextColor={Colors.light.textTertiary}
              multiline
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Medical Information</Text>

            <Text style={styles.label}>Blood Type</Text>
            <View style={styles.chipRow}>
              {BLOOD_TYPES.map((bt) => (
                <Pressable
                  key={bt}
                  style={[
                    styles.chip,
                    bloodType === bt && styles.chipActive,
                  ]}
                  onPress={() => setBloodType(bt)}
                >
                  <Text
                    style={[
                      styles.chipText,
                      bloodType === bt && styles.chipTextActive,
                    ]}
                  >
                    {bt}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.label}>Allergies (comma-separated)</Text>
            <TextInput
              style={styles.input}
              value={allergiesText}
              onChangeText={setAllergiesText}
              placeholder="Penicillin, Latex, Sulfa"
              placeholderTextColor={Colors.light.textTertiary}
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Emergency Contact</Text>
            <View style={styles.row}>
              <View style={styles.halfField}>
                <Text style={styles.label}>Contact Name</Text>
                <TextInput
                  style={styles.input}
                  value={emergencyContact}
                  onChangeText={setEmergencyContact}
                  placeholder="Jane Doe"
                  placeholderTextColor={Colors.light.textTertiary}
                />
              </View>
              <View style={styles.halfField}>
                <Text style={styles.label}>Phone</Text>
                <TextInput
                  style={styles.input}
                  value={emergencyPhone}
                  onChangeText={setEmergencyPhone}
                  placeholder="555-0123"
                  placeholderTextColor={Colors.light.textTertiary}
                  keyboardType="phone-pad"
                />
              </View>
            </View>
          </View>
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    color: Colors.light.navy,
  },
  saveButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.light.teal,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    gap: 6,
  },
  saveButtonText: {
    color: "#FFFFFF",
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 4,
  },
  section: {
    backgroundColor: Colors.light.surface,
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.light.borderLight,
  },
  sectionTitle: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    color: Colors.light.navy,
    marginBottom: 12,
  },
  label: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: Colors.light.textSecondary,
    marginBottom: 6,
    marginTop: 8,
  },
  input: {
    backgroundColor: Colors.light.background,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: Colors.light.textPrimary,
    borderWidth: 1,
    borderColor: Colors.light.borderLight,
  },
  multilineInput: {
    minHeight: 60,
    textAlignVertical: "top",
  },
  row: {
    flexDirection: "row",
    gap: 12,
  },
  halfField: {
    flex: 1,
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chipScrollView: {
    marginBottom: 4,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.light.background,
    borderWidth: 1,
    borderColor: Colors.light.borderLight,
  },
  chipActive: {
    backgroundColor: Colors.light.teal,
    borderColor: Colors.light.teal,
  },
  chipText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: Colors.light.textSecondary,
  },
  chipTextActive: {
    color: "#FFFFFF",
  },
});
