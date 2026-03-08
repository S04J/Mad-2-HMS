<template>
  <Navbar />

  <div class="dashboard-container">
    <Sidebar role="admin" />

    <transition name="fade">
      <div class="container p-4">
        <h2 class="mb-4">Admin Dashboard</h2>

        <div class="row mt-4">
          <div class="col-md-4" v-for="item in statsList" :key="item.label">
            <div class="card shadow p-3 text-center">
              <h3>{{ item.value }}</h3>
              <p>{{ item.label }}</p>
            </div>
          </div>
        </div>

        <h4 class="mt-5">Doctors List</h4>

        <div class="card p-3 shadow">
          <table class="table table-bordered">
            <thead>
              <tr>
                <th>Doctor</th>
                <th>Specialization</th>
                <th>Experience</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="d in doctors" :key="d.doctor_id">
                <td>{{ d.name }}</td>
                <td>{{ d.specialization }}</td>
                <td>{{ d.experience }} yrs</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </transition>
  </div>
</template>

<script>
import Navbar from "../components/Navbar.vue";
import Sidebar from "../components/Sidebar.vue";
import api from "../api.js";

export default {
  components: { Navbar, Sidebar },

  data() {
    return {
      stats: {},
      doctors: [],
    };
  },

  computed: {
    statsList() {
      return [
        { label: "Doctors", value: this.stats.total_doctors || 0 },
        { label: "Patients", value: this.stats.total_patients || 0 },
        { label: "Appointments", value: this.stats.total_appointments || 0 },
      ];
    },
  },

  async mounted() {
    const s = await api.get("/admin/stats");
    this.stats = s.data;

    const d = await api.get("/admin/doctors");
    this.doctors = d.data;
  },
};
</script>