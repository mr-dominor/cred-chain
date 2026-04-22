import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { supabase } from "@/utils/supabase";
import { useRouter } from "expo-router";

type Credential = {
  id: string;
  title: string;
  credential_type: string;
  issued_at: string;
};

export default function WalletScreen() {
  const router = useRouter();

  const [docs, setDocs] = useState<Credential[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCredentials();
  }, []);

  const loadCredentials = async () => {
    try {
      setLoading(true);

      const {
        data: { session },
      } = await supabase.auth.getSession();

      const user = session?.user;
      if (!user) return;

      const { data: subject } = await supabase
        .from("subjects")
        .select("subject_identifier")
        .eq("user_id", user.id)
        .maybeSingle();

      const identifier = subject?.subject_identifier;

      if (!identifier) {
        setDocs([]);
        return;
      }

      const { data: creds } = await supabase
        .from("credentials")
        .select("id, title, credential_type, issued_at")
        .eq("subject_identifier", identifier)
        .order("issued_at", { ascending: false });

      setDocs(creds || []);
    } catch (e) {
      console.log("Wallet error:", e);
    } finally {
      setLoading(false);
    }
  };

  const renderCard = ({ item }: { item: Credential }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => {
        let itemId = item.id
        console.log("Card Clicked")
        router.push(`/details/credential/:${itemId}`);}}
    >
      {/* TOP ROW */}
      <View style={styles.topRow}>
        <Ionicons name="document-text" size={24} color="#000" />

        <View style={styles.badge}>
          <Text style={styles.badgeText}>{item.credential_type}</Text>
        </View>
      </View>

      {/* TITLE */}
      <Text style={styles.title}>{item.title}</Text>

      {/* DATE */}
      <Text style={styles.date}>
        Issued {new Date(item.issued_at).toLocaleDateString()}
      </Text>

      {/* FOOTER */}
      <View style={styles.footer}>
        <Text style={styles.tap}>Tap to view details</Text>
        <Ionicons name="chevron-forward" size={18} color="#000" />
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#000" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Wallet</Text>
      <Text style={styles.sub}>Your digital credentials</Text>

      <FlatList
        data={docs}
        keyExtractor={(item) => item.id}
        renderItem={renderCard}
        contentContainerStyle={{ paddingBottom: 20 }}
        ListEmptyComponent={
          <Text style={styles.empty}>No credentials found</Text>
        }
      />
    </View>
  );
}

/* STYLES */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F2F2F7",
    padding: 16,
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  header: {
    fontSize: 28,
    fontWeight: "800",
    color: "#000",
  },

  sub: {
    fontSize: 13,
    color: "#666",
    marginBottom: 16,
  },

  card: {
    backgroundColor: "#fff",
    padding: 18,
    borderRadius: 20,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#E5E5E5",
  },

  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  badge: {
    backgroundColor: "#000",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },

  badgeText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "600",
  },

  title: {
    fontSize: 18,
    fontWeight: "700",
    marginTop: 10,
    color: "#000",
  },

  date: {
    marginTop: 6,
    fontSize: 12,
    color: "#666",
  },

  footer: {
    marginTop: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  tap: {
    fontSize: 12,
    color: "#000",
    fontWeight: "600",
  },

  empty: {
    textAlign: "center",
    marginTop: 40,
    color: "#777",
  },
});