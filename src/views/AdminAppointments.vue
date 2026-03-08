<template>
  <Navbar />

  <div class="dashboard-container">
    <Sidebar role="admin" />

    <transition name="fade">
      <div class="container p-4">
        <h2 class="mb-4">All Appointments</h2>

        <div v-if="loading">
          <LoadingSpinner />
        </div>

        <table class="table table-bordered" v-else>
          <thead>
            <tr>
              <th>Doctor</th>
              <th>Patient</th>
              <th>Date</th>
              <th>Time</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="a in appointments" :key="a.appointment_id">
              <td>{{ a.doctor }}</td>
              <td>{{ a.patient }}</td>
              <td>{{ a.date }}</td>
              <td>{{ a.time }}</td>
              <td>{{ a.status }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </transition>
  </div>
</template>

<script>
import Navbar from "../components/Navbar.vue";
import Sidebar from "../components/Sidebar.vue";
import LoadingSpinner from "../components/LoadingSpinner.vue";
import api from "../api.js";

export default {
  components: { Navbar, Sidebar, LoadingSpinner },

  data() {
    return {
      appointments: [],
      loading: true,
    };
  },

  async mounted() {
    try {
      const res = await api.get("/admin/appointments");
      this.appointments = res.data;
    } catch {
      alert("Unable to load appointments");
    }
    this.loading = false;
  },
};
</script>