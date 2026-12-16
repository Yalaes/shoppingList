import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import {
  Alert,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { shoppingSuggestions } from "./shoppingSuggestions";

export default function App() {
  const [title, setTitle] = useState("");
  const [tasks, setTasks] = useState(() => {
    if (Platform.OS !== "web") {
      return [];
    }
    const savedTasks = window.localStorage.getItem("shopping-list");
    return savedTasks ? JSON.parse(savedTasks) : [];
  });
  const [showSuggestions, setShowSuggestions] = useState(false);

  const filteredSuggestions = shoppingSuggestions.filter((suggestion) =>
    suggestion.toLowerCase().includes(title.trim().toLowerCase()),
  );

  const canShowSuggestions =
    title.trim().length > 2 && filteredSuggestions.length > 0;
  useEffect(() => {
    if (Platform.OS === "web") {
      window.localStorage.setItem("shopping-list", JSON.stringify(tasks));
    }
  }, [tasks]);

  useEffect(() => {
    if (Platform.OS === "web") {
      document.body.style.margin = "0";
      document.body.style.backgroundColor = "#f5f5f0";
    }
  }, []);

  function addtask() {
    const trimmedTitle = title.trim();
    if (trimmedTitle === "") {
      return;
    }
    const newTask = {
      id: `${Date.now()}-${Math.random()}`,
      title: trimmedTitle,
      completed: false,
    };
    setTasks((currentTask) => [...currentTask, newTask]);
    setTitle("");
  }

  function toggleTask(id) {
    setTasks((currentTask) =>
      currentTask.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task,
      ),
    );
  }

  function deleteTask(id) {
    setTasks((currentTask) => currentTask.filter((task) => task.id !== id));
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
      <Text style={styles.title}>Liste de courses</Text>
      <Text style={styles.subtitle}>Prépare-toi pour faire les courses</Text>

      <View style={styles.form}>
        <TextInput
          accessibilityLabel="Article à acheter"
          onChangeText={(text) => {
            setTitle(text);
            setShowSuggestions(true);
          }}
          onSubmitEditing={addtask}
          placeholder="Ex. œufs pour faire de la Danette maison"
          placeholderTextColor="#9a9d96"
          returnKeyType="done"
          style={styles.input}
          value={title}
        />
        {canShowSuggestions &&
          showSuggestions &&
          title.trim() !== "" &&
          filteredSuggestions.length > 0 && (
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
          onPress={addtask}
          style={styles.addButton}
        >
          <Text style={styles.addButtonText}>Ajouter</Text>
        </Pressable>
        {tasks.length > 0 && (
          <Pressable
            accessibilityRole="button"
            onPress={deleteAllTasks}
            style={styles.deleteAllButton}
          >
            <Text style={styles.deleteAllButtonText}>Tout supprimer</Text>
          </Pressable>
        )}
      </View>

      {!showSuggestions && tasks.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>Aucune course</Text>
          <Text style={styles.emptyMessage}>
            Ajoute ton premier article pour commencer.
          </Text>
        </View>
      ) : (
        <View style={styles.taskList}>
          {tasks.map((task) => (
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
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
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
  suggestions: {
    position: "absolute",
    top: 48,
    left: 0,
    right: 0,
    zIndex: 100,
    borderWidth: 1,
    borderColor: "#c8cbc2",
    borderRadius: 8,
    overflow: "hidden",
    backgroundColor: "#ffffff",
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
    color: "white",
  },
  deleteAllButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "600",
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
