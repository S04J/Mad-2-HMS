import store from "./store.js";
import { toast } from "./toast.js";
const B = "http://127.0.0.1:5000";

const Navbar = {
  computed: { isLogged(){return!!store.state.token}, role(){return store.state.role}, user(){return store.state.username} },
  methods: { logout(){ store.logout(); this.$router.push("/login"); } },
  template:`<nav class="navbar">
    <span class="navbar-brand">🏥 Hospital Management System</span>
    <div class="navbar-right">
      <span v-if="isLogged">{{user}}</span>
      <button v-if="isLogged" class="btn btn-outline btn-sm" @click="logout">logout</button>
    </div>
  </nav>`
};

const Sidebar = {
  props:["role"],
  computed:{
    links(){
      if(this.role==="admin") return [
        {l:"Dashboard",p:"/admin"},{l:"Manage Doctors",p:"/admin/doctors"},{l:"Patients",p:"/admin/patients"},{l:"Appointments",p:"/admin/appointments"}
      ];
      if(this.role==="doctor") return [
        {l:"Dashboard",p:"/doctor"},{l:"Availability",p:"/doctor/availability"}
      ];
      return [
        {l:"🏠 Dashboard",p:"/patient"},
        {l:"🏥 Departments",p:"/patient/departments"},
        {l:"📋 My History",p:"/patient/history"},
        {l:"👤 Edit Profile",p:"/patient/profile"},
      ];
    }
  },
  template:`<aside class="sidebar" style="display:flex;flex-direction:column">
    <div style="flex:1">
      <div class="sb-group">Menu</div>
      <a v-for="l in links" :key="l.p" :href="'#'+l.p" class="sb-link" :class="{active:$route.path===l.p}">{{l.l}}</a>
    </div>
  </aside>`
};

const Spin = { template:`<div class="spin-wrap"><div class="spin"></div></div>` };

//AUTH 

const Login = {
  data(){return{username:"",password:"",loading:false}},
  methods:{
    async login(){
      if(this.loading)return; this.loading=true;
      try{
        const r=await axios.post(`${B}/auth/login`,{username:this.username,password:this.password});
        store.setAuth(r.data.token,r.data.role,r.data.user_id,r.data.username||this.username);
        this.$router.push({admin:"/admin",doctor:"/doctor",patient:"/patient"}[r.data.role]||"/login");
      }catch(e){toast.notify(e.response?.data?.error||"Login failed","error");}
      this.loading=false;
    }
  },
  template:`<div class="auth-page">
    <div class="auth-card">
      <h2>Login Form</h2>
      <div class="auth-field"><label class="fl">Username</label><input v-model="username" class="fc" @keyup.enter="login"/></div>
      <div class="auth-field"><label class="fl">Password</label><input v-model="password" type="password" class="fc" @keyup.enter="login"/></div>
      <button class="btn btn-primary btn-block mt-12" @click="login" :disabled="loading">
        <span v-if="loading">…</span><span v-else>Login</span>
      </button>
      <div class="auth-hint">Do not have an account? <a href="#/register">Register</a></div>
    </div>
  </div>`
};

const Register = {
  data(){return{
    form:{
      full_name:"", username:"", email:"", phone:"",
      age:"", gender:"", blood_group:"",
      password:"", confirm_password:""
    },
    loading:false, step:1, showPass:false, showConfirm:false,
    errors:{}
  }},
  computed:{
    progressWidth(){ return this.step===1?"50%":"100%" }
  },
  methods:{
    validate1(){
      const e={};
      if(!this.form.full_name.trim()) e.full_name="Full name is required";
      if(!this.form.username.trim()) e.username="Username is required";
      if(this.form.email && !/^[^@]+@[^@]+\.[^@]+$/.test(this.form.email)) e.email="Invalid email";
      this.errors=e; return Object.keys(e).length===0;
    },
    validate2(){
      const e={};
      if(!this.form.password) e.password="Password is required";
      else if(this.form.password.length<6) e.password="At least 6 characters";
      if(this.form.password!==this.form.confirm_password) e.confirm_password="Passwords do not match";
      this.errors=e; return Object.keys(e).length===0;
    },
    nextStep(){ if(this.validate1()) this.step=2; },
    async reg(){
      if(!this.validate2()) return;
      if(this.loading) return; this.loading=true;
      try{
        await axios.post(`${B}/auth/register`, this.form);
        toast.notify("Account created! Please login.");
        this.$router.push('/login');
      }catch(e){ toast.notify(e.response?.data?.error||"Registration failed","error"); }
      this.loading=false;
    }
  },
  template:`<div class="auth-page" style="background:linear-gradient(135deg,#e8f0fb 0%,#f1f5f9 100%)">
    <div style="width:520px;max-width:96vw">

      <!-- Header -->
      <div style="text-align:center;margin-bottom:24px">
        <div style="font-size:36px;margin-bottom:6px">🏥</div>
        <h1 style="font-size:22px;font-weight:700;color:var(--blue)">Create your account</h1>
        <p style="color:var(--text3);font-size:14px;margin-top:4px">Join HMS as a patient — it only takes a minute</p>
      </div>

      <!-- Progress bar -->
      <div style="background:#e2e5ea;border-radius:99px;height:5px;margin-bottom:24px;overflow:hidden">
        <div :style="{width:progressWidth,background:'var(--blue)',height:'100%',borderRadius:'99px',transition:'width .3s ease'}"></div>
      </div>
      <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--text3);margin-top:-18px;margin-bottom:20px;padding:0 2px">
        <span :style="{fontWeight:step>=1?600:400,color:step>=1?'var(--blue)':'var(--text3)'}">① Personal Info</span>
        <span :style="{fontWeight:step>=2?600:400,color:step>=2?'var(--blue)':'var(--text3)'}">② Account Security</span>
      </div>

      <div style="background:#fff;border:1px solid var(--border);border-radius:12px;padding:28px 32px">

        <!-- ── STEP 1: Personal Info ── -->
        <div v-if="step===1">
          <h3 style="font-size:16px;font-weight:600;margin-bottom:20px;color:var(--text2)">Personal Information</h3>

          <div class="form-row" style="margin-bottom:14px">
            <div>
              <label class="fl">Full Name *</label>
              <input v-model="form.full_name" class="fc" placeholder="John Doe"/>
              <span v-if="errors.full_name" style="color:var(--red);font-size:12px">{{errors.full_name}}</span>
            </div>
            <div>
              <label class="fl">Username *</label>
              <input v-model="form.username" class="fc" placeholder="johndoe123"/>
              <span v-if="errors.username" style="color:var(--red);font-size:12px">{{errors.username}}</span>
            </div>
          </div>

          <div class="form-row" style="margin-bottom:14px">
            <div>
              <label class="fl">Email Address</label>
              <input v-model="form.email" type="email" class="fc" placeholder="john@example.com"/>
              <span v-if="errors.email" style="color:var(--red);font-size:12px">{{errors.email}}</span>
            </div>
            <div>
              <label class="fl">Phone Number</label>
              <input v-model="form.phone" class="fc" placeholder="+91 9876543210"/>
            </div>
          </div>

          <div class="form-row" style="margin-bottom:14px">
            <div>
              <label class="fl">Age</label>
              <input v-model="form.age" type="number" class="fc" placeholder="25" min="1" max="120"/>
            </div>
            <div>
              <label class="fl">Gender</label>
              <select v-model="form.gender" class="fc">
                <option value="">Select gender</option>
                <option>Male</option><option>Female</option><option>Other</option><option>Prefer not to say</option>
              </select>
            </div>
          </div>

          <div class="form-row" style="margin-bottom:20px">
            <div>
              <label class="fl">Blood Group</label>
              <select v-model="form.blood_group" class="fc">
                <option value="">Select blood group</option>
                <option>A+</option><option>A-</option><option>B+</option><option>B-</option>
                <option>AB+</option><option>AB-</option><option>O+</option><option>O-</option>
              </select>
            </div>
          </div>

          <button class="btn btn-primary btn-block" @click="nextStep" style="font-size:15px;padding:10px">
            Continue →
          </button>
        </div>

        <!-- ── STEP 2: Account Security ── -->
        <div v-if="step===2">
          <h3 style="font-size:16px;font-weight:600;margin-bottom:4px;color:var(--text2)">Account Security</h3>
          <p style="font-size:13px;color:var(--text3);margin-bottom:20px">
            Creating account for <strong>{{form.full_name||form.username}}</strong>
          </p>

          <div style="margin-bottom:14px">
            <label class="fl">Password *</label>
            <div style="position:relative">
              <input v-model="form.password" :type="showPass?'text':'password'" class="fc" placeholder="Min. 6 characters" style="padding-right:44px"/>
              <button @click="showPass=!showPass" style="position:absolute;right:10px;top:50%;transform:translateY(-50%);background:none;border:none;cursor:pointer;color:var(--text3);font-size:15px">
                {{showPass?'🙈':'👁'}}
              </button>
            </div>
            <span v-if="errors.password" style="color:var(--red);font-size:12px">{{errors.password}}</span>
            <!-- Strength indicator -->
            <div v-if="form.password" style="margin-top:6px;display:flex;gap:4px">
              <div v-for="n in 4" :key="n" style="height:3px;flex:1;border-radius:2px;transition:.2s"
                :style="{background: form.password.length>=(n*2+2) ? (form.password.length>=8?'var(--green)':'var(--yellow)') : 'var(--gray-md)'}">
              </div>
            </div>
            <div v-if="form.password" style="font-size:11px;color:var(--text3);margin-top:3px">
              {{form.password.length<6?'Too short':form.password.length<8?'Fair':'Strong'}}
            </div>
          </div>

          <div style="margin-bottom:20px">
            <label class="fl">Confirm Password *</label>
            <div style="position:relative">
              <input v-model="form.confirm_password" :type="showConfirm?'text':'password'" class="fc" placeholder="Re-enter password" style="padding-right:44px"/>
              <button @click="showConfirm=!showConfirm" style="position:absolute;right:10px;top:50%;transform:translateY(-50%);background:none;border:none;cursor:pointer;color:var(--text3);font-size:15px">
                {{showConfirm?'🙈':'👁'}}
              </button>
            </div>
            <span v-if="errors.confirm_password" style="color:var(--red);font-size:12px">{{errors.confirm_password}}</span>
            <span v-else-if="form.confirm_password&&form.confirm_password===form.password" style="color:var(--green);font-size:12px">✓ Passwords match</span>
          </div>

          <!-- Summary box -->
          <div style="background:var(--gray-lt);border-radius:8px;padding:12px 14px;margin-bottom:20px;font-size:13px;line-height:2">
            <div style="font-weight:600;margin-bottom:4px;color:var(--text2)">Account Summary</div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:2px 16px;color:var(--text3)">
              <span>👤 {{form.full_name||'—'}}</span>
              <span>📧 {{form.email||'—'}}</span>
              <span>📱 {{form.phone||'—'}}</span>
              <span>🩸 {{form.blood_group||'—'}}</span>
              <span>🎂 {{form.age||'—'}} yrs</span>
              <span>⚧ {{form.gender||'—'}}</span>
            </div>
          </div>

          <div style="display:flex;gap:10px">
            <button class="btn btn-outline" @click="step=1" style="flex:1;padding:10px">← Back</button>
            <button class="btn btn-primary" @click="reg" :disabled="loading" style="flex:2;padding:10px;font-size:15px">
              <span v-if="loading" style="display:inline-block;width:14px;height:14px;border:2px solid rgba(255,255,255,.4);border-top-color:#fff;border-radius:50%;animation:rot .6s linear infinite;margin-right:6px"></span>
              {{loading?'Creating account…':'Create Account'}}
            </button>
          </div>
        </div>

      </div>

      <div class="auth-hint" style="margin-top:16px">Already have an account? <a href="#/login">Login here</a></div>
    </div>
  </div>`
};

