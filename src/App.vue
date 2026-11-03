
<template>
  <div class="app-shell">
    <header class="site-header">
      <RouterLink to="/" class="brand">
        <span class="brand-mark">L</span>
        <span>LUDIMETRICS</span>
      </RouterLink>

      <span class="header-label">STEAM PLAYER ANALYTICS</span>
    </header>

    <main class="main-content">
      <RouterView />
    </main>

    <footer class="site-footer">
      <span>LUDIMETRICS</span>
      <span>Steam player statistics · Six-hour snapshots</span>
    </footer>
  </div>
</template>