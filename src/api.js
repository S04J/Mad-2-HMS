import store from "./store.js";

const api = axios.create({
    baseURL: "http://127.0.0.1:5000",
});


api.interceptors.request.use((config) => {
    const token = store.state.token;
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export default api;