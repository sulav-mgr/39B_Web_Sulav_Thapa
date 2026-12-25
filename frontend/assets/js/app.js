import { API, request } from './services/api.mjs';
import { canAccessView, isAdmin, isStudent } from './utils/access-control.mjs';
import { validateAuthForm, validateMaterialForm, validateProfilePicture } from './utils/validation.mjs';
const state = { user:null, view:'dashboard', subjects:[], materials:[], myMaterials:[], adminMaterials:[], users:[], editingMaterialId:null, editingUserId:null, page:1, filters:{q:'',subjectId:'',semester:'',materialType:''} };
const $ = (selector, root=document) => root.querySelector(selector);
const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const initials = name => (name || 'S').trim().split(/\s+/).slice(0,2).map(part=>part[0]).join('').toUpperCase();
function profileImageUrl(user){return user?.profile_picture_url?new URL(user.profile_picture_url,API).href:'';}
function setAvatar(element,user){if(!element)return;element.replaceChildren();const src=profileImageUrl(user);if(src){const image=document.createElement('img');image.src=src;image.alt=(user.name||'User')+' profile picture';element.append(image);}else{element.textContent=initials(user?.name);}}
function toast(message, error=false){const item=document.createElement('div');item.className='toast'+(error?' error':'');item.textContent=message;$('#toast-region').append(item);setTimeout(()=>item.remove(),3600);}
function showAuth(mode='login'){
  $('#auth-view').hidden=false;$('#app-view').hidden=true;
  const register=mode==='register';
  $('#login-tab').classList.toggle('active',!register);$('#register-tab').classList.toggle('active',register);
  $('#login-tab').setAttribute('aria-selected',String(!register));$('#register-tab').setAttribute('aria-selected',String(register));
  $('#name-field').hidden=!register;$('#auth-name').required=register;$('#profile-picture-field').hidden=!register;$('#auth-profile-picture').required=register;$('#auth-profile-picture').value='';$('#confirm-password-field').hidden=!register;$('#forgot-password-placeholder').hidden=register;$('#auth-name').minLength=register?2:0;
  $('#auth-password').minLength=register?8:0;
  ['auth-name','auth-email','auth-password'].forEach(id=>{const input=$('#'+id);input.setCustomValidity('');input.removeAttribute('aria-invalid');});
  $('#auth-title').textContent=register?'Create your student account':'Sign in to your space';
  $('#auth-subtitle').textContent=register?'Join the StudySwap learning community.':'Pick up where your learning left off.';
  $('#auth-submit').innerHTML=register?'Create account <span>→</span>':'Sign in <span>→</span>';
  $('#auth-password').autocomplete=register?'new-password':'current-password';
  $('#auth-message').textContent='';
}
function showApp(){
  $('#auth-view').hidden=true;$('#app-view').hidden=false;
  const name=state.user.name||'Student';const avatar=initials(name);
  $('#user-name').textContent=name;$('#user-role').textContent=state.user.role+' account';
  setAvatar($('#user-avatar'),state.user);setAvatar($('#top-avatar'),state.user);$('#welcome-name').textContent=name.split(' ')[0];
  $('#admin-navigation').hidden=!isAdmin(state.user.role);
  $('#student-navigation').hidden=!isStudent(state.user.role);
  renderView('dashboard');
}
async function loadSubjects(){const data=await request('/subjects');state.subjects=data.data.subjects||[];return state.subjects;}
function subjectOptions(selected=''){return '<option value="">All subjects</option>'+state.subjects.map(s=>'<option value="'+s.id+'" '+(String(selected)===String(s.id)?'selected':'')+'>'+esc(s.subject_name)+'</option>').join('');}
function formSubjectOptions(selected=''){
  return '<option value="">Choose subject</option>'+state.subjects.map(subject=>'<option value="'+subject.id+'" '+(String(selected)===String(subject.id)?'selected':'')+'>'+esc(subject.subject_name)+'</option>').join('');
}
function materialFormMarkup(material=null){
  const editing=Boolean(material);
  const hasExistingFiles=Boolean(material?.file_url||material?.image_url);
  const existingFiles=[
    material?.file_url?'<a href="'+new URL(material.file_url,API).href+'" target="_blank" rel="noopener">View current PDF</a>':'',
    material?.image_url?'<a href="'+new URL(material.image_url,API).href+'" target="_blank" rel="noopener">View current image</a>':''
  ].filter(Boolean).join(' · ');
  const heading=editing
    ?pageHeader('YOUR CONTRIBUTIONS','Edit material','Update the details or replace an uploaded file.')
    :pageHeader('CONTRIBUTE','Share a resource','Help another student by sharing useful academic material.');
  return heading+'<form class="form-card" id="material-form" data-mode="'+(editing?'edit':'create')+'" data-has-existing-files="'+hasExistingFiles+'">'+
    '<div class="form-grid">'+
      '<div class="field wide"><label for="material-title">Resource title *</label><input id="material-title" name="title" maxlength="180" minlength="1" required value="'+esc(material?.title||'')+'" placeholder="e.g. Database Systems — Normalization Notes"></div>'+
      '<div class="field wide"><label for="material-description">Description</label><textarea id="material-description" name="description" maxlength="5000" placeholder="What will other students learn from this resource?">'+esc(material?.description||'')+'</textarea></div>'+
      '<div class="field"><label for="material-subject">Subject *</label><select id="material-subject" name="subjectId" required>'+formSubjectOptions(material?.subject_id||'')+'</select></div>'+
      '<div class="field"><label for="material-semester">Semester *</label><input id="material-semester" name="semester" type="number" min="1" max="32767" step="1" required value="'+esc(material?.semester??'')+'" placeholder="e.g. 2"></div>'+
      '<div class="field wide"><label for="material-type">Material type *</label><input id="material-type" name="materialType" maxlength="80" minlength="1" required value="'+esc(material?.material_type||'')+'" placeholder="Lecture notes, past paper, assignment..."></div>'+
      (editing?'<div class="field wide existing-files"><strong>Current files</strong><p>'+(existingFiles||'No file is currently attached.')+'</p><span class="hint">Leave a file field empty to keep its current file. Selecting a replacement updates that file.</span></div>':'')+
      '<div class="field wide file-drop"><label for="material-file">PDF document (max 10 MB)'+(editing?' — optional replacement':'')+'</label><input id="material-file" name="file" type="file" accept=".pdf,application/pdf"><p class="hint">You can upload a PDF, an image, or both.</p></div>'+
      '<div class="field wide file-drop"><label for="material-image">Image (JPG, PNG — max 5 MB)'+(editing?' — optional replacement':'')+'</label><input id="material-image" name="image" type="file" accept=".jpg,.jpeg,.png,image/jpeg,image/png"></div>'+
    '</div>'+
    '<p class="hint">'+(editing?'After you save changes, the material returns to Pending status for administrator review.':'New resources are submitted as Pending and become public after administrator approval.')+'</p>'+
    '<div class="form-actions"><button class="button button-primary" type="submit">'+(editing?'Save changes':'Submit for review →')+'</button>'+(editing?'<button class="button button-soft" type="button" data-cancel-edit>Cancel</button>':'')+'</div>'+
  '</form>';
}
function materialCard(m, actions=''){
  const status=(m.status||'Approved').toLowerCase();
  const kind=m.file_url?'PDF':(m.image_url?'IMAGE':'FILE');
  const desc=m.description?esc(m.description):'No description provided.';
  const subject=esc(m.subject_name||'Subject');
  const semester=esc(m.semester);
  const title=esc(m.title);
  const type=esc(m.material_type||kind);
  const fileLink=m.file_url?'<a class="button button-soft button-small" href="'+new URL(esc(m.file_url),API).href+'" target="_blank" rel="noopener">Open PDF ↗</a>':'';
  const imageLink=m.image_url?'<a class="button button-soft button-small" href="'+new URL(esc(m.image_url),API).href+'" target="_blank" rel="noopener">View image ↗</a>':'';
  return '<article class="material-card">'+
    '<div class="file-cover"><div class="file-sheet"><span>'+kind+'</span><svg aria-hidden="true" viewBox="0 0 24 24" width="31" height="31" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2h8l4 4v16H6z"/><path d="M14 2v5h5M9 12h6m-6 4h6"/></svg></div><span class="type-label">'+type+'</span></div>'+
    '<div class="card-body"><div class="card-meta">'+subject+'<span>•</span>SEMESTER '+semester+'</div><h3>'+title+'</h3><p>'+desc+'</p><p class="material-author">Shared by '+esc(m.uploader_name||'You')+'</p>'+
    '<div class="card-foot"><span class="status-pill '+status+'">'+esc(m.status||'Approved')+'</span><div class="material-actions">'+fileLink+imageLink+actions+'<button class="button button-ghost button-small" type="button" data-placeholder="Material details" aria-disabled="true" title="Material details will be available in a later sprint">View details</button></div></div></div>'+
    (m.rejection_reason?'<p class="hint material-reason">Reason: '+esc(m.rejection_reason)+'</p>':'')+
  '</article>';
}
function empty(message, detail, action=''){return '<div class="empty-state"><strong>'+esc(message)+'</strong><p>'+esc(detail)+'</p>'+action+'</div>';}
function pageHeader(kicker,title,description,action=''){return '<div class="page-title-row"><div><span class="eyebrow">'+esc(kicker)+'</span><h1>'+esc(title)+'</h1><p>'+esc(description)+'</p></div>'+action+'</div>';}
function setActive(view){const activeView=view==='edit-material'?'my-materials':view;document.querySelectorAll('.nav-link').forEach(button=>button.classList.toggle('active',button.dataset.view===activeView));$('#breadcrumb-current').textContent=({dashboard:'Overview',browse:'Explore materials','my-materials':'My uploads',upload:'Share a resource','edit-material':'Edit material',review:'Review materials',subjects:'Manage subjects',users:'Manage users',profile:'My profile'})[view]||'Overview';}
function dashboardHeroMarkup(uploadCount){
  return '<section class="dashboard-hero">'+
    '<div class="hero-copy"><span class="pill">Built for students, shared by students</span><p class="welcome-kicker">WELCOME BACK, '+esc((state.user?.name||'STUDENT').split(' ')[0].toUpperCase())+'</p><h1>Better resources.<br><em>Stronger learning.</em></h1><p>Discover and share quality academic materials with students across Nepal. Notes, past papers, guides and more — all in one trusted place.</p>'+
    '<div class="hero-actions"><button class="button button-primary" data-view="browse">Browse materials <span>→</span></button><button class="button button-secondary" data-view="upload">＋ Share a resource</button></div>'+
    '<div class="trust-row"><span><b>'+state.materials.length+'</b> Resources</span><i></i><span><b>'+state.subjects.length+'</b> Subjects</span><i></i><span><b>'+uploadCount+'</b> My uploads</span></div></div>'+
    '<div class="hero-art" aria-hidden="true"><div class="art-glow"></div><div class="paper paper-back"><div></div><div></div><div></div></div><div class="paper paper-main"><div class="paper-top"><span>PDF</span><span class="status-pill approved">Approved</span></div><h3>Data Structures</h3><p>Complete semester notes</p><div class="paper-lines"><i></i><i></i><i></i><i></i></div><div class="paper-footer"><span>Academic resource</span><span class="round-check">✓</span></div></div><div class="floating-card"><span class="download-mark">↓</span><span><b>Learn together</b><small>Helping students succeed</small></span></div></div>'+
  '</section>';
}
async function renderView(view){
  if(state.user?.role==='Student'&&!state.user.profile_picture_url&&view!=='profile'){toast('Add a profile picture to complete your student profile.');view='profile';}
  if(!canAccessView(state.user?.role,view)){toast('Your account does not have access to that page.',true);view='dashboard';}
  state.view=view;setActive(view);$('#sidebar').classList.remove('open');
  const root=$('#page-content');
  try{
    if(view==='dashboard'){
      await Promise.all([loadSubjects(),request('/materials?limit=6')]).then(([,data])=>{state.materials=data.data.materials||[];});
      const mine=state.user.role==='Student'?await request('/materials/mine?limit=1'):null;
      root.innerHTML=dashboardHeroMarkup(mine?.data?.pagination?.total??'—')+
        '<section class="section how"><div class="section-head"><span class="eyebrow">Simple and useful</span><h2>Share knowledge in three steps</h2><p>A focused platform that makes finding and contributing study resources easy.</p></div><div class="steps"><article class="step"><span class="step-num">01</span><span class="step-icon">⌕</span><h3>Find what you need</h3><p>Search by subject, semester or material type.</p></article><article class="step"><span class="step-num">02</span><span class="step-icon">↓</span><h3>Learn with confidence</h3><p>Preview approved resources and download for study.</p></article><article class="step"><span class="step-num">03</span><span class="step-icon">＋</span><h3>Give something back</h3><p>Upload your own notes and help the next student.</p></article></div></section>'+
        '<section class="section-block account-section"><div class="section-heading"><div><span class="eyebrow">YOUR PROFILE</span><h2>Account information</h2></div></div><div class="account-grid"><div class="account-item"><small>Full name</small><strong>'+esc(state.user.name||'Not available')+'</strong></div><div class="account-item"><small>Email address</small><strong>'+esc(state.user.email||'Not available')+'</strong></div><div class="account-item"><small>Account role</small><strong>'+esc(state.user.role||'Not available')+'</strong></div><div class="account-item"><small>Joined on</small><strong>'+esc(state.user.created_at?new Date(state.user.created_at).toLocaleDateString(undefined,{year:'numeric',month:'long',day:'numeric'}):'Not available')+'</strong></div></div></section>'+
        '<section class="section recent"><div class="section-heading-row"><div><span class="eyebrow">FRESH FROM THE COMMUNITY</span><h2>Recently approved</h2></div><button class="text-button" data-view="browse">View all <span>→</span></button></div><div class="material-grid">'+(state.materials.map(m=>materialCard(m)).join('')||empty('No resources yet','Be the first to share a study resource.'))+'</div></section>'+
        '<section class="section subjects-section"><div class="section-heading-row"><div><span class="eyebrow">FIND YOUR SUBJECT</span><h2>Browse by subject</h2></div></div><div class="subject-chips">'+state.subjects.map(s=>'<button class="subject-chip" data-subject="'+s.id+'">'+esc(s.subject_name)+' · '+s.material_count+'</button>').join('')+'</div></section>';
    } else if(view==='profile'){
      const picture=profileImageUrl(state.user);
      const missingPicture=state.user.role==='Student'&&!picture;
      root.innerHTML=pageHeader('YOUR ACCOUNT','My profile','Manage your personal details and profile picture.')+
        '<div class="profile-layout"><section class="profile-photo-card"><div class="profile-photo">'+(picture?'<img src="'+esc(picture)+'" alt="Your profile picture">':esc(initials(state.user.name)))+'</div><div><h2>'+esc(state.user.name)+'</h2><p>'+esc(state.user.email)+'</p><p class="hint">'+esc(state.user.role)+' account</p></div></section>'+
        '<section class="profile-form-card"><h2 class="form-section-title">Personal details</h2><form class="form-card" id="profile-form"><div class="form-grid"><div class="field"><label for="profile-name">Full name</label><input id="profile-name" name="name" minlength="2" maxlength="100" required value="'+esc(state.user.name)+'"></div><div class="field"><label for="profile-email">Email address</label><input id="profile-email" name="email" type="email" maxlength="254" required value="'+esc(state.user.email)+'"></div><div class="field wide file-drop"><label for="profile-picture">Profile picture '+(missingPicture?'*':'(optional replacement)')+'</label><input id="profile-picture" name="profilePicture" type="file" accept=".jpg,.jpeg,.png,image/jpeg,image/png" '+(missingPicture?'required':'')+'><p class="hint">JPG or PNG, up to 5 MB. '+(state.user.role==='Student'?'Student accounts must always have a profile picture.':'Profile picture is optional for administrators.')+'</p></div></div><div class="form-actions"><button class="button button-primary" type="submit">Save profile</button></div></form>'+
        (state.user.role==='Student'?'<div class="profile-danger-zone"><h3>Delete account</h3><p>This permanently deletes your student account and the materials you uploaded. Enter your password to confirm.</p><button class="button button-danger" type="button" data-delete-account>Delete my account</button></div>':'')+
        '</section></div>';
    } else if(view==='users'){
      const data=await request('/admin/users?limit=100');state.users=data.data.users||[];
      const editing=state.editingUserId?state.users.find(user=>String(user.id)===String(state.editingUserId)):null;
      const form=editing
        ?'<section class="people-form-card"><h2 class="form-section-title">Edit student account</h2><form class="form-card" id="edit-student-form" data-user-id="'+esc(editing.id)+'"><div class="form-grid"><div class="field"><label for="edit-student-name">Full name</label><input id="edit-student-name" name="name" minlength="2" maxlength="100" required value="'+esc(editing.name)+'"></div><div class="field"><label for="edit-student-email">Email address</label><input id="edit-student-email" name="email" type="email" maxlength="254" required value="'+esc(editing.email)+'"></div><div class="field wide file-drop"><label for="edit-student-picture">Replace profile picture '+(editing.profile_picture_url?'(optional)':'*')+'</label><input id="edit-student-picture" name="profilePicture" type="file" accept=".jpg,.jpeg,.png,image/jpeg,image/png" '+(editing.profile_picture_url?'':'required')+'></div></div><div class="form-actions"><button class="button button-primary" type="submit">Save student</button><button class="button button-soft" type="button" data-cancel-user-edit>Cancel</button></div></form></section>'
        :'<section class="people-form-card"><h2 class="form-section-title">Add a student</h2><form class="form-card" id="create-student-form"><div class="form-grid"><div class="field"><label for="new-student-name">Full name *</label><input id="new-student-name" name="name" minlength="2" maxlength="100" required></div><div class="field"><label for="new-student-email">Email address *</label><input id="new-student-email" name="email" type="email" maxlength="254" required></div><div class="field"><label for="new-student-password">Temporary password *</label><input id="new-student-password" name="password" type="password" minlength="8" maxlength="72" required></div><div class="field file-drop"><label for="new-student-picture">Profile picture *</label><input id="new-student-picture" name="profilePicture" type="file" accept=".jpg,.jpeg,.png,image/jpeg,image/png" required></div></div><p class="hint">New accounts created here are Student accounts. A profile picture is required.</p><div class="form-actions"><button class="button button-primary" type="submit">Create student</button></div></form></section>';
      root.innerHTML=pageHeader('ADMINISTRATION','Manage users','Create, update and remove student accounts.')+form+
        '<div class="people-toolbar"><input class="toolbar-input" id="users-search" placeholder="Search students by name or email"><span class="hint">'+state.users.length+' students displayed</span></div>'+
        '<div class="people-table-wrap"><table class="people-table"><thead><tr><th>Student</th><th>Email</th><th>Joined</th><th>Actions</th></tr></thead><tbody>'+
        (state.users.map(user=>'<tr><td><div class="student-person"><span class="student-photo">'+(user.profile_picture_url?'<img src="'+esc(new URL(user.profile_picture_url,API).href)+'" alt="">':esc(initials(user.name)))+'</span><strong>'+esc(user.name)+'</strong></div></td><td>'+esc(user.email)+'</td><td>'+esc(new Date(user.created_at).toLocaleDateString())+'</td><td><div class="person-actions"><button class="button button-soft button-small" data-edit-user="'+esc(user.id)+'">Edit</button><button class="button button-danger button-small" data-delete-user="'+esc(user.id)+'">Delete</button></div></td></tr>').join('')||'<tr><td colspan="4">No student accounts found.</td></tr>')+
        '</tbody></table></div>';
    } else if(view==='browse'){
      await loadSubjects();
      const query=new URLSearchParams(Object.fromEntries(Object.entries(state.filters).filter(([,v])=>v)));
      query.set('page',state.page);query.set('limit','9');
      const data=await request('/materials?'+query.toString());state.materials=data.data.materials||[];
      root.innerHTML=pageHeader('RESOURCE LIBRARY','Explore materials','Search notes and resources shared by students.')+'<form class="toolbar" id="filter-form"><input class="toolbar-input" name="q" placeholder="Search by title or keyword..." value="'+esc(state.filters.q)+'"><select class="toolbar-input" name="subjectId">'+subjectOptions(state.filters.subjectId)+'</select><input class="toolbar-input" name="semester" type="number" min="1" placeholder="Semester" value="'+esc(state.filters.semester)+'"><input class="toolbar-input" name="materialType" placeholder="Material type" value="'+esc(state.filters.materialType)+'"><button class="button button-primary" type="submit">Search</button><button class="button button-soft" type="button" id="clear-filters">Clear</button></form><div class="material-grid">'+(state.materials.map(m=>materialCard(m)).join('')||empty('No matching materials','Try another keyword or remove some filters.'))+'</div><div class="pagination"><button id="prev-page" '+(state.page<=1?'disabled':'')+'>← Previous</button><span class="hint">Page '+data.data.pagination.page+' of '+Math.max(1,data.data.pagination.pages)+'</span><button id="next-page" '+(state.page>=data.data.pagination.pages?'disabled':'')+'>Next →</button></div>';
    } else if(view==='my-materials'){
      const data=await request('/materials/mine?limit=50');state.myMaterials=data.data.materials||[];
      root.innerHTML=pageHeader('YOUR CONTRIBUTIONS','My uploads','Keep track of your shared materials and review status.','<button class="button button-primary" data-view="upload">＋ Share resource</button>')+'<div class="material-grid">'+(state.myMaterials.map(m=>materialCard(m,'<button class="button button-soft button-small" data-edit-material="'+m.id+'">Edit</button><button class="button button-danger button-small" data-delete-material="'+m.id+'">Delete</button>')).join('')||empty('Nothing shared yet','Upload your first set of notes or study material.','<button class="button button-primary" data-view="upload">Share a resource</button>'))+'</div>';
    } else if(view==='upload'){
      await loadSubjects();
      root.innerHTML=materialFormMarkup();
    } else if(view==='edit-material'){
      if(!state.editingMaterialId) throw new Error('Choose a material from My uploads before editing it.');
      const data=await request('/materials/'+encodeURIComponent(state.editingMaterialId));
      const material=data.data.material;
      if(String(material.uploader_id)!==String(state.user.id)) throw new Error('You can only edit materials that you uploaded.');
      await loadSubjects();
      root.innerHTML=materialFormMarkup(material);
    } else if(view==='review'){
      const data=await request('/admin/materials?limit=50');state.adminMaterials=data.data.materials||[];
      root.innerHTML=pageHeader('ADMINISTRATION','Review materials','Approve useful uploads or reject resources that need changes.')+'<div class="toolbar"><select class="toolbar-input" id="review-status"><option value="">All statuses</option><option>Pending</option><option>Approved</option><option>Rejected</option></select><input class="toolbar-input" id="review-search" placeholder="Search materials..."></div><div class="material-grid" id="review-grid">'+state.adminMaterials.map(m=>materialCard(m,m.status==='Pending'?'<button class="button button-primary button-small" data-review="'+m.id+'" data-status="Approved">Approve</button><button class="button button-danger button-small" data-review="'+m.id+'" data-status="Rejected">Reject</button>':'<button class="button button-danger button-small" data-admin-delete="'+m.id+'">Delete</button>')).join('')+'</div>';
    } else if(view==='subjects'){
      await loadSubjects();
      root.innerHTML=pageHeader('ADMINISTRATION','Manage subjects','Keep the subject list organized for the student community.')+'<form class="inline-form" id="subject-form"><input class="toolbar-input" name="subjectName" required minlength="2" maxlength="120" placeholder="Enter a new subject name"><button class="button button-primary">Add subject</button></form><div class="table-card"><table class="data-table"><thead><tr><th>Subject</th><th>Approved materials</th><th>Action</th></tr></thead><tbody>'+state.subjects.map(s=>'<tr><td><strong>'+esc(s.subject_name)+'</strong></td><td>'+s.material_count+'</td><td><div class="subject-row-actions"><button class="button button-soft button-small placeholder-control" type="button" aria-disabled="true" title="Subject editing will be implemented in a later sprint">Edit</button><button class="button button-danger button-small" data-delete-subject="'+s.id+'">Delete</button></div></td></tr>').join('')+'</tbody></table></div>';
    }
  }catch(error){root.innerHTML=pageHeader('STUDYSWAP','Could not load this page',error.message)+'<button class="button button-primary" id="retry-view">Try again</button>';$('#retry-view').onclick=()=>renderView(state.view);}
}
$('#login-tab').addEventListener('click',()=>showAuth('login'));
$('#register-tab').addEventListener('click',()=>showAuth('register'));
$('#auth-form').addEventListener('submit',async event=>{
  event.preventDefault();
  const form=new FormData(event.currentTarget);
  const register=!$('#name-field').hidden;
  const validation=validateAuthForm({
    mode:register?'register':'login',
    name:form.get('name'),
    email:form.get('email'),
    password:form.get('password'),
  });
  $('#auth-message').textContent='';
  if(!validation.valid){
    $('#auth-message').textContent=validation.errors.join(' ');
    const fieldId=validation.field==='name'?'auth-name':validation.field==='email'?'auth-email':'auth-password';
    const field=$('#'+fieldId);
    field.setAttribute('aria-invalid','true');
    field.setCustomValidity(validation.errors[0]);
    field.reportValidity();
    return;
  }

  let requestBody;
  if(register){
    const selectedPicture=form.get('profilePicture');
    const pictureValidation=validateProfilePicture(selectedPicture,{required:true});
    if(!pictureValidation.valid){$('#auth-message').textContent=pictureValidation.errors.join(' ');return;}
    requestBody=new FormData();
    requestBody.set('name',validation.values.name);
    requestBody.set('email',validation.values.email);
    requestBody.set('password',validation.values.password);
    requestBody.set('profilePicture',selectedPicture);
  }else{
    requestBody=JSON.stringify({email:validation.values.email,password:validation.values.password});
  }
  const button=$('#auth-submit');
  button.disabled=true;
  button.textContent=register?'Creating account...':'Signing in...';
  try{
    const data=await request(register?'/auth/register':'/auth/login',{method:'POST',body:requestBody});
    state.user=data.data.user;
    $('#auth-form').reset();
    showApp();
    toast(register?'Your account has been created.':'Welcome back!');
  }catch(error){
    $('#auth-message').textContent=error.message;
  }finally{
    button.disabled=false;
    button.innerHTML=register?'Create account <span>→</span>':'Sign in <span>→</span>';
  }
});
$('#auth-form').addEventListener('input',event=>{
  if(event.target.matches('input')){
    event.target.setCustomValidity('');
    event.target.removeAttribute('aria-invalid');
    $('#auth-message').textContent='';
  }
});
$('#logout-button').addEventListener('click',async()=>{try{await request('/auth/logout',{method:'POST'});}catch{}state.user=null;showAuth();toast('You have signed out.');});
document.addEventListener('click',async event=>{
  const view=event.target.closest('[data-view]');if(view){event.preventDefault();renderView(view.dataset.view);return;}
  const subject=event.target.closest('[data-subject]');if(subject){state.filters={q:'',subjectId:subject.dataset.subject,semester:'',materialType:''};state.page=1;renderView('browse');return;}
  const edit=event.target.closest('[data-edit-material]');if(edit){state.editingMaterialId=edit.dataset.editMaterial;renderView('edit-material');return;}
  if(event.target.closest('[data-cancel-edit]')){state.editingMaterialId=null;renderView('my-materials');return;}
  const remove=event.target.closest('[data-delete-material]');if(remove&&confirm('Delete this material permanently?')){try{await request('/materials/'+remove.dataset.deleteMaterial,{method:'DELETE'});toast('Material deleted.');renderView('my-materials');}catch(error){toast(error.message,true);}return;}
  const review=event.target.closest('[data-review]');if(review){let rejectionReason=null;if(review.dataset.status==='Rejected'){rejectionReason=prompt('Why are you rejecting this material? (Optional)');if(rejectionReason===null)return;}try{await request('/admin/materials/'+review.dataset.review+'/status',{method:'PATCH',body:JSON.stringify({status:review.dataset.status,rejectionReason})});toast('Material '+review.dataset.status.toLowerCase()+'.');renderView('review');}catch(error){toast(error.message,true);}return;}
  const adminDelete=event.target.closest('[data-admin-delete]');if(adminDelete&&confirm('Permanently delete this material?')){try{await request('/admin/materials/'+adminDelete.dataset.adminDelete,{method:'DELETE'});toast('Material removed.');renderView('review');}catch(error){toast(error.message,true);}return;}
  const editUser=event.target.closest('[data-edit-user]');if(editUser){state.editingUserId=editUser.dataset.editUser;renderView('users');return;}
  if(event.target.closest('[data-cancel-user-edit]')){state.editingUserId=null;renderView('users');return;}
  const deleteUser=event.target.closest('[data-delete-user]');if(deleteUser&&confirm('Delete this student account and all materials uploaded by this student?')){try{await request('/admin/users/'+deleteUser.dataset.deleteUser,{method:'DELETE'});toast('Student account deleted.');state.editingUserId=null;renderView('users');}catch(error){toast(error.message,true);}return;}
  if(event.target.closest('[data-delete-account]')){if(!confirm('This permanently deletes your account and uploaded materials. Continue?'))return;const password=prompt('Enter your password to confirm account deletion:');if(!password)return;try{await request('/auth/account',{method:'DELETE',body:JSON.stringify({password})});state.user=null;showAuth();toast('Your account has been deleted.');}catch(error){toast(error.message,true);}return;}
  const deleteSubject=event.target.closest('[data-delete-subject]');if(deleteSubject&&confirm('Delete this subject? Subjects used by materials cannot be deleted.')){try{await request('/subjects/'+deleteSubject.dataset.deleteSubject,{method:'DELETE'});toast('Subject deleted.');renderView('subjects');}catch(error){toast(error.message,true);}return;}
});
document.addEventListener('submit',async event=>{
  if(event.target.id==='filter-form'){event.preventDefault();const values=Object.fromEntries(new FormData(event.target));state.filters=values;state.page=1;renderView('browse');}
  if(event.target.id==='material-form'){
    event.preventDefault();
    const formElement=event.target;
    const editing=formElement.dataset.mode==='edit';
    const form=new FormData(formElement);
    const validation=validateMaterialForm(form,{hasExistingFiles:formElement.dataset.hasExistingFiles==='true'});
    if(!validation.valid){toast(validation.errors.join(' '),true);return;}
    Object.entries(validation.values).forEach(([name,value])=>form.set(name,value));
    const button=formElement.querySelector('button[type="submit"]');
    button.disabled=true;
    button.textContent=editing?'Saving changes...':'Uploading...';
    try{
      const path=editing?'/materials/'+encodeURIComponent(state.editingMaterialId):'/materials';
      await request(path,{method:editing?'PUT':'POST',body:form});
      toast(editing?'Material updated and sent for review.':'Uploaded! Your resource is pending admin review.');
      state.editingMaterialId=null;
      renderView('my-materials');
    }catch(error){
      toast(error.message,true);
      button.disabled=false;
      button.textContent=editing?'Save changes':'Submit for review →';
    }
  }
  if(event.target.id==='subject-form'){event.preventDefault();const subjectName=new FormData(event.target).get('subjectName');try{await request('/subjects',{method:'POST',body:JSON.stringify({subjectName})});toast('Subject added.');renderView('subjects');}catch(error){toast(error.message,true);}}
  if(event.target.id==='profile-form'){
    event.preventDefault();
    const form=new FormData(event.target);
    const picture=form.get('profilePicture');
    const validation=validateProfilePicture(picture,{required:state.user.role==='Student'&&!state.user.profile_picture_url});
    if(!validation.valid){toast(validation.errors.join(' '),true);return;}
    if(!picture||!picture.size)form.delete('profilePicture');
    const button=event.target.querySelector('button[type="submit"]');button.disabled=true;
    try{const data=await request('/auth/profile',{method:'PATCH',body:form});state.user=data.data.user;showApp();toast('Profile saved successfully.');}
    catch(error){toast(error.message,true);button.disabled=false;}
  }
  if(event.target.id==='create-student-form'){
    event.preventDefault();
    const form=new FormData(event.target);
    const authValidation=validateAuthForm({mode:'register',name:form.get('name'),email:form.get('email'),password:form.get('password')});
    const pictureValidation=validateProfilePicture(form.get('profilePicture'),{required:true});
    if(!authValidation.valid||!pictureValidation.valid){toast([...authValidation.errors,...pictureValidation.errors].join(' '),true);return;}
    const button=event.target.querySelector('button[type="submit"]');button.disabled=true;
    try{await request('/admin/users',{method:'POST',body:form});toast('Student account created.');renderView('users');}
    catch(error){toast(error.message,true);button.disabled=false;}
  }
  if(event.target.id==='edit-student-form'){
    event.preventDefault();
    const form=new FormData(event.target);const picture=form.get('profilePicture');
    const validation=validateProfilePicture(picture);
    if(!validation.valid){toast(validation.errors.join(' '),true);return;}
    if(!picture||!picture.size)form.delete('profilePicture');
    const button=event.target.querySelector('button[type="submit"]');button.disabled=true;
    try{await request('/admin/users/'+event.target.dataset.userId,{method:'PATCH',body:form});state.editingUserId=null;toast('Student account updated.');renderView('users');}
    catch(error){toast(error.message,true);button.disabled=false;}
  }
});
document.addEventListener('click',event=>{
  if(event.target.id==='clear-filters'){state.filters={q:'',subjectId:'',semester:'',materialType:''};state.page=1;renderView('browse');}
  if(event.target.id==='prev-page'&&state.page>1){state.page--;renderView('browse');}
  if(event.target.id==='next-page'){state.page++;renderView('browse');}
  if(event.target.id==='mobile-menu')$('#sidebar').classList.toggle('open');
});
document.addEventListener('change',event=>{
  if(event.target.id==='users-search'){
    const query=event.target.value.trim().toLowerCase();
    const filtered=state.users.filter(user=>user.name.toLowerCase().includes(query)||user.email.toLowerCase().includes(query));
    const tbody=$('.people-table tbody');
    if(tbody)tbody.innerHTML=filtered.map(user=>'<tr><td><div class="student-person"><span class="student-photo">'+(user.profile_picture_url?'<img src="'+esc(new URL(user.profile_picture_url,API).href)+'" alt="">':esc(initials(user.name)))+'</span><strong>'+esc(user.name)+'</strong></div></td><td>'+esc(user.email)+'</td><td>'+esc(new Date(user.created_at).toLocaleDateString())+'</td><td><div class="person-actions"><button class="button button-soft button-small" data-edit-user="'+esc(user.id)+'">Edit</button><button class="button button-danger button-small" data-delete-user="'+esc(user.id)+'">Delete</button></div></td></tr>').join('')||'<tr><td colspan="4">No matching students.</td></tr>';
  }
  if(event.target.id==='review-status'||event.target.id==='review-search'){
    const status=$('#review-status').value.toLowerCase();const query=$('#review-search').value.toLowerCase();
    const filtered=state.adminMaterials.filter(m=>(!status||m.status.toLowerCase()===status)&&(!query||m.title.toLowerCase().includes(query)||m.subject_name.toLowerCase().includes(query)));
    $('#review-grid').innerHTML=filtered.map(m=>materialCard(m,m.status==='Pending'?'<button class="button button-primary button-small" data-review="'+m.id+'" data-status="Approved">Approve</button><button class="button button-danger button-small" data-review="'+m.id+'" data-status="Rejected">Reject</button>':'<button class="button button-danger button-small" data-admin-delete="'+m.id+'">Delete</button>')).join('')||empty('No matching submissions','Try a different status or search term.');
  }
});
(async()=>{try{const data=await request('/auth/me');state.user=data.data.user;showApp();}catch{showAuth();}})();