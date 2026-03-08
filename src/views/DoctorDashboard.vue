<template>
  <Navbar />

  <div class="dashboard-container">
    <Sidebar role="doctor" />

    <transition name="fade">
      <div class="container p-4">
        <h2 class="mb-4">Doctor Dashboard</h2>

        <div class="d-flex justify-content-between align-items-center mb-3">
          <h4>Today's Appointments</h4>
          <button class="btn btn-outline-secondary btn-sm" @click="loadAppointments">
            Refresh
          </button>
        </div>

        <div v-if="loading">
          <LoadingSpinner />
        </div>

        <div v-else>
          <AppointmentCard
            v-for="a in appointments"
            :key="a.appointment_id"
            :data="a"
            :showAction="a.status !== 'Completed'"
            @update="addTreatment"
          />
        </div>
      </div>
    </transition>
  </div>
</template>

<script>
import api from "../api.js";
import Navbar from "../components/Navbar.vue";
import Sidebar from "../components/Sidebar.vue";
import AppointmentCard from "../components/AppointmentCard.vue";
import LoadingSpinner from "../components/LoadingSpinner.vue";
import { toast } from "../toast.js";

export default {
  components: { Navbar, Sidebar, AppointmentCard, LoadingSpinner },

  data() {
    return {
      appointments: [],
      loading: true,
    };
  },

  async mounted() {
    this.loadAppointments();
  },

  methods: {
    async loadAppointments() {
      this.loading = true;
      try {
        const res = await api.get("/doctor/appointments");
        this.appointments = res.data;
      } catch {
        toast.notify("Failed to load appointments", "error");
      }
      this.loading = false;
    },

    async addTreatment(appointment_id) {
      const diagnosis = prompt("Enter Diagnosis:");
      if (!diagnosis) return;

      const prescription = prompt("Enter Prescription:");
      if (!prescription) return;

      const notes = prompt("Enter Notes (optional):");

      try {
        await api.post("/doctor/treatment", {
          appointment_id,
          diagnosis,
          prescription,
          notes,
        });

        toast.notify("Treatment saved!");
        this.loadAppointments();
      } catch {
        toast.notify("Failed to save treatment", "error");
      }
    },
  },
};
</script>