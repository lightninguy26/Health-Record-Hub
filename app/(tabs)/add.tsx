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
  Modal,
  FlatList,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { addPatient, WARDS, BLOOD_TYPES, Patient } from "@/lib/patient-data";

const GENDERS: Patient["gender"][] = ["Male", "Female", "Other"];
const STATUSES: Patient["status"][] = ["Active", "Critical"];

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const DAYS_LIST = Array.from({ length: 31 }, (_, i) => (i + 1).toString());
const YEARS_LIST = Array.from({ length: 120 }, (_, i) => (new Date().getFullYear() - i).toString());

function DropdownSelect({
  label,
  value,
  options,
  onSelect,
  placeholder,
}: {
  label: string;
  value: string;
  options: string[];
  onSelect: (val: string) => void;
  placeholder: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <View style={styles.dropdownContainer}>
      <Text style={styles.label}>{label}</Text>
      <Pressable
        style={styles.dropdownTrigger}
        onPress={() => setOpen(true)}
      >
        <Text style={[styles.dropdownTriggerText, !value && { color: Colors.light.textTertiary }]}>
          {value || placeholder}
        </Text>
        <Feather name="chevron-down" size={16} color={Colors.light.textTertiary} />
      </Pressable>
      <Modal visible={open} transparent animationType="fade">
        <Pressable style={styles.modalOverlay} onPress={() => setOpen(false)}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{label}</Text>
              <Pressable onPress={() => setOpen(false)} hitSlop={12}>
                <Feather name="x" size={20} color={Colors.light.navy} />
              </Pressable>
            </View>
            <View style={styles.optionsGrid}>
              {options.map((opt) => (
                <Pressable
                  key={opt}
                  style={[
                    styles.optionItem,
                    value === opt && styles.optionItemActive,
                  ]}
                  onPress={() => {
                    onSelect(opt);
                    setOpen(false);
                    if (Platform.OS !== "web") Haptics.selectionAsync();
                  }}
                >
                  <Text
                    style={[
                      styles.optionText,
                      value === opt && styles.optionTextActive,
                    ]}
                  >
                    {opt}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

export default function AddPatientScreen() {
  const insets = useSafeAreaInsets();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [dobDay, setDobDay] = useState("");
  const [dobMonth, setDobMonth] = useState("");
  const [dobYear, setDobYear] = useState("");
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

  const [pastConditions, setPastConditions] = useState("");
  const [surgicalHistory, setSurgicalHistory] = useState("");
  const [familyHistory, setFamilyHistory] = useState("");
  const [socialHistory, setSocialHistory] = useState("");
  const [immunizations, setImmunizations] = useState("");
  const [currentMedications, setCurrentMedications] = useState("");

  const [historyExpanded, setHistoryExpanded] = useState(false);

  const webTopInset = Platform.OS === "web" ? 67 : 0;

  const handleSave = async () => {
    if (!firstName.trim() || !lastName.trim()) {
      Alert.alert("Required Fields", "Please enter patient's first and last name.");
      return;
    }
    if (!dobDay || !dobMonth || !dobYear) {
      Alert.alert("Required Fields", "Please select the full date of birth.");
      return;
    }
    if (!roomNumber.trim()) {
      Alert.alert("Required Fields", "Please enter room number.");
      return;
    }

    const monthIndex = MONTH_NAMES.indexOf(dobMonth);
    const dateOfBirth = `${dobYear}-${(monthIndex + 1).toString().padStart(2, "0")}-${dobDay.padStart(2, "0")}`;

    setSaving(true);
    try {
      const allergies = allergiesText
        .split(",")
        .map((a) => a.trim())
        .filter((a) => a.length > 0);

      const medicalHistory: Record<string, string> = {};
      if (pastConditions.trim()) medicalHistory.pastConditions = pastConditions.trim();
      if (surgicalHistory.trim()) medicalHistory.surgicalHistory = surgicalHistory.trim();
      if (familyHistory.trim()) medicalHistory.familyHistory = familyHistory.trim();
      if (socialHistory.trim()) medicalHistory.socialHistory = socialHistory.trim();
      if (immunizations.trim()) medicalHistory.immunizations = immunizations.trim();
      if (currentMedications.trim()) medicalHistory.currentMedications = currentMedications.trim();

      const patientData: Omit<Patient, "id"> = {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        dateOfBirth,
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
      };

      if (Object.keys(medicalHistory).length > 0) {
        patientData.medicalHistory = medicalHistory;
      }

      const patient = await addPatient(patientData);

      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }

      setFirstName("");
      setLastName("");
      setDobDay("");
      setDobMonth("");
      setDobYear("");
      setGender("Male");
      setWard(WARDS[0]);
      setRoomNumber("");
      setBloodType(BLOOD_TYPES[0]);
      setAllergiesText("");
      setEmergencyContact("");
      setEmergencyPhone("");
      setDiagnosis("");
      setStatus("Active");
      setPastConditions("");
      setSurgicalHistory("");
      setFamilyHistory("");
      setSocialHistory("");
      setImmunizations("");
      setCurrentMedications("");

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

            <Text style={[styles.label, { marginTop: 12 }]}>Date of Birth *</Text>
            <View style={styles.dobRow}>
              <DropdownSelect
                label="Day"
                value={dobDay}
                options={DAYS_LIST}
                onSelect={setDobDay}
                placeholder="DD"
              />
              <DropdownSelect
                label="Month"
                value={dobMonth}
                options={MONTH_NAMES}
                onSelect={setDobMonth}
                placeholder="Month"
              />
              <DropdownSelect
                label="Year"
                value={dobYear}
                options={YEARS_LIST}
                onSelect={setDobYear}
                placeholder="YYYY"
              />
            </View>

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
            <Pressable
              style={styles.collapsibleHeader}
              onPress={() => {
                setHistoryExpanded(!historyExpanded);
                if (Platform.OS !== "web") Haptics.selectionAsync();
              }}
            >
              <View style={styles.collapsibleLeft}>
                <Feather name="clipboard" size={16} color={Colors.light.teal} />
                <Text style={styles.sectionTitle}>Medical History</Text>
                <Text style={styles.optionalBadge}>Optional</Text>
              </View>
              <Feather
                name={historyExpanded ? "chevron-up" : "chevron-down"}
                size={18}
                color={Colors.light.textTertiary}
              />
            </Pressable>

            {historyExpanded && (
              <View style={styles.historyFields}>
                <Text style={styles.label}>Past Medical Conditions</Text>
                <TextInput
                  style={[styles.input, styles.multilineInput]}
                  value={pastConditions}
                  onChangeText={setPastConditions}
                  placeholder="e.g., Hypertension, Diabetes Type 2"
                  placeholderTextColor={Colors.light.textTertiary}
                  multiline
                />

                <Text style={styles.label}>Surgical History</Text>
                <TextInput
                  style={[styles.input, styles.multilineInput]}
                  value={surgicalHistory}
                  onChangeText={setSurgicalHistory}
                  placeholder="e.g., Appendectomy (2018)"
                  placeholderTextColor={Colors.light.textTertiary}
                  multiline
                />

                <Text style={styles.label}>Family History</Text>
                <TextInput
                  style={[styles.input, styles.multilineInput]}
                  value={familyHistory}
                  onChangeText={setFamilyHistory}
                  placeholder="e.g., Father - Heart Disease"
                  placeholderTextColor={Colors.light.textTertiary}
                  multiline
                />

                <Text style={styles.label}>Social History</Text>
                <TextInput
                  style={[styles.input, styles.multilineInput]}
                  value={socialHistory}
                  onChangeText={setSocialHistory}
                  placeholder="e.g., Non-smoker, occasional alcohol"
                  placeholderTextColor={Colors.light.textTertiary}
                  multiline
                />

                <Text style={styles.label}>Immunizations</Text>
                <TextInput
                  style={[styles.input, styles.multilineInput]}
                  value={immunizations}
                  onChangeText={setImmunizations}
                  placeholder="e.g., COVID-19, Influenza 2025"
                  placeholderTextColor={Colors.light.textTertiary}
                  multiline
                />

                <Text style={styles.label}>Current Medications (prior to admission)</Text>
                <TextInput
                  style={[styles.input, styles.multilineInput]}
                  value={currentMedications}
                  onChangeText={setCurrentMedications}
                  placeholder="e.g., Lisinopril 10mg daily"
                  placeholderTextColor={Colors.light.textTertiary}
                  multiline
                />
              </View>
            )}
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
  dobRow: {
    flexDirection: "row",
    gap: 10,
  },
  dropdownContainer: {
    flex: 1,
  },
  dropdownTrigger: {
    backgroundColor: Colors.light.background,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderWidth: 1,
    borderColor: Colors.light.borderLight,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  dropdownTriggerText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: Colors.light.textPrimary,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  modalContent: {
    backgroundColor: Colors.light.surface,
    borderRadius: 16,
    padding: 20,
    width: "100%",
    maxWidth: 340,
    maxHeight: "70%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    color: Colors.light.navy,
  },
  optionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  optionItem: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: Colors.light.background,
    borderWidth: 1,
    borderColor: Colors.light.borderLight,
  },
  optionItemActive: {
    backgroundColor: Colors.light.teal,
    borderColor: Colors.light.teal,
  },
  optionText: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
    color: Colors.light.textPrimary,
  },
  optionTextActive: {
    color: "#FFFFFF",
  },
  collapsibleHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  collapsibleLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  optionalBadge: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    color: Colors.light.teal,
    backgroundColor: Colors.light.tealLight,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    overflow: "hidden",
  },
  historyFields: {
    marginTop: 12,
  },
});
