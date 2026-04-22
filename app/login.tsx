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
import { supabase } from "@/utils/supabase";

export default function Login() {
  const [contact, setContact] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  const router = useRouter();

  const handleLogin = async () => {
    setMessage("");

    if (!contact || !password) {
      setIsError(true);
      setMessage("Please enter email and password");
      return;
    }

    try {
      setLoading(true);
      setIsError(false);

      const { data: authData, error } =
        await supabase.auth.signInWithPassword({
          email: contact,
          password: password,
        });

      if (error) {
        setIsError(true);
        setMessage(error.message);
        return;
      }

      const userId = authData?.user?.id;

      if (!userId) {
        setIsError(true);
        setMessage("User not found");
        return;
      }

      const { data: roleData, error: roleError } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", userId)
        .single();

      if (roleError || !roleData) {
        setIsError(true);
        setMessage("Role not found");
        return;
      }

      const role = roleData.role;

      setIsError(false);
      setMessage("Login successful");

      setTimeout(() => {
        if (role === "issuer") {
          router.replace("/issuer/home");
        } else {
          router.replace("/(tabs)/home");
        }
      }, 400);
    } catch (err) {
      setIsError(true);
      setMessage("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* 🔷 Brand */}
      <Text style={styles.appName}>CredChain</Text>
      <Text style={styles.subtitle}>
        Verifiable Credential System
      </Text>

      {/* 🧱 Card */}
      <View style={styles.card}>
        <Text style={styles.title}>Welcome Back</Text>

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

        {/* Message */}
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

        {/* ⚫ LOGIN BUTTON */}
        <TouchableOpacity
          style={styles.blackBtn}
          onPress={handleLogin}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.blackText}>Login</Text>
          )}
        </TouchableOpacity>

        {/* Footer */}
        <Text style={styles.footerText}>
          New here?{" "}
          <Link href="/register" style={{ color: "#000", fontWeight: "600" }}>
            Create account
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