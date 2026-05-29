<template>
  <div class="app">
    <header class="app-header">
      <div class="container">
        <h1 class="logo">
          <span class="logo-icon">✓</span>
          Todo List
        </h1>
        <p class="subtitle">高效管理你的每一天</p>
      </div>
    </header>
    <main class="app-main">
      <div class="container">
        <TodoList />
      </div>
    </main>
    <footer class="app-footer">
      <div class="container">
        <p>Vue 3 + Node.js + MySQL</p>
      </div>
    </footer>
  </div>
</template>

<script setup>
import TodoList from './components/TodoList.vue'
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  background-color: #f3f4f6;
  color: #1f2937;
  line-height: 1.6;
}

.container {
  max-width: 800px;
  margin: 0 auto;
  padding: 0 20px;
}

.app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.app-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 40px 0;
  text-align: center;
}

.logo {
  font-size: 2.5rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
}

.logo-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 12px;
  font-size: 1.8rem;
}

.subtitle {
  margin-top: 8px;
  opacity: 0.9;
  font-size: 1.1rem;
}

.app-main {
  flex: 1;
  padding: 30px 0 60px;
}

.app-footer {
  background: #1f2937;
  color: #9ca3af;
  padding: 20px 0;
  text-align: center;
  font-size: 0.875rem;
}
</style>