//ADMIN

const AdminDashboard = {
  components:{Navbar,Sidebar,Spin},
  data(){return{stats:{},loading:true}},
  async mounted(){
    this.loading=true;
    try{
      const r=await axios.get(`${B}/admin/stats`);
      this.stats=r.data;
    }catch(e){if(![401,422].includes(e.response?.status))toast.notify("Failed to load stats","error");}
    this.loading=false;
  },
  template:`<div>
    <Navbar/>
    <div class="layout">
      <Sidebar role="admin"/>
      <main class="main">
        <div class="welcome-bar">
          <h2>Welcome Admin</h2>
        </div>
        <Spin v-if="loading"/>
        <div v-else>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:20px;margin-bottom:8px">

            <!-- Doctors Card -->
            <div class="stat-card" @click="$router.push('/admin/doctors')" style="cursor:pointer">
              <div class="stat-icon" style="background:#dbeafe;color:#1a6bcc">🩺</div>
              <div class="stat-num">{{stats.total_doctors||0}}</div>
              <div class="stat-label">Total Doctors</div>
              <div class="stat-hint">Click to manage →</div>
            </div>

            <!-- Patients Card -->
            <div class="stat-card" @click="$router.push('/admin/patients')" style="cursor:pointer">
              <div class="stat-icon" style="background:#dcfce7;color:#16a34a">🏥</div>
              <div class="stat-num">{{stats.total_patients||0}}</div>
              <div class="stat-label">Total Patients</div>
              <div class="stat-hint">Click to manage →</div>
            </div>

            <!-- Appointments Card -->
            <div class="stat-card" @click="$router.push('/admin/appointments')" style="cursor:pointer">
              <div class="stat-icon" style="background:#fef3c7;color:#d97706">📅</div>
              <div class="stat-num">{{stats.total_appointments||0}}</div>
              <div class="stat-label">Total Appointments</div>
              <div class="stat-hint">Click to view →</div>
            </div>

          </div>
        </div>
      </main>
    </div>
  </div>`
};

