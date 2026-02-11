import React, { useState, useCallback } from "react";
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TextInput,
  Pressable,
  RefreshControl,
  Platform,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons, Feather } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import {
  Patient,
  getPatients,
  getAge,
  getStatusColor,
  getPatientMRN,
  WARDS,
} from "@/lib/patient-data";

function StatusBadge({ status }: { status: Patient["status"] }) {
  const color = getStatusColor(status);
  return (
    <View style={[styles.statusBadge, { backgroundColor: color + "18" }]}>
      <View style={[styles.statusDot, { backgroundColor: color }]} />
      <Text style={[styles.statusText, { color }]}>{status}</Text>
    </View>
  );
}

function PatientCard({ patient }: { patient: Patient }) {
  const initials = patient.firstName[0] + patient.lastName[0];
  const age = getAge(patient.dateOfBirth);
  const mrn = getPatientMRN(patient);

  const handlePress = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    router.push({ pathname: "/patient/[id]", params: { id: patient.id } });
  };

  return (
    <Pressable
      style={({ pressed }) => [
        styles.patientCard,
        pressed && { opacity: 0.95, transform: [{ scale: 0.99 }] },
      ]}
      onPress={handlePress}
    >
      <View
        style={[
          styles.avatar,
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
            styles.avatarText,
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
          {initials}
        </Text>
      </View>
      <View style={styles.cardContent}>
        <View style={styles.cardHeader}>
          <Text style={styles.patientName}>
            {patient.lastName}, {patient.firstName}
          </Text>
          <StatusBadge status={patient.status} />
        </View>
        <Text style={styles.patientMrn}>{mrn}</Text>
        <View style={styles.cardDetails}>
          <View style={styles.detailItem}>
            <Feather name="user" size={12} color={Colors.light.textSecondary} />
            <Text style={styles.detailText}>
              {age}y {patient.gender[0]}
            </Text>
          </View>
          <View style={styles.detailDivider} />
          <View style={styles.detailItem}>
            <Ionicons
              name="bed-outline"
              size={13}
              color={Colors.light.textSecondary}
            />
            <Text style={styles.detailText}>
              {patient.ward} - {patient.roomNumber}
            </Text>
          </View>
        </View>
        <Text style={styles.diagnosis} numberOfLines={1}>
          {patient.diagnosis}
        </Text>
      </View>
      <Feather
        name="chevron-right"
        size={18}
        color={Colors.light.textTertiary}
      />
    </Pressable>
  );
}

export default function PatientsScreen() {
  const insets = useSafeAreaInsets();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedWard, setSelectedWard] = useState<string | null>(null);

  const loadPatients = useCallback(async () => {
    const data = await getPatients();
    setPatients(data);
    setLoading(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadPatients();
    }, [loadPatients])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadPatients();
    setRefreshing(false);
  };

  const filtered = patients.filter((p) => {
    const matchesSearch =
      !search ||
      `${p.firstName} ${p.lastName}`.toLowerCase().includes(search.toLowerCase()) ||
      getPatientMRN(p).toLowerCase().includes(search.toLowerCase()) ||
      p.diagnosis.toLowerCase().includes(search.toLowerCase());
    const matchesWard = !selectedWard || p.ward === selectedWard;
    return matchesSearch && matchesWard;
  });

  const activeCount = patients.filter((p) => p.status === "Active").length;
  const criticalCount = patients.filter((p) => p.status === "Critical").length;

  const webTopInset = Platform.OS === "web" ? 67 : 0;

  return (
    <View style={[styles.container, { paddingTop: insets.top + webTopInset }]}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Patients</Text>
          <Text style={styles.headerSubtitle}>
            {patients.length} total | {activeCount} active | {criticalCount} critical
          </Text>
        </View>
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.searchInputWrapper}>
          <Feather name="search" size={18} color={Colors.light.textTertiary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search patients, MRN, diagnosis..."
            placeholderTextColor={Colors.light.textTertiary}
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <Pressable onPress={() => setSearch("")}>
              <Feather
                name="x-circle"
                size={18}
                color={Colors.light.textTertiary}
              />
            </Pressable>
          )}
        </View>
      </View>

      <View style={styles.filterContainer}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={[null, ...WARDS]}
          keyExtractor={(item) => item || "all"}
          contentContainerStyle={styles.filterList}
          renderItem={({ item }) => (
            <Pressable
              style={[
                styles.filterChip,
                (item === null ? !selectedWard : selectedWard === item) &&
                  styles.filterChipActive,
              ]}
              onPress={() => {
                setSelectedWard(item);
                if (Platform.OS !== "web") {
                  Haptics.selectionAsync();
                }
              }}
            >
              <Text
                style={[
                  styles.filterChipText,
                  (item === null ? !selectedWard : selectedWard === item) &&
                    styles.filterChipTextActive,
                ]}
              >
                {item || "All Wards"}
              </Text>
            </Pressable>
          )}
        />
      </View>

      {loading ? (
        <View style={styles.centerContent}>
          <ActivityIndicator size="large" color={Colors.light.teal} />
        </View>
      ) : filtered.length === 0 ? (
        <View style={styles.centerContent}>
          <Ionicons
            name="people-outline"
            size={48}
            color={Colors.light.textTertiary}
          />
          <Text style={styles.emptyTitle}>No patients found</Text>
          <Text style={styles.emptyText}>
            {search || selectedWard
              ? "Try adjusting your search or filters"
              : "Register a new patient to get started"}
          </Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <PatientCard patient={item} />}
          contentContainerStyle={[
            styles.list,
            { paddingBottom: insets.bottom + 90 },
          ]}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={Colors.light.teal}
            />
          }
        />
      )}
    </View>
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
    paddingBottom: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  headerTitle: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    color: Colors.light.navy,
  },
  headerSubtitle: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: Colors.light.textSecondary,
    marginTop: 2,
  },
  searchContainer: {
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  searchInputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.light.surface,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: Colors.light.borderLight,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: Colors.light.textPrimary,
    padding: 0,
  },
  filterContainer: {
    paddingBottom: 8,
  },
  filterList: {
    paddingHorizontal: 20,
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: Colors.light.surface,
    borderWidth: 1,
    borderColor: Colors.light.borderLight,
  },
  filterChipActive: {
    backgroundColor: Colors.light.teal,
    borderColor: Colors.light.teal,
  },
  filterChipText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: Colors.light.textSecondary,
  },
  filterChipTextActive: {
    color: "#FFFFFF",
  },
  list: {
    paddingHorizontal: 20,
    paddingTop: 4,
  },
  patientCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.light.surface,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: Colors.light.borderLight,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  avatarText: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
  },
  cardContent: {
    flex: 1,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 2,
  },
  patientName: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    color: Colors.light.navy,
    flex: 1,
  },
  patientMrn: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: Colors.light.textTertiary,
    marginBottom: 4,
  },
  cardDetails: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  detailItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  detailText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: Colors.light.textSecondary,
  },
  detailDivider: {
    width: 1,
    height: 12,
    backgroundColor: Colors.light.borderLight,
    marginHorizontal: 8,
  },
  diagnosis: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: Colors.light.teal,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    gap: 4,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
  },
  centerContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    paddingBottom: 80,
  },
  emptyTitle: {
    fontSize: 17,
    fontFamily: "Inter_600SemiBold",
    color: Colors.light.textPrimary,
  },
  emptyText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: Colors.light.textSecondary,
    textAlign: "center",
    paddingHorizontal: 40,
  },
});
