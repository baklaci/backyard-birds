<script setup lang="ts">
import { useTodoStore } from '@/stores/useTodoStore';
import { onMounted, ref } from 'vue';
import ListItem from './ListItem.vue';
const {addTask,removeTask,tasks}=useTodoStore()

onMounted(()=>{
  // data.value = JSON.parse(localStorage.getItem('tasks')) || [];
})

  const data=ref( {
      newTask: '',
    }
  )

</script>

<template>
  <div id="todolist">
    <input v-model="data.newTask" placeholder="Add a new task" @keyup.enter="addTask(data.newTask)" />
    <button @click="addTask(data.newTask)">Add Task</button>
    <ul>
      <ListItem v-for="(task,index) in tasks" :index="index" v-model="tasks[index]" :removeTask="()=>removeTask(index)" :key="index"/>
    </ul>
  </div>
</template>



<style scoped>
input {
  margin-bottom: 10px;
  padding: 5px;
}
button {
  margin-left: 5px;
  padding: 5px;
}
ul {
  list-style-type: none;
  padding: 0;
}
</style>
