import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
} from "react-native";
import { supabase } from "@/utils/supabase";
import { Ionicons } from "@expo/vector-icons";
import { router, useRouter } from "expo-router";

type Credential = {
  id: string;
  title: string;
  credential_type: string;
  issued_at: string;
  revoked: boolean;
  subject_identifier: string;
};

export default function IssuerHistory() {
  const [data, setData] = useState<Credential[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    fetchIssuedDocs();
  }, []);

  const fetchIssuedDocs = async () => {
    try {
      setLoading(true);

      // 🔐 get logged-in issuer
      const {
        data: { session },
      } = await supabase.auth.getSession();

      const user = session?.user;
      if (!user) return;

      // 📄 fetch ALL credentials issued by this user
      const { data, error } = await supabase
        .from("credentials")
        .select(
          "id, title, credential_type, issued_at, revoked, subject_identifier"
        )
        .eq("issuer_id", user.id)
        .order("issued_at", { ascending: false });

      if (error) throw error;

      setData(data || []);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  const renderItem = ({ item }: { item: Credential }) => (
    <View style={styles.card}>
      
      {/* HEADER */}
      <View style={styles.row}>
        <Text style={styles.title}>{item.title}</Text>

        <View
          style={[
            styles.status,
            { backgroundColor: item.revoked ? "#FF5A5F" : "#00A86B" },
          ]}
        >
          <Text style={styles.statusText}>
            {item.revoked ? "Revoked" : "Active"}
          </Text>
        </View>
      </View>

      {/* TYPE */}
      <Text style={styles.type}>{item.credential_type}</Text>

      {/* META */}
      <Text style={styles.meta}>
        Issued: {new Date(item.issued_at).toLocaleDateString()}
      </Text>

      <Text style={styles.metaSmall}>
        Subject: {item.subject_identifier}
      </Text>

      <Text style={styles.metaSmall}>ID: {item.id}</Text>

      {/* ACTIONS */}
      <View style={styles.actions}>
        

        <TouchableOpacity onPress={()=>{
            router.push(`/details/credential/:${item.id}`)
        }} style={[styles.btn, { backgroundColor: "#333" }]}>
          <Ionicons name="eye" size={16} color="#fff" />
          <Text style={styles.btnText}>View</Text>
          
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#4B3FCD" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Issuer Dashboard</Text>
        <Text style={styles.headerSub}>
          All credentials you have issued
        </Text>
      </View>

      <FlatList
        data={data}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 16 }}
      />
    </View>
  );
}

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F2F2F7",
  },

  header: {
    backgroundColor: "#000",
    padding: 20,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },

  headerTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#fff",
  },

  headerSub: {
    color: "#aaa",
    marginTop: 4,
    fontSize: 12,
  },

  card: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 16,
    marginBottom: 14,
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  title: {
    fontSize: 16,
    fontWeight: "700",
    flex: 1,
    marginRight: 10,
  },

  type: {
    marginTop: 4,
    color: "#4B3FCD",
    fontWeight: "600",
  },

  meta: {
    marginTop: 6,
    fontSize: 12,
    color: "#666",
  },

  metaSmall: {
    fontSize: 11,
    color: "#999",
    marginTop: 2,
  },

  status: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },

  statusText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "700",
  },

  actions: {
    flexDirection: "row",
    marginTop: 12,
    gap: 10,
  },

  btn: {
    flexDirection: "row",
    gap: 6,
    backgroundColor: "#4B3FCD",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    alignItems: "center",
  },

  btnText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});