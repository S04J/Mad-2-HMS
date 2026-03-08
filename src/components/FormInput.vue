<template>
  <div class="mb-3">
    <label class="form-label">{{ label }}</label>
    <input :type="type"
           class="form-control"
           v-model="model"
           :placeholder="placeholder" />
  </div>
</template>

<script>
export default {
  props: ["label", "type", "placeholder", "modelValue"],
  emits: ["update:modelValue"],
  computed: {
    model: {
      get() { return this.modelValue; },
      set(val) { this.$emit("update:modelValue", val); }
    }
  }
};
</script>