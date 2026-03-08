<template>
  <Navbar />

  <div class="container mt-4">
    <h2 class="mb-3">Export Treatment History</h2>

    <button class="btn btn-primary" @click="startExport">
      Export CSV
    </button>

    <div v-if="downloadReady" class="mt-3">
      <a :href="downloadLink" class="btn btn-success">
        Download CSV
      </a>
    </div>
  </div>
</template>

<script>
import Navbar from "../components/Navbar.vue";
import api from "../api.js";

export default {
  components: { Navbar },

  data() {
    return {
      downloadReady: false,
      downloadLink: "",
    };
  },

  methods: {
    async startExport() {
      const res = await api.get("/patient/export");
      alert("Export started... Please wait 5–10 seconds.");

      setTimeout(() => {
        this.downloadReady = true;
        this.downloadLink = "http://127.0.0.1:5000/patient/export/download";
      }, 7000);
    },
  },
};
</script>