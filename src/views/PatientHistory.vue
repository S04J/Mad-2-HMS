<template>
  <Navbar />

  <div class="dashboard-container">
    <Sidebar role="patient" />

    <transition name="fade">
      <div class="container p-4">
        <h2 class="mb-4">Appointment History</h2>

        <div v-if="loading">
          <LoadingSpinner />
        </div>

        <div v-else>
          <AppointmentCard
            v-for="a in history"
            :key="a.date + a.time"
            :data="{
              doctor: a.doctor,
              patient: 'You',
              date: a.date,
              time: a.time,
              status: a.status,
              appointment_id: a.id
            }"
            :showAction="false"
          />
        </div>
      </div>
    </transition>
  </div>
</template>

<script>
import Navbar from "../components/Navbar.vue";
import Sidebar from "../components/Sidebar.vue";
import AppointmentCard from "../components/AppointmentCard.vue";
import LoadingSpinner from "../components/LoadingSpinner.vue";
import api from "../api.js";

export default {
  components: { Navbar, Sidebar, AppointmentCard, LoadingSpinner },

  data() {
    return {
      history: [],
      loading: true,
    };
  },

  async mounted() {
    try {
      const res = await api.get("/patient/history");
      this.history = res.data;
    } catch {
      alert("Unable to load history");
    }
    this.loading = false;
  },
};
</script>