<template>
  <Navbar />

  <div class="dashboard-container">
    <Sidebar role="admin" />

    <transition name="fade">
      <div class="container p-4">
        <h2 class="mb-4">Manage Doctors</h2>

        <div class="row">
          <div class="col-md-4" v-for="d in doctors" :key="d.doctor_id">
            <div class="card shadow p-3 mb-3">
              <h5>{{ d.name }}</h5>
              <p>Specialization: {{ d.specialization }}</p>
              <p>Experience: {{ d.experience }} yrs</p>

              <button class="btn btn-danger btn-sm" @click="remove(d.doctor_id)">
                Remove Doctor
              </button>
            </div>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script>
import Navbar from "../components/Navbar.vue";
import Sidebar from "../components/Sidebar.vue";
import api from "../api.js";
import { toast } from "../toast.js";

export default {
  components: { Navbar, Sidebar },

  data() {
    return {
      doctors: [],
    };
  },

  async mounted() {
    const res = await api.get("/admin/doctors");
    this.doctors = res.data;
  },

  methods: {
    async remove(id) {
      if (!confirm("Are you sure?")) return;

      await api.delete(`/admin/doctor/${id}`);
      toast.notify("Doctor removed successfully!");

      this.$router.go();
    },
  },
};
</script>