<template>
  <div class="card shadow p-3 mb-3">
    <h5 class="fw-bold">Appointment</h5>

    <p class="m-0"><b>Doctor:</b> {{ data.doctor }}</p>
    <p class="m-0"><b>Patient:</b> {{ data.patient }}</p>
    <p class="m-0"><b>Date:</b> {{ data.date }}</p>
    <p class="m-0"><b>Time:</b> {{ data.time }}</p>
    <p class="m-0"><b>Status:</b> 
      <span :class="badgeClass">{{ data.status }}</span>
    </p>

    <div v-if="showAction" class="mt-2">
      <button class="btn btn-success btn-sm" @click="$emit('update', data.appointment_id)">
        Mark Completed
      </button>
    </div>
  </div>
</template>

<script>
export default {
  props: ["data", "showAction"],

  computed: {
    badgeClass() {
      if (this.data.status === "Completed") return "badge bg-success";
      if (this.data.status === "Cancelled") return "badge bg-danger";
      return "badge bg-warning text-dark";
    },
  },
};
</script>