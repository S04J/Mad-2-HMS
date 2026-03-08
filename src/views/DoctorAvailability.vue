<template>
  <Navbar />

  <div class="container mt-4">
    <h2 class="mb-3">My Availability</h2>

    <div class="card p-3 shadow mb-4">
      <h5>Add New Availability</h5>

      <div class="row g-2">
        <div class="col-md-4">
          <input v-model="date" type="date" class="form-control" />
        </div>
        <div class="col-md-4">
          <input v-model="time" type="text" placeholder="10:00 AM" class="form-control" />
        </div>
        <div class="col-md-4">
          <button class="btn btn-primary w-100" @click="addAvailability">
            Add Slot
          </button>
        </div>
      </div>
    </div>

    <h4 class="mb-3">Your Slots</h4>

    <div v-if="loading">
      <LoadingSpinner />
    </div>

    <div class="row" v-else>
      <div class="col-md-4" v-for="s in slots" :key="s.date + s.time">
        <AvailabilityCard :slot="s" />
      </div>
    </div>

  </div>
</template>

<script>
import Navbar from "../components/Navbar.vue";
import LoadingSpinner from "../components/LoadingSpinner.vue";
import AvailabilityCard from "../components/AvailabilityCard.vue";
import api from "../api.js";

export default {
  components: { Navbar, LoadingSpinner, AvailabilityCard },

  data() {
    return {
      date: "",
      time: "",
      slots: [],
      loading: true,
    };
  },

  async mounted() {
    this.loadSlots();
  },

  methods: {
    async loadSlots() {
      this.loading = true;
      const res = await api.get("/doctor/availability");
      this.slots = res.data;
      this.loading = false;
    },

    async addAvailability() {
      if (!this.date || !this.time) return alert("Fill both fields");

      await api.post("/doctor/availability", {
        date: this.date,
        time_slot: this.time,
      });

      alert("Slot added!");
      this.loadSlots();
    },
  },
};
</script>