import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  TextInput,
  ActivityIndicator,
  ScrollView,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { supabase } from "@/utils/supabase";

export default function ProfileScreen() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editMode, setEditMode] = useState(false);

  const [profile, setProfile] = useState({
    name: "",
    subject_identifier: "",
    phone: "",
    credentialCount: 0,
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);

      const {
        data: { session },
      } = await supabase.auth.getSession();

      const user = session?.user;
      if (!user) return;

      const { data: subject } = await supabase
        .from("subjects")
        .select("name, subject_identifier")
        .eq("user_id", user.id)
        .maybeSingle();

      const { count } = await supabase
        .from("credentials")
        .select("id", { count: "exact", head: true })
        .eq("subject_identifier", subject?.subject_identifier);

      setProfile({
        name: subject?.name || "",
        subject_identifier: subject?.subject_identifier || "",
        phone: user.phone || "",
        credentialCount: count || 0,
      });

      // 👇 if no profile → force create mode
      if (!subject) setEditMode(true);
    } catch (e) {
      Alert.alert("Error", "Failed to load profile");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      if (!profile.name || !profile.subject_identifier) {
        Alert.alert("Missing fields", "Name and Identifier required");
        return;
      }

      setSaving(true);

      const {
        data: { session },
      } = await supabase.auth.getSession();

      const user = session?.user;
      if (!user) return;

      const { error } = await supabase.from("subjects").upsert({
        user_id: user.id,
        name: profile.name,
        subject_identifier: profile.subject_identifier,
      });

      if (error) throw error;

      setEditMode(false);
      Alert.alert("Success", "Profile saved");
    } catch (e: any) {
      Alert.alert("Error", e.message || "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await AsyncStorage.clear();
    await supabase.auth.signOut();
    router.replace("/login");
  };

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#000" />
      </View>
    );
  }

  const hasProfile = profile.name && profile.subject_identifier;

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16 }}>
      {/* HEADER */}
      <LinearGradient
        colors={["#000", "#1a1a1a"]}
        style={styles.header}
      >
        <Ionicons name="person-circle" size={70} color="#fff" />
        <Text style={styles.name}>
          {profile.name || "Create Your Profile"}
        </Text>
        <Text style={styles.did}>
          {profile.subject_identifier || "No Identifier"}
        </Text>
      </LinearGradient>

      {/* 🟣 FIRST TIME UX */}
      {!hasProfile || editMode ? (
        <View style={styles.card}>
          <Text style={styles.title}>Setup Your Identity</Text>

          <TextInput
            placeholder="Full Name"
            value={profile.name}
            onChangeText={(t) => setProfile({ ...profile, name: t })}
            style={styles.input}
          />

          <TextInput
            placeholder="Unique Identifier"
            value={profile.subject_identifier}
            onChangeText={(t) =>
              setProfile({ ...profile, subject_identifier: t })
            }
            style={styles.input}
          />

          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={handleSave}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.btnText}>Create Profile</Text>
            )}
          </TouchableOpacity>
        </View>
      ) : (
        <>
          {/* 🪪 PROFILE STATS */}
          <View style={styles.statsCard}>
            <Ionicons name="document-text-outline" size={22} color="#000" />
            <Text style={styles.statsText}>
              Credentials: {profile.credentialCount}
            </Text>
          </View>

          {/* ACTIONS */}
      

          <TouchableOpacity
            style={styles.logoutBtn}
            onPress={handleLogout}
          >
            <Ionicons name="log-out-outline" size={18} color="#fff" />
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </>
      )}
    </ScrollView>
  );
}

/* STYLES */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F2F2F7",
  },

  loader: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  header: {
    padding: 24,
    borderRadius: 24,
    alignItems: "center",
    marginBottom: 20,
  },

  name: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "700",
    marginTop: 8,
  },

  did: {
    color: "#aaa",
    fontSize: 13,
    marginTop: 4,
  },

  card: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 18,
  },

  title: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 12,
    color: "#000",
  },

  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    padding: 12,
    borderRadius: 12,
    marginBottom: 10,
  },

  primaryBtn: {
    backgroundColor: "#000",
    padding: 14,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 10,
  },

  btnText: {
    color: "#fff",
    fontWeight: "600",
  },

  statsCard: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 16,
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
    marginBottom: 12,
  },

  statsText: {
    fontSize: 15,
    fontWeight: "500",
  },

  secondaryBtn: {
    backgroundColor: "#e5e5e5",
    padding: 14,
    borderRadius: 14,
    alignItems: "center",
    marginBottom: 10,
  },

  secondaryText: {
    color: "#000",
    fontWeight: "600",
  },

  logoutBtn: {
    backgroundColor: "#000",
    padding: 14,
    borderRadius: 14,
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
    alignItems: "center",
  },

  logoutText: {
    color: "#fff",
    fontWeight: "600",
  },
});