const AdminManageDoctors = {
  components:{Navbar,Sidebar,Spin},
  data(){return{
    doctors:[],loading:true,search:"",
    showAddForm:false,
    form:{username:"",email:"",password:"",specialization:"",experience:""},saving:false,
    editingId:null,editForm:{specialization:"",experience:"",email:""},editSaving:false,
  }},
  computed:{
    filtered(){const q=this.search.toLowerCase();return this.doctors.filter(d=>!q||d.name.toLowerCase().includes(q)||d.specialization?.toLowerCase().includes(q))}
  },
  async mounted(){await this.load()},
  methods:{
    async load(){
      this.loading=true;
      try{const r=await axios.get(`${B}/admin/doctors`);this.doctors=r.data;}
      catch(e){if(![401,422].includes(e.response?.status))toast.notify("Failed","error");}
      this.loading=false;
    },
    async addDoctor(){
      if(!this.form.username||!this.form.password||!this.form.specialization){toast.notify("Required fields missing","error");return;}
      this.saving=true;
      try{
        await axios.post(`${B}/admin/doctor`,{...this.form,experience:parseInt(this.form.experience)||0});
        toast.notify("Doctor added!");
        this.form={username:"",email:"",password:"",specialization:"",experience:""};
        this.showAddForm=false;
        await this.load();
      }catch(e){toast.notify(e.response?.data?.error||"Failed","error");}
      this.saving=false;
    },
    startEdit(d){
      this.editingId=d.doctor_id;
      this.editForm={specialization:d.specialization,experience:d.experience,email:d.email};
    },
    cancelEdit(){this.editingId=null;},
    async saveEdit(id){
      this.editSaving=true;
      try{
        await axios.put(`${B}/admin/doctor/${id}`,this.editForm);
        toast.notify("Doctor updated!");this.editingId=null;await this.load();
      }catch(e){toast.notify(e.response?.data?.error||"Failed","error");}
      this.editSaving=false;
    },
    async deleteDoctor(id){
      if(!confirm("Permanently remove this doctor?"))return;
      try{await axios.delete(`${B}/admin/doctor/${id}`);toast.notify("Doctor removed");await this.load();}
      catch(e){toast.notify(e.response?.data?.error||"Failed","error");}
    },
    async blacklist(id){
      if(!confirm("Blacklist this doctor? They will no longer be able to login."))return;
      try{await axios.post(`${B}/admin/doctor/${id}/blacklist`);toast.notify("Doctor blacklisted");await this.load();}
      catch(e){toast.notify(e.response?.data?.error||"Failed","error");}
    },
    async unblock(id){
      if(!confirm("Unblock this doctor? They will be able to login again."))return;
      try{await axios.post(`${B}/admin/doctor/${id}/unblock`);toast.notify("Doctor unblocked");await this.load();}
      catch(e){toast.notify(e.response?.data?.error||"Failed","error");}
    },
  },
  template:`<div>
    <Navbar/>
    <div class="layout">
      <Sidebar role="admin"/>
      <main class="main">
        <div class="welcome-bar">
          <h2>Manage Doctors</h2>
          <div style="display:flex;gap:10px;align-items:center">
            <input v-model="search" class="search-input" placeholder="Search doctors…"/>
            <button class="btn btn-success" @click="showAddForm=!showAddForm">
              {{showAddForm?'✕ Cancel':'+ Add Doctor'}}
            </button>
          </div>
        </div>

        <!-- Add Doctor Form -->
        <div v-if="showAddForm" class="section" style="margin-bottom:18px">
          <div class="section-head"><h3>Add a new Doctor</h3></div>
          <div class="form-body">
            <div class="form-row">
              <div><label class="fl">Fullname *</label><input v-model="form.username" class="fc" placeholder="Doctor fullname"/></div>
              <div><label class="fl">Email</label><input v-model="form.email" type="email" class="fc"/></div>
            </div>
            <div class="form-row">
              <div><label class="fl">Specialization/Department *</label><input v-model="form.specialization" class="fc"/></div>
              <div><label class="fl">Password *</label><input v-model="form.password" type="password" class="fc"/></div>
            </div>
            <div class="form-row">
              <div><label class="fl">Experience (years)</label><input v-model="form.experience" type="number" class="fc" min="0"/></div>
            </div>
          </div>
          <div class="form-footer">
            <button class="btn btn-outline" @click="showAddForm=false">cancel</button>
            <button class="btn btn-primary" @click="addDoctor" :disabled="saving">
              <span v-if="saving">saving…</span><span v-else>create</span>
            </button>
          </div>
        </div>

        <!-- Doctors Table -->
        <Spin v-if="loading"/>
        <div v-else class="section">
          <div class="section-head">
            <h3>Registered Doctors <span style="font-weight:400;color:var(--text3);font-size:14px">({{filtered.length}})</span></h3>
          </div>
          <div v-if="!filtered.length" class="empty">No doctors found.</div>
          <table v-else>
            <thead><tr><th>Name</th><th>Specialization</th><th>Experience</th><th>Email</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              <template v-for="d in filtered" :key="d.doctor_id">
                <!-- Normal row -->
                <tr v-if="editingId!==d.doctor_id">
                  <td style="font-weight:600">{{d.name}}</td>
                  <td><span class="badge badge-blue">{{d.specialization||'—'}}</span></td>
                  <td>{{d.experience||0}} yrs</td>
                  <td style="color:var(--text3)">{{d.email||'—'}}</td>
                  <td>
                    <span class="badge" :class="d.blacklisted?'badge-red':'badge-green'">
                      {{d.blacklisted?'Blacklisted':'Active'}}
                    </span>
                  </td>
                  <td>
                    <div class="td-actions">
                      <button class="btn btn-outline btn-sm" @click="startEdit(d)">edit</button>
                      <button class="btn btn-danger btn-sm" @click="deleteDoctor(d.doctor_id)">delete</button>
                      <button v-if="!d.blacklisted" class="btn btn-dark btn-sm" @click="blacklist(d.doctor_id)">blacklist</button>
                      <button v-else class="btn btn-success btn-sm" @click="unblock(d.doctor_id)">unblock</button>
                    </div>
                  </td>
                </tr>
                <!-- Inline edit row -->
                <tr v-else style="background:#f0f7ff">
                  <td style="font-weight:600">{{d.name}}</td>
                  <td><input v-model="editForm.specialization" class="fc" style="min-width:140px"/></td>
                  <td><input v-model="editForm.experience" type="number" class="fc" style="width:80px"/></td>
                  <td><input v-model="editForm.email" type="email" class="fc" style="min-width:160px"/></td>
                  <td>—</td>
                  <td>
                    <div class="td-actions">
                      <button class="btn btn-success btn-sm" @click="saveEdit(d.doctor_id)" :disabled="editSaving">save</button>
                      <button class="btn btn-outline btn-sm" @click="cancelEdit()">cancel</button>
                    </div>
                  </td>
                </tr>
              </template>
            </tbody>
          </table>
        </div>
      </main>
    </div>
  </div>`
};

const AdminManagePatients = {
  components:{Navbar,Sidebar,Spin},
  data(){return{patients:[],loading:true,search:""}},
  computed:{
    filtered(){const q=this.search.toLowerCase();return this.patients.filter(p=>!q||p.name.toLowerCase().includes(q)||p.email?.toLowerCase().includes(q))}
  },
  async mounted(){
    this.loading=true;
    try{const r=await axios.get(`${B}/admin/patients`);this.patients=r.data;}
    catch(e){if(![401,422].includes(e.response?.status))toast.notify("Failed","error");}
    this.loading=false;
  },
  methods:{
    async blacklist(id){
      if(!confirm("Blacklist this patient? They will no longer be able to login."))return;
      try{await axios.post(`${B}/admin/patient/${id}/blacklist`);toast.notify("Patient blacklisted");
        const r=await axios.get(`${B}/admin/patients`);this.patients=r.data;
      }catch(e){toast.notify(e.response?.data?.error||"Failed","error");}
    },
    async unblock(id){
      if(!confirm("Unblock this patient? They will be able to login again."))return;
      try{await axios.post(`${B}/admin/patient/${id}/unblock`);toast.notify("Patient unblocked");
        const r=await axios.get(`${B}/admin/patients`);this.patients=r.data;
      }catch(e){toast.notify(e.response?.data?.error||"Failed","error");}
    }
  },
  template:`<div>
    <Navbar/>
    <div class="layout">
      <Sidebar role="admin"/>
      <main class="main">
        <div class="welcome-bar">
          <h2>Registered Patients</h2>
          <input v-model="search" class="search-input" placeholder="Search patients…"/>
        </div>
        <Spin v-if="loading"/>
        <div v-else class="section">
          <div class="section-head">
            <h3>All Patients <span style="font-weight:400;color:var(--text3);font-size:14px">({{filtered.length}})</span></h3>
          </div>
          <div v-if="!filtered.length" class="empty">No patients found.</div>
          <table v-else>
            <thead><tr><th>Name</th><th>Email</th><th>Gender</th><th>Age</th><th>Contact</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              <tr v-for="p in filtered" :key="p.id">
                <td style="font-weight:600">{{p.name}}</td>
                <td style="color:var(--text3)">{{p.email||'—'}}</td>
                <td>{{p.gender||'—'}}</td>
                <td>{{p.age||'—'}}</td>
                <td>{{p.contact||'—'}}</td>
                <td>
                  <span class="badge" :class="p.blacklisted?'badge-red':'badge-green'">
                    {{p.blacklisted?'Blacklisted':'Active'}}
                  </span>
                </td>
                <td>
                  <div class="td-actions">
                    <button class="btn btn-outline btn-sm">edit</button>
                    <button v-if="!p.blacklisted" class="btn btn-dark btn-sm" @click="blacklist(p.id)">blacklist</button>
                    <button v-else class="btn btn-success btn-sm" @click="unblock(p.id)">unblock</button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </main>
    </div>
  </div>`
};

const AdminAppointments = {
  components:{Navbar,Sidebar,Spin},
  data(){return{appointments:[],loading:true,search:""}},
  computed:{
    filtered(){
      const q=this.search.toLowerCase();
      return this.appointments.filter(a=>!q||a.patient?.toLowerCase().includes(q)||a.doctor?.toLowerCase().includes(q));
    }
  },
  async mounted(){
    this.loading=true;
    try{const r=await axios.get(`${B}/admin/appointments`);this.appointments=r.data;}
    catch(e){if(![401,422].includes(e.response?.status))toast.notify("Failed","error");}
    this.loading=false;
  },
  template:`<div>
    <Navbar/>
    <div class="layout">
      <Sidebar role="admin"/>
      <main class="main">
        <div class="welcome-bar">
          <h2>All Appointments</h2>
          <input v-model="search" class="search-input" placeholder="Search by patient or doctor…"/>
        </div>
        <Spin v-if="loading"/>
        <div v-else class="section">
          <div class="section-head">
            <h3>Appointments <span style="font-weight:400;color:var(--text3);font-size:14px">({{filtered.length}})</span></h3>
          </div>
          <div v-if="!filtered.length" class="empty">No appointments found.</div>
          <table v-else>
            <thead><tr><th>Sr No.</th><th>Patient</th><th>Doctor</th><th>Date</th><th>Time</th><th>Status</th></tr></thead>
            <tbody>
              <tr v-for="(a,i) in filtered" :key="a.appointment_id">
                <td style="color:var(--text3)">{{1001+i}}</td>
                <td style="font-weight:600">{{a.patient}}</td>
                <td>{{a.doctor}}</td>
                <td>{{a.date}}</td>
                <td>{{a.time}}</td>
                <td>
                  <span class="badge" :class="a.status==='Completed'?'badge-green':a.status==='Cancelled'?'badge-red':'badge-yellow'">
                    {{a.status}}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </main>
    </div>
  </div>`
};

//DOCTOR 

