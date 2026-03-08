import router from "./router.js";
import store from "./store.js";
import { toast } from "./toast.js";

axios.interceptors.request.use(cfg => {
  if (store.state.token) cfg.headers.Authorization = `Bearer ${store.state.token}`;
  return cfg;
});

axios.interceptors.response.use(r => r, err => {
  if ([401,422].includes(err.response?.status)) { store.logout(); router.push("/login"); }
  return Promise.reject(err);
});

const ToastStack = {
  computed: { toasts() { return toast.list; } },
  template:`<div class="toast-stack">
    <div v-for="t in toasts" :key="t.id" class="toast-item" :class="'toast-'+t.type">{{t.msg}}</div>
  </div>`
};

const app = Vue.createApp({
  components:{ ToastStack },
  template:`<ToastStack/><router-view/>`
});
app.use(router);
app.use(store);
app.mount("#app");