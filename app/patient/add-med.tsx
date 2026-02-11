import React, { useState } from "react";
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
import { Feather } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { addMedication } from "@/lib/patient-data";

const ROUTES = ["Oral", "IV", "IM", "Subcutaneous", "Topical", "Inhaled", "Rectal"];
const FREQUENCIES = [
  "Once daily",
  "Twice daily",
  "Three times daily",
  "Four times daily",
  "Every 4 hours",
  "Every 6 hours",
  "Every 8 hours",
  "Every 12 hours",
  "Once daily at bedtime",
  "As needed (PRN)",
  "Continuous infusion",
];

export default function AddMedScreen() {
  const { patientId } = useLocalSearchParams<{ patientId: string }>();
  const insets = useSafeAreaInsets();
  const [name, setName] = useState("");
  const [dosage, setDosage] = useState("");
  const [frequency, setFrequency] = useState(FREQUENCIES[0]);
  const [route, setRoute] = useState(ROUTES[0]);
  const [prescribedBy, setPrescribedBy] = useState("");
  const [saving, setSaving] = useState(false);

  const webTopInset = Platform.OS === "web" ? 67 : 0;

  const handleSave = async () => {
    if (!name.trim() || !dosage.trim()) {
      Alert.alert("Required", "Please enter medication name and dosage.");
      return;
    }
    if (!prescribedBy.trim()) {
      Alert.alert("Required", "Please enter the prescribing physician.");
      return;
    }

    setSaving(true);
    try {
      await addMedication({
        patientId: patientId!,
        name: name.trim(),
        dosage: dosage.trim(),
        frequency,
        route,
        startDate: new Date().toISOString().split("T")[0],
        status: "Active",
        prescribedBy: prescribedBy.trim(),
      });
      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
      router.back();
    } catch {
      Alert.alert("Error", "Failed to add medication.");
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
        <View style={styles.topBar}>
          <Pressable onPress={() => router.back()} hitSlop={12}>
            <Feather name="x" size={22} color={Colors.light.navy} />
          </Pressable>
          <Text style={styles.topBarTitle}>Add Medication</Text>
          <Pressable
            style={[styles.saveBtn, saving && { opacity: 0.5 }]}
            onPress={handleSave}
            disabled={saving}
          >
            <Feather name="check" size={18} color="#FFFFFF" />
          </Pressable>
        </View>

        <ScrollView
          contentContainerStyle={[
            styles.content,
            { paddingBottom: insets.bottom + 24 },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Medication Details</Text>
            <Text style={styles.label}>Medication Name *</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="Amoxicillin"
              placeholderTextColor={Colors.light.textTertiary}
            />

            <Text style={styles.label}>Dosage *</Text>
            <TextInput
              style={styles.input}
              value={dosage}
              onChangeText={setDosage}
              placeholder="500mg"
              placeholderTextColor={Colors.light.textTertiary}
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Administration</Text>

            <Text style={styles.label}>Route</Text>
            <View style={styles.chipRow}>
              {ROUTES.map((r) => (
                <Pressable
                  key={r}
                  style={[styles.chip, route === r && styles.chipActive]}
                  onPress={() => setRoute(r)}
                >
                  <Text
                    style={[
                      styles.chipText,
                      route === r && styles.chipTextActive,
                    ]}
                  >
                    {r}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.label}>Frequency</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.chipScroll}
            >
              <View style={styles.chipRow}>
                {FREQUENCIES.map((f) => (
                  <Pressable
                    key={f}
                    style={[styles.chip, frequency === f && styles.chipActive]}
                    onPress={() => setFrequency(f)}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        frequency === f && styles.chipTextActive,
                      ]}
                    >
                      {f}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </ScrollView>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Prescriber</Text>
            <Text style={styles.label}>Prescribed By *</Text>
            <TextInput
              style={styles.input}
              value={prescribedBy}
              onChangeText={setPrescribedBy}
              placeholder="Dr. Smith"
              placeholderTextColor={Colors.light.textTertiary}
            />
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
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  topBarTitle: {
    fontSize: 18,
    fontFamily: "Inter_600SemiBold",
    color: Colors.light.navy,
  },
  saveBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.light.teal,
    justifyContent: "center",
    alignItems: "center",
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 8,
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
    marginBottom: 4,
  },
  label: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: Colors.light.textSecondary,
    marginBottom: 6,
    marginTop: 12,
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
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chipScroll: {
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