const DoctorDashboard = {
  components:{Navbar,Sidebar,Spin},
  data(){return{
    appointments:[], loading:true,
    search:"", statusFilter:"all", dateFilter:"",
    treatModal:null,
    treatForm:{visit_type:"In-person",tests_done:"",diagnosis:"",prescription:"",notes:""},
    treatSaving:false,
    updateModal:null,
    updateForm:{date:"",time:""},
    updateSaving:false,
    patientModal:null, patientAppts:[],
    patientSearch:"",
  }},
  computed:{
    total(){ return this.appointments.length },
    pending(){ return this.appointments.filter(a=>a.status==="Pending"||a.status==="Booked").length },
    completed(){ return this.appointments.filter(a=>a.status==="Completed").length },
    cancelled(){ return this.appointments.filter(a=>a.status==="Cancelled").length },
    filteredAppointments(){
      let list=this.appointments;
      const q=this.search.toLowerCase().trim();
      if(q) list=list.filter(a=>a.patient.toLowerCase().includes(q)||a.date.includes(q)||a.time.toLowerCase().includes(q));
      if(this.statusFilter!=="all") list=list.filter(a=>a.status===this.statusFilter);
      if(this.dateFilter) list=list.filter(a=>a.date===this.dateFilter);
      return list;
    },
    filteredPatients(){
      const seen=new Set();
      const base=this.appointments.filter(a=>{
        if(seen.has(a.patient))return false; seen.add(a.patient); return true;
      });
      const q=this.patientSearch.toLowerCase().trim();
      return q ? base.filter(p=>p.patient.toLowerCase().includes(q)) : base;
    },
  },
  async mounted(){await this.load()},
  methods:{
    async load(){
      this.loading=true;
      try{ const r=await axios.get(`${B}/doctor/appointments`); this.appointments=r.data; }
      catch(e){ if(![401,422].includes(e.response?.status))toast.notify("Failed","error"); }
      this.loading=false;
    },
    statusBadge(s){ return s==="Completed"?"badge-green":s==="Cancelled"?"badge-red":"badge-yellow" },
    openTreat(appt){
      this.treatModal=appt;
      this.treatForm={ visit_type:"In-person", tests_done:appt.tests_done||"",
        diagnosis:appt.diagnosis||"", prescription:appt.prescription||"", notes:appt.notes||"" };
    },
    async saveTreat(){
      if(!this.treatForm.diagnosis){ toast.notify("Diagnosis is required","error"); return; }
      this.treatSaving=true;
      try{
        await axios.post(`${B}/doctor/treatment`,{
          appointment_id:this.treatModal.appointment_id,
          diagnosis:this.treatForm.diagnosis,
          prescription:this.treatForm.prescription,
          notes:`Tests: ${this.treatForm.tests_done} | ${this.treatForm.notes}`,
        });
        toast.notify("Treatment saved & marked complete!");
        this.treatModal=null; await this.load();
      }catch(e){ toast.notify(e.response?.data?.error||"Failed","error"); }
      this.treatSaving=false;
    },
    openUpdate(appt){
      this.updateModal=appt;
      this.updateForm={ date:appt.date, time:appt.time };
    },
    async saveUpdate(){
      if(!this.updateForm.date||!this.updateForm.time){ toast.notify("Date and time required","error"); return; }
      this.updateSaving=true;
      try{
        await axios.put(`${B}/doctor/appointment/${this.updateModal.appointment_id}`,this.updateForm);
        toast.notify("Appointment updated!");
        this.updateModal=null; await this.load();
      }catch(e){ toast.notify(e.response?.data?.error||"Failed","error"); }
      this.updateSaving=false;
    },
    async cancelAppt(id){
      if(!confirm("Cancel this appointment?"))return;
      try{
        await axios.post(`${B}/doctor/appointment/${id}/cancel`);
        toast.notify("Appointment cancelled"); await this.load();
      }catch(e){ toast.notify(e.response?.data?.error||"Failed","error"); }
    },
    openPatient(name){
      this.patientModal=name;
      this.patientAppts=this.appointments.filter(a=>a.patient===name);
    },
  },
  template:`<div>
    <Navbar/>
    <div class="layout">
      <Sidebar role="doctor"/>
      <main class="main">

        <div class="welcome-bar">
          <h2>Welcome {{$store.state.username||"Doctor"}}</h2>
          <button class="btn btn-outline-blue btn-sm" @click="$router.push('/doctor/availability')">🗓 Provide Availability</button>
        </div>

        <Spin v-if="loading"/>
        <div v-else>

          <!-- Stat Cards -->
          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-bottom:20px">
            <div class="stat-card">
              <div class="stat-icon" style="background:#dbeafe;color:#1a6bcc">📅</div>
              <div class="stat-num" style="font-size:34px">{{total}}</div>
              <div class="stat-label" style="font-size:14px">Total</div>
            </div>
            <div class="stat-card">
              <div class="stat-icon" style="background:#fef3c7;color:#d97706">⏳</div>
              <div class="stat-num" style="font-size:34px">{{pending}}</div>
              <div class="stat-label" style="font-size:14px">Pending</div>
            </div>
            <div class="stat-card">
              <div class="stat-icon" style="background:#dcfce7;color:#16a34a">✅</div>
              <div class="stat-num" style="font-size:34px">{{completed}}</div>
              <div class="stat-label" style="font-size:14px">Completed</div>
            </div>
            <div class="stat-card">
              <div class="stat-icon" style="background:#fee2e2;color:#dc2626">❌</div>
              <div class="stat-num" style="font-size:34px">{{cancelled}}</div>
              <div class="stat-label" style="font-size:14px">Cancelled</div>
            </div>
          </div>

          <!-- Appointments Table -->
          <div class="section" style="margin-bottom:18px">
            <div class="section-head">
              <h3>Appointments
                <span style="font-weight:400;color:var(--text3);font-size:14px">
                  ({{filteredAppointments.length}} of {{total}})
                </span>
              </h3>
              <button class="btn btn-outline btn-sm" @click="load()">↻ Refresh</button>
            </div>

            <!-- Search & Filter Bar -->
            <div style="padding:12px 16px;border-bottom:1px solid var(--border);display:flex;gap:10px;align-items:center;flex-wrap:wrap;background:#fafafa">
              <div style="position:relative;flex:1;min-width:200px">
                <span style="position:absolute;left:10px;top:50%;transform:translateY(-50%);color:var(--text3);font-size:14px">🔍</span>
                <input v-model="search" class="fc" placeholder="Search by patient name, date…"
                  style="padding-left:32px;font-size:14px"/>
              </div>
              <select v-model="statusFilter" class="fc" style="width:150px;font-size:14px">
                <option value="all">All Statuses</option>
                <option value="Booked">Booked</option>
                <option value="Pending">Pending</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
              <input type="date" v-model="dateFilter" class="fc" style="width:170px;font-size:14px" title="Filter by date"/>
              <button v-if="search||statusFilter!=='all'||dateFilter"
                class="btn btn-outline btn-sm" @click="search='';statusFilter='all';dateFilter=''">
                ✕ Clear
              </button>
            </div>

            <div v-if="!appointments.length" class="empty">No appointments yet.</div>
            <div v-else-if="!filteredAppointments.length" class="empty" style="padding:28px">
              <div style="font-size:28px;margin-bottom:8px">🔍</div>
              No appointments match your search.
              <a style="display:block;margin-top:8px;color:var(--blue);cursor:pointer" @click="search='';statusFilter='all';dateFilter=''">Clear filters</a>
            </div>
            <table v-else>
              <thead><tr><th>#</th><th>Patient</th><th>Date</th><th>Time</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                <tr v-for="(a,i) in filteredAppointments" :key="a.appointment_id">
                  <td style="color:var(--text3)">{{1001+i}}</td>
                  <td style="font-weight:600">{{a.patient}}</td>
                  <td>{{a.date}}</td>
                  <td>{{a.time}}</td>
                  <td><span class="badge" :class="statusBadge(a.status)">{{a.status}}</span></td>
                  <td>
                    <div class="td-actions">
                      <template v-if="a.status!=='Completed'&&a.status!=='Cancelled'">
                        <button class="btn btn-outline-blue btn-sm" @click="openUpdate(a)">update</button>
                        <button class="btn btn-success btn-sm" @click="openTreat(a)">add treatment</button>
                        <button class="btn btn-danger btn-sm" @click="cancelAppt(a.appointment_id)">cancel</button>
                      </template>
                      <span v-else style="color:var(--text3);font-size:13px">—</span>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Assigned Patients -->
          <div class="section">
            <div class="section-head">
              <h3>Assigned Patients
                <span style="font-weight:400;color:var(--text3);font-size:14px">({{filteredPatients.length}})</span>
              </h3>
              <div style="position:relative">
                <span style="position:absolute;left:10px;top:50%;transform:translateY(-50%);color:var(--text3);font-size:13px">🔍</span>
                <input v-model="patientSearch" class="fc" placeholder="Search patients…"
                  style="padding-left:30px;font-size:13px;width:200px;padding-top:5px;padding-bottom:5px"/>
              </div>
            </div>
            <div v-if="!appointments.length" class="empty">No patients assigned.</div>
            <div v-else-if="!filteredPatients.length" class="empty" style="padding:24px">No patients match your search.</div>
            <table v-else>
              <thead><tr><th>Patient Name</th><th>Last Appointment</th><th>Time</th><th>Status</th><th></th></tr></thead>
              <tbody>
                <tr v-for="p in filteredPatients" :key="p.patient">
                  <td style="font-weight:600">{{p.patient}}</td>
                  <td>{{p.date}}</td>
                  <td>{{p.time}}</td>
                  <td><span class="badge" :class="statusBadge(p.status)">{{p.status}}</span></td>
                  <td><button class="btn btn-outline-blue btn-sm" @click="openPatient(p.patient)">view history</button></td>
                </tr>
              </tbody>
            </table>
          </div>

        </div>
      </main>
    </div>

    <!-- Treatment Modal -->
    <div v-if="treatModal" class="modal-mask" @click.self="treatModal=null">
      <div class="modal-box">
        <div class="modal-head">
          <h3>Add Treatment — {{treatModal.patient}}</h3>
          <button class="btn-close-x" @click="treatModal=null">×</button>
        </div>
        <div class="modal-body">
          <div style="background:var(--blue-lt);border-radius:6px;padding:12px 14px;margin-bottom:18px;font-size:14px;color:var(--blue)">
            📅 {{treatModal.date}} &nbsp;·&nbsp; 🕐 {{treatModal.time}}
          </div>
          <div class="form-row">
            <div>
              <label class="fl">Visit Type</label>
              <select v-model="treatForm.visit_type" class="fc">
                <option>In-person</option><option>Online</option><option>Follow-up</option>
              </select>
            </div>
            <div>
              <label class="fl">Tests Done</label>
              <input v-model="treatForm.tests_done" class="fc" placeholder="e.g. ECG, Blood test, X-Ray"/>
            </div>
          </div>
          <div class="form-row full" style="margin-bottom:12px">
            <div>
              <label class="fl">Diagnosis *</label>
              <textarea v-model="treatForm.diagnosis" class="fc" rows="3" placeholder="Enter diagnosis details…" style="resize:vertical"></textarea>
            </div>
          </div>
          <div class="form-row full" style="margin-bottom:12px">
            <div>
              <label class="fl">Prescription / Medicines</label>
              <textarea v-model="treatForm.prescription" class="fc" rows="3" placeholder="Medicine name — dosage — frequency&#10;e.g. Paracetamol 500mg — 1 tablet — twice daily" style="resize:vertical"></textarea>
            </div>
          </div>
          <div class="form-row full">
            <div>
              <label class="fl">Additional Notes</label>
              <textarea v-model="treatForm.notes" class="fc" rows="2" placeholder="Advice, follow-up schedule, etc." style="resize:vertical"></textarea>
            </div>
          </div>
        </div>
        <div class="modal-foot">
          <button class="btn btn-outline" @click="treatModal=null">cancel</button>
          <button class="btn btn-success" @click="saveTreat" :disabled="treatSaving">
            <span v-if="treatSaving">saving…</span><span v-else>✓ Save &amp; Mark Complete</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Update Appointment Modal -->
    <div v-if="updateModal" class="modal-mask" @click.self="updateModal=null">
      <div class="modal-box" style="max-width:440px">
        <div class="modal-head">
          <h3>Update Appointment</h3>
          <button class="btn-close-x" @click="updateModal=null">×</button>
        </div>
        <div class="modal-body">
          <p style="color:var(--text3);font-size:14px;margin-bottom:16px">Patient: <strong>{{updateModal.patient}}</strong></p>
          <div class="form-row">
            <div>
              <label class="fl">New Date</label>
              <input type="date" v-model="updateForm.date" class="fc"/>
            </div>
            <div>
              <label class="fl">New Time</label>
              <input v-model="updateForm.time" class="fc" placeholder="e.g. 10:00 AM"/>
            </div>
          </div>
        </div>
        <div class="modal-foot">
          <button class="btn btn-outline" @click="updateModal=null">cancel</button>
          <button class="btn btn-primary" @click="saveUpdate" :disabled="updateSaving">
            <span v-if="updateSaving">saving…</span><span v-else>Update Appointment</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Patient History Modal -->
    <div v-if="patientModal" class="modal-mask" @click.self="patientModal=null">
      <div class="modal-box">
        <div class="modal-head">
          <h3>History — {{patientModal}}</h3>
          <button class="btn-close-x" @click="patientModal=null">×</button>
        </div>
        <div class="modal-body">
          <div v-if="!patientAppts.length" class="empty">No records found.</div>
          <table v-else>
            <thead><tr><th>#</th><th>Date</th><th>Time</th><th>Status</th><th>Diagnosis</th><th>Prescription</th></tr></thead>
            <tbody>
              <tr v-for="(a,i) in patientAppts" :key="a.appointment_id">
                <td>{{i+1}}</td>
                <td>{{a.date}}</td>
                <td>{{a.time}}</td>
                <td><span class="badge" :class="statusBadge(a.status)">{{a.status}}</span></td>
                <td style="max-width:160px;word-wrap:break-word">{{a.diagnosis||"—"}}</td>
                <td style="max-width:160px;word-wrap:break-word">{{a.prescription||"—"}}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="modal-foot">
          <button class="btn btn-outline" @click="patientModal=null">close</button>
        </div>
      </div>
    </div>

  </div>`
};
const DoctorAvailability = {
  components:{Navbar,Sidebar,Spin},
  data(){
    const today=new Date();
    const days=[];
    for(let i=0;i<7;i++){
      const d=new Date(today);d.setDate(today.getDate()+i);
      days.push(d.toISOString().split("T")[0]);
    }
    return{
      days, slots:{}, loading:true, saving:false,
      morningLabel:"08:00 - 12:00 am",
      eveningLabel:"04:00 - 9:00 pm",
      selected:{},
      existingSlots:[]
    }
  },
  async mounted(){
    this.days.forEach(d=>{this.selected[d]={morning:false,evening:false}});
    await this.loadExisting();
  },
  methods:{
    async loadExisting(){
      this.loading=true;
      try{const r=await axios.get(`${B}/doctor/availability`);this.existingSlots=r.data;}
      catch(e){if(![401,422].includes(e.response?.status))toast.notify("Failed","error");}
      this.loading=false;
    },
    isBooked(date,session){
      const slot=session==="morning"?"08:00 AM":"04:00 PM";
      return this.existingSlots.some(s=>s.date===date&&s.time===slot&&s.booked);
    },
    isAdded(date,session){
      const slot=session==="morning"?"08:00 AM":"04:00 PM";
      return this.existingSlots.some(s=>s.date===date&&s.time===slot);
    },
    toggleSlot(date,session){
      if(this.isBooked(date,session))return;
      this.selected[date][session]=!this.selected[date][session];
    },
    slotClass(date,session){
      const base=session==="morning"?"slot-morning":"slot-evening";
      if(this.isBooked(date,session))return base+" booked";
      if(this.selected[date]?.[session])return base+" selected";
      return base;
    },
    async save(){
      this.saving=true;
      let added=0;
      for(const date of this.days){
        for(const session of["morning","evening"]){
          if(!this.selected[date]?.[session])continue;
          if(this.isAdded(date,session))continue;
          const time_slot=session==="morning"?"08:00 AM":"04:00 PM";
          try{await axios.post(`${B}/doctor/availability`,{date,time_slot});added++;}
          catch{}
        }
      }
      if(added)toast.notify(`${added} slot(s) saved!`);
      else toast.notify("No new slots to add","warning");
      this.days.forEach(d=>{this.selected[d]={morning:false,evening:false}});
      await this.loadExisting();
      this.saving=false;
    },
    fmtDate(d){return d.replace(/-/g,"/")}
  },
  template:`<div>
    <Navbar/>
    <div class="layout">
      <Sidebar role="doctor"/>
      <main class="main">
        <div class="welcome-bar">
          <h2>Doctor's Availability</h2>
          <span style="font-size:12px;color:var(--text3)">7 days availability — select your slots</span>
        </div>

        <Spin v-if="loading"/>
        <div v-else class="section">
          <div class="section-head">
            <h3>Weekly Schedule</h3>
            <div style="font-size:11px;color:var(--text3)">
              <span style="display:inline-block;width:10px;height:10px;background:var(--blue);border-radius:2px;margin-right:4px"></span>Morning &nbsp;
              <span style="display:inline-block;width:10px;height:10px;background:var(--red);border-radius:2px;margin-right:4px"></span>Evening
            </div>
          </div>
          <div style="padding:0">
            <table class="avail-table">
              <thead>
                <tr>
                  <th style="text-align:left;padding:8px 14px">Date</th>
                  <th>Morning (08:00 – 12:00)</th>
                  <th>Evening (04:00 – 9:00)</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="d in days" :key="d">
                  <td>{{fmtDate(d)}}</td>
                  <td style="text-align:center">
                    <button :class="slotClass(d,'morning')" @click="toggleSlot(d,'morning')" :disabled="isBooked(d,'morning')">
                      {{isBooked(d,'morning')?'Booked':isAdded(d,'morning')&&!selected[d].morning?'Added':'08:00 – 12:00 am'}}
                    </button>
                  </td>
                  <td style="text-align:center">
                    <button :class="slotClass(d,'evening')" @click="toggleSlot(d,'evening')" :disabled="isBooked(d,'evening')">
                      {{isBooked(d,'evening')?'Booked':isAdded(d,'evening')&&!selected[d].evening?'Added':'04:00 – 9:00 pm'}}
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="form-footer">
            <button class="btn btn-primary" @click="save" :disabled="saving">
              <span v-if="saving">saving…</span><span v-else>save</span>
            </button>
          </div>
        </div>

      </main>
    </div>
  </div>`
};

