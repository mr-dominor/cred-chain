import { Link, useRouter } from "expo-router";
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  ActivityIndicator,
} from "react-native";
import { supabase } from "../utils/supabase";

export default function RegisterScreen() {
  const [contact, setContact] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const router = useRouter();

  const handleRegister = async () => {
    setMessage("");

    if (!contact || !password) {
      setIsError(true);
      setMessage("Please fill all fields");
      return;
    }

    try {
      setLoading(true);
      setIsError(false);

      const { error } = await supabase.auth.signUp({
        email: contact,
        password: password,
      });

      if (error) {
        setIsError(true);
        setMessage(error.message);
        return;
      }

      setIsError(false);
      setMessage("Account created! Check email for verification.");

      setContact("");
      setPassword("");

      router.replace("/(tabs)/home");
    } catch (err) {
      setIsError(true);
      setMessage("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* 🔷 App Title */}
      <Text style={styles.appName}>CredChain</Text>
      <Text style={styles.subtitle}>Verifiable Credential System</Text>

      {/* 🧱 Card */}
      <View style={styles.card}>
        <Text style={styles.title}>Create Account</Text>

        <TextInput
          placeholder="Email"
          keyboardType="email-address"
          autoCapitalize="none"
          value={contact}
          onChangeText={setContact}
          style={styles.input}
          placeholderTextColor="#999"
        />

        <TextInput
          placeholder="Password"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          style={styles.input}
          placeholderTextColor="#999"
        />

        {/* Status */}
        {message ? (
          <Text
            style={[
              styles.message,
              { color: isError ? "#DC2626" : "#16A34A" },
            ]}
          >
            {message}
          </Text>
        ) : null}

        {/* ⚫ MAIN BUTTON */}
        <TouchableOpacity
          style={styles.blackBtn}
          onPress={handleRegister}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.blackText}>Create Account</Text>
          )}
        </TouchableOpacity>

        {/* Login link */}
        <Text style={styles.footerText}>
          Already have an account?{" "}
          <Link href="/login" style={{ color: "#000", fontWeight: "600" }}>
            Login
          </Link>
        </Text>
      </View>
    </View>
  );
}

/* 🔹 Styles */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F2F2F7",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },

  appName: {
    fontSize: 34,
    fontWeight: "800",
    color: "#000",
    marginBottom: 4,
  },

  subtitle: {
    fontSize: 14,
    color: "#6B7280",
    marginBottom: 25,
  },

  card: {
    width: "100%",
    backgroundColor: "#fff",
    borderRadius: 24,
    padding: 22,
  },

  title: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 18,
  },

  input: {
    height: 50,
    borderRadius: 14,
    paddingHorizontal: 14,
    backgroundColor: "#F3F4F6",
    marginBottom: 12,
    fontSize: 15,
  },

  message: {
    textAlign: "center",
    marginBottom: 10,
    fontSize: 13,
    fontWeight: "500",
  },

  blackBtn: {
    backgroundColor: "#000",
    padding: 14,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 10,
  },

  blackText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
  },

  footerText: {
    textAlign: "center",
    marginTop: 14,
    fontSize: 13,
    color: "#6B7280",
  },
});