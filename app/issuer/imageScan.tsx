import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
  TextInput,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { supabase } from "@/utils/supabase";
import { generateId } from "@/utils/generateId";

export default function ScannerRoute() {
  const [data, setData] = useState<any>(null);

  const [status, setStatus] = useState<
    "idle" | "picking" | "uploading" | "processing" | "success" | "error"
  >("idle");

  const [error, setError] = useState<string | null>(null);

  // 🔥 FORM STATES
  const [subjectId, setSubjectId] = useState(generateId());
  const [title, setTitle] = useState("");
  const [type, setType] = useState("");
  const [payload, setPayload] = useState("{}");

  // ✨ NEW: toggle auto/manual ID
  const [autoId, setAutoId] = useState(true);

  // ---------------- IMAGE SCAN ----------------
  const scanFromFile = async () => {
    try {
      setStatus("picking");

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        base64: true,
        quality: 0.4,
      });

      if (result.canceled) {
        setStatus("idle");
        return;
      }

      const base64 = result.assets[0].base64;
      if (!base64) throw new Error("No base64 data");

      const prompt = `
Extract details from this credential.

Return JSON:
{
  "title": "",
  "credential_type": "",
  "subject_name": "",
  "subject_identifier": "",
  "issuer_name": "",
  "issued_date": "",
  "description": "",
  "date_of_birth": "",
  "institution_name": "",
  "degree": ""
}
`;

      setStatus("processing");

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.EXPO_PUBLIC_GEMINI_API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  { text: prompt },
                  {
                    inlineData: {
                      mimeType: "image/jpeg",
                      data: base64,
                    },
                  },
                ],
              },
            ],
          }),
        }
      );

      const json = await res.json();

      const text =
        json.candidates?.[0]?.content?.parts?.[0]?.text || "";

      const cleaned = text
        .replace(/```json/g, "")
        .replace(/```/g, "")
        .trim();

      const parsed = JSON.parse(cleaned);

      setData(parsed);

      // 🔥 AUTO FILL FORM
      const newId = generateId();

      if (autoId) {
        setSubjectId(newId);
      }

      setTitle(parsed.title || "");
      setType(parsed.credential_type || "");
      setPayload(JSON.stringify(parsed, null, 2));

      setStatus("success");
    } catch (err: any) {
      console.log(err);
      setError(err.message || "Something went wrong");
      setStatus("error");
    }
  };

  // ---------------- SAVE TO SUPABASE ----------------
  const saveCredential = async () => {
    try {
      setStatus("uploading");

      const parsedPayload = JSON.parse(payload);

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) throw new Error("User not authenticated");

      // ⚠️ still simple hash (upgrade later with crypto.ts)
      const hash = btoa(JSON.stringify(parsedPayload)).slice(0, 50);
      const signature = "signed_" + hash;

      const { error } = await supabase.from("credentials").insert([
        {
          issuer_id: user.id,
          subject_identifier: subjectId,
          credential_type: type,
          title: title,
          description: parsedPayload.description || null,
          json_payload: parsedPayload,
          hash: hash,
          signature: signature,
        },
      ]);

      if (error) throw error;

      Alert.alert("Success", "✅ Credential Issued & Saved!");
      setStatus("success");
    } catch (err: any) {
      console.error(err);
      Alert.alert("Error", err.message || "Failed to save credential");
      setStatus("error");
    }
  };

  return (
    <ScrollView style={styles.container}>
      {/* SCAN BUTTON */}
      <TouchableOpacity style={styles.btn} onPress={scanFromFile}>
        <Text style={styles.btnText}>Upload & Scan</Text>
      </TouchableOpacity>

      {/* STATUS */}
      {["picking", "uploading", "processing"].includes(status) && (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#000" />
          <Text style={styles.statusText}>
            {status === "picking" && "Opening files..."}
            {status === "uploading" && "Saving credential..."}
            {status === "processing" && "Analyzing document..."}
          </Text>
        </View>
      )}

      {/* ERROR */}
      {status === "error" && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>❌ {error}</Text>
        </View>
      )}

      {/* TOGGLE AUTO ID */}
      <View style={{ marginTop: 20, marginBottom: 10 }}>
        <TouchableOpacity
          onPress={() => setAutoId(!autoId)}
          style={{ flexDirection: "row", alignItems: "center" }}
        >
          <View
            style={{
              width: 20,
              height: 20,
              borderWidth: 2,
              borderColor: "#000",
              backgroundColor: autoId ? "#000" : "#fff",
              marginRight: 8,
            }}
          />
          <Text style={{ fontWeight: "600" }}>
            Auto-generate Subject ID
          </Text>
        </TouchableOpacity>
      </View>

      {/* SUBJECT ID */}
      <View style={{ marginTop: 10 }}>
  <Text style={{ marginBottom: 6 }}>Subject Identifier</Text>

  {autoId ? (
    <View
      style={{
        backgroundColor: "#E5E7EB",
        padding: 10,
        borderRadius: 10,
      }}
    >
      <Text style={{ fontWeight: "600" }}>{subjectId}</Text>
    </View>
  ) : (
    <TextInput
      value={subjectId}
      onChangeText={setSubjectId}
      placeholder="Enter custom subject ID"
      style={{
        borderWidth: 1,
        borderColor: "#ccc",
        padding: 12,
        borderRadius: 10,
        backgroundColor: "#fff",
      }}
    />
  )}
</View>

      {/* SUCCESS RESULT */}
      {status === "success" && data && (
        <View style={styles.result}>
          <Text style={styles.success}>✅ Extraction Successful</Text>

          {Object.entries(data).map(([key, value]) => (
            <View key={key} style={styles.row}>
              <Text style={styles.key}>{key}</Text>
              <Text style={styles.value}>
                {typeof value === "object"
                  ? JSON.stringify(value, null, 2)
                  : String(value)}
              </Text>
            </View>
          ))}

          {/* ISSUE BUTTON */}
          <TouchableOpacity
            style={[styles.btn, { marginTop: 20 }]}
            onPress={saveCredential}
          >
            <Text style={styles.btnText}>Issue Credential</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#F2F2F7",
  },
  btn: {
    backgroundColor: "#000",
    padding: 16,
    borderRadius: 20,
    alignItems: "center",
    marginBottom: 20,
  },
  btnText: {
    color: "#fff",
    fontSize: 16,
  },
  center: {
    alignItems: "center",
    marginTop: 30,
  },
  statusText: {
    marginTop: 10,
    fontSize: 14,
    color: "#6B7280",
  },
  errorBox: {
    backgroundColor: "#FEE2E2",
    padding: 16,
    borderRadius: 16,
  },
  errorText: {
    color: "#DC2626",
    fontWeight: "600",
  },
  result: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 16,
  },
  success: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 10,
    color: "#16A34A",
  },
  row: {
    marginBottom: 10,
  },
  key: {
    fontSize: 13,
    color: "#6B7280",
  },
  value: {
    fontSize: 14,
    fontWeight: "500",
  },
});