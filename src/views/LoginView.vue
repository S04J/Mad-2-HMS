<template>
  <div class="container mt-5" style="max-width: 450px">
    <Navbar />

    <div class="card shadow p-4">
      <h3 class="text-center mb-3">Login</h3>

      <div class="mb-3">
        <label class="form-label">Username</label>
        <input v-model="username" type="text" class="form-control" />
      </div>

      <div class="mb-3">
        <label class="form-label">Password</label>
        <input v-model="password" type="password" class="form-control" />
      </div>

      <button @click="login" class="btn btn-primary w-100">Login</button>

      <p class="text-center mt-2">
        New user? <a href="#/register">Register</a>
      </p>
    </div>
  </div>
</template>

<script>
import api from "../api.js";
import store from "../store.js";
import Navbar from "../components/Navbar.vue";

export default {
  components: { Navbar },

  data() {
    return {
      username: "",
      password: "",
    };
  },

  methods: {
    async login() {
      try {
        const res = await api.post("/auth/login", {
          username: this.username,
          password: this.password,
        });

        store.setAuth(res.data.token, res.data.role, res.data.user_id);

        if (res.data.role === "admin") this.$router.push("/admin");
        if (res.data.role === "doctor") this.$router.push("/doctor");
        if (res.data.role === "patient") this.$router.push("/patient");
      } catch (e) {
        alert("Login Failed");
      }
    },
  },
};
</script>