<template>
  <Navbar />

  <div class="container mt-4">
    <h2 class="mb-4">My Profile</h2>

    <ProfileCard :title="'Patient Profile'" :infoList="infoList">
      <button class="btn btn-primary btn-sm mt-3" @click="editProfile">
        Edit Profile
      </button>
    </ProfileCard>
  </div>
</template>

<script>
import Navbar from "../components/Navbar.vue";
import ProfileCard from "../components/ProfileCard.vue";
import api from "../api.js";
import store from "../store.js";

export default {
  components: { Navbar, ProfileCard },

  data() {
    return {
      infoList: [],
    };
  },

  async mounted() {
    const res = await api.get(`/patient/info`);
    const p = res.data;

    this.infoList = [
      { label: "Username", value: p.username },
      { label: "Email", value: p.email },
      { label: "Gender", value: p.gender },
      { label: "Age", value: p.age },
      { label: "Address", value: p.address },
    ];
  },

  methods: {
    async editProfile() {
      const address = prompt("Enter new address:");
      if (!address) return;

      const res = await api.post("/patient/update", { address });
      alert("Profile updated!");
      this.$router.go();
    },
  },
};
</script>