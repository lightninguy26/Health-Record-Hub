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
import { addNote, ClinicalNote } from "@/lib/patient-data";

const CATEGORIES: ClinicalNote["category"][] = [
  "Assessment",
  "Progress",
  "Procedure",
  "Discharge",
  "Admission",
];

const categoryColors: Record<string, string> = {
  Assessment: Colors.light.teal,
  Progress: Colors.light.green,
  Procedure: Colors.light.amber,
  Discharge: Colors.light.textSecondary,
  Admission: Colors.light.navy,
};

export default function AddNoteScreen() {
  const { patientId } = useLocalSearchParams<{ patientId: string }>();
  const insets = useSafeAreaInsets();
  const [category, setCategory] = useState<ClinicalNote["category"]>("Progress");
  const [content, setContent] = useState("");
  const [author, setAuthor] = useState("");
  const [saving, setSaving] = useState(false);

  const webTopInset = Platform.OS === "web" ? 67 : 0;

  const handleSave = async () => {
    if (!content.trim()) {
      Alert.alert("Required", "Please enter the clinical note content.");
      return;
    }
    if (!author.trim()) {
      Alert.alert("Required", "Please enter the author name.");
      return;
    }

    setSaving(true);
    try {
      await addNote({
        patientId: patientId!,
        timestamp: new Date().toISOString(),
        category,
        content: content.trim(),
        author: author.trim(),
      });
      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
      router.back();
    } catch {
      Alert.alert("Error", "Failed to save note.");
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
          <Text style={styles.topBarTitle}>Clinical Note</Text>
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
          <Text style={styles.label}>Category</Text>
          <View style={styles.chipRow}>
            {CATEGORIES.map((cat) => {
              const color = categoryColors[cat];
              const active = category === cat;
              return (
                <Pressable
                  key={cat}
                  style={[
                    styles.chip,
                    active && { backgroundColor: color, borderColor: color },
                  ]}
                  onPress={() => setCategory(cat)}
                >
                  <Text
                    style={[
                      styles.chipText,
                      active && { color: "#FFFFFF" },
                    ]}
                  >
                    {cat}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.label}>Author</Text>
          <TextInput
            style={styles.input}
            value={author}
            onChangeText={setAuthor}
            placeholder="Dr. Smith"
            placeholderTextColor={Colors.light.textTertiary}
          />

          <Text style={styles.label}>Clinical Note *</Text>
          <TextInput
            style={[styles.input, styles.noteInput]}
            value={content}
            onChangeText={setContent}
            placeholder="Enter clinical observations, assessments, or procedures..."
            placeholderTextColor={Colors.light.textTertiary}
            multiline
            textAlignVertical="top"
          />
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
  label: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
    color: Colors.light.textSecondary,
    marginBottom: 8,
    marginTop: 16,
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.light.surface,
    borderWidth: 1,
    borderColor: Colors.light.borderLight,
  },
  chipText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: Colors.light.textSecondary,
  },
  input: {
    backgroundColor: Colors.light.surface,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: Colors.light.textPrimary,
    borderWidth: 1,
    borderColor: Colors.light.borderLight,
  },
  noteInput: {
    minHeight: 200,
    textAlignVertical: "top",
  },
});
