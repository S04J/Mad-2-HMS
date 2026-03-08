<template>
  <div class="card shadow p-3 mb-3">
    <h5 class="fw-bold">{{ doctor.name }}</h5>
    <p class="m-0"><b>Specialization:</b> {{ doctor.specialization }}</p>
    <p class="m-0"><b>Experience:</b> {{ doctor.experience }} years</p>

    <div class="mt-2">
      <button v-if="allowBooking"
              class="btn btn-primary btn-sm"
              @click="$emit('book', doctor.id)">
        Book Appointment
      </button>
    </div>
  </div>
</template>

<script>
export default {
  props: ["doctor", "allowBooking"],
};
</script>