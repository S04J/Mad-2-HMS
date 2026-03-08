<template>
  <div
    v-if="toast.show"
    class="toast-container position-fixed top-0 end-0 p-3"
    style="z-index: 1055"
  >
    <div
      class="toast align-items-center text-white"
      :class="toastClass"
      role="alert"
    >
      <div class="d-flex">
        <div class="toast-body">{{ toast.message }}</div>
      </div>
    </div>
  </div>
</template>

<script>
import { toast } from "../toast.js";

export default {
  computed: {
    toast() {
      return toast;
    },
    toastClass() {
      return {
        "bg-success": this.toast.type === "success",
        "bg-danger": this.toast.type === "error",
        "bg-warning": this.toast.type === "warning",
      };
    },
  },
};
</script>