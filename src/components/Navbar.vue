<template>
  <nav class="navbar navbar-dark bg-primary navbar-expand px-3">
    <a class="navbar-brand fw-bold text-white">HMS</a>

    <div class="ms-auto">
      <span v-if="isLogged" class="text-white me-3">
        {{ role.toUpperCase() }}
      </span>

      <button
        v-if="isLogged"
        class="btn btn-light btn-sm"
        @click="logout"
      >
        Logout
      </button>
    </div>
  </nav>
</template>

<script>
import store from "../store.js";

export default {
  computed: {
    isLogged() {
      return store.state.token !== null;
    },
    role() {
      return store.state.role;
    },
  },

  methods: {
    logout() {
      store.logout();
      this.$router.push("/login");
    },
  },
};
</script>