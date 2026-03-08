export const toast = Vue.reactive({ list: [] });
toast.notify = function(msg, type="success") {
  const id = Date.now() + Math.random();
  this.list.push({ id, msg, type });
  setTimeout(() => { const i = this.list.findIndex(t=>t.id===id); if(i>-1) this.list.splice(i,1); }, 3000);
};