<script setup lang="ts">
import TodoList from '@/components/TodoList.vue';

</script>

<template>
  <div class="root">
    <h1>TODO List</h1>
  </div>
  <TodoList />
</template>

<style>
@media (min-width: 1024px) {
  .root {
    min-height: 100vh;
    display: flex;
    align-items: center;
  }
}
</style>
