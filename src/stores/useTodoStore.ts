import { ref, computed, defineModel } from "vue";
import { defineStore } from "pinia";

export type TTask = {
  text: string;
  completed: boolean;
};

export const useTodoStore = defineStore("todo", () => {
  // const tasks = defineModel<TTask[]>({ default: [] });
  const tasks = ref<TTask[]>([]);
  const tasksCount = computed(() => tasks.value.length);

  const addTask = (newTask: string) => {
    console.log("tasks.value:", tasks.value);
    if (tasks.value && newTask?.trim() !== "") {
      tasks.value.push({ text: newTask, completed: false });
      newTask = "";
      localStorage.setItem("tasks", JSON.stringify(tasks.value));
    }
  };

  const removeTask = (index: number) => {
    tasks.value.splice(index, 1);
    localStorage.setItem("tasks", JSON.stringify(tasks.value));
  };

  return { tasks, tasksCount, addTask, removeTask };
});
