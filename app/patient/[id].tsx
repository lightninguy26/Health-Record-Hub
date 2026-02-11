import React, { useState, useCallback } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Pressable,
  Platform,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons, Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { router, useLocalSearchParams, useFocusEffect } from "expo-router";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import {
  Patient,
  VitalSign,
  ClinicalNote,
  Medication,
  getPatient,
  getVitals,
  getNotes,
  getMedications,
  getAge,
  getPatientMRN,
  getStatusColor,
  getVitalStatus,
  formatDate,
  formatDateTime,
  deletePatient,
  updatePatient,
} from "@/lib/patient-data";

type TabType = "overview" | "vitals" | "notes" | "meds";

function SectionTab({
  label,
  active,
  icon,
  onPress,
}: {
  label: string;
  active: boolean;
  icon: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      style={[styles.sectionTab, active && styles.sectionTabActive]}
      onPress={onPress}
    >
      <Feather
        name={icon as any}
        size={16}
        color={active ? Colors.light.teal : Colors.light.textTertiary}
      />
      <Text
        style={[styles.sectionTabText, active && styles.sectionTabTextActive]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

function VitalCard({ vital }: { vital: VitalSign }) {
  const status = getVitalStatus(vital);
  return (
    <View style={styles.vitalCard}>
      <View style={styles.vitalHeader}>
        <Text style={styles.vitalTime}>{formatDateTime(vital.timestamp)}</Text>
        <View style={[styles.vitalBadge, { backgroundColor: status.color + "18" }]}>
          <Text style={[styles.vitalBadgeText, { color: status.color }]}>
            {status.label}
          </Text>
        </View>
      </View>
      <View style={styles.vitalGrid}>
        <VitalItem
          icon="heart"
          label="HR"
          value={`${vital.heartRate}`}
          unit="bpm"
          alert={vital.heartRate > 100 || vital.heartRate < 60}
        />
        <VitalItem
          icon="activity"
          label="BP"
          value={`${vital.systolic}/${vital.diastolic}`}
          unit="mmHg"
          alert={vital.systolic > 140 || vital.diastolic > 90}
        />
        <VitalItem
          icon="thermometer"
          label="Temp"
          value={`${vital.temperature.toFixed(1)}`}
          unit="°C"
          alert={vital.temperature > 38 || vital.temperature < 36}
        />
        <VitalItem
          icon="droplet"
          label="SpO2"
          value={`${vital.spO2}`}
          unit="%"
          alert={vital.spO2 < 95}
        />
        <VitalItem
          icon="wind"
          label="RR"
          value={`${vital.respiratoryRate}`}
          unit="/min"
          alert={vital.respiratoryRate > 20 || vital.respiratoryRate < 12}
        />
      </View>
    </View>
  );
}

function VitalItem({
  icon,
  label,
  value,
  unit,
  alert,
}: {
  icon: string;
  label: string;
  value: string;
  unit: string;
  alert: boolean;
}) {
  return (
    <View style={styles.vitalItem}>
      <Feather
        name={icon as any}
        size={14}
        color={alert ? Colors.light.coral : Colors.light.teal}
      />
      <Text style={styles.vitalLabel}>{label}</Text>
      <Text
        style={[
          styles.vitalValue,
          alert && { color: Colors.light.coral },
        ]}
      >
        {value}
      </Text>
      <Text style={styles.vitalUnit}>{unit}</Text>
    </View>
  );
}

function NoteCard({ note }: { note: ClinicalNote }) {
  const categoryColors: Record<string, string> = {
    Assessment: Colors.light.teal,
    Progress: Colors.light.green,
    Procedure: Colors.light.amber,
    Discharge: Colors.light.textSecondary,
    Admission: Colors.light.navy,
  };
  const color = categoryColors[note.category] || Colors.light.teal;

  return (
    <View style={styles.noteCard}>
      <View style={styles.noteHeader}>
        <View style={[styles.noteCategoryBadge, { backgroundColor: color + "18" }]}>
          <Text style={[styles.noteCategoryText, { color }]}>{note.category}</Text>
        </View>
        <Text style={styles.noteTime}>{formatDateTime(note.timestamp)}</Text>
      </View>
      <Text style={styles.noteContent}>{note.content}</Text>
      <View style={styles.noteFooter}>
        <Feather name="user" size={12} color={Colors.light.textTertiary} />
        <Text style={styles.noteAuthor}>{note.author}</Text>
      </View>
    </View>
  );
}

function MedCard({ med }: { med: Medication }) {
  const statusColors: Record<string, string> = {
    Active: Colors.light.green,
    Discontinued: Colors.light.coral,
    Completed: Colors.light.textSecondary,
  };
  return (
    <View style={styles.medCard}>
      <View style={styles.medHeader}>
        <Text style={styles.medName}>{med.name}</Text>
        <View
          style={[
            styles.medStatusBadge,
            { backgroundColor: (statusColors[med.status] || Colors.light.teal) + "18" },
          ]}
        >
          <Text
            style={[
              styles.medStatusText,
              { color: statusColors[med.status] || Colors.light.teal },
            ]}
          >
            {med.status}
          </Text>
        </View>
      </View>
      <Text style={styles.medDosage}>
        {med.dosage} - {med.frequency}
      </Text>
      <View style={styles.medDetails}>
        <View style={styles.medDetailItem}>
          <MaterialCommunityIcons
            name="needle"
            size={14}
            color={Colors.light.textTertiary}
          />
          <Text style={styles.medDetailText}>{med.route}</Text>
        </View>
        <View style={styles.medDetailItem}>
          <Feather name="calendar" size={12} color={Colors.light.textTertiary} />
          <Text style={styles.medDetailText}>
            Started {formatDate(med.startDate)}
          </Text>
        </View>
      </View>
      <Text style={styles.medPrescriber}>Rx: {med.prescribedBy}</Text>
    </View>
  );
}

export default function PatientDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const [patient, setPatient] = useState<Patient | null>(null);
  const [vitals, setVitals] = useState<VitalSign[]>([]);
  const [notes, setNotes] = useState<ClinicalNote[]>([]);
  const [meds, setMeds] = useState<Medication[]>([]);
  const [activeTab, setActiveTab] = useState<TabType>("overview");
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    if (!id) return;
    const [p, v, n, m] = await Promise.all([
      getPatient(id),
      getVitals(id),
      getNotes(id),
      getMedications(id),
    ]);
    setPatient(p || null);
    setVitals(v);
    setNotes(n);
    setMeds(m);
    setLoading(false);
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const handleDelete = () => {
    Alert.alert(
      "Discharge & Remove",
      "Are you sure you want to remove this patient record?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: async () => {
            if (id) {
              await deletePatient(id);
              if (Platform.OS !== "web") {
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              }
              router.back();
            }
          },
        },
      ]
    );
  };

  const handleStatusToggle = async () => {
    if (!patient || !id) return;
    const newStatus =
      patient.status === "Active"
        ? "Discharged"
        : patient.status === "Discharged"
          ? "Active"
          : patient.status;
    await updatePatient(id, { status: newStatus });
    setPatient({ ...patient, status: newStatus });
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color={Colors.light.teal} />
      </View>
    );
  }

  if (!patient) {
    return (
      <View style={[styles.container, styles.center]}>
        <Feather name="alert-circle" size={40} color={Colors.light.textTertiary} />
        <Text style={styles.errorText}>Patient not found</Text>
        <Pressable onPress={() => router.back()}>
          <Text style={styles.backLink}>Go back</Text>
        </Pressable>
      </View>
    );
  }

  const age = getAge(patient.dateOfBirth);
  const mrn = getPatientMRN(patient);
  const statusColor = getStatusColor(patient.status);
  const webTopInset = Platform.OS === "web" ? 67 : 0;

  return (
    <View style={[styles.container, { paddingTop: insets.top + webTopInset }]}>
      <View style={styles.topBar}>
        <Pressable
          onPress={() => router.back()}
          style={styles.backButton}
          hitSlop={12}
        >
          <Feather name="arrow-left" size={22} color={Colors.light.navy} />
        </Pressable>
        <Text style={styles.topBarTitle} numberOfLines={1}>
          {patient.lastName}, {patient.firstName}
        </Text>
        <Pressable onPress={handleDelete} style={styles.backButton} hitSlop={12}>
          <Feather name="trash-2" size={20} color={Colors.light.coral} />
        </Pressable>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.profileSection}>
          <View
            style={[
              styles.profileAvatar,
              {
                backgroundColor:
                  patient.status === "Critical"
                    ? Colors.light.coralLight
                    : patient.gender === "Female"
                      ? "#EDE7F6"
                      : Colors.light.tealLight,
              },
            ]}
          >
            <Text
              style={[
                styles.profileAvatarText,
                {
                  color:
                    patient.status === "Critical"
                      ? Colors.light.coral
                      : patient.gender === "Female"
                        ? "#7E57C2"
                        : Colors.light.teal,
                },
              ]}
            >
              {patient.firstName[0]}
              {patient.lastName[0]}
            </Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>
              {patient.firstName} {patient.lastName}
            </Text>
            <Text style={styles.profileMrn}>{mrn}</Text>
            <View style={styles.profileMeta}>
              <Text style={styles.profileMetaText}>
                {age}y | {patient.gender} | {patient.bloodType}
              </Text>
            </View>
          </View>
          <Pressable
            style={[styles.statusPill, { backgroundColor: statusColor + "18" }]}
            onPress={handleStatusToggle}
          >
            <View style={[styles.statusDotLarge, { backgroundColor: statusColor }]} />
            <Text style={[styles.statusPillText, { color: statusColor }]}>
              {patient.status}
            </Text>
          </Pressable>
        </View>

        <View style={styles.quickInfo}>
          <View style={styles.quickInfoItem}>
            <Ionicons name="bed-outline" size={16} color={Colors.light.teal} />
            <Text style={styles.quickInfoLabel}>Ward</Text>
            <Text style={styles.quickInfoValue}>{patient.ward}</Text>
          </View>
          <View style={styles.quickInfoDivider} />
          <View style={styles.quickInfoItem}>
            <Feather name="hash" size={14} color={Colors.light.teal} />
            <Text style={styles.quickInfoLabel}>Room</Text>
            <Text style={styles.quickInfoValue}>{patient.roomNumber}</Text>
          </View>
          <View style={styles.quickInfoDivider} />
          <View style={styles.quickInfoItem}>
            <Feather name="calendar" size={14} color={Colors.light.teal} />
            <Text style={styles.quickInfoLabel}>Admitted</Text>
            <Text style={styles.quickInfoValue}>
              {formatDate(patient.admissionDate)}
            </Text>
          </View>
        </View>

        <View style={styles.tabBar}>
          <SectionTab
            label="Overview"
            active={activeTab === "overview"}
            icon="file-text"
            onPress={() => setActiveTab("overview")}
          />
          <SectionTab
            label="Vitals"
            active={activeTab === "vitals"}
            icon="heart"
            onPress={() => setActiveTab("vitals")}
          />
          <SectionTab
            label="Notes"
            active={activeTab === "notes"}
            icon="edit-3"
            onPress={() => setActiveTab("notes")}
          />
          <SectionTab
            label="Meds"
            active={activeTab === "meds"}
            icon="package"
            onPress={() => setActiveTab("meds")}
          />
        </View>

        {activeTab === "overview" && (
          <View style={styles.tabContent}>
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Diagnosis</Text>
              <Text style={styles.cardBody}>
                {patient.diagnosis || "No diagnosis recorded"}
              </Text>
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Allergies</Text>
              {patient.allergies.length > 0 ? (
                <View style={styles.allergyRow}>
                  {patient.allergies.map((a, i) => (
                    <View key={i} style={styles.allergyChip}>
                      <Ionicons
                        name="warning-outline"
                        size={12}
                        color={Colors.light.coral}
                      />
                      <Text style={styles.allergyText}>{a}</Text>
                    </View>
                  ))}
                </View>
              ) : (
                <Text style={styles.noDataText}>No known allergies (NKA)</Text>
              )}
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Emergency Contact</Text>
              {patient.emergencyContact ? (
                <View style={styles.contactRow}>
                  <Feather
                    name="phone"
                    size={14}
                    color={Colors.light.textSecondary}
                  />
                  <Text style={styles.contactText}>
                    {patient.emergencyContact} - {patient.emergencyPhone}
                  </Text>
                </View>
              ) : (
                <Text style={styles.noDataText}>No emergency contact on file</Text>
              )}
            </View>

            {vitals.length > 0 && (
              <View style={styles.card}>
                <Text style={styles.cardTitle}>Latest Vitals</Text>
                <VitalCard vital={vitals[0]} />
              </View>
            )}
          </View>
        )}

        {activeTab === "vitals" && (
          <View style={styles.tabContent}>
            <Pressable
              style={styles.addButton}
              onPress={() =>
                router.push({
                  pathname: "/patient/add-vital",
                  params: { patientId: id },
                })
              }
            >
              <Feather name="plus" size={18} color="#FFFFFF" />
              <Text style={styles.addButtonText}>Record Vitals</Text>
            </Pressable>
            {vitals.length === 0 ? (
              <View style={styles.emptyState}>
                <Feather
                  name="heart"
                  size={40}
                  color={Colors.light.textTertiary}
                />
                <Text style={styles.emptyTitle}>No vitals recorded</Text>
                <Text style={styles.emptyText}>
                  Tap the button above to record vital signs
                </Text>
              </View>
            ) : (
              vitals.map((v) => <VitalCard key={v.id} vital={v} />)
            )}
          </View>
        )}

        {activeTab === "notes" && (
          <View style={styles.tabContent}>
            <Pressable
              style={styles.addButton}
              onPress={() =>
                router.push({
                  pathname: "/patient/add-note",
                  params: { patientId: id },
                })
              }
            >
              <Feather name="plus" size={18} color="#FFFFFF" />
              <Text style={styles.addButtonText}>Add Note</Text>
            </Pressable>
            {notes.length === 0 ? (
              <View style={styles.emptyState}>
                <Feather
                  name="edit-3"
                  size={40}
                  color={Colors.light.textTertiary}
                />
                <Text style={styles.emptyTitle}>No clinical notes</Text>
                <Text style={styles.emptyText}>
                  Tap the button above to add a clinical note
                </Text>
              </View>
            ) : (
              notes.map((n) => <NoteCard key={n.id} note={n} />)
            )}
          </View>
        )}

        {activeTab === "meds" && (
          <View style={styles.tabContent}>
            <Pressable
              style={styles.addButton}
              onPress={() =>
                router.push({
                  pathname: "/patient/add-med",
                  params: { patientId: id },
                })
              }
            >
              <Feather name="plus" size={18} color="#FFFFFF" />
              <Text style={styles.addButtonText}>Add Medication</Text>
            </Pressable>
            {meds.length === 0 ? (
              <View style={styles.emptyState}>
                <MaterialCommunityIcons
                  name="pill"
                  size={40}
                  color={Colors.light.textTertiary}
                />
                <Text style={styles.emptyTitle}>No medications</Text>
                <Text style={styles.emptyText}>
                  Tap the button above to add a medication
                </Text>
              </View>
            ) : (
              meds.map((m) => <MedCard key={m.id} med={m} />)
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  center: {
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
  },
  errorText: {
    fontSize: 16,
    fontFamily: "Inter_500Medium",
    color: Colors.light.textSecondary,
  },
  backLink: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    color: Colors.light.teal,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.light.surface,
  },
  topBarTitle: {
    flex: 1,
    fontSize: 17,
    fontFamily: "Inter_600SemiBold",
    color: Colors.light.navy,
    textAlign: "center",
  },
  scrollView: {
    flex: 1,
  },
  profileSection: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 14,
  },
  profileAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
  },
  profileAvatarText: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    color: Colors.light.navy,
  },
  profileMrn: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: Colors.light.textTertiary,
    marginTop: 1,
  },
  profileMeta: {
    marginTop: 2,
  },
  profileMetaText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: Colors.light.textSecondary,
  },
  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
    gap: 5,
  },
  statusDotLarge: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  statusPillText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
  quickInfo: {
    flexDirection: "row",
    marginHorizontal: 20,
    backgroundColor: Colors.light.surface,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.light.borderLight,
    marginBottom: 12,
  },
  quickInfoItem: {
    flex: 1,
    alignItems: "center",
    gap: 4,
  },
  quickInfoLabel: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    color: Colors.light.textTertiary,
  },
  quickInfoValue: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: Colors.light.navy,
    textAlign: "center",
  },
  quickInfoDivider: {
    width: 1,
    backgroundColor: Colors.light.borderLight,
    marginVertical: 4,
  },
  tabBar: {
    flexDirection: "row",
    marginHorizontal: 20,
    backgroundColor: Colors.light.surface,
    borderRadius: 12,
    padding: 4,
    borderWidth: 1,
    borderColor: Colors.light.borderLight,
    marginBottom: 12,
  },
  sectionTab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    borderRadius: 10,
    gap: 5,
  },
  sectionTabActive: {
    backgroundColor: Colors.light.tealLight,
  },
  sectionTabText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: Colors.light.textTertiary,
  },
  sectionTabTextActive: {
    color: Colors.light.teal,
  },
  tabContent: {
    paddingHorizontal: 20,
  },
  card: {
    backgroundColor: Colors.light.surface,
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: Colors.light.borderLight,
  },
  cardTitle: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: Colors.light.navy,
    marginBottom: 8,
  },
  cardBody: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: Colors.light.textSecondary,
    lineHeight: 20,
  },
  allergyRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  allergyChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.light.coralLight,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 4,
  },
  allergyText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: Colors.light.coral,
  },
  noDataText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: Colors.light.textTertiary,
  },
  contactRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  contactText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: Colors.light.textSecondary,
  },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.light.teal,
    borderRadius: 12,
    paddingVertical: 12,
    gap: 6,
    marginBottom: 12,
  },
  addButtonText: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    color: "#FFFFFF",
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 40,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    color: Colors.light.textPrimary,
  },
  emptyText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: Colors.light.textSecondary,
    textAlign: "center",
  },
  vitalCard: {
    backgroundColor: Colors.light.background,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: Colors.light.borderLight,
  },
  vitalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  vitalTime: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    color: Colors.light.textSecondary,
  },
  vitalBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  vitalBadgeText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
  },
  vitalGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  vitalItem: {
    alignItems: "center",
    width: "18%" as any,
    minWidth: 55,
    gap: 3,
  },
  vitalLabel: {
    fontSize: 10,
    fontFamily: "Inter_500Medium",
    color: Colors.light.textTertiary,
  },
  vitalValue: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: Colors.light.navy,
  },
  vitalUnit: {
    fontSize: 10,
    fontFamily: "Inter_400Regular",
    color: Colors.light.textTertiary,
  },
  noteCard: {
    backgroundColor: Colors.light.surface,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: Colors.light.borderLight,
  },
  noteHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  noteCategoryBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  noteCategoryText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
  noteTime: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: Colors.light.textTertiary,
  },
  noteContent: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: Colors.light.textPrimary,
    lineHeight: 21,
    marginBottom: 10,
  },
  noteFooter: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  noteAuthor: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    color: Colors.light.textTertiary,
  },
  medCard: {
    backgroundColor: Colors.light.surface,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: Colors.light.borderLight,
  },
  medHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  medName: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    color: Colors.light.navy,
    flex: 1,
  },
  medStatusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  medStatusText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
  },
  medDosage: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
    color: Colors.light.textSecondary,
    marginBottom: 8,
  },
  medDetails: {
    flexDirection: "row",
    gap: 16,
    marginBottom: 6,
  },
  medDetailItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  medDetailText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: Colors.light.textTertiary,
  },
  medPrescriber: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    color: Colors.light.teal,
  },
});
