/* ===== Login / Register with validation ===== */
(function(){
  document.querySelectorAll('.auth-tabs .tab').forEach(t=> t.addEventListener('click', ()=>{
    document.querySelectorAll('.auth-tabs .tab').forEach(x=>x.classList.remove('active'));
    t.classList.add('active');
    const isLogin = t.dataset.auth==='login';
    document.getElementById('loginForm').classList.toggle('hidden', !isLogin);
    document.getElementById('regForm').classList.toggle('hidden', isLogin);
    document.getElementById('authTitle').textContent = isLogin ? 'Welcome back' : 'Create your account';
    document.getElementById('authSub').textContent = isLogin ? 'Login to track your scores and badges.' : 'Register free and start quizzing in seconds.';
  }));

  document.getElementById('loginForm').addEventListener('submit', e=>{
    e.preventDefault();
    const email = document.getElementById('logEmail').value.trim().toLowerCase();
    const pass = document.getElementById('logPass').value;
    const err = document.getElementById('logErr');
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){ err.textContent = 'Please enter a valid email address.'; return; }
    if(pass.length<6){ err.textContent = 'Password must be at least 6 characters.'; return; }
    const user = DB.get(K.users,[]).find(u=>u.email.toLowerCase()===email && u.pass===pass);
    if(!user){ err.textContent = 'Invalid email or password.'; return; }
    DB.set(K.session, user.id);
    App.toast('Welcome back, '+user.name+'!','success');
    setTimeout(()=>location.href = user.role==='admin' ? 'admin.html' : 'dashboard.html', 700);
  });

  document.getElementById('regForm').addEventListener('submit', e=>{
    e.preventDefault();
    const name = document.getElementById('regName').value.trim();
    const email = document.getElementById('regEmail').value.trim().toLowerCase();
    const pass = document.getElementById('regPass').value;
    const pass2 = document.getElementById('regPass2').value;
    const err = document.getElementById('regErr');
    if(name.length<3){ err.textContent = 'Name must be at least 3 characters.'; return; }
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){ err.textContent = 'Please enter a valid email address.'; return; }
    if(pass.length<6){ err.textContent = 'Password must be at least 6 characters.'; return; }
    if(pass!==pass2){ err.textContent = 'Passwords do not match.'; return; }
    const users = DB.get(K.users,[]);
    if(users.some(u=>u.email.toLowerCase()===email)){ err.textContent = 'This email is already registered. Please login.'; return; }
    const user = {id:'u'+Date.now(), name, email, pass, role:'student'};
    users.push(user); DB.set(K.users, users); DB.set(K.session, user.id);
    App.toast('Account created successfully!','success');
    setTimeout(()=>location.href='dashboard.html', 700);
  });
})();