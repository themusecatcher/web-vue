<script setup lang="ts">
// 使用 BASE_URL 而非 '/'：VITE_PUBLIC_PATH 非根路径部署时，回到站点主页不会跳出应用（与 React 模板口径一致）
const baseUrl = import.meta.env.BASE_URL
</script>
<template>
  <Result status="404" title="404" sub-title="Sorry, the page you visited does not exist.">
    <template #extra>
      <Button type="primary" :href="baseUrl">Back Home</Button>
    </template>
  </Result>
</template>
