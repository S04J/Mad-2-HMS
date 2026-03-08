<template>
  <div class="container mt-5" style="max-width: 450px">
    <Navbar />

    <div class="card shadow p-4">
      <h3 class="text-center mb-3">Patient Registration</h3>

      <div class="mb-3">
        <label class="form-label">Username</label>
        <input v-model="username" class="form-control" />
      </div>

      <div class="mb-3">
        <label class="form-label">Email</label>
        <input v-model="email" class="form-control" />
      </div>

      <div class="mb-3">
        <label class="form-label">Password</label>
        <input v-model="password" type="password" class="form-control" />
      </div>

      <button @click="register" class="btn btn-success w-100">
        Create Account
      </button>

      <p class="text-center mt-2">
        Already registered? <a href="#/login">Login</a>
      </p>
    </div>
  </div>
</template>

<script>
import api from "../api.js";
import Navbar from "../components/Navbar.vue";

export default {
  components: { Navbar },

  data() {
    return {
      username: "",
      email: "",
      password: "",
    };
  },

  methods: {
    async register() {
      try {
        await api.post("/auth/register", {
          username: this.username,
          email: this.email,
          password: this.password,
        });
        alert("Registration Successful!");
        this.$router.push("/login");
      } catch (e) {
        alert("Registration Failed");
      }
    },
  },
};
</script>