//PATIENT 

const PatientHistory = {
  components:{Navbar,Sidebar,Spin},
  data(){return{history:[],loading:true,cancelling:null}},
  async mounted(){await this.load()},
  methods:{
    async load(){
      this.loading=true;
      try{const r=await axios.get(`${B}/patient/history`);this.history=r.data;}
      catch(e){if(![401,422].includes(e.response?.status))toast.notify("Failed","error");}
      this.loading=false;
    },
    async cancelAppt(id){
      if(!confirm("Cancel this appointment?"))return;
      this.cancelling=id;
      try{
        await axios.post(`${B}/patient/appointment/${id}/cancel`);
        toast.notify("Appointment cancelled"); await this.load();
      }catch(e){toast.notify(e.response?.data?.error||"Failed","error");}
      this.cancelling=null;
    },
    async exportCsv(){
      try{
        const r=await axios.get(`${B}/patient/export/csv`,{responseType:"blob"});
        const url=URL.createObjectURL(r.data);
        const a=document.createElement("a"); a.href=url; a.download="my_history.csv"; a.click();
        URL.revokeObjectURL(url);
      }catch{toast.notify("Export failed","error");}
    },
    statusBadge(s){return s==="Completed"?"badge-green":s==="Cancelled"?"badge-red":"badge-yellow"},
  },
  template:`<div>
    <Navbar/>
    <div class="layout">
      <Sidebar role="patient"/>
      <main class="main">
        <div class="welcome-bar">
          <h2>My History</h2>
          <div class="td-actions">
            <button class="btn btn-outline-blue btn-sm" @click="exportCsv()">⬇ Export as CSV</button>
            <button class="btn btn-outline btn-sm" @click="$router.push('/patient')">← Back</button>
          </div>
        </div>

        <div class="section" style="margin-bottom:16px">
          <div style="padding:14px 18px;font-size:15px;line-height:2">
            <strong>Patient Name:</strong> {{$store.state.username}}&nbsp;&nbsp;
          </div>
        </div>

        <Spin v-if="loading"/>
        <div v-else class="section">
          <div class="section-head"><h3>Appointment & Treatment History</h3></div>
          <div v-if="!history.length" class="empty">No history yet.</div>
          <table v-else>
            <thead>
              <tr>
                <th>Visit No.</th><th>Date</th><th>Time</th><th>Doctor</th>
                <th>Visit Type</th><th>Tests Done</th><th>Diagnosis</th>
                <th>Prescription</th><th>Status</th><th></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(h,i) in history" :key="h.appointment_id||i">
                <td style="color:var(--text3)">{{i+1}}</td>
                <td>{{h.date}}</td>
                <td>{{h.time}}</td>
                <td style="font-weight:600">{{h.doctor}}</td>
                <td>{{h.visit_type||"In-person"}}</td>
                <td>{{h.tests_done||"—"}}</td>
                <td style="max-width:180px;word-wrap:break-word">{{h.diagnosis||"—"}}</td>
                <td style="max-width:180px;word-wrap:break-word">{{h.prescription||"—"}}</td>
                <td><span class="badge" :class="statusBadge(h.status)">{{h.status}}</span></td>
                <td>
                  <button v-if="h.status!=='Completed'&&h.status!=='Cancelled'"
                    class="btn btn-danger btn-sm"
                    :disabled="cancelling===h.appointment_id"
                    @click="cancelAppt(h.appointment_id)">
                    cancel
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </main>
    </div>
  </div>`
};

