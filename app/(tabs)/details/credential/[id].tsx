import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  Alert,
} from "react-native";
import { useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { supabase } from "@/utils/supabase";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import CryptoJS from "crypto-js";

type Credential = {
  id: string;
  title: string;
  credential_type: string;
  issued_at: string;
  json_payload: any;
  hash: string;
  signature: string;
};

export default function CredentialDetail() {
  const { id } = useLocalSearchParams();
  const [doc, setDoc] = useState<Credential | null>(null);
  const [loading, setLoading] = useState(true);
  const [verificationResult, setVerificationResult] = useState<
  "verified" | "tampered" | null
>(null);
  useEffect(() => {
    fetchCredential();
  }, [id]);

  const fetchCredential = async () => {
    try {
      setLoading(true);

      const rawId = Array.isArray(id) ? id[0] : id;
      const cleanId = rawId?.replace(/^:/, "");

      const { data, error } = await supabase
        .from("credentials")
        .select("*")
        .eq("id", cleanId)
        .single();

      console.log(data);

      if (error) throw error;

      setDoc(data);
    } catch (e) {
      Alert.alert("Error", "Failed to load credential");
    } finally {
      setLoading(false);
    }
  };

  const exportPDF = async () => {
  if (!doc) return;

  // 🔁 Recursive formatter for nested JSON
  const formatPayload = (obj: any, level = 0): string => {
    if (!obj) return "";

    return Object.entries(obj)
      .map(([key, value]) => {
        const indent = level * 12;

        if (typeof value === "object" && value !== null) {
          return `
            <div style="margin-left:${indent}px; margin-bottom:8px;">
              <div style="font-weight:bold; color:#4B3FCD;">${key}</div>
              ${formatPayload(value, level + 1)}
            </div>
          `;
        }

        return `
          <div style="margin-left:${indent}px; margin-bottom:6px;">
            <span style="font-weight:bold; color:#4B3FCD;">${key}: </span>
            <span>${value}</span>
          </div>
        `;
      })
      .join("");
  };

  const html = `
  <html>
    <body style="font-family: Arial; padding: 30px; background:#f4f4f4;">
      <div style="background:#fff;padding:24px;border-radius:16px;border:1px solid #eee;">
        
        <h1 style="margin-bottom:6px;">${doc.title}</h1>

        <p style="color:#4B3FCD;font-weight:bold;">
          ${doc.credential_type}
        </p>

        <hr/>

        <p><b>Issued:</b> ${new Date(
          doc.issued_at
        ).toLocaleDateString()}</p>

        <p><b>Credential ID:</b> ${doc.id}</p>

        <h3 style="margin-top:20px;">Details</h3>

        <div style="margin-top:10px;">
          ${formatPayload(doc.json_payload)}
        </div>

        <hr style="margin-top:20px;"/>

        <p style="margin-top:10px;font-size:12px;color:#888;text-align:center;">
          Verified Credential • CredChain
        </p>

      </div>
    </body>
  </html>
  `;

  try {
    const result = await Print.printToFileAsync({ html });

    if (!result?.uri) {
      Alert.alert("Error", "Could not generate PDF");
      return;
    }

    await Sharing.shareAsync(result.uri, {
      mimeType: "application/pdf",
    });
  } catch (e) {
    Alert.alert("Error", "PDF export failed");
  }
};

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#000" />
      </View>
    );
  }

  if (!doc) {
    return (
      <View style={styles.center}>
        <Text>Credential not found</Text>
      </View>
    );
  }

  const verifyIntegrity = () => {
  if (!doc) return;

  const computedHash = CryptoJS.SHA256(
    JSON.stringify(doc.json_payload)
  ).toString();

  const isValid = computedHash === doc.hash;
  console.log(isValid, computedHash, doc.hash)

  setVerificationResult(isValid ? "verified" : "tampered");
};

  return (
    <ScrollView style={styles.container}>
      {/* HEADER CARD */}
      <View style={styles.card}>
        <Text style={styles.title}>{doc.title}</Text>

        <View style={styles.badge}>
          <Text style={styles.badgeText}>{doc.credential_type}</Text>
        </View>

        <Text style={styles.meta}>
          Issued: {new Date(doc.issued_at).toLocaleDateString()}
        </Text>

        <Text style={styles.meta}>ID: {doc.id}</Text>
      </View>

      {/* DETAILS */}
      <View style={styles.detailsCard}>
        <Text style={styles.sectionTitle}>Credential Details</Text>

        <JsonViewer data={doc.json_payload} />
      </View>

      {/* ACTIONS */}
      <TouchableOpacity style={styles.primaryBtn} onPress={exportPDF}>
        <Ionicons name="download-outline" size={18} color="#fff" />
        <Text style={styles.btnText}>Download / Share PDF</Text>
      </TouchableOpacity>
      
{verificationResult && (
  <View
    style={[
      styles.resultBox,
      {
        backgroundColor:
          verificationResult === "verified" ? "#00A86B" : "#FF5A5F",
      },
    ]}
  >
    <Text style={styles.resultText}>
      {verificationResult === "verified"
        ? "✅ VERIFIED - Data is intact"
        : "❌ TAMPERED - Data has been modified"}
    </Text>
  </View>
)}
    </ScrollView>
  );
}

