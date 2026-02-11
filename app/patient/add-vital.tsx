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
import { addVital } from "@/lib/patient-data";

function VitalInput({
  label,
  value,
  onChangeText,
  unit,
  icon,
  placeholder,
}: {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  unit: string;
  icon: string;
  placeholder: string;
}) {
  return (
    <View style={styles.vitalInputWrapper}>
      <View style={styles.vitalInputHeader}>
        <Feather name={icon as any} size={16} color={Colors.light.teal} />
        <Text style={styles.vitalInputLabel}>{label}</Text>
      </View>
      <View style={styles.vitalInputRow}>
        <TextInput
          style={styles.vitalInput}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={Colors.light.textTertiary}
          keyboardType="numeric"
        />
        <Text style={styles.vitalUnit}>{unit}</Text>
      </View>
    </View>
  );
}

export default function AddVitalScreen() {
  const { patientId } = useLocalSearchParams<{ patientId: string }>();
  const insets = useSafeAreaInsets();
  const [heartRate, setHeartRate] = useState("");
  const [systolic, setSystolic] = useState("");
  const [diastolic, setDiastolic] = useState("");
  const [temperature, setTemperature] = useState("");
  const [spO2, setSpO2] = useState("");
  const [respiratoryRate, setRespiratoryRate] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const webTopInset = Platform.OS === "web" ? 67 : 0;

  const handleSave = async () => {
    if (!heartRate || !systolic || !diastolic || !temperature || !spO2 || !respiratoryRate) {
      Alert.alert("Required", "Please fill in all vital sign fields.");
      return;
    }

    setSaving(true);
    try {
      await addVital({
        patientId: patientId!,
        timestamp: new Date().toISOString(),
        heartRate: parseInt(heartRate),
        systolic: parseInt(systolic),
        diastolic: parseInt(diastolic),
        temperature: parseFloat(temperature),
        spO2: parseInt(spO2),
        respiratoryRate: parseInt(respiratoryRate),
        notes: notes.trim() || undefined,
      });
      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
      router.back();
    } catch {
      Alert.alert("Error", "Failed to save vitals.");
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
          <Text style={styles.topBarTitle}>Record Vitals</Text>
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
          <View style={styles.grid}>
            <VitalInput
              label="Heart Rate"
              value={heartRate}
              onChangeText={setHeartRate}
              unit="bpm"
              icon="heart"
              placeholder="72"
            />
            <VitalInput
              label="SpO2"
              value={spO2}
              onChangeText={setSpO2}
              unit="%"
              icon="droplet"
              placeholder="98"
            />
          </View>

          <View style={styles.grid}>
            <VitalInput
              label="Systolic BP"
              value={systolic}
              onChangeText={setSystolic}
              unit="mmHg"
              icon="activity"
              placeholder="120"
            />
            <VitalInput
              label="Diastolic BP"
              value={diastolic}
              onChangeText={setDiastolic}
              unit="mmHg"
              icon="activity"
              placeholder="80"
            />
          </View>

          <View style={styles.grid}>
            <VitalInput
              label="Temperature"
              value={temperature}
              onChangeText={setTemperature}
              unit="°C"
              icon="thermometer"
              placeholder="37.0"
            />
            <VitalInput
              label="Resp. Rate"
              value={respiratoryRate}
              onChangeText={setRespiratoryRate}
              unit="/min"
              icon="wind"
              placeholder="16"
            />
          </View>

          <View style={styles.notesSection}>
            <Text style={styles.notesLabel}>Notes (optional)</Text>
            <TextInput
              style={styles.notesInput}
              value={notes}
              onChangeText={setNotes}
              placeholder="Additional observations..."
              placeholderTextColor={Colors.light.textTertiary}
              multiline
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
  grid: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 12,
  },
  vitalInputWrapper: {
    flex: 1,
    backgroundColor: Colors.light.surface,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.light.borderLight,
  },
  vitalInputHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 8,
  },
  vitalInputLabel: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: Colors.light.textSecondary,
  },
  vitalInputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  vitalInput: {
    flex: 1,
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    color: Colors.light.navy,
    padding: 0,
  },
  vitalUnit: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: Colors.light.textTertiary,
  },
  notesSection: {
    marginTop: 4,
  },
  notesLabel: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
    color: Colors.light.textSecondary,
    marginBottom: 8,
  },
  notesInput: {
    backgroundColor: Colors.light.surface,
    borderRadius: 14,
    padding: 14,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: Colors.light.textPrimary,
    minHeight: 80,
    textAlignVertical: "top",
    borderWidth: 1,
    borderColor: Colors.light.borderLight,
  },
});