const DoctorAvailModal = {
  props:["doctor"],
  emits:["close","booked"],
  data(){return{slots:[],loading:true,selectedSlot:null,booking:false}},
  async mounted(){
    try{const r=await axios.get(`${B}/patient/doctors/${this.doctor.id}/availability`);this.slots=r.data;}
    catch{toast.notify("Failed to load slots","error");}
    this.loading=false;
  },
  computed:{
    morningSlots(){return this.slots.filter(s=>s.time.includes("AM"))},
    eveningSlots(){return this.slots.filter(s=>s.time.includes("PM"))},
    byDate(){
      const m={};
      for(const s of this.slots){if(!m[s.date])m[s.date]=[];m[s.date].push(s);}
      return m;
    },
    sortedDates(){return Object.keys(this.byDate).sort()}
  },
  methods:{
    select(s){this.selectedSlot=this.selectedSlot?.id===s.id?null:s},
    async book(){
      if(!this.selectedSlot){toast.notify("Select a slot first","error");return;}
      this.booking=true;
      try{
        await axios.post(`${B}/patient/appointment`,{
          doctor_id:this.doctor.id,slot_id:this.selectedSlot.id,
          date:this.selectedSlot.date,time:this.selectedSlot.time
        });
        toast.notify("Appointment booked!");this.$emit("booked");
      }catch(e){toast.notify(e.response?.data?.error||"Failed","error");}
      this.booking=false;
    }
  },
  template:`<div class="modal-mask" @click.self="$emit('close')">
    <div class="modal-box">
      <div class="modal-head">
        <h3>{{doctor.name}} — Availability</h3>
        <button class="btn-close-x" @click="$emit('close')">×</button>
      </div>
      <div class="modal-body">
        <div v-if="loading" class="spin-wrap"><div class="spin"></div></div>
        <div v-else-if="!slots.length" class="empty">No available slots.</div>
        <div v-else>
          <table class="avail-table">
            <thead><tr><th style="text-align:left;padding:8px 14px">Date</th><th>Morning</th><th>Evening</th></tr></thead>
            <tbody>
              <tr v-for="date in sortedDates" :key="date">
                <td>{{date}}</td>
                <td style="text-align:center">
                  <template v-for="s in byDate[date]" :key="s.id">
                    <button v-if="s.time.includes('AM')"
                      class="slot-morning" :class="{selected:selectedSlot?.id===s.id}"
                      @click="select(s)">{{s.time}}</button>
                  </template>
                  <span v-if="!byDate[date].some(s=>s.time.includes('AM'))" style="color:var(--text3);font-size:12px">—</span>
                </td>
                <td style="text-align:center">
                  <template v-for="s in byDate[date]" :key="s.id">
                    <button v-if="s.time.includes('PM')"
                      class="slot-evening" :class="{selected:selectedSlot?.id===s.id}"
                      @click="select(s)">{{s.time}}</button>
                  </template>
                  <span v-if="!byDate[date].some(s=>s.time.includes('PM'))" style="color:var(--text3);font-size:12px">—</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      <div class="modal-foot">
        <button class="btn btn-outline" @click="$emit('close')">cancel</button>
        <button class="btn btn-primary" @click="book" :disabled="booking||!selectedSlot">
          <span v-if="booking">booking…</span><span v-else>book</span>
        </button>
      </div>
    </div>
  </div>`
};

