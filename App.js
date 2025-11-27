// App.js
import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  StatusBar,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";

// ================================
// Format datë
const formatDate = (dateString) => {
  const d = new Date(dateString);
  return d.toLocaleString("sq-AL", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

// ================================
// Main App
export default function App() {
  const [notes, setNotes] = useState([]);
  const [mode, setMode] = useState("list");
  const [editNote, setEditNote] = useState(null);

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [tags, setTags] = useState("");
  const [search, setSearch] = useState("");
  const [searchHistory, setSearchHistory] = useState([]);
  const [isDark, setIsDark] = useState(false);

  const typingTimeout = useRef(null);
  const contentRef = useRef(null);

  // ================================
  // Load notes & theme & history
  useEffect(() => {
    loadNotes();
    loadSearchHistory();
  }, []);

  const loadNotes = async () => {
    const storedNotes = await AsyncStorage.getItem("notes");
    const storedTheme = await AsyncStorage.getItem("darkMode");

    if (storedNotes) setNotes(JSON.parse(storedNotes));
    if (storedTheme) setIsDark(JSON.parse(storedTheme));
  };

  const loadSearchHistory = async () => {
    const storedHistory = await AsyncStorage.getItem("searchHistory");
    if (storedHistory) setSearchHistory(JSON.parse(storedHistory));
  };

  const saveNotes = async (newNotes) => {
    setNotes(newNotes);
    await AsyncStorage.setItem("notes", JSON.stringify(newNotes));
  };

  const saveSearchHistory = async (newHistory) => {
    setSearchHistory(newHistory);
    await AsyncStorage.setItem("searchHistory", JSON.stringify(newHistory));
  };

  // ================================
  // Toggle dark mode
  const toggleDarkMode = async () => {
    const v = !isDark;
    setIsDark(v);
    await AsyncStorage.setItem("darkMode", JSON.stringify(v));
  };

  // ================================
  // Create / Edit note
  const saveNote = () => {
    if (!title || !content) return;

    let updatedNotes = [];

    if (mode === "edit") {
      updatedNotes = notes.map((n) =>
        n.id === editNote.id
          ? {
              ...n,
              title,
              content,
              tags: tags.split(","),
              date: new Date().toISOString(),
            }
          : n
      );
    } else {
      updatedNotes = [
        ...notes,
        {
          id: Date.now(),
          title,
          content,
          tags: tags.split(","),
          date: new Date().toISOString(),
        },
      ];
    }

    saveNotes(updatedNotes);
    goBack();
  };

  const confirmDelete = (id) => {
    Alert.alert(
      "Konfirmim",
      "A je i sigurt që do ta fshish këtë shënim?",
      [
        { text: "Jo", style: "cancel" },
        {
          text: "Po, fshije",
          style: "destructive",
          onPress: () => {
            const filtered = notes.filter((n) => n.id !== id);
            saveNotes(filtered);
          },
        },
      ]
    );
  };

  const goBack = () => {
    setTitle("");
    setContent("");
    setTags("");
    setMode("list");
  };

  const openEdit = (note) => {
    setEditNote(note);
    setTitle(note.title);
    setContent(note.content);
    setTags(note.tags.join(","));
    setMode("edit");

    // Focus tek content
    setTimeout(() => {
      if (contentRef.current) contentRef.current.focus();
    }, 100);
  };

  // ================================
  // Search with typing stop (debounce)
  const handleSearchChange = (text) => {
    setSearch(text);

    if (typingTimeout.current) clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => {
      if (!text.trim()) return;

      let newHistory = [text, ...searchHistory.filter((h) => h !== text)];
      if (newHistory.length > 5) newHistory = newHistory.slice(0, 5);
      saveSearchHistory(newHistory);
    }, 1000);
  };

  const filteredNotes = notes.filter(
    (n) =>
      n.title.toLowerCase().includes(search.toLowerCase()) ||
      n.content.toLowerCase().includes(search.toLowerCase())
  );

  // ================================
  // Theme colors
  const theme = {
    bg: isDark ? "#121212" : "#F5F5F5",
    card: isDark ? "#1E1E1E" : "#FFFFFF",
    text: isDark ? "#FFFFFF" : "#000000",
    subtitle: isDark ? "#AAAAAA" : "#555555",
    primary: "#5A67D8",
    delete: "#E53E3E",
  };

  // ================================
  // Styles
  const styles = StyleSheet.create({
    container: { flex: 1, padding: 18, paddingTop: 50, backgroundColor: theme.bg },
    headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
    header: { fontSize: 28, fontWeight: "bold", color: theme.text },
    search: {
      padding: 12,
      borderRadius: 10,
      backgroundColor: theme.card,
      color: theme.text,
      marginVertical: 15,
    },
    noteCard: {
      backgroundColor: theme.card,
      padding: 15,
      borderRadius: 12,
      marginBottom: 12,
      shadowColor: "#000",
      shadowOpacity: 0.1,
      shadowRadius: 5,
      elevation: 3,
    },
    noteTitle: { color: theme.text, fontSize: 20, fontWeight: "600" },
    noteContent: { color: theme.subtitle, marginTop: 5 },
    dateStyle: { marginTop: 5, color: theme.subtitle, fontStyle: "italic", fontSize: 13 },
    addBtn: { backgroundColor: theme.primary, padding: 15, borderRadius: 12, alignItems: "center", marginTop: 10 },
    addBtnText: { color: "#fff", fontSize: 18, fontWeight: "bold" },
    input: { backgroundColor: theme.card, padding: 12, borderRadius: 10, color: theme.text, marginBottom: 15 },
    textarea: { backgroundColor: theme.card, padding: 12, borderRadius: 10, height: 150, color: theme.text, marginBottom: 15 },
    saveBtn: { backgroundColor: theme.primary, padding: 15, borderRadius: 12, alignItems: "center", marginBottom: 10 },
    backBtn: { backgroundColor: theme.subtitle, padding: 15, borderRadius: 12, alignItems: "center" },
    saveText: { color: "#fff", fontSize: 17, fontWeight: "bold" },
    backText: { color: "#fff", fontSize: 17, fontWeight: "bold" },
  });

  // ================================
  // List screen
  if (mode === "list") {
    return (
      <View style={styles.container}>
        <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />

        <View style={styles.headerRow}>
          <Text style={styles.header}>Notes</Text>
          <TouchableOpacity onPress={toggleDarkMode}>
            <Ionicons
              name={isDark ? "sunny" : "moon"}
              size={28}
              color={theme.primary}
            />
          </TouchableOpacity>
        </View>

        <TextInput
          placeholder="Search notes..."
          placeholderTextColor="#888"
          style={styles.search}
          value={search}
          onChangeText={handleSearchChange}
        />

        {/* Last 5 searches */}
        {searchHistory.length > 0 && (
          <View style={{ marginBottom: 10 }}>
            {searchHistory.map((term, index) => (
              <TouchableOpacity
                key={index}
                onPress={() => setSearch(term)}
                style={{
                  paddingVertical: 6,
                  paddingHorizontal: 10,
                  backgroundColor: theme.card,
                  borderRadius: 8,
                  marginVertical: 2,
                }}
              >
                <Text style={{ color: theme.subtitle }}>{term}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        <FlatList
          data={filteredNotes}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.noteCard}
              onPress={() => openEdit(item)}
            >
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.noteTitle}>{item.title}</Text>
                  <Text style={styles.noteContent}>
                    {item.content.substring(0, 80)}...
                  </Text>
                  <Text style={styles.dateStyle}>{formatDate(item.date)}</Text>
                </View>

                <TouchableOpacity onPress={() => confirmDelete(item.id)} style={{ marginLeft: 10 }}>
                  <Ionicons name="trash" size={24} color={theme.delete} />
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          )}
        />

        <TouchableOpacity style={styles.addBtn} onPress={() => setMode("create")}>
          <Text style={styles.addBtnText}>+ New Note</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // ================================
  // Create / Edit screen
  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingTop: 20 }}
    >
      <Text style={styles.header}>
        {mode === "edit" ? "Edit Note" : "Create Note"}
      </Text>

      {mode === "edit" && (
        <Text style={styles.dateStyle}>
          Përditësuar: {formatDate(editNote.date)}
        </Text>
      )}

      <TextInput
        style={styles.input}
        placeholder="Title"
        placeholderTextColor="#888"
        value={title}
        onChangeText={setTitle}
        autoFocus={true} // Fokus automatik
      />

      <TextInput
        ref={contentRef}
        style={styles.textarea}
        placeholder="Write your note..."
        placeholderTextColor="#888"
        value={content}
        multiline
        onChangeText={setContent}
      />

      <TextInput
        style={styles.input}
        placeholder="Tags (comma separated)"
        placeholderTextColor="#888"
        value={tags}
        onChangeText={setTags}
      />

      <TouchableOpacity style={styles.saveBtn} onPress={saveNote}>
        <Text style={styles.saveText}>Save</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.backBtn} onPress={goBack}>
        <Text style={styles.backText}>Back</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}