/* ---------------- JSON VIEWER ---------------- */

const JsonViewer = ({ data }: { data: any }) => {
  if (!data) return null;

  const renderValue = (value: any) => {
    if (value === null) return "null";

    if (typeof value === "object") {
      return (
        <View style={styles.nestedBox}>
          {Object.entries(value).map(([k, v]) => (
            <View key={k} style={styles.nestedRow}>
              <Text style={styles.nestedKey}>{k}</Text>
              <Text style={styles.nestedValue}>
                {typeof v === "object"
                  ? JSON.stringify(v, null, 2)
                  : String(v)}
              </Text>
            </View>
          ))}
        </View>
      );
    }

    return String(value);
  };

  return (
    <View style={{ marginTop: 10 }}>
      {Object.entries(data).map(([key, value]) => (
        <View key={key} style={styles.row}>
          <Text style={styles.key}>{key}</Text>
          <Text style={styles.value}>{renderValue(value)}</Text>
        </View>
      ))}
    </View>
  );
};

/* ---------------- STYLES ---------------- */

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

  card: {
    backgroundColor: "#000",
    padding: 18,
    borderRadius: 20,
    marginBottom: 16,
  },

  title: {
    fontSize: 20,
    fontWeight: "800",
    color: "#fff",
  },

  badge: {
    backgroundColor: "#fff",
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    marginTop: 10,
  },
  verifyBtn: {
  backgroundColor: "#4B3FCD",
  padding: 16,
  borderRadius: 14,
  flexDirection: "row",
  justifyContent: "center",
  gap: 8,
  alignItems: "center",
  marginBottom: 12,
},

resultBox: {
  padding: 14,
  borderRadius: 12,
  marginBottom: 16,
},

resultText: {
  color: "#fff",
  fontWeight: "700",
  textAlign: "center",
},
  badgeText: {
    color: "#000",
    fontSize: 12,
    fontWeight: "700",
  },

  meta: {
    color: "#ccc",
    marginTop: 6,
    fontSize: 12,
  },

  detailsCard: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 16,
    marginBottom: 16,
  },

  sectionTitle: {
    fontSize: 15,
    fontWeight: "700",
    marginBottom: 10,
  },

  primaryBtn: {
    backgroundColor: "#000",
    padding: 16,
    borderRadius: 14,
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
    alignItems: "center",
  },

  btnText: {
    color: "#fff",
    fontWeight: "600",
  },

  /* JSON STYLES */

  row: {
    marginBottom: 12,
    padding: 12,
    backgroundColor: "#F6F7FB",
    borderRadius: 12,
  },

  key: {
    fontSize: 12,
    fontWeight: "800",
    color: "#4B3FCD",
    textTransform: "uppercase",
    marginBottom: 6,
    letterSpacing: 0.5,
  },

  value: {
    fontSize: 13,
    color: "#222",
  },

  nestedBox: {
    marginTop: 6,
    paddingLeft: 10,
    borderLeftWidth: 2,
    borderLeftColor: "#ddd",
  },

  nestedRow: {
    marginBottom: 6,
  },

  nestedKey: {
    fontSize: 11,
    fontWeight: "700",
    color: "#666",
    textTransform: "uppercase",
  },

  nestedValue: {
    fontSize: 12,
    color: "#333",
  },
});