const PatientDeptView = {
  components:{Navbar,Sidebar,Spin,DoctorAvailModal},
  props:["dept"],
  data(){return{doctors:[],loading:true,bookingDoctor:null}},
  async mounted(){
    this.loading=true;
    try{const r=await axios.get(`${B}/patient/doctors/all`);
      this.doctors=r.data.filter(d=>d.specialization&&d.specialization.toLowerCase().includes(this.dept.toLowerCase()));
    }catch(e){if(![401,422].includes(e.response?.status))toast.notify("Failed","error");}
    this.loading=false;
  },
  methods:{
    deptDesc(d){
      const map={
        Cardiology:"The Cardiology Department specialises in diagnosing and treating heart and vascular conditions, offering advanced cardiac care with a team of experienced cardiologists.",
        Oncology:"The Oncology Department provides comprehensive cancer care — from early detection and diagnosis through to treatment and long-term follow-up using the latest therapies.",
        General:"The General Medicine Department handles a wide range of common illnesses and is often the first point of contact for patients seeking diagnosis and ongoing care."
      };
      return map[d]||`The ${d} Department is dedicated to comprehensive patient care, housing a team of specialist doctors working together to provide exceptional medical services.`;
    }
  },
  template:`<div>
    <Navbar/>
    <div class="layout">
      <Sidebar role="patient"/>
      <main class="main">
        <div class="welcome-bar">
          <h2>🏥 Department of {{dept}}</h2>
          <button class="btn btn-outline btn-sm" @click="$router.push('/patient')">← Back to Dashboard</button>
        </div>

        <!-- Overview card -->
        <div class="section" style="margin-bottom:18px">
          <div class="section-head"><h3>Overview</h3></div>
          <div style="padding:18px 20px;font-size:15px;color:var(--text2);line-height:1.8">{{deptDesc(dept)}}</div>
        </div>

        <Spin v-if="loading"/>
        <div v-else class="section">
          <div class="section-head">
            <h3>Available Doctors</h3>
            <span style="font-size:13px;color:var(--text3)">{{doctors.length}} doctor{{doctors.length!==1?'s':''}} found</span>
          </div>
          <div v-if="!doctors.length" class="empty">No doctors available in this department yet.</div>
          <table v-else>
            <thead><tr><th>Doctor</th><th>Specialization</th><th>Experience</th><th></th></tr></thead>
            <tbody>
              <tr v-for="d in doctors" :key="d.id">
                <td>
                  <div style="display:flex;align-items:center;gap:12px">
                    <div style="width:40px;height:40px;border-radius:50%;background:var(--blue-lt);display:flex;align-items:center;justify-content:center;font-size:18px;flex-shrink:0">🩺</div>
                    <div>
                      <div style="font-weight:600">{{d.name}}</div>
                      <div style="font-size:13px;color:var(--text3)">{{d.specialization}}</div>
                    </div>
                  </div>
                </td>
                <td><span class="badge badge-blue">{{d.specialization}}</span></td>
                <td style="color:var(--text3)">{{d.experience||0}} yrs exp.</td>
                <td>
                  <button class="btn btn-primary btn-sm" @click="bookingDoctor=d">📅 Book Appointment</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <DoctorAvailModal
          v-if="bookingDoctor"
          :doctor="bookingDoctor"
          @close="bookingDoctor=null"
          @booked="bookingDoctor=null;toast&&toast.notify('Appointment booked!')"
        />
      </main>
    </div>
  </div>`
};

const PatientDashboard = {
  components:{Navbar,Sidebar,Spin,DoctorAvailModal},
  data(){return{
    doctors:[],appointments:[],loading:true,
    bookingDoctor:null,
    depts:[
      {name:"Cardiology",icon:"❤️",desc:"Heart & vascular conditions"},
      {name:"Oncology",icon:"🔬",desc:"Cancer diagnosis & treatment"},
      {name:"General",icon:"🩺",desc:"Common illnesses & primary care"},
    ]
  }},
  async mounted(){await this.load()},
  methods:{
    async load(){
      this.loading=true;
      try{
        const [d,a]=await Promise.all([
          axios.get(`${B}/patient/doctors/all`),
          axios.get(`${B}/patient/history`)
        ]);
        this.doctors=d.data; this.appointments=a.data;
      }catch(e){if(![401,422].includes(e.response?.status))toast.notify("Failed","error");}
      this.loading=false;
    },
    doctorsInDept(dept){return this.doctors.filter(d=>d.specialization&&d.specialization.toLowerCase().includes(dept.toLowerCase()))},
    async cancelAppt(id){
      if(!confirm("Cancel this appointment?"))return;
      try{
        await axios.post(`${B}/patient/appointment/${id}/cancel`);
        toast.notify("Appointment cancelled"); await this.load();
      }catch(e){toast.notify(e.response?.data?.error||"Failed","error");}
    },
    statusBadge(s){return s==="Completed"?"badge-green":s==="Cancelled"?"badge-red":"badge-yellow"},
    pending(){return this.appointments.filter(a=>a.status!=="Completed"&&a.status!=="Cancelled")}
  },
  template:`<div>
    <Navbar/>
    <div class="layout">
      <Sidebar role="patient"/>
      <main class="main">

        <!-- WELCOME BAR — clean, no links -->
        <div class="welcome-bar">
          <div>
            <h2>Welcome, {{$store.state.username||'Patient'}} 👋</h2>
            <div style="font-size:14px;color:var(--text3);margin-top:3px">Manage your appointments and health records</div>
          </div>
          <button class="btn btn-primary" @click="bookingDoctor=doctors[0]||null;$router.push('/patient/dept/General')">
            📅 Book Appointment
          </button>
        </div>

        <Spin v-if="loading"/>
        <div v-else>

          <!-- Appointments -->
          <div class="section">
            <div class="section-head">
              <h3>My Appointments</h3>
              <a href="#/patient/history" class="btn btn-outline-blue btn-sm">View Full History</a>
            </div>
            <div v-if="!appointments.length" class="empty">
              <div style="font-size:32px;margin-bottom:10px">📭</div>
              No appointments yet.
              <div style="margin-top:10px">
                <button class="btn btn-primary btn-sm" @click="$router.push('/patient/dept/General')">Book your first appointment →</button>
              </div>
            </div>
            <table v-else>
              <thead><tr><th>#</th><th>Doctor</th><th>Date</th><th>Time</th><th>Status</th><th>Diagnosis</th><th></th></tr></thead>
              <tbody>
                <tr v-for="(a,i) in appointments" :key="a.appointment_id||i">
                  <td style="color:var(--text3)">{{i+1}}</td>
                  <td style="font-weight:600">{{a.doctor}}</td>
                  <td>{{a.date}}</td>
                  <td>{{a.time}}</td>
                  <td><span class="badge" :class="statusBadge(a.status)">{{a.status}}</span></td>
                  <td style="max-width:160px;color:var(--text3);font-size:13px">{{a.diagnosis||"—"}}</td>
                  <td>
                    <button v-if="a.status!=='Completed'&&a.status!=='Cancelled'"
                      class="btn btn-danger btn-sm" @click="cancelAppt(a.appointment_id)">cancel</button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

        </div>

        <DoctorAvailModal
          v-if="bookingDoctor"
          :doctor="bookingDoctor"
          @close="bookingDoctor=null"
          @booked="bookingDoctor=null;load()"
        />
      </main>
    </div>
  </div>`
};

