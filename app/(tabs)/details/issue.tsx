import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Share,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { supabase } from "@/utils/supabase";
import { useRouter } from "expo-router";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import QRCode from "react-native-qrcode-svg";

type Credential = {
  id: string;
  title: string;
  credential_type: string;
  issued_at: string;
};

export default function CredentialsGallery() {
  const [data, setData] = useState<Credential[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  useEffect(() => {
    fetchCreds();
  }, []);

  const fetchCreds = async () => {
  try {
    setLoading(true);

    // 1. Get logged-in user
    const {
      data: { session },
    } = await supabase.auth.getSession();

    const user = session?.user;

    if (!user) return;

    // 2. Get subject identifier for THIS user
    const { data: subject, error: subjectError } = await supabase
      .from("subjects")
      .select("subject_identifier")
      .eq("user_id", user.id)
      .maybeSingle();

    if (subjectError) throw subjectError;

    const identifier = subject?.subject_identifier;

    if (!identifier) return;

    // 3. Fetch ONLY credentials for this user
    const { data, error } = await supabase
      .from("credentials")
      .select("id, title, credential_type, issued_at")
      .eq("subject_identifier", identifier);

    if (error) throw error;

    setData(data || []);
  } catch (err) {
    console.log(err);
  } finally {
    setLoading(false);
  }
};

  const getColor = (type: string) => {
    const t = type?.toLowerCase();

    if (t?.includes("degree")) return "#4B3FCD";
    if (t?.includes("birth")) return "#FF5A5F";
    if (t?.includes("certificate")) return "#00A86B";

    return "#333";
  };

  const shareCredential = async (item: Credential) => {
  try {
    const html = `
    <html>
      <body style="font-family: Arial; padding: 30px;">
        <div style="background:#fff;padding:24px;border-radius:16px;border:1px solid #eee;">

          <h1>${item.title}</h1>
          <p style="color:#4B3FCD;"><b>${item.credential_type}</b></p>

          <hr/>

          <p><b>Issued:</b> ${new Date(item.issued_at).toLocaleDateString()}</p>
          <p><b>ID:</b> ${item.id}</p>

          <p style="margin-top:20px;color:#777;font-size:12px;">
            Verified Credential • CredChain
          </p>

        </div>
      </body>
    </html>
    `;

    const file = await Print.printToFileAsync({
      html,
      base64: false,
    });

    const uri = file.uri;

    if (!(await Sharing.isAvailableAsync())) {
      alert("Sharing not available");
      return;
    }

    await Sharing.shareAsync(uri, {
      mimeType: "application/pdf",
      dialogTitle: "Share Credential PDF",
      UTI: "com.adobe.pdf",
    });

  } catch (e) {
    console.log(e);
    alert("Failed to share PDF");
  }
};

  const renderItem = ({ item }: { item: Credential }) => (
    
    <View style={[styles.card, { borderTopColor: getColor(item.credential_type) }]}>
      
      {/* TYPE BADGE */}
      <View style={styles.badge}>
        <Text style={styles.badgeText}>{item.credential_type}</Text>
      </View>

      {/* TITLE */}
      <Text style={styles.title} numberOfLines={2}>
        {item.title}
      </Text>

      {/* META */}
      <Text style={styles.meta}>
        Issued: {new Date(item.issued_at).toLocaleDateString()}
      </Text>

      <Text style={styles.metaSmall}>ID: {item.id}</Text>

      {/* ACTIONS */}
      <View style={styles.actions}>
        <TouchableOpacity style={styles.btn} onPress={() => {
          router.push(`/details/credential/:${item.id}`)
        }
        }>
          <Ionicons name="eye-outline" size={16} color="#fff" />
          <Text style={styles.btnText}>View</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.btn, { backgroundColor: "#333" }]}
          onPress={() => shareCredential(item)}
        >
          <Ionicons name="share-social-outline" size={16} color="#fff" />
          <Text style={styles.btnText}>Share</Text>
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
        <Text style={styles.headerTitle}>My Credentials</Text>
        <Text style={styles.headerSub}>Your verified digital documents</Text>
      </View>

      {/* GRID */}
      <FlatList
        data={data}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        numColumns={2}
        columnWrapperStyle={{ justifyContent: "space-between" }}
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
    width: "48%",
    borderRadius: 16,
    padding: 14,
    marginBottom: 14,
    borderTopWidth: 4,
    elevation: 2,
  },

  badge: {
    backgroundColor: "#F2F2F7",
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },

  badgeText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#333",
  },

  title: {
    fontSize: 14,
    fontWeight: "700",
    marginTop: 10,
    color: "#111",
  },

  meta: {
    fontSize: 11,
    color: "#666",
    marginTop: 6,
  },

  metaSmall: {
    fontSize: 10,
    color: "#999",
    marginTop: 2,
  },

  actions: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 12,
  },

  btn: {
    flexDirection: "row",
    gap: 4,
    backgroundColor: "#4B3FCD",
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 8,
    alignItems: "center",
  },

  btnText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "600",
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});