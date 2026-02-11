import React, { useState, useEffect, useCallback } from "react";
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  Pressable,
  ScrollView,
  Platform,
  Dimensions,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather, Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Colors from "@/constants/colors";
import { useTheme } from "@/contexts/ThemeContext";
import { getPatients, Patient } from "@/lib/patient-data";

const NOTES_KEY = "epr_dashboard_notes";
const SCREEN_WIDTH = Dimensions.get("window").width;

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

interface DashboardNote {
  id: string;
  text: string;
  timestamp: string;
}

function AnalogClock({ primaryColor }: { primaryColor: string }) {
  const [time, setTime] = useState(new Date());
  const clockSize = Math.min(SCREEN_WIDTH - 120, 220);
  const center = clockSize / 2;
  const radius = center - 10;

  useEffect(() => {
    const interval = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const hours = time.getHours() % 12;
  const minutes = time.getMinutes();
  const seconds = time.getSeconds();

  const hourAngle = (hours + minutes / 60) * 30 - 90;
  const minuteAngle = (minutes + seconds / 60) * 6 - 90;
  const secondAngle = seconds * 6 - 90;

  const hourLength = radius * 0.5;
  const minuteLength = radius * 0.7;
  const secondLength = radius * 0.82;

  const hourMarkers = Array.from({ length: 12 }, (_, i) => {
    const angle = (i * 30 - 90) * (Math.PI / 180);
    const outerR = radius - 2;
    const innerR = radius - 14;
    const textR = radius - 26;
    return {
      index: i,
      outerX: center + outerR * Math.cos(angle),
      outerY: center + outerR * Math.sin(angle),
      innerX: center + innerR * Math.cos(angle),
      innerY: center + innerR * Math.sin(angle),
      textX: center + textR * Math.cos(angle),
      textY: center + textR * Math.sin(angle),
      label: i === 0 ? "12" : `${i}`,
    };
  });

  const minuteMarkers = Array.from({ length: 60 }, (_, i) => {
    if (i % 5 === 0) return null;
    const angle = (i * 6 - 90) * (Math.PI / 180);
    const outerR = radius - 2;
    const innerR = radius - 7;
    return {
      outerX: center + outerR * Math.cos(angle),
      outerY: center + outerR * Math.sin(angle),
      innerX: center + innerR * Math.cos(angle),
      innerY: center + innerR * Math.sin(angle),
    };
  }).filter(Boolean);

  const formatTime = (d: Date) => {
    const h = d.getHours();
    const m = d.getMinutes().toString().padStart(2, "0");
    const ampm = h >= 12 ? "PM" : "AM";
    const displayH = h % 12 || 12;
    return `${displayH}:${m} ${ampm}`;
  };

  return (
    <View style={styles.clockContainer}>
      <View style={[styles.clockFace, { width: clockSize, height: clockSize, borderRadius: clockSize / 2, borderColor: primaryColor }]}>
        <View style={StyleSheet.absoluteFill}>
          {minuteMarkers.map((m, i) => (
            <View
              key={`min-${i}`}
              style={{
                position: "absolute",
                left: m!.innerX,
                top: m!.innerY,
                width: Math.sqrt(Math.pow(m!.outerX - m!.innerX, 2) + Math.pow(m!.outerY - m!.innerY, 2)),
                height: 1,
                backgroundColor: Colors.light.borderLight,
                transformOrigin: "left center",
                transform: [{ rotate: `${Math.atan2(m!.outerY - m!.innerY, m!.outerX - m!.innerX) * (180 / Math.PI)}deg` }],
              }}
            />
          ))}
          {hourMarkers.map((h) => (
            <React.Fragment key={`hour-${h.index}`}>
              <View
                style={{
                  position: "absolute",
                  left: h.innerX,
                  top: h.innerY,
                  width: Math.sqrt(Math.pow(h.outerX - h.innerX, 2) + Math.pow(h.outerY - h.innerY, 2)),
                  height: 2,
                  backgroundColor: Colors.light.navy,
                  transformOrigin: "left center",
                  transform: [{ rotate: `${Math.atan2(h.outerY - h.innerY, h.outerX - h.innerX) * (180 / Math.PI)}deg` }],
                }}
              />
              <Text
                style={[styles.hourLabel, { position: "absolute", left: h.textX - 8, top: h.textY - 8, width: 16, height: 16 }]}
              >
                {h.label}
              </Text>
            </React.Fragment>
          ))}
          <View style={[styles.hand, styles.hourHand, { left: center, top: center, width: hourLength, transformOrigin: "left center", transform: [{ rotate: `${hourAngle}deg` }] }]} />
          <View style={[styles.hand, styles.minuteHand, { left: center, top: center, width: minuteLength, transformOrigin: "left center", transform: [{ rotate: `${minuteAngle}deg` }] }]} />
          <View style={[styles.hand, styles.secondHand, { left: center, top: center, width: secondLength, transformOrigin: "left center", transform: [{ rotate: `${secondAngle}deg` }] }]} />
          <View style={[styles.centerDot, { left: center - 5, top: center - 5, backgroundColor: primaryColor }]} />
        </View>
      </View>
      <Text style={styles.digitalTime}>{formatTime(time)}</Text>
    </View>
  );
}

function CalendarView() {
  const today = new Date();
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const { theme } = useTheme();

  const firstDay = new Date(currentYear, currentMonth, 1).getDay();
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const daysInPrevMonth = new Date(currentYear, currentMonth, 0).getDate();

  const isToday = (day: number) =>
    day === today.getDate() && currentMonth === today.getMonth() && currentYear === today.getFullYear();

  const prevMonth = () => {
    if (currentMonth === 0) { setCurrentMonth(11); setCurrentYear(currentYear - 1); }
    else setCurrentMonth(currentMonth - 1);
    if (Platform.OS !== "web") Haptics.selectionAsync();
  };

  const nextMonth = () => {
    if (currentMonth === 11) { setCurrentMonth(0); setCurrentYear(currentYear + 1); }
    else setCurrentMonth(currentMonth + 1);
    if (Platform.OS !== "web") Haptics.selectionAsync();
  };

  const calendarDays: { day: number; isCurrentMonth: boolean; isToday: boolean }[] = [];
  for (let i = firstDay - 1; i >= 0; i--) calendarDays.push({ day: daysInPrevMonth - i, isCurrentMonth: false, isToday: false });
  for (let i = 1; i <= daysInMonth; i++) calendarDays.push({ day: i, isCurrentMonth: true, isToday: isToday(i) });
  const remaining = 42 - calendarDays.length;
  for (let i = 1; i <= remaining; i++) calendarDays.push({ day: i, isCurrentMonth: false, isToday: false });

  const weeks: typeof calendarDays[] = [];
  for (let i = 0; i < calendarDays.length; i += 7) weeks.push(calendarDays.slice(i, i + 7));

  return (
    <View>
      <View style={styles.calendarHeader}>
        <Pressable onPress={prevMonth} hitSlop={12}>
          <Feather name="chevron-left" size={20} color={Colors.light.navy} />
        </Pressable>
        <Text style={styles.calendarTitle}>{MONTHS[currentMonth]} {currentYear}</Text>
        <Pressable onPress={nextMonth} hitSlop={12}>
          <Feather name="chevron-right" size={20} color={Colors.light.navy} />
        </Pressable>
      </View>
      <View style={styles.calendarDaysHeader}>
        {DAYS.map((d) => <Text key={d} style={styles.dayHeaderText}>{d}</Text>)}
      </View>
      {weeks.map((week, wi) => (
        <View key={wi} style={styles.calendarWeek}>
          {week.map((d, di) => (
            <View key={di} style={[styles.calendarDay, d.isToday && { backgroundColor: theme.primary }]}>
              <Text style={[styles.calendarDayText, !d.isCurrentMonth && styles.calendarDayTextMuted, d.isToday && styles.calendarDayTextToday]}>
                {d.day}
              </Text>
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

function PatientStatsWidget({ primaryColor }: { primaryColor: string }) {
  const [patients, setPatients] = useState<Patient[]>([]);

  useEffect(() => {
    getPatients().then(setPatients);
  }, []);

  const active = patients.filter((p) => p.status === "Active").length;
  const critical = patients.filter((p) => p.status === "Critical").length;
  const discharged = patients.filter((p) => p.status === "Discharged").length;

  return (
    <View style={styles.statsGrid}>
      <View style={[styles.statCard, { borderLeftColor: primaryColor }]}>
        <Text style={styles.statNumber}>{patients.length}</Text>
        <Text style={styles.statLabel}>Total</Text>
      </View>
      <View style={[styles.statCard, { borderLeftColor: Colors.light.green }]}>
        <Text style={styles.statNumber}>{active}</Text>
        <Text style={styles.statLabel}>Active</Text>
      </View>
      <View style={[styles.statCard, { borderLeftColor: Colors.light.coral }]}>
        <Text style={styles.statNumber}>{critical}</Text>
        <Text style={styles.statLabel}>Critical</Text>
      </View>
      <View style={[styles.statCard, { borderLeftColor: Colors.light.textTertiary }]}>
        <Text style={styles.statNumber}>{discharged}</Text>
        <Text style={styles.statLabel}>Discharged</Text>
      </View>
    </View>
  );
}

function CriticalAlertsWidget() {
  const [critical, setCritical] = useState<Patient[]>([]);

  useEffect(() => {
    getPatients().then((pts) => setCritical(pts.filter((p) => p.status === "Critical")));
  }, []);

  if (critical.length === 0) {
    return (
      <View style={styles.alertEmpty}>
        <Feather name="check-circle" size={24} color={Colors.light.green} />
        <Text style={styles.alertEmptyText}>No critical patients</Text>
      </View>
    );
  }

  return (
    <View>
      {critical.map((p) => (
        <Pressable
          key={p.id}
          style={styles.alertRow}
          onPress={() => router.push({ pathname: "/patient/[id]", params: { id: p.id } })}
        >
          <View style={styles.alertDot} />
          <View style={{ flex: 1 }}>
            <Text style={styles.alertName}>{p.firstName} {p.lastName}</Text>
            <Text style={styles.alertInfo}>{p.ward} - {p.roomNumber}</Text>
          </View>
          <Feather name="chevron-right" size={16} color={Colors.light.textTertiary} />
        </Pressable>
      ))}
    </View>
  );
}

function QuickActionsWidget({ primaryColor }: { primaryColor: string }) {
  return (
    <View style={styles.actionsGrid}>
      <Pressable style={[styles.actionCard, { backgroundColor: primaryColor + "12" }]} onPress={() => router.push("/(tabs)/add")}>
        <Feather name="user-plus" size={22} color={primaryColor} />
        <Text style={[styles.actionLabel, { color: primaryColor }]}>Register</Text>
      </Pressable>
      <Pressable style={[styles.actionCard, { backgroundColor: Colors.light.greenLight }]} onPress={() => router.push("/(tabs)")}>
        <Feather name="users" size={22} color={Colors.light.green} />
        <Text style={[styles.actionLabel, { color: Colors.light.green }]}>Patients</Text>
      </Pressable>
      <Pressable style={[styles.actionCard, { backgroundColor: Colors.light.amberLight }]} onPress={() => router.push("/(tabs)/settings")}>
        <Feather name="settings" size={22} color={Colors.light.amber} />
        <Text style={[styles.actionLabel, { color: Colors.light.amber }]}>Settings</Text>
      </Pressable>
    </View>
  );
}

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const { theme, widgets } = useTheme();
  const [notes, setNotes] = useState<DashboardNote[]>([]);
  const [noteText, setNoteText] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");

  const webTopInset = Platform.OS === "web" ? 67 : 0;

  const loadNotes = useCallback(async () => {
    const data = await AsyncStorage.getItem(NOTES_KEY);
    if (data) setNotes(JSON.parse(data));
  }, []);

  useEffect(() => { loadNotes(); }, [loadNotes]);

  const saveNotes = async (updated: DashboardNote[]) => {
    setNotes(updated);
    await AsyncStorage.setItem(NOTES_KEY, JSON.stringify(updated));
  };

  const handleAddNote = async () => {
    if (!noteText.trim()) return;
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const newNote: DashboardNote = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      text: noteText.trim(),
      timestamp: new Date().toISOString(),
    };
    await saveNotes([newNote, ...notes]);
    setNoteText("");
  };

  const handleDeleteNote = (id: string) => {
    Alert.alert("Delete Note", "Are you sure?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete", style: "destructive",
        onPress: async () => {
          if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          await saveNotes(notes.filter((n) => n.id !== id));
        },
      },
    ]);
  };

  const handleStartEdit = (note: DashboardNote) => { setEditingId(note.id); setEditText(note.text); };
  const handleSaveEdit = async () => {
    if (!editText.trim() || !editingId) return;
    const updated = notes.map((n) => n.id === editingId ? { ...n, text: editText.trim(), timestamp: new Date().toISOString() } : n);
    await saveNotes(updated);
    setEditingId(null);
    setEditText("");
    if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const formatNoteTime = (ts: string) => {
    const d = new Date(ts);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffMin = Math.floor(diffMs / 60000);
    if (diffMin < 1) return "Just now";
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr}h ago`;
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  const today = new Date();
  const dateString = today.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });

  const enabledWidgets = widgets.filter((w) => w.enabled).sort((a, b) => a.order - b.order);

  const renderWidget = (type: string) => {
    switch (type) {
      case "clock":
        return (
          <View style={styles.clockSection}>
            <AnalogClock primaryColor={theme.primary} />
          </View>
        );
      case "calendar":
        return (
          <View style={styles.widgetCard}>
            <CalendarView />
          </View>
        );
      case "notes":
        return (
          <View style={styles.widgetCard}>
            <View style={styles.notesHeader}>
              <Feather name="file-text" size={18} color={theme.primary} />
              <Text style={styles.notesTitle}>Quick Notes</Text>
              <Text style={[styles.notesCount, { color: theme.primary, backgroundColor: theme.primary + "18" }]}>{notes.length}</Text>
            </View>
            <View style={styles.noteInputRow}>
              <TextInput
                style={styles.noteInput}
                value={noteText}
                onChangeText={setNoteText}
                placeholder="Type a note..."
                placeholderTextColor={Colors.light.textTertiary}
                multiline
                returnKeyType="done"
                blurOnSubmit
                onSubmitEditing={handleAddNote}
              />
              <Pressable
                style={({ pressed }) => [styles.addNoteBtn, { backgroundColor: theme.primary }, !noteText.trim() && { opacity: 0.4 }, pressed && { opacity: 0.7 }]}
                onPress={handleAddNote}
                disabled={!noteText.trim()}
              >
                <Feather name="plus" size={20} color="#FFFFFF" />
              </Pressable>
            </View>
            {notes.length === 0 ? (
              <View style={styles.emptyNotes}>
                <Feather name="edit-3" size={32} color={Colors.light.textTertiary} />
                <Text style={styles.emptyNotesText}>No notes yet. Add your first note above.</Text>
              </View>
            ) : (
              notes.map((note) => (
                <View key={note.id} style={styles.noteCard}>
                  {editingId === note.id ? (
                    <View style={styles.editContainer}>
                      <TextInput style={[styles.editInput, { borderColor: theme.primary }]} value={editText} onChangeText={setEditText} multiline autoFocus />
                      <View style={styles.editActions}>
                        <Pressable onPress={() => setEditingId(null)} style={styles.editBtn}>
                          <Feather name="x" size={16} color={Colors.light.textSecondary} />
                        </Pressable>
                        <Pressable onPress={handleSaveEdit} style={styles.editBtn}>
                          <Feather name="check" size={16} color={theme.primary} />
                        </Pressable>
                      </View>
                    </View>
                  ) : (
                    <>
                      <Text style={styles.noteText}>{note.text}</Text>
                      <View style={styles.noteFooter}>
                        <Text style={styles.noteTimestamp}>{formatNoteTime(note.timestamp)}</Text>
                        <View style={styles.noteActions}>
                          <Pressable onPress={() => handleStartEdit(note)} hitSlop={8}>
                            <Feather name="edit-2" size={14} color={Colors.light.textTertiary} />
                          </Pressable>
                          <Pressable onPress={() => handleDeleteNote(note.id)} hitSlop={8}>
                            <Feather name="trash-2" size={14} color={Colors.light.coral} />
                          </Pressable>
                        </View>
                      </View>
                    </>
                  )}
                </View>
              ))
            )}
          </View>
        );
      case "patientCount":
        return (
          <View style={styles.widgetCard}>
            <View style={styles.widgetHeader}>
              <Feather name="users" size={18} color={theme.primary} />
              <Text style={styles.widgetTitle}>Patient Stats</Text>
            </View>
            <PatientStatsWidget primaryColor={theme.primary} />
          </View>
        );
      case "criticalAlerts":
        return (
          <View style={styles.widgetCard}>
            <View style={styles.widgetHeader}>
              <Feather name="alert-triangle" size={18} color={Colors.light.coral} />
              <Text style={styles.widgetTitle}>Critical Alerts</Text>
            </View>
            <CriticalAlertsWidget />
          </View>
        );
      case "quickActions":
        return (
          <View style={styles.widgetCard}>
            <View style={styles.widgetHeader}>
              <Feather name="zap" size={18} color={Colors.light.amber} />
              <Text style={styles.widgetTitle}>Quick Actions</Text>
            </View>
            <QuickActionsWidget primaryColor={theme.primary} />
          </View>
        );
      default:
        return null;
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top + webTopInset }]}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Dashboard</Text>
          <Text style={styles.headerDate}>{dateString}</Text>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {enabledWidgets.map((widget) => (
          <React.Fragment key={widget.id}>{renderWidget(widget.type)}</React.Fragment>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.light.background },
  header: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 8 },
  headerTitle: { fontSize: 28, fontFamily: "Inter_700Bold", color: Colors.light.navy },
  headerDate: { fontSize: 14, fontFamily: "Inter_400Regular", color: Colors.light.textSecondary, marginTop: 2 },
  scrollView: { flex: 1 },
  clockSection: { alignItems: "center", paddingVertical: 16 },
  clockContainer: { alignItems: "center" },
  clockFace: { backgroundColor: Colors.light.surface, borderWidth: 3, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 12, elevation: 4 },
  hourLabel: { fontSize: 11, fontFamily: "Inter_600SemiBold", color: Colors.light.navy, textAlign: "center", lineHeight: 16 },
  hand: { position: "absolute", height: 2, borderRadius: 1 },
  hourHand: { height: 3.5, backgroundColor: Colors.light.navy, borderRadius: 2 },
  minuteHand: { height: 2.5, backgroundColor: Colors.light.navyLight, borderRadius: 1.5 },
  secondHand: { height: 1.5, backgroundColor: Colors.light.coral, borderRadius: 1 },
  centerDot: { position: "absolute", width: 10, height: 10, borderRadius: 5, borderWidth: 2, borderColor: Colors.light.navy },
  digitalTime: { fontSize: 16, fontFamily: "Inter_600SemiBold", color: Colors.light.navy, marginTop: 12 },
  widgetCard: { marginHorizontal: 20, backgroundColor: Colors.light.surface, borderRadius: 16, padding: 16, marginBottom: 14, borderWidth: 1, borderColor: Colors.light.borderLight },
  widgetHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 12 },
  widgetTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold", color: Colors.light.navy },
  calendarHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 14 },
  calendarTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold", color: Colors.light.navy },
  calendarDaysHeader: { flexDirection: "row", marginBottom: 6 },
  dayHeaderText: { flex: 1, textAlign: "center", fontSize: 12, fontFamily: "Inter_600SemiBold", color: Colors.light.textTertiary },
  calendarWeek: { flexDirection: "row" },
  calendarDay: { flex: 1, aspectRatio: 1, justifyContent: "center", alignItems: "center", borderRadius: 100 },
  calendarDayText: { fontSize: 14, fontFamily: "Inter_500Medium", color: Colors.light.navy },
  calendarDayTextMuted: { color: Colors.light.textTertiary },
  calendarDayTextToday: { color: "#FFFFFF", fontFamily: "Inter_700Bold" },
  notesHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 12 },
  notesTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold", color: Colors.light.navy, flex: 1 },
  notesCount: { fontSize: 12, fontFamily: "Inter_600SemiBold", paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10, overflow: "hidden" },
  noteInputRow: { flexDirection: "row", gap: 10, marginBottom: 12, alignItems: "flex-end" },
  noteInput: { flex: 1, backgroundColor: Colors.light.background, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, fontSize: 14, fontFamily: "Inter_400Regular", color: Colors.light.textPrimary, borderWidth: 1, borderColor: Colors.light.borderLight, maxHeight: 80 },
  addNoteBtn: { width: 40, height: 40, borderRadius: 12, justifyContent: "center", alignItems: "center" },
  emptyNotes: { alignItems: "center", paddingVertical: 24, gap: 8 },
  emptyNotesText: { fontSize: 14, fontFamily: "Inter_400Regular", color: Colors.light.textTertiary, textAlign: "center" },
  noteCard: { backgroundColor: Colors.light.background, borderRadius: 12, padding: 12, marginBottom: 8, borderWidth: 1, borderColor: Colors.light.borderLight },
  noteText: { fontSize: 14, fontFamily: "Inter_400Regular", color: Colors.light.textPrimary, lineHeight: 20 },
  noteFooter: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 8 },
  noteTimestamp: { fontSize: 12, fontFamily: "Inter_400Regular", color: Colors.light.textTertiary },
  noteActions: { flexDirection: "row", gap: 14 },
  editContainer: { gap: 8 },
  editInput: { backgroundColor: Colors.light.surface, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8, fontSize: 14, fontFamily: "Inter_400Regular", color: Colors.light.textPrimary, borderWidth: 1, minHeight: 40 },
  editActions: { flexDirection: "row", justifyContent: "flex-end", gap: 12 },
  editBtn: { width: 32, height: 32, borderRadius: 16, backgroundColor: Colors.light.surfaceSecondary, justifyContent: "center", alignItems: "center" },
  statsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  statCard: { flex: 1, minWidth: "40%", backgroundColor: Colors.light.background, borderRadius: 12, padding: 14, borderLeftWidth: 4 },
  statNumber: { fontSize: 24, fontFamily: "Inter_700Bold", color: Colors.light.navy },
  statLabel: { fontSize: 12, fontFamily: "Inter_500Medium", color: Colors.light.textSecondary, marginTop: 2 },
  alertEmpty: { flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 8 },
  alertEmptyText: { fontSize: 14, fontFamily: "Inter_500Medium", color: Colors.light.green },
  alertRow: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: Colors.light.borderLight },
  alertDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.light.coral },
  alertName: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: Colors.light.navy },
  alertInfo: { fontSize: 12, fontFamily: "Inter_400Regular", color: Colors.light.textSecondary },
  actionsGrid: { flexDirection: "row", gap: 10 },
  actionCard: { flex: 1, borderRadius: 12, padding: 16, alignItems: "center", gap: 6 },
  actionLabel: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
});
