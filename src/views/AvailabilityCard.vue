<template>
  <div class="card shadow p-3 mb-3">
    <h6 class="fw-bold">{{ slot.date }} — {{ slot.time }}</h6>

    <span class="badge" :class="slot.booked ? 'bg-danger' : 'bg-success'">
      {{ slot.booked ? "Booked" : "Available" }}
    </span>
  </div>
</template>

<script>
export default {
  props: ["slot"],
};
</script>