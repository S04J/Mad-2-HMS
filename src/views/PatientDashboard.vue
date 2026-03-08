<template>
  <Navbar />

  <div class="dashboard-container">
    <Sidebar role="patient" />

    <transition name="fade">
      <div class="container p-4">
        <h2 class="mb-4">Patient Dashboard</h2>

        <div class="d-flex justify-content-between align-items-center mb-3">
          <h4>Available Doctors</h4>
          <button class="btn btn-outline-secondary btn-sm" @click="refreshDoctors">
            Refresh
          </button>
        </div>

        <div v-if="loading">
          <LoadingSpinner />
        </div>

        <div class="row" v-else>
          <div class="col-md-4" v-for="d in doctors" :key="d.id">
            <DoctorCard :doctor="d" :allowBooking="true" @book="book" />
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script>
import api from "../api.js";
import Navbar from "../components/Navbar.vue";
import Sidebar from "../components/Sidebar.vue";
import DoctorCard from "../components/DoctorCard.vue";
import LoadingSpinner from "../components/LoadingSpinner.vue";
import { toast } from "../toast.js";

export default {
  components: { Navbar, Sidebar, DoctorCard, LoadingSpinner },

  data() {
    return {
      doctors: [],
      loading: true,
    };
  },

  async mounted() {
    await this.loadDoctors();
  },

  methods: {
    async loadDoctors() {
      this.loading = true;
      try {
        const res = await api.get("/patient/doctors/all");
        this.doctors = res.data;
      } catch {
        toast.notify("Failed to load doctors", "error");
      }
      this.loading = false;
    },

    refreshDoctors() {
      this.loadDoctors();
    },

    async book(doctor_id) {
      const date = prompt("Enter Date (YYYY-MM-DD):");
      if (!date) return;

      const time = prompt("Enter Time (e.g., 10:00 AM):");
      if (!time) return;

      try {
        await api.post("/patient/appointment", { doctor_id, date, time });
        toast.notify("Appointment booked successfully!");
      } catch (err) {
        toast.notify(err.response?.data?.error || "Booking failed", "error");
      }
    },
  },
};
</script>