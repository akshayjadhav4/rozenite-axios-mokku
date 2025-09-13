import { useAxiosMokkuDevTools } from "@rozenite/axios-mokku";
import React, { useState } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import axios from "axios";

const api = axios.create({ baseURL: "https://jsonplaceholder.typicode.com" });

export default function App() {
  useAxiosMokkuDevTools(api);

  const [response, setResponse] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [lastUrl, setLastUrl] = useState<string | null>(null);

  const makeGetRequest = async () => {
    setLoading(true);
    setLastUrl("/posts/1");
    try {
      const res = await api.get("/posts/1");
      setResponse(JSON.stringify(res.data, null, 2));
    } catch (err: any) {
      // axios errors include .isAxiosError and .response
      if (err?.isAxiosError) {
        try {
        } catch {}
      } else {
      }
      setResponse("GET failed: " + (err?.message ?? String(err)));
    } finally {
      setLoading(false);
    }
  };

  const makePostRequest = async () => {
    setLoading(true);
    setLastUrl("/posts");
    try {
      const res = await api.post("/posts", {
        title: "foo",
        body: "bar",
        userId: 1,
      });
      setResponse(JSON.stringify(res.data, null, 2));
    } catch (err: any) {
      setResponse("POST failed: " + (err?.message ?? String(err)));
    } finally {
      setLoading(false);
    }
  };

  const connected = true;

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.titleRow}>
            <Text style={styles.title}>@rozenite/axios-mokku</Text>
            <View style={styles.spacer} />
            <View style={styles.status}>
              <View
                style={[
                  styles.dot,
                  connected ? styles.dotOnline : styles.dotOffline,
                ]}
              />
              <Text style={styles.statusText}>
                {connected ? "Connected" : "Disconnected"}
              </Text>
            </View>
          </View>
          <Text style={styles.subtitle}>
            Quick test panel — triggers requests and displays responses.
          </Text>
        </View>

        {/* Buttons */}
        <View style={styles.buttonsRow}>
          <Pressable
            onPress={makeGetRequest}
            style={({ pressed }) => [
              styles.button,
              { opacity: pressed ? 0.85 : 1, marginRight: 12 }, // spacing instead of gap
            ]}
          >
            <Text style={styles.buttonText}>GET Post</Text>
          </Pressable>

          <Pressable
            onPress={makePostRequest}
            style={({ pressed }) => [
              styles.button,
              styles.buttonOutline,
              { opacity: pressed ? 0.85 : 1 },
            ]}
          >
            <Text style={[styles.buttonText, styles.buttonOutlineText]}>
              POST Data
            </Text>
          </Pressable>
        </View>

        {/* Request info + actions */}
        <View style={styles.infoRow}>
          <Text style={styles.infoText}>
            {lastUrl ? `Last: ${lastUrl}` : "No request executed yet"}
          </Text>

          <View style={{ flexDirection: "row" }}>
            <Pressable
              onPress={() => {
                setResponse("");
                setLastUrl(null);
              }}
              style={({ pressed }) => [
                styles.smallControl,
                { opacity: pressed ? 0.7 : 1 },
              ]}
            >
              <Text style={styles.smallControlText}>Clear</Text>
            </Pressable>
          </View>
        </View>

        {/* Response box */}
        <View style={styles.responseContainer}>
          {loading ? (
            <View style={styles.loadingBox}>
              <ActivityIndicator size="large" />
              <Text style={styles.loadingText}>Waiting for response…</Text>
            </View>
          ) : (
            <ScrollView
              style={styles.responseScroll}
              contentContainerStyle={{ padding: 12 }}
            >
              <Text style={styles.responseMono}>
                {response ||
                  "No response yet — press a button to make a request."}
              </Text>
            </ScrollView>
          )}
        </View>

        {/* Footer hint */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Tip: open React Native DevTools → Network (Mokku) to view captured
            endpoints.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#f7f8fb",
  },
  header: {
    marginBottom: 12,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0b1226",
  },
  spacer: { flex: 1 },
  status: {
    flexDirection: "row",
    alignItems: "center",
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 10,
    marginRight: 8,
  },
  dotOnline: {
    backgroundColor: "#20c997",
    shadowColor: "#20c997",
    shadowRadius: 6,
    shadowOpacity: 0.25,
    elevation: 3,
  },
  dotOffline: {
    backgroundColor: "#cbd5e1",
  },
  statusText: {
    fontSize: 12,
    color: "#4b5563",
  },
  subtitle: {
    marginTop: 6,
    fontSize: 13,
    color: "#6b7280",
  },

  buttonsRow: {
    flexDirection: "row",
    marginTop: 8,
    marginBottom: 10,
  },
  button: {
    flex: 1,
    backgroundColor: "#0ea5e9",
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    elevation: 2,
    shadowColor: "#0ea5e9",
    shadowOpacity: 0.12,
    shadowRadius: 8,
  },
  buttonOutline: {
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#e6eef6",
  },
  buttonText: {
    fontSize: 15,
    fontWeight: "600",
    color: "white",
  },
  buttonOutlineText: {
    color: "#0b1226",
  },

  infoRow: {
    marginTop: 8,
    marginBottom: 8,
    flexDirection: "row",
    alignItems: "center",
  },
  infoText: {
    color: "#374151",
    fontSize: 13,
  },
  smallControl: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    marginLeft: 8,
    backgroundColor: "#ffffff",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#e6eef6",
  },
  smallControlText: {
    fontSize: 13,
    color: "#0b1226",
    fontWeight: "600",
  },

  responseContainer: {
    flex: 1,
    borderRadius: 10,
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#eef2f7",
    overflow: "hidden",
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  loadingBox: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  loadingText: {
    marginTop: 12,
    color: "#6b7280",
  },
  responseScroll: {
    flex: 1,
  },
  responseMono: {
    fontFamily: Platform.select({
      ios: "Courier",
      android: "monospace",
      default: "monospace",
    }),
    fontSize: 13,
    color: "#111827",
  },

  footer: {
    marginTop: 12,
    paddingVertical: 8,
    alignItems: "center",
  },
  footerText: {
    color: "#6b7280",
    fontSize: 12,
  },
});
