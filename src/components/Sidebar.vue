<template>
  <div class="sidebar">
    <h4 class="fw-bold mb-3">{{ role.toUpperCase() }}</h4>

    <div v-for="item in links" :key="item.path">
      <a :href="'#' + item.path">{{ item.label }}</a>
    </div>
  </div>
</template>

<script>
export default {
  props: ["role"],

  computed: {
    links() {
      if (this.role === "admin")
        return [
          { label: "Dashboard", path: "/admin" },
          { label: "Manage Doctors", path: "/admin/doctors/manage" },
          { label: "Appointments", path: "/admin/appointments" },
        ];

      if (this.role === "doctor")
        return [
          { label: "Dashboard", path: "/doctor" },
          { label: "Availability", path: "/doctor/availability" },
        ];

      return [
        { label: "Dashboard", path: "/patient" },
        { label: "History", path: "/patient/history" },
        { label: "Profile", path: "/patient/profile" },
        { label: "Export Data", path: "/patient/export" },
      ];
    },
  },
};
</script>