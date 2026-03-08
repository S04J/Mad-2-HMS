<template>
  <div class="card shadow p-3">
    <h4>{{ title }}</h4>
    <hr />

    <p v-for="item in infoList" :key="item.label">
      <b>{{ item.label }}:</b> {{ item.value }}
    </p>

    <slot></slot>
  </div>
</template>

<script>
export default {
  props: ["title", "infoList"],
};
</script>