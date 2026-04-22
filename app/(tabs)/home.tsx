import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { supabase } from "@/utils/supabase";

export default function DashboardScreen() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("User");
  const [identifier, setIdentifier] = useState("");
  const [recentCreds, setRecentCreds] = useState<any[]>([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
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

      if (subject?.name) setName(subject.name);
      if (subject?.subject_identifier)
        setIdentifier(subject.subject_identifier);

      const { data: creds } = await supabase
        .from("credentials")
        .select("id, title, credential_type, issued_at")
        .eq("subject_identifier", subject?.subject_identifier)
        .order("issued_at", { ascending: false })
        .limit(3);

      setRecentCreds(creds || []);
    } catch (e) {
      console.log(e);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#000" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* BRAND */}
      <Text style={styles.appName}>CredChain</Text>
      <Text style={styles.subtitle}>Welcome back, {name}</Text>

      {/* ID CARD (BLACK) */}
      <View style={styles.card}>
        <Text style={styles.label}>Digital Identity</Text>

        <Text style={styles.idText}>
          {identifier || "No Identifier"}
        </Text>

        <Text style={styles.status}>VERIFIED</Text>
      </View>

      {/* ACTIONS */}
      <View style={styles.actions}>
        <ActionButton
          icon="share-outline"
          label="Share"
          onPress={() => router.push("/details/issue")}
        />

        <ActionButton
          icon="search-outline"
          label="Search"
          onPress={() => router.push("/details/job-search")}
        />

        <ActionButton
          icon="wallet-outline"
          label="Wallet"
          variant="primary"
          onPress={() => router.push("/details/wallet")}
        />
      </View>

      {/* RECENT */}
      <Text style={styles.sectionTitle}>Recent Credentials</Text>

      {recentCreds.length === 0 ? (
        <Text style={styles.emptyText}>No credentials yet</Text>
      ) : (
        recentCreds.map((cred) => (
          <View key={cred.id} style={styles.credCard}>
            <View>
              <Text style={styles.credTitle}>{cred.title}</Text>
              <Text style={styles.credSub}>{cred.credential_type}</Text>
              <Text style={styles.credTime}>
                {formatTime(cred.issued_at)}
              </Text>
            </View>

            <Ionicons name="checkmark-circle" size={20} color="#000" />
          </View>
        ))
      )}
    </ScrollView>
  );
}

/* ACTION BUTTON */
const ActionButton = ({ icon, label, onPress, variant }: any) => (
  <TouchableOpacity
    style={[
      styles.actionBtn,
      variant === "primary" && styles.walletBtn,
    ]}
    onPress={onPress}
  >
    <Ionicons
      name={icon}
      size={22}
      color={variant === "primary" ? "#fff" : "#000"}
    />
    <Text
      style={[
        styles.actionText,
        variant === "primary" && { color: "#fff" },
      ]}
    >
      {label}
    </Text>
  </TouchableOpacity>
);

const formatTime = (dateString?: string) => {
  if (!dateString) return "";
  const d = new Date(dateString);
  return `Issued ${d.toLocaleDateString()}`;
};

/* STYLES */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F2F2F7",
    padding: 16,
  },

  loader: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F2F2F7",
  },

  appName: {
    fontSize: 34,
    fontWeight: "800",
    color: "#000",
    marginBottom: 4,
  },

  subtitle: {
    fontSize: 14,
    color: "#444",
    marginBottom: 20,
  },

  /* TOP CARD */
  card: {
    backgroundColor: "#000",
    padding: 18,
    borderRadius: 22,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#222",
  },

  label: {
    fontSize: 12,
    color: "#aaa",
  },

  idText: {
    fontSize: 18,
    fontWeight: "600",
    marginTop: 6,
    color: "#fff",
  },

  status: {
    marginTop: 10,
    fontSize: 12,
    fontWeight: "700",
    color: "#fff",
    letterSpacing: 1,
  },

  /* ACTIONS */
  actions: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
  },

  actionBtn: {
    backgroundColor: "#fff",
    width: "31%",
    padding: 14,
    borderRadius: 18,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E5E5E5",
  },

  walletBtn: {
    backgroundColor: "#000",
    borderColor: "#000",
  },

  actionText: {
    marginTop: 6,
    fontSize: 13,
    color: "#000",
  },

  /* RECENT */
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 10,
    color: "#000",
  },

  emptyText: {
    color: "#666",
  },

  credCard: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 18,
    marginBottom: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E5E5E5",
  },

  credTitle: {
    fontWeight: "600",
    fontSize: 15,
    color: "#000",
  },

  credSub: {
    color: "#444",
    marginTop: 2,
  },

  credTime: {
    color: "#666",
    fontSize: 12,
    marginTop: 4,
  },
});