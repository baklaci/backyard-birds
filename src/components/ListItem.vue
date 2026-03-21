
<script setup lang="ts">
import type { TTask } from '@/stores/useTodoStore';
import { ref, watch, watchEffect } from 'vue';
  

const model = defineModel<TTask>({default:{text:"",completed:false}})
const props=defineProps<{
    // task:TTask
    removeTask:()=>void
}>()

const task = model

watch(task,() => {
  // `foo` transformed to `props.foo` by the compiler
  console.log("completed:",task)
})

</script>

<template>
      <li >
        <input type="checkbox" v-model="task.completed" />
        <!-- <input type="checkbox" v-bind="completed" /> -->
        <span :class="{ 'completed-task': task.completed }">{{ task.text }}</span>
        <button @click="removeTask">Delete</button>
      </li>
</template>


<style scoped>
.completed-task {
  text-decoration: line-through;
  color: grey;
}

li {
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 5px 0;
}
</style>
