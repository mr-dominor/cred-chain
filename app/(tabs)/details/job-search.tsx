import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Linking,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { supabase } from "@/utils/supabase";

type Job = {
  id: string;
  title: string;
  company: string;
  location: string;
  link: string;
};

export default function JobsScreen() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(false);
  const [degreeLoading, setDegreeLoading] = useState(true);
  const [status, setStatus] = useState("Idle");
  const [searchLocation, setSearchLocation] = useState("");
  const [degree, setDegree] = useState<string | null>(null);

  useEffect(() => {
    loadUserDegree();
  }, []);

  /* ---------------- DEGREE FETCH ---------------- */

  const loadUserDegree = async () => {
    try {
      setDegreeLoading(true);
      setStatus("Fetching credentials...");

      const {
        data: { session },
      } = await supabase.auth.getSession();

      const user = session?.user;
      if (!user) {
        setStatus("Not authenticated");
        return;
      }

      const { data: subject } = await supabase
        .from("subjects")
        .select("subject_identifier")
        .eq("user_id", user.id)
        .maybeSingle();

      const identifier = subject?.subject_identifier;

      if (!identifier) {
        setStatus("Identifier not found");
        return;
      }

      const { data, error } = await supabase
        .from("credentials")
        .select("json_payload")
        .eq("subject_identifier", identifier);

      if (error) throw error;

      const payload = data?.[0]?.json_payload;

      const EDUCATION_KEYWORDS = [
  "degree",
  "course",
  "program",
  "qualification",
  "education",
  "study",
  "major",
  "branch",
  "field",
  "discipline",
  "stream",
  "bachelor",
  "master",
  "phd",
  "diploma",
  "certificate",
];

const findEducationValue = (obj: any): string | null => {
  if (!obj || typeof obj !== "object") return null;

  for (const key of Object.keys(obj)) {
    const value = obj[key];
    const lowerKey = key.toLowerCase();

    // match key-based keywords
    if (EDUCATION_KEYWORDS.some((k) => lowerKey.includes(k))) {
      if (typeof value === "string") return value;
    }

    // fallback: check nested objects
    if (typeof value === "object") {
      const nested = findEducationValue(value);
      if (nested) return nested;
    }
  }

  return null;
};

// 🔥 YOUR ORIGINAL STRUCTURE KEPT + ENHANCED
const userDegree =
  payload?.credential?.course_name ||
  payload?.credential?.type ||
  findEducationValue(payload) ||
  null;

setDegree(userDegree);
setStatus(userDegree ? "Degree detected" : "Degree not found");
    } catch (err) {
      setStatus("Failed to load credentials");
    } finally {
      setDegreeLoading(false);
    }
  };

  /* ---------------- CLEAN URL FIX ---------------- */

  const fixUrl = (url: string) => {
    if (!url) return "https://www.google.com/search?q=jobs";

    let clean = url.trim();

    if (!clean.startsWith("http")) {
      clean = "https://" + clean;
    }

    return clean;
  };

  /* ---------------- AI SEARCH ---------------- */

  const searchJobs = async () => {
    if (!degree) {
      Alert.alert("No degree found");
      return;
    }

    if (!searchLocation.trim()) {
      Alert.alert("Enter location");
      return;
    }

    try {
      setLoading(true);
      setStatus("AI searching jobs...");

      const prompt = `
User degree: ${degree}
Location: ${searchLocation}

Return ONLY valid JSON array of 5 jobs.

IMPORTANT RULES:
- links must be REAL working URLs (linkedin, indeed, glassdoor, naukri, or google search)
- DO NOT generate fake domains
- ALWAYS include https://

Format:
[
  {
    "id": "1",
    "title": "",
    "company": "",
    "location": "",
    "link": "https://..."
  }
]
`;

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.EXPO_PUBLIC_GEMINI_API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
          }),
        }
      );

      const json = await res.json();

      let text =
        json?.candidates?.[0]?.content?.parts?.[0]?.text || "[]";

      text = text
        .replace(/```json/gi, "")
        .replace(/```/g, "")
        .trim();

      const first = text.indexOf("[");
      const last = text.lastIndexOf("]");

      if (first !== -1 && last !== -1) {
        text = text.slice(first, last + 1);
      }

      let parsed: Job[] = JSON.parse(text);

      // 🔥 FIX ALL LINKS
      parsed = parsed.map((job) => ({
        ...job,
        link: fixUrl(job.link),
      }));

      setJobs(parsed);
      setStatus(`Found ${parsed.length} jobs`);
    } catch (err) {
      console.log(err);
      setStatus("Search failed");
      Alert.alert("AI error");
    } finally {
      setLoading(false);
    }
  };

  const openLink = (url: string) => {
    Linking.openURL(url);
  };

  /* ---------------- UI ---------------- */

  const renderItem = ({ item }: { item: Job }) => (
    <View style={styles.jobCard}>
      <Text style={styles.jobTitle}>{item.title}</Text>

      <Text style={styles.company}>{item.company}</Text>
      <Text style={styles.location}>{item.location}</Text>

      <TouchableOpacity
        style={styles.btn}
        onPress={() => openLink(item.link)}
      >
        <Text style={styles.btnText}>View Job</Text>
        <Ionicons name="arrow-forward" size={16} color="#fff" />
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* HEADER (like credential style) */}
      <View style={styles.headerCard}>
        <Text style={styles.headerTitle}>AI Job Finder</Text>

        <View style={styles.badge}>
          <Text style={styles.badgeText}>
            {degreeLoading ? "Detecting..." : degree || "No Degree"}
          </Text>
        </View>

        <Text style={styles.status}>{status}</Text>
      </View>

      {/* INPUT CARD */}
      <View style={styles.inputCard}>
        <Text style={styles.label}>Search Location</Text>

        <TextInput
          placeholder="e.g. Bangalore, Remote"
          value={searchLocation}
          onChangeText={setSearchLocation}
          style={styles.input}
        />

        <TouchableOpacity style={styles.searchBtn} onPress={searchJobs}>
          <Text style={styles.searchText}>Find Jobs</Text>
        </TouchableOpacity>
      </View>

      {/* JOB LIST */}
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#4B3FCD" />
        </View>
      ) : (
        <FlatList
          data={jobs}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={{ padding: 16 }}
        />
      )}
    </View>
  );
}

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F2F2F7",
  },

  headerCard: {
    backgroundColor: "#000",
    padding: 18,
    borderRadius: 20,
    margin: 16,
  },

  headerTitle: {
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

  badgeText: {
    fontSize: 12,
    fontWeight: "700",
  },

  status: {
    color: "#ccc",
    marginTop: 10,
    fontSize: 12,
  },

  inputCard: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    padding: 16,
    borderRadius: 16,
  },

  label: {
    fontSize: 12,
    color: "#666",
  },

  input: {
    marginTop: 8,
    padding: 12,
    backgroundColor: "#F2F2F7",
    borderRadius: 10,
  },

  searchBtn: {
    marginTop: 12,
    backgroundColor: "#1C1C1E",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
  },

  searchText: {
    color: "#fff",
    fontWeight: "700",
  },

  jobCard: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
  },

  jobTitle: {
    fontSize: 16,
    fontWeight: "700",
  },

  company: {
    marginTop: 4,
    color: "#666",
  },

  location: {
    marginTop: 2,
    color: "#999",
    fontSize: 12,
  },

  btn: {
    marginTop: 12,
    backgroundColor: "#000",
    padding: 10,
    borderRadius: 10,
    flexDirection: "row",
    justifyContent: "center",
    gap: 6,
  },

  btnText: {
    color: "#fff",
    fontWeight: "600",
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});