import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import {
  Alert,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  ScrollView,
  View,
} from "react-native";
import { shoppingSuggestions } from "./shoppingSuggestions";

export default function App() {
  const [title, setTitle] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);

  const [tasks, setTasks] = useState(() => {
    if (Platform.OS !== "web") {
      return [];
    }

    try {
      const savedTasks = window.localStorage.getItem("shopping-list");
      const parsedTasks = savedTasks ? JSON.parse(savedTasks) : [];
      return Array.isArray(parsedTasks) ? parsedTasks : [];
    } catch {
      return [];
    }
  });

  function normalizeText(text) {
    return text
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/œ/g, "oe");
  }

  const filteredSuggestions = shoppingSuggestions
    .filter((suggestion) =>
      normalizeText(suggestion).includes(normalizeText(title.trim())),
    )
    .slice(0, 6);

  const suggestionsVisible =
    title.trim().length >= 3 &&
    filteredSuggestions.length > 0 &&
    showSuggestions;

  useEffect(() => {
    if (Platform.OS === "web") {
      window.localStorage.setItem("shopping-list", JSON.stringify(tasks));
    }
  }, [tasks]);

  useEffect(() => {
    if (Platform.OS !== "web") {
      return;
    }

    const previousMargin = document.body.style.margin;
    const previousBackground = document.body.style.backgroundColor;

    document.body.style.margin = "0";
    document.body.style.backgroundColor = "#f5f5f0";

    return () => {
      document.body.style.margin = previousMargin;
      document.body.style.backgroundColor = previousBackground;
    };
  }, []);

  function addTask() {
    const trimmedTitle = title.trim();

    if (trimmedTitle === "") {
      return;
    }

    const newTask = {
      id: `${Date.now()}-${Math.random()}`,
      title: trimmedTitle,
      completed: false,
    };

    setTasks((currentTasks) => [...currentTasks, newTask]);
    setTitle("");
    setShowSuggestions(false);
  }

  function toggleTask(id) {
    setTasks((currentTasks) =>
      currentTasks.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task,
      ),
    );
  }

  function deleteTask(id) {
    setTasks((currentTasks) => currentTasks.filter((task) => task.id !== id));
  }

  function moveTask(id, direction) {
    setTasks((currentTasks) => {
      const currentIndex = currentTasks.findIndex((task) => task.id === id);
      const nextIndex = currentIndex + direction;

      if (
        currentIndex === -1 ||
        nextIndex < 0 ||
        nextIndex >= currentTasks.length
      ) {
        return currentTasks;
      }

      const reorderedTasks = [...currentTasks];
      [reorderedTasks[currentIndex], reorderedTasks[nextIndex]] = [
        reorderedTasks[nextIndex],
        reorderedTasks[currentIndex],
      ];

      return reorderedTasks;
    });
  }

  function deleteAllTasks() {
    if (Platform.OS === "web") {
      if (window.confirm("Veux-tu supprimer tous les articles ?")) {
        setTasks([]);
      }
      return;
    }

    Alert.alert(
      "Effacer toute la liste ?",
      "Veux-tu supprimer tous les articles ?",
      [
        {
          text: "Annuler",
          style: "cancel",
        },
        {
          text: "Tout supprimer",
          style: "destructive",
          onPress: () => setTasks([]),
        },
      ],
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      <Text style={styles.title}>Liste de courses ⤷🛒ˎˊ˗</Text>
      <Text style={styles.subtitle}>Prépare-toi pour faire les courses</Text>

      <View style={styles.form}>
        <TextInput
          accessibilityLabel="Article à acheter"
          onChangeText={(text) => {
            setTitle(text);
            setShowSuggestions(true);
          }}
          onSubmitEditing={addTask}
          placeholder="Ex. œufs pour faire de la Danette maison"
          placeholderTextColor="#9a9d96"
          returnKeyType="done"
          style={[styles.input, suggestionsVisible && styles.inputActive]}
          value={title}
        />

        {suggestionsVisible && (
          <View style={styles.suggestions}>
            {filteredSuggestions.map((suggestion) => (
              <Pressable
                accessibilityRole="button"
                key={suggestion}
                onPress={() => {
                  setTitle(suggestion);
                  setShowSuggestions(false);
                }}
                style={styles.suggestion}
              >
                <Text style={styles.suggestionText}>{suggestion}</Text>
              </Pressable>
            ))}
          </View>
        )}

        <Pressable
          accessibilityRole="button"
          onPress={addTask}
          style={styles.addButton}
        >
          <Text style={styles.addButtonText}>Ajouter ✚</Text>
        </Pressable>

        {tasks.length > 0 && (
          <Pressable
            accessibilityRole="button"
            onPress={deleteAllTasks}
            style={styles.deleteAllButton}
          >
            <Text style={styles.deleteAllButtonText}>Tout supprimer 🗑</Text>
          </Pressable>
        )}
      </View>

      {tasks.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>Aucune course</Text>
          <Text style={styles.emptyMessage}>
            Ajoute ton premier article pour commencer.
          </Text>
        </View>
      ) : (
        <ScrollView
          style={styles.taskList}
          contentContainerStyle={styles.taskListContent}
        >
          {tasks.map((task, index) => (
            <View
              key={task.id}
              style={[styles.task, task.completed && styles.taskCompleted]}
            >
              <Pressable
                accessibilityRole="button"
                onPress={() => toggleTask(task.id)}
                style={styles.taskToggle}
              >
                <Text style={styles.statusIcon}>
                  {task.completed ? "✓" : "□"}
                </Text>

                <Text
                  style={[
                    styles.taskText,
                    task.completed && styles.taskTextCompleted,
                  ]}
                >
                  {task.title}
                </Text>
              </Pressable>
              {/* arrows  */}
              <View style={styles.moveControls}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Monter ${task.title}`}
                  disabled={index === 0}
                  onPress={() => moveTask(task.id, -1)}
                  style={[
                    styles.moveButton,
                    index === 0 && styles.moveButtonDisabled,
                  ]}
                >
                  <Text style={styles.moveButtonText}>▲</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Descendre ${task.title}`}
                  disabled={index === tasks.length - 1}
                  onPress={() => moveTask(task.id, 1)}
                  style={[
                    styles.moveButton,
                    index === tasks.length - 1 && styles.moveButtonDisabled,
                  ]}
                >
                  <Text style={styles.moveButtonText}>▼</Text>
                </Pressable>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Supprimer ${task.title}`}
                onPress={() => deleteTask(task.id)}
                style={styles.deleteButton}
              >
                <Text style={styles.deleteButtonText}>×</Text>
              </Pressable>
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "relative",
    width: "100%",
    maxWidth: 500,
    marginInline: "auto",
    flex: 1,
    padding: 24,
    paddingTop: 64,
    backgroundColor: "#f5f5f0",
  },
  title: {
    fontSize: 32,
    fontWeight: "700",
    color: "#20231f",
  },
  subtitle: {
    marginTop: 8,
    fontSize: 16,
    color: "#62665e",
  },
  form: {
    marginTop: 32,
    gap: 12,
    position: "relative",
    zIndex: 200,
  },
  input: {
    minHeight: 48,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: "#c8cbc2",
    borderRadius: 8,
    backgroundColor: "#ffffff",
    fontSize: 16,
  },
  inputActive: {
    zIndex: 120,
  },
  suggestions: {
    position: "absolute",
    top: 48,
    left: 0,
    right: 0,
    zIndex: 100,
    borderWidth: 1,
    borderColor: "#c8cbc2",
    borderRadius: 10,
    overflow: "hidden",
    backgroundColor: "#ffffff",
    elevation: 12,
    shadowColor: "#20231f",
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.24,
    shadowRadius: 12,
  },
  suggestion: {
    minHeight: 44,
    paddingHorizontal: 14,
    justifyContent: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7e0",
  },
  suggestionText: {
    fontSize: 16,
    color: "#20231f",
  },
  addButton: {
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
    backgroundColor: "#315c45",
  },
  addButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "600",
  },
  deleteAllButton: {
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
    backgroundColor: "#b0102d",
  },
  deleteAllButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "600",
  },

  // Arrows
  moveControls: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: 8,
    gap: 8,
  },
  moveButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  moveButtonDisabled: {
    opacity: 0.2,
  },
  moveButtonText: {
    fontSize: 26,
    // fontWeight: "600",
    lineHeight: 36,
    color: "#505050",
  },

  emptyState: {
    marginTop: 48,
    padding: 24,
    borderRadius: 8,
    backgroundColor: "#ffffff",
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#20231f",
  },
  emptyMessage: {
    marginTop: 8,
    fontSize: 16,
    color: "#62665e",
  },
  taskList: {
    marginTop: 24,
    flex: 1,

    zIndex: 1,
  },
  taskListContent: {
    gap: 12,
  },
  task: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 16,
    borderRadius: 8,
    backgroundColor: "#fff",
  },
  taskCompleted: {
    backgroundColor: "#dff3e5",
  },
  statusIcon: {
    width: 24,
    textAlign: "center",
    fontSize: 20,
  },
  taskText: {
    flex: 1,
    fontSize: 16,
    color: "#20231f",
  },
  taskTextCompleted: {
    flex: 1,
    textDecorationLine: "line-through",
    color: "#62665e",
  },
  taskToggle: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  deleteButton: {
    width: 24,
    height: 24,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 18,
    backgroundColor: "#f1e1df",
  },
  deleteButtonText: {
    color: "#8a3a32",
    fontSize: 22,
    lineHeight: 24,
  },
});
