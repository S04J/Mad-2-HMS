const store = {
  state: Vue.reactive({
    token:   localStorage.getItem("hms_token") || null,
    role:    localStorage.getItem("hms_role")  || null,
    user_id: localStorage.getItem("hms_uid")   || null,
    username:localStorage.getItem("hms_user")  || null,
  }),
  setAuth(token, role, user_id, username) {
    this.state.token   = token;
    this.state.role    = role;
    this.state.user_id = user_id;
    this.state.username= username;
    localStorage.setItem("hms_token", token);
    localStorage.setItem("hms_role",  role);
    localStorage.setItem("hms_uid",   user_id);
    localStorage.setItem("hms_user",  username||"");
  },
  logout() {
    this.state.token = this.state.role = this.state.user_id = this.state.username = null;
    ["hms_token","hms_role","hms_uid","hms_user"].forEach(k=>localStorage.removeItem(k));
  },
  install(app) { app.config.globalProperties.$store = this; }
};
export default store;