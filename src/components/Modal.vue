<template>
  <div class="modal fade show d-block" tabindex="-1" v-if="visible">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">

        <div class="modal-header">
          <h5 class="modal-title">{{ title }}</h5>
          <button class="btn-close" @click="$emit('close')"></button>
        </div>

        <div class="modal-body">
          <slot></slot>
        </div>

        <div class="modal-footer">
          <slot name="footer"></slot>
        </div>

      </div>
    </div>
  </div>

  <div v-if="visible" class="modal-backdrop fade show"></div>
</template>

<script>
export default {
  props: ["visible", "title"],
};
</script>