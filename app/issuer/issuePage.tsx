import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  ScrollView,
} from "react-native";
import { useRouter } from "expo-router";

import FieldLabel from "@/components/FieldLabel";
import StyledInput from "@/components/StyledInput";
import { supabase } from "@/utils/supabase";
import { generateId } from "@/utils/generateId";
import { generateHash } from "@/utils/crypto";

export default function IssuerPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(false);

  // 🔥 FORM STATES (aligned with schema)
  const [subjectIdentifier, setSubjectIdentifier] = useState("");
  const [title, setTitle] = useState("");
  const [credentialType, setCredentialType] = useState("");
  const [description, setDescription] = useState("");
  const [jsonPayload, setJsonPayload] = useState("{}");

  // auto-generate subject id
  useEffect(() => {
    setSubjectIdentifier(generateId());
  }, []);

  const handleSubmit = async () => {
    try {
      setLoading(true);

      // 🔐 get logged-in user
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) throw new Error("User not authenticated");

      // 🧠 parse payload safely
      let parsedPayload;
      try {
        parsedPayload = JSON.parse(jsonPayload);
      } catch {
        throw new Error("Invalid JSON payload");
      }

      // 🔑 generate hash (basic)
      const hash = generateHash(parsedPayload);

      // ✍️ fake signature
      const signature = "sig_" + hash;

      const { error } = await supabase.from("credentials").insert([
        {
          issuer_id: user.id,
          user_id: user.id,
          subject_identifier: subjectIdentifier,
          credential_type: credentialType,
          title: title,
          description: description || null,
          json_payload: parsedPayload,
          hash: hash,
          signature: signature,
        },
      ]);

      if (error) throw error;

      Alert.alert("Success", "✅ Credential Issued");

      // reset
      setSubjectIdentifier(generateId());
      setTitle("");
      setCredentialType("");
      setDescription("");
      setJsonPayload("{}");
    } catch (err: any) {
      console.error(err);
      Alert.alert("Error", err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView
    style={{ flex: 1 }}
    contentContainerStyle={{ padding: 20 }}
  >
    <View style={{ padding: 20 }}>
      <Text style={{ fontSize: 22, fontWeight: "700" }}>
        Issue Credential
      </Text>

      {/* Subject */}
      <FieldLabel label="Subject Identifier" />
      <StyledInput
        value={subjectIdentifier}
        onChangeText={setSubjectIdentifier}
      />

      {/* Title */}
      <FieldLabel label="Title" />
      <StyledInput value={title} onChangeText={setTitle} />

      {/* Type */}
      <FieldLabel label="Credential Type" />
      <StyledInput
        value={credentialType}
        onChangeText={setCredentialType}
      />

      {/* Description */}
      <FieldLabel label="Description" />
      <StyledInput
        value={description}
        onChangeText={setDescription}
      />

      {/* Payload */}
      <FieldLabel label="JSON Payload" />
      <StyledInput
        value={jsonPayload}
        onChangeText={setJsonPayload}
        multiline
      />

      {/* 🔍 Scan Button */}
      <TouchableOpacity
        onPress={() => router.push("/issuer/imageScan")}
        style={{
          marginTop: 20,
          backgroundColor: "#444",
          padding: 14,
          borderRadius: 10,
        }}
      >
        <Text style={{ color: "white", textAlign: "center" }}>
          Scan Image
        </Text>
      </TouchableOpacity>

      {/* 🚀 Submit */}
      <TouchableOpacity
        onPress={handleSubmit}
        style={{
          marginTop: 20,
          backgroundColor: "black",
          padding: 14,
          borderRadius: 10,
        }}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={{ color: "white", textAlign: "center" }}>
            Issue Credential
          </Text>
        )}
      </TouchableOpacity>
    </View>
    </ScrollView>
  );
}