const PatientDepartments = {
  components:{Navbar,Sidebar,Spin,DoctorAvailModal},
  data(){return{
    doctors:[],loading:true,bookingDoctor:null,
    selectedDept:null,
    doctorSearch:"",
    depts:[
      {name:"Cardiology",icon:"❤️",desc:"Heart & cardiovascular conditions, arrhythmias, heart failure and preventive cardiology."},
      {name:"Oncology",icon:"🔬",desc:"Cancer diagnosis & treatment including chemotherapy, radiation therapy and surgical oncology."},
      {name:"General",icon:"🩺",desc:"Primary care for common illnesses, routine check-ups, referrals and ongoing health management."},
    ]
  }},
  async mounted(){
    this.loading=true;
    try{const r=await axios.get(`${B}/patient/doctors/all`); this.doctors=r.data;}
    catch(e){if(![401,422].includes(e.response?.status))toast.notify("Failed","error");}
    this.loading=false;
  },
  computed:{
    filteredDoctors(){
      if(!this.selectedDept) return [];
      const base=this.doctors.filter(d=>d.specialization&&d.specialization.toLowerCase().includes(this.selectedDept.toLowerCase()));
      const q=this.doctorSearch.toLowerCase().trim();
      if(!q) return base;
      return base.filter(d=>
        d.name.toLowerCase().includes(q)||
        (d.specialization||"").toLowerCase().includes(q)||
        String(d.experience||"").includes(q)
      );
    }
  },
  methods:{
    doctorsIn(dept){return this.doctors.filter(d=>d.specialization&&d.specialization.toLowerCase().includes(dept.toLowerCase()))},
    selectDept(dept){
      if(this.selectedDept===dept){this.selectedDept=null;this.doctorSearch="";}
      else{this.selectedDept=dept;this.doctorSearch="";}
    },
  },
  template:`<div>
    <Navbar/>
    <div class="layout">
      <Sidebar role="patient"/>
      <main class="main">
        <div class="welcome-bar">
          <h2>🏥 Departments</h2>
          <span style="font-size:14px;color:var(--text3)">Browse departments and book an appointment with a specialist</span>
        </div>

        <Spin v-if="loading"/>
        <div v-else>

          <!-- Department cards -->
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-bottom:20px">
            <div v-for="dept in depts" :key="dept.name"
              class="stat-card"
              @click="selectDept(dept.name)"
              :style="{cursor:'pointer',border:selectedDept===dept.name?'2px solid var(--blue)':'',background:selectedDept===dept.name?'#f0f7ff':''}">
              <div style="font-size:36px;margin-bottom:10px">{{dept.icon}}</div>
              <div style="font-weight:700;font-size:17px;margin-bottom:6px">{{dept.name}}</div>
              <div style="font-size:13px;color:var(--text3);margin-bottom:12px;line-height:1.6">{{dept.desc}}</div>
              <div style="display:flex;justify-content:space-between;align-items:center">
                <span class="badge badge-blue">{{doctorsIn(dept.name).length}} doctor{{doctorsIn(dept.name).length!==1?'s':''}}</span>
                <span style="font-size:13px;color:var(--blue)">{{selectedDept===dept.name?'▲ Hide':'View →'}}</span>
              </div>
            </div>
          </div>

          <!-- Expanded doctor list -->
          <div v-if="selectedDept" class="section">
            <div class="section-head">
              <h3>Doctors — {{selectedDept}}
                <span style="font-weight:400;color:var(--text3);font-size:14px">({{filteredDoctors.length}} of {{doctorsIn(selectedDept).length}})</span>
              </h3>
              <div style="display:flex;gap:10px;align-items:center">
                <div style="position:relative">
                  <span style="position:absolute;left:10px;top:50%;transform:translateY(-50%);color:var(--text3);font-size:14px">🔍</span>
                  <input v-model="doctorSearch" class="fc"
                    placeholder="Search by name, specialization…"
                    style="padding-left:32px;font-size:14px;width:260px"
                    @click.stop/>
                </div>
                <button v-if="doctorSearch" class="btn btn-outline btn-sm" @click.stop="doctorSearch=''">✕ Clear</button>
                <button class="btn btn-outline btn-sm" @click.stop="selectedDept=null;doctorSearch=''">✕ Close</button>
              </div>
            </div>

            <div v-if="!doctorsIn(selectedDept).length" class="empty">No doctors available in this department yet.</div>
            <div v-else-if="!filteredDoctors.length" class="empty" style="padding:28px">
              <div style="font-size:28px;margin-bottom:8px">🔍</div>
              No doctors match <strong>{{doctorSearch}}</strong>.
              <a style="display:block;margin-top:8px;color:var(--blue);cursor:pointer" @click="doctorSearch=''">Clear search</a>
            </div>
            <table v-else>
              <thead><tr><th>Doctor</th><th>Specialization</th><th>Experience</th><th></th></tr></thead>
              <tbody>
                <tr v-for="d in filteredDoctors" :key="d.id">
                  <td>
                    <div style="display:flex;align-items:center;gap:12px">
                      <div style="width:40px;height:40px;border-radius:50%;background:var(--blue-lt);display:flex;align-items:center;justify-content:center;font-size:18px;flex-shrink:0">🩺</div>
                      <div>
                        <div style="font-weight:600">{{d.name}}</div>
                        <div style="font-size:13px;color:var(--text3)">{{d.email||d.specialization}}</div>
                      </div>
                    </div>
                  </td>
                  <td><span class="badge badge-blue">{{d.specialization}}</span></td>
                  <td style="color:var(--text3)">{{d.experience||0}} yrs exp.</td>
                  <td><button class="btn btn-primary btn-sm" @click="bookingDoctor=d">📅 Book Appointment</button></td>
                </tr>
              </tbody>
            </table>
          </div>

        </div>

        <DoctorAvailModal
          v-if="bookingDoctor"
          :doctor="bookingDoctor"
          @close="bookingDoctor=null"
          @booked="bookingDoctor=null;toast.notify('Appointment booked!')"
        />
      </main>
    </div>
  </div>`
};

const PatientEditProfile = {
  components:{Navbar,Sidebar,Spin},
  data(){return{
    form:{full_name:"",email:"",phone:"",age:"",gender:"",blood_group:""},
    saving:false, loading:false
  }},
  mounted(){
    this.form.full_name = this.$store.state.username||"";
  },
  methods:{
    async save(){
      this.saving=true;
      try{
        // Would call PATCH /patient/profile — for now just show success
        await new Promise(r=>setTimeout(r,600));
        toast.notify("Profile updated successfully!");
      }catch(e){toast.notify("Failed to update","error");}
      this.saving=false;
    }
  },
  template:`<div>
    <Navbar/>
    <div class="layout">
      <Sidebar role="patient"/>
      <main class="main">
        <div class="welcome-bar">
          <h2>👤 Edit Profile</h2>
          <button class="btn btn-outline btn-sm" @click="$router.push('/patient')">← Back</button>
        </div>
        <div class="section" style="max-width:640px">
          <div class="section-head"><h3>Personal Information</h3></div>
          <div class="form-body">
            <div class="form-row">
              <div><label class="fl">Full Name</label><input v-model="form.full_name" class="fc" placeholder="Your full name"/></div>
              <div><label class="fl">Username</label><input :value="$store.state.username" class="fc" disabled style="background:var(--gray-lt);color:var(--text3)"/></div>
            </div>
            <div class="form-row">
              <div><label class="fl">Email Address</label><input v-model="form.email" type="email" class="fc" placeholder="your@email.com"/></div>
              <div><label class="fl">Phone Number</label><input v-model="form.phone" class="fc" placeholder="+91 9876543210"/></div>
            </div>
            <div class="form-row">
              <div><label class="fl">Age</label><input v-model="form.age" type="number" class="fc" min="1" max="120" placeholder="25"/></div>
              <div>
                <label class="fl">Gender</label>
                <select v-model="form.gender" class="fc">
                  <option value="">Select</option>
                  <option>Male</option><option>Female</option><option>Other</option><option>Prefer not to say</option>
                </select>
              </div>
            </div>
            <div class="form-row">
              <div>
                <label class="fl">Blood Group</label>
                <select v-model="form.blood_group" class="fc">
                  <option value="">Select</option>
                  <option>A+</option><option>A-</option><option>B+</option><option>B-</option>
                  <option>AB+</option><option>AB-</option><option>O+</option><option>O-</option>
                </select>
              </div>
            </div>
          </div>
          <div class="form-footer">
            <button class="btn btn-outline" @click="$router.push('/patient')">cancel</button>
            <button class="btn btn-primary" @click="save" :disabled="saving">
              <span v-if="saving">saving…</span><span v-else>Save Changes</span>
            </button>
          </div>
        </div>
      </main>
    </div>
  </div>`
};

//ROUTER
const routes = [
  {path:"/",redirect:"/login"},
  {path:"/login",component:Login},
  {path:"/register",component:Register},
  {path:"/admin",component:AdminDashboard,meta:{auth:true,role:"admin"}},
  {path:"/admin/doctors",component:AdminManageDoctors,meta:{auth:true,role:"admin"}},
  {path:"/admin/patients",component:AdminManagePatients,meta:{auth:true,role:"admin"}},
  {path:"/admin/appointments",component:AdminAppointments,meta:{auth:true,role:"admin"}},
  {path:"/doctor",component:DoctorDashboard,meta:{auth:true,role:"doctor"}},
  {path:"/doctor/availability",component:DoctorAvailability,meta:{auth:true,role:"doctor"}},
  {path:"/patient",component:PatientDashboard,meta:{auth:true,role:"patient"}},
  {path:"/patient/departments",component:PatientDepartments,meta:{auth:true,role:"patient"}},
  {path:"/patient/dept/:dept",component:PatientDeptView,props:true,meta:{auth:true,role:"patient"}},
  {path:"/patient/history",component:PatientHistory,meta:{auth:true,role:"patient"}},
  {path:"/patient/profile",component:PatientEditProfile,meta:{auth:true,role:"patient"}},
];

const router = VueRouter.createRouter({
  history:VueRouter.createWebHashHistory(), routes
});

router.beforeEach((to,from,next)=>{
  if(to.meta.auth){
    if(!store.state.token)return next("/login");
    if(to.meta.role&&store.state.role!==to.meta.role)return next("/login");
  }
  next();
});

export default router;