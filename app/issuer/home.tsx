import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { supabase } from "@/utils/supabase";

export default function IssuerPage() {
  const navigation = useNavigation();

  const [issued, setIssued] = useState(0);
  const [revoked, setRevoked] = useState(0);
  const [active, setActive] = useState(0);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return;

    const { data, error } = await supabase
      .from("credentials")
      .select("id, revoked")
      .eq("issuer_id", user.id);

    if (error) {
      console.log(error);
      return;
    }

    const total = data.length;
    const revokedCount = data.filter((c) => c.revoked).length;
    const activeCount = total - revokedCount;

    setIssued(total);
    setRevoked(revokedCount);
    setActive(activeCount);
  };

  // 🔥 LOGOUT FUNCTION
  const handleLogout = async () => {
    await supabase.auth.signOut();

    navigation.reset({
      index: 0,
      routes: [{ name: "login" as never }],
    });
  };

  return (
    <ScrollView style={styles.container}>
      {/* 🔷 Header */}
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Ionicons name="business" size={20} color="#000" />
        </View>
        <View>
          <Text style={styles.name}>Issuer Organization</Text>
          <Text style={styles.subText}>Verified Authority</Text>
        </View>
      </View>

      {/* 🔷 Main Card */}
      <View style={styles.mainCard}>
        <Text style={styles.label}>Total Credentials</Text>
        <Text style={styles.bigNumber}>{issued}</Text>

        <View style={styles.row}>
          <Text style={styles.subGray}>{active} Active</Text>
          <Text style={styles.red}>{revoked} Revoked</Text>
        </View>
      </View>

      {/* 🔷 Actions */}
      <View style={styles.actions}>
        {/* Issue */}
        <TouchableOpacity
          style={styles.actionBtn}
          onPress={() => navigation.navigate("issuePage" as never)}
        >
          <Ionicons name="add-outline" size={22} color="#000" />
          <Text style={styles.actionText}>Issue</Text>
        </TouchableOpacity>

        {/* History */}
        <TouchableOpacity
          style={styles.blackBtn}
          onPress={() => navigation.navigate("history" as never)}
        >
          <Ionicons name="time-outline" size={22} color="#fff" />
          <Text style={styles.blackText}>History</Text>
        </TouchableOpacity>

        {/* Logout */}
        <TouchableOpacity
          style={styles.logoutBtn}
          onPress={handleLogout}
        >
          <Ionicons name="log-out-outline" size={22} color="#DC2626" />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      {/* 🔷 Overview */}
      <Text style={styles.sectionTitle}>Overview</Text>

      <View style={styles.grid}>
        <StatCard number={issued} label="Issued" />
        <StatCard number={active} label="Active" />
        <StatCard number={revoked} label="Revoked" />
      </View>
    </ScrollView>
  );
}

/* 🔹 Components */
const StatCard = ({ number, label }: any) => (
  <View style={styles.statCard}>
    <Text style={styles.statNumber}>{number}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </View>
);

/* 🔹 Styles */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F2F2F7",
    padding: 16,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },

  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#E5E7EB",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },

  name: {
    fontSize: 16,
    fontWeight: "600",
  },

  subText: {
    fontSize: 13,
    color: "#6B7280",
  },

  mainCard: {
    backgroundColor: "#fff",
    borderRadius: 24,
    padding: 20,
    marginBottom: 20,
  },

  label: {
    fontSize: 13,
    color: "#6B7280",
  },

  bigNumber: {
    fontSize: 34,
    fontWeight: "700",
    marginTop: 6,
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
  },

  subGray: {
    color: "#6B7280",
  },

  red: {
    color: "#DC2626",
    fontWeight: "600",
  },

  actions: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
  },

  actionBtn: {
    backgroundColor: "#fff",
    width: "31%",
    padding: 16,
    borderRadius: 20,
    alignItems: "center",
  },

  blackBtn: {
    backgroundColor: "#000",
    width: "31%",
    padding: 16,
    borderRadius: 20,
    alignItems: "center",
  },

  logoutBtn: {
    backgroundColor: "#FEE2E2",
    width: "31%",
    padding: 16,
    borderRadius: 20,
    alignItems: "center",
  },

  actionText: {
    marginTop: 6,
    fontSize: 14,
  },

  blackText: {
    color: "#fff",
    marginTop: 6,
    fontSize: 14,
  },

  logoutText: {
    color: "#DC2626",
    marginTop: 6,
    fontSize: 14,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 10,
  },

  grid: {
    flexDirection: "row",
    gap: 10,
  },

  statCard: {
    backgroundColor: "#fff",
    flex: 1,
    padding: 18,
    borderRadius: 18,
  },

  statNumber: {
    fontSize: 18,
    fontWeight: "700",
  },

  statLabel: {
    fontSize: 13,
    color: "#6B7280",
    marginTop: 4,
  },
});