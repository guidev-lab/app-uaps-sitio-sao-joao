
    let APP_NAME='Aplicativo';
    let UNIT_NAME='Unidade de Saúde';

    function applyAppIdentity(){
      document.title=APP_NAME;

      const applicationName=document.querySelector('meta[name="application-name"]');
      if(applicationName)applicationName.setAttribute('content',APP_NAME);

      const appleTitle=document.querySelector('meta[name="apple-mobile-web-app-title"]');
      if(appleTitle)appleTitle.setAttribute('content',APP_NAME);

      document.querySelectorAll('[data-app-name]').forEach(el=>{
        el.textContent=APP_NAME;
      });

      document.querySelectorAll('[data-unit-name]').forEach(el=>{
        el.textContent=UNIT_NAME;
      });

      document.querySelectorAll('[data-app-name-template]').forEach(el=>{
        const template=el.getAttribute('data-app-name-template')||'';
        el.textContent=template.replaceAll('{APP_NAME}',APP_NAME);
      });

      // Usar o manifesto HTTPS estático para instalação confiável da PWA.
      // A identidade exibida na interface continua sendo lida de app-config.json.
      const manifestLink=document.getElementById('appManifest');
      if(manifestLink)manifestLink.setAttribute('href','/manifest.webmanifest');
    }

    async function loadAppConfig(){
      try{
        const response=await fetch('/app-config.json',{cache:'no-store'});
        if(!response.ok)throw new Error(`HTTP ${response.status}`);
        const config=await response.json();

        const configuredName=String(config.appName||'').trim();
        const configuredUnit=String(config.unitName||'').trim();

        if(!configuredName)throw new Error('appName ausente em app-config.json');

        APP_NAME=configuredName;
        if(configuredUnit)UNIT_NAME=configuredUnit;
      }catch(error){
        console.error('Falha ao carregar app-config.json:',error);
      }

      applyAppIdentity();
      return {appName:APP_NAME,unitName:UNIT_NAME};
    }

    function Mascot(size=40){
      const safeSize=Math.max(24,Number(size)||40);
      return `
        <svg
          class="vacinsus-mascot-svg"
          width="${safeSize}"
          height="${safeSize}"
          viewBox="0 0 120 120"
          role="img"
          aria-label="Mascote do aplicativo"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="mascotBody-${safeSize}" x1="22" y1="18" x2="92" y2="104" gradientUnits="userSpaceOnUse">
              <stop offset="0" stop-color="#FFFFFF"/>
              <stop offset="1" stop-color="#EEF4F7"/>
            </linearGradient>
            <filter id="mascotShadow-${safeSize}" x="-20%" y="-20%" width="140%" height="150%">
              <feDropShadow dx="0" dy="5" stdDeviation="5" flood-color="#263120" flood-opacity=".18"/>
            </filter>
          </defs>

          <g filter="url(#mascotShadow-${safeSize})">
            <path
              d="M60 9C51 25 29 42 23 64c-7 26 10 45 37 45s44-19 37-45C91 42 69 25 60 9Z"
              fill="url(#mascotBody-${safeSize})"
              stroke="#DCE8EC"
              stroke-width="2"
            />

            <ellipse class="mascot-eye mascot-eye-left" cx="48" cy="67" rx="3.2" ry="4.2" fill="#41513B"/>
            <ellipse class="mascot-eye mascot-eye-right" cx="72" cy="67" rx="3.2" ry="4.2" fill="#41513B"/>

            <path
              d="M51 80c5 4 13 4 18 0"
              fill="none"
              stroke="#41513B"
              stroke-width="3"
              stroke-linecap="round"
            />

            <ellipse cx="38" cy="76" rx="6" ry="3.7" fill="#F3A9AF" opacity=".70"/>
            <ellipse cx="82" cy="76" rx="6" ry="3.7" fill="#F3A9AF" opacity=".70"/>

            <g transform="translate(76 27)">
              <rect width="27" height="27" rx="8" fill="#1E6FD9"/>
              <path d="M13.5 6.5v14M6.5 13.5h14" stroke="#FFFFFF" stroke-width="3.4" stroke-linecap="round"/>
            </g>
          </g>
        </svg>`;
    }

    function renderMascots(){
      document.querySelectorAll('[data-mascot-size]').forEach(node=>{
        // Os mascotes principais já possuem o SVG no HTML. Recriá-los
        // durante o boot causa parsing, mutação de DOM e recálculo de estilo
        // sem alterar o desenho apresentado.
        if(!node.querySelector('svg')){
          const size=Number(node.dataset.mascotSize||40);
          node.innerHTML=Mascot(size);
        }
        node.setAttribute('role','img');
        node.setAttribute('aria-label',`Mascote do ${APP_NAME}`);
      });

      const splashAppName=document.getElementById('splashAppName');
      const splashUnitName=document.getElementById('splashUnitName');
      if(splashAppName){
        splashAppName.innerHTML=`<span class="app-name-main">${APP_NAME}</span>`;
      }
      if(splashUnitName)splashUnitName.textContent=UNIT_NAME;
    }

    renderMascots();

    const splashScreen=document.getElementById('splashScreen');
    const loginScreen=document.getElementById('loginScreen');
    const responsibleScreen=document.getElementById('responsibleScreen');
    const childScreen=document.getElementById('childScreen');
    const vaccineHistoryScreen=document.getElementById('vaccineHistoryScreen');
    const homeScreen=document.getElementById('homeScreen');
    const calendarScreen=document.getElementById('calendarScreen');
    const vaccineDetailScreen=document.getElementById('vaccineDetailScreen');
    const completionScreen=document.getElementById('completionScreen');
    const recordsHistoryScreen=document.getElementById('recordsHistoryScreen');
    const childrenScreen=document.getElementById('childrenScreen');
    const linkedResponsiblesScreen=document.getElementById('linkedResponsiblesScreen');
    const inviteResponsibleScreen=document.getElementById('inviteResponsibleScreen');
    const profileScreen=document.getElementById('profileScreen');
    const whereToVaccinateScreen=document.getElementById('whereToVaccinateScreen');
    const consistencyScreen=document.getElementById('consistencyScreen');
    const editRecordScreen=document.getElementById('editRecordScreen');
    const notificationScreen=document.getElementById('notificationScreen');
    const adminScreen=document.getElementById('adminScreen');
    const SUPABASE_URL='https://zlxrunrniwwsttixnqws.supabase.co';
    const SUPABASE_PUBLISHABLE_KEY='sb_publishable_s0o0mFOJpJEJ1xt5WbFOGA_mDiLvaEi';
    const supabaseClient=window.supabase.createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
    let currentAuthUser=null;
    let currentUserRole='responsavel';
    let childRegistrationOrigin='onboarding';
    let lastGeneratedInviteId=null;
    let guardianRevocationChannel=null;
    let guardianRevalidationTimer=null;
    let guardianRevalidationInFlight=false;

    const splashStartedAt=performance.now();
    const SPLASH_MIN_VISIBLE_MS=350;
    const SPLASH_EXIT_MS=140;
    let pendingSplashTarget=null;
    let pendingSplashTimer=null;
    // O splash nunca pode bloquear indefinidamente o uso do aplicativo.
    // Se a autenticação/rede ficar pendente, oferecer recuperação explícita
    // sem presumir logout nem apagar dados autenticados locais.
    const splashRecoveryTimer=setTimeout(()=>{
      if(splashScreen.classList.contains('hidden'))return;
      console.warn('Inicialização excedeu o limite de 8 segundos.');
      let action=document.getElementById('splashRetryButton');
      if(action)return;
      const container=splashScreen.querySelector('.splash-mascot-wrap')||splashScreen;
      action=document.createElement('button');
      action.id='splashRetryButton';
      action.type='button';
      action.textContent='Não foi possível concluir a abertura. Tentar novamente';
      action.style.cssText='position:relative;z-index:1000;display:block;max-width:310px;margin:18px auto;padding:12px 16px;border:0;border-radius:12px;background:#fff;color:#1d4ed8;font-weight:700;cursor:pointer';
      action.addEventListener('click',()=>location.reload());
      container.appendChild(action);
    },8000);

    const screenScrollPositions=new Map();
    const navigationTrail=[];
    let currentVisibleScreen=null;
    let isHandlingBrowserBack=false;
    const tabScreens=new Set(['homeScreen','calendarScreen','recordsHistoryScreen','profileScreen']);
    const tabNames=['homeScreen','calendarScreen','recordsHistoryScreen','profileScreen'];
    document.addEventListener('pointerdown',event=>{
      const button=event.target.closest('.bottom-nav .nav-button');
      if(button)button.classList.add('is-pressing');
    },{passive:true});
    ['pointerup','pointercancel'].forEach(type=>document.addEventListener(type,()=>{
      document.querySelectorAll('.bottom-nav .is-pressing').forEach(el=>el.classList.remove('is-pressing'));
    },{passive:true}));
    // Navegação inferior fora das telas roláveis: position:fixed relativo à viewport.
    // Preservar os botões/handlers originais e manter um menu por tela.
    const viewportBottomNavs=new Map();
    // Preparar somente a navegação da tela efetivamente visitada.
    // Evita percorrer, modificar e reinserir barras das outras telas no boot.
    function getScreenBottomNav(screen){
      if(!screen?.id)return null;
      if(viewportBottomNavs.has(screen.id))return viewportBottomNavs.get(screen.id);
      const nav=screen.querySelector(':scope > .bottom-nav');
      if(!nav)return null;
      nav.classList.remove('bottom-nav-visible');
      document.body.appendChild(nav);
      viewportBottomNavs.set(screen.id,nav);
      return nav;
    }
    function applyScreen(screen){
      if(!screen)return;
      if(currentVisibleScreen===screen)return;
      const previous=currentVisibleScreen;
      if(previous&&previous.id){
        screenScrollPositions.set(previous.id,window.scrollY||0);
        if(!isHandlingBrowserBack&&previous!==splashScreen&&previous!==loginScreen){
          navigationTrail.push(previous.id);
          if(navigationTrail.length>35)navigationTrail.shift();
          // O estado da sessão continua em memória: não há navegação de página.
          history.pushState({appScreen:screen.id},'',location.href);
        }
      }
      // Apenas a tela anterior e a nova tela mudam de visibilidade.
      // Evita reescrever classes em todas as 19 telas a cada navegação.
      if(previous&&previous!==screen)previous.classList.add('hidden');
      // A primeira entrada pode ocorrer antes de currentVisibleScreen ser definido.
      // Nesse caso, o splash ainda está visível no DOM e precisa ser ocultado.
      if(screen!==splashScreen){
        splashScreen.classList.add('hidden');
        splashScreen.classList.remove('is-leaving');
        clearTimeout(splashRecoveryTimer);
      }
      screen.classList.remove('hidden');
      currentVisibleScreen=screen;
      // As barras continuam diretamente no body, fora de contêineres roláveis.
      const previousNav=previous?viewportBottomNavs.get(previous.id):null;
      const currentNav=getScreenBottomNav(screen);
      if(previousNav&&previousNav!==currentNav)previousNav.classList.remove('bottom-nav-visible');
      if(currentNav){
        currentNav.classList.add('bottom-nav-visible');
        currentNav.querySelectorAll('.nav-button').forEach((button,index)=>{
          const active=tabNames[index]===screen.id;
          button.classList.toggle('active',active);
          if(active)button.setAttribute('aria-current','page');
          else button.removeAttribute('aria-current');
        });
      }
      const saved=screenScrollPositions.get(screen.id);
      const shouldAnimate=screen!==splashScreen&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      // Nenhuma leitura de geometria (scrollY/offsetWidth) no quadro de entrada.
      // A transição visual não deve competir com a primeira renderização da Home.
      if(shouldAnimate)screen.classList.remove('screen-entering');
      requestAnimationFrame(()=>{
        if(currentVisibleScreen!==screen)return;
        // O splash e a primeira exibição não precisam de restauração.
        // Nas demais trocas, preservamos o retorno ao topo e o histórico de rolagem.
        if(previous&&screen!==splashScreen){
          window.scrollTo({top:saved??0,behavior:'instant'});
        }
        if(shouldAnimate){
          requestAnimationFrame(()=>{
            if(currentVisibleScreen===screen)screen.classList.add('screen-entering');
          });
        }
      });
    }
    function returnToPreviousScreen(fallback=homeScreen){
      const lastId=navigationTrail.pop();
      const previous=lastId&&document.getElementById(lastId);
      const target=previous&&previous!==loginScreen&&previous!==splashScreen?previous:fallback;
      isHandlingBrowserBack=true;
      try{
        if(target===homeScreen)buildHome();
        else if(target===calendarScreen)buildCalendarPage();
        else if(target===profileScreen)buildProfilePage();
        applyScreen(target);
      }finally{isHandlingBrowserBack=false}
    }
    window.addEventListener('popstate',event=>{
      if(!currentVisibleScreen||currentVisibleScreen===loginScreen||currentVisibleScreen===splashScreen)return;
      // Reconciliar a pilha interna com o estado real do histórico Android/browser.
      const targetId=event.state?.appScreen;
      const target=targetId&&document.getElementById(targetId);
      if(target&&target!==loginScreen&&target!==splashScreen){
        if(navigationTrail[navigationTrail.length-1]===targetId)navigationTrail.pop();
        isHandlingBrowserBack=true;
        try{applyScreen(target)}finally{isHandlingBrowserBack=false}
      }else{
        returnToPreviousScreen(homeScreen);
      }
    });

    function showScreen(screen){
      const splashVisible=splashScreen&&!splashScreen.classList.contains('hidden');
      if(!splashVisible&&pendingSplashTimer){clearTimeout(pendingSplashTimer);pendingSplashTimer=null;}
      if(screen&&screen!==splashScreen&&splashVisible){
        pendingSplashTarget=screen;
        const elapsed=performance.now()-splashStartedAt;
        const wait=Math.max(0,SPLASH_MIN_VISIBLE_MS-elapsed);

        if(wait>0){
          clearTimeout(pendingSplashTimer);
          pendingSplashTimer=setTimeout(()=>showScreen(pendingSplashTarget),wait);
          return;
        }

        clearTimeout(pendingSplashTimer);
        pendingSplashTimer=null;
        splashScreen.classList.add('is-leaving');
        setTimeout(()=>{
          const target=pendingSplashTarget||screen;
          splashScreen.classList.remove('is-leaving');
          pendingSplashTarget=null;
          applyScreen(target);
        },SPLASH_EXIT_MS);
        return;
      }

      applyScreen(screen);
    }


    const USER_SCOPED_STORAGE_KEYS=[
      'responsavel',
      'configuracoesResponsavel',
      'criancas',
      'criancaAtual',
      'vacinaSelecionada',
      'notificacoesApp'
    ];
    const ACTIVE_STORAGE_USER_KEY='sessaoUsuarioId';

    function clearUserScopedStorage(){
      USER_SCOPED_STORAGE_KEYS.forEach(key=>localStorage.removeItem(key));
    }

    function resetResponsibleFormUI(){
      const form=document.getElementById('responsibleForm');
      const nameField=document.getElementById('responsibleName');
      const emailField=document.getElementById('responsibleEmail');
      const cpfField=document.getElementById('responsibleCpf');
      const phoneField=document.getElementById('responsiblePhone');
      const addressField=document.getElementById('responsibleAddress');
      const continueButton=document.getElementById('responsibleContinue');

      if(form)form.reset();
      [nameField,emailField,cpfField,phoneField,addressField].forEach(field=>{
        if(!field)return;
        field.value='';
        field.classList.remove('valid','invalid','profile-readonly');
      });
      if(emailField)emailField.readOnly=false;
      document.querySelectorAll('#responsibleScreen .field-error').forEach(error=>error.classList.remove('show'));
      if(continueButton){
        continueButton.disabled=true;
        continueButton.textContent='Continuar';
      }
    }

    function bindStorageToAuthenticatedUser(user){
      const incomingUserId=String(user?.id||'');
      if(!incomingUserId)return;
      const storedUserId=String(localStorage.getItem(ACTIVE_STORAGE_USER_KEY)||'');
      if(storedUserId&&storedUserId!==incomingUserId){
        clearUserScopedStorage();
        resetResponsibleFormUI();
      }
      localStorage.setItem(ACTIVE_STORAGE_USER_KEY,incomingUserId);
    }

    function clearAuthenticatedSessionCache(){
      setHomeLoading(false);
      stopGuardianAccessWatcher();
      clearUserScopedStorage();
      resetResponsibleFormUI();
      localStorage.removeItem(ACTIVE_STORAGE_USER_KEY);
      localStorage.removeItem('loginProvider');
      currentAuthUser=null;
      currentUserRole='responsavel';
    }

    function purgeChildLocalArtifacts(childId){
      const target=String(childId||'');
      if(!target)return;

      let children=[];
      try{children=JSON.parse(localStorage.getItem('criancas')||'[]')||[]}catch{children=[]}
      children=children.filter(child=>String(child?.supabaseId||child?.id||'')!==target);
      localStorage.setItem('criancas',JSON.stringify(children));

      let current=null;
      try{current=JSON.parse(localStorage.getItem('criancaAtual')||'null')}catch{current=null}
      if(current&&String(current?.supabaseId||current?.id||'')===target){
        localStorage.removeItem('criancaAtual');
        localStorage.removeItem('vacinaSelecionada');
      }

      let notifications=[];
      try{notifications=JSON.parse(localStorage.getItem('notificacoesApp')||'[]')||[]}catch{notifications=[]}
      notifications=notifications.filter(item=>String(item?.childId||'')!==target);
      localStorage.setItem('notificacoesApp',JSON.stringify(notifications));
    }

    function purgeRemovedChildrenLocalArtifacts(previousChildren,nextChildren){
      const nextIds=new Set((nextChildren||[]).map(child=>String(child?.supabaseId||child?.id||'')));
      (previousChildren||[]).forEach(child=>{
        const id=String(child?.supabaseId||child?.id||'');
        if(id&&!nextIds.has(id))purgeChildLocalArtifacts(id);
      });
    }

    async function reconcileGuardianAccess({navigate=true}={}){
      if(!currentAuthUser||guardianRevalidationInFlight)return [];
      guardianRevalidationInFlight=true;
      try{
        const before=JSON.parse(localStorage.getItem('criancas')||'[]')||[];
        const previousCurrent=JSON.parse(localStorage.getItem('criancaAtual')||'null');
        const children=await loadChildrenFromSupabase();
        purgeRemovedChildrenLocalArtifacts(before,children);

        const previousCurrentId=String(previousCurrent?.supabaseId||previousCurrent?.id||'');
        const stillAuthorized=!previousCurrentId||children.some(child=>String(child?.supabaseId||child?.id||'')===previousCurrentId);
        if(navigate&&!stillAuthorized){
          if(children.length){
            buildHome();
            showScreen(homeScreen);
          }else{
            childRegistrationOrigin='onboarding';
            resetChildForm();
            showScreen(childScreen);
          }
        }
        return children;
      }catch(err){
        console.error('Falha ao revalidar acesso às crianças:',err);
        return [];
      }finally{
        guardianRevalidationInFlight=false;
      }
    }

    async function handleGuardianRevocationEvent(payload){
      const childId=payload?.new?.child_id||payload?.old?.child_id;
      if(childId)purgeChildLocalArtifacts(childId);
      await reconcileGuardianAccess({navigate:true});
    }

    function stopGuardianAccessWatcher(){
      if(guardianRevocationChannel){
        try{supabaseClient.removeChannel(guardianRevocationChannel)}catch{}
        guardianRevocationChannel=null;
      }
      if(guardianRevalidationTimer){
        clearInterval(guardianRevalidationTimer);
        guardianRevalidationTimer=null;
      }
    }

    function startGuardianAccessWatcher(){
      stopGuardianAccessWatcher();
      if(!currentAuthUser)return;
      const userId=currentAuthUser.id;
      guardianRevocationChannel=supabaseClient
        .channel(`guardian-revocations-${userId}`)
        .on('postgres_changes',{
          event:'INSERT',
          schema:'public',
          table:'guardian_access_revocations',
          filter:`revoked_user_id=eq.${userId}`
        },payload=>{handleGuardianRevocationEvent(payload)})
        .subscribe();

      // Fallback de segurança: se o Realtime estiver indisponível, o acesso
      // é revalidado periodicamente no servidor e os dados locais são limpos.
      guardianRevalidationTimer=setInterval(()=>{
        if(document.visibilityState==='visible')reconcileGuardianAccess({navigate:true});
      },30000);
    }

    function formatCpfDisplay(value){
      const d=String(value||'').replace(/\D/g,'').slice(0,11);
      if(d.length!==11)return value||'';
      return d.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/,'$1.$2.$3-$4');
    }

    function profileToResponsible(profile,user){
      if(!profile)return null;
      return {
        userId:profile.user_id||user?.id||null,
        nome:profile.full_name||'',
        email:profile.email||user?.email||'',
        cpf:formatCpfDisplay(profile.cpf||''),
        telefone:profile.phone||'',
        endereco:profile.address||'',
        role:profile.role||'responsavel'
      };
    }

    function responsibleIsComplete(responsible){
      return !!(responsible&&validateName(responsible.nome||'')&&validateEmail(responsible.email||'')&&validateCPF(responsible.cpf||'')&&validatePhone(responsible.telefone||'')&&validateAddress(responsible.endereco||''));
    }

    async function saveResponsibleToSupabase(responsible){
      if(!currentAuthUser)throw new Error('Usuário não autenticado.');
      const {data,error}=await supabaseClient.rpc('save_own_profile_safe',{
        p_full_name:responsible.nome.trim(),
        p_cpf:String(responsible.cpf||'').replace(/\D/g,''),
        p_phone:responsible.telefone.trim(),
        p_address:responsible.endereco.trim()
      });
      if(error)throw error;
      if(!data?.ok)throw new Error(data?.message||'Atualização de perfil bloqueada pelo servidor.');
      const cached=profileToResponsible(data.data,currentAuthUser);
      localStorage.setItem('responsavel',JSON.stringify(cached));
      return cached;
    }

    async function loadResponsibleFromSupabase(user){
      if(!user)return null;
      const {data,error}=await supabaseClient.from('profiles').select('user_id,full_name,email,cpf,phone,address,role,notify_day_before,notify_today,notify_late_weekly,notify_access').eq('user_id',user.id).maybeSingle();
      if(error)throw error;
      if(!data)return null;
      // O papel administrativo nunca é confiado ao campo role do perfil.
      // A autorização real é resolvida pelo backend diretamente pela allowlist.
      currentUserRole='responsavel';
      let responsible=profileToResponsible(data,user);
      const local=JSON.parse(localStorage.getItem('responsavel')||'null');
      if(!responsibleIsComplete(responsible)&&local&&local.userId===user.id&&responsibleIsComplete(local)){
        responsible=await saveResponsibleToSupabase(local);
      }else{
        localStorage.setItem('responsavel',JSON.stringify(responsible));
      }
      localStorage.setItem('configuracoesResponsavel',JSON.stringify({
        lembreteUmDiaAntes:data.notify_day_before!==false,
        lembreteAtrasadas:data.notify_late_weekly!==false
      }));
      return responsible;
    }

    function prepareResponsibleFromAuth(user){
      if(!user)return;

      const previousUserId=String(currentAuthUser?.id||'');
      const incomingUserId=String(user.id||'');

      // Se a autenticação mudou de conta dentro da mesma execução do app,
      // apaga qualquer dado visual remanescente antes de preencher a nova conta.
      if(previousUserId&&incomingUserId&&previousUserId!==incomingUserId){
        clearUserScopedStorage();
        resetResponsibleFormUI();
      }

      bindStorageToAuthenticatedUser(user);
      currentAuthUser=user;
      startGuardianAccessWatcher();
      localStorage.setItem('loginProvider','google');

      const email=String(user.email||'').trim();
      const metadata=user.user_metadata||{};

      if(responsibleEmail){
        responsibleEmail.readOnly=false;
        responsibleEmail.classList.remove('profile-readonly','valid','invalid');
        responsibleEmail.value='';
        responsibleEmail.value=email;
        responsibleEmail.readOnly=true;
        responsibleEmail.classList.add('profile-readonly');
      }

      if(responsibleName){
        responsibleName.value=metadata.full_name||metadata.name||'';
      }
    }

    function childDbToLocal(row,localMatch){
      const cached=localMatch||{};
      return {
        ...cached,
        id:row.id,
        supabaseId:row.id,
        nome:row.full_name||cached.nome||'',
        cpf:formatCpfDisplay(row.cpf||cached.cpf||''),
        dataNascimento:row.birth_date||cached.dataNascimento||'',
        endereco:row.address||cached.endereco||'',
        cns:row.cns||cached.cns||'',
        sexo:row.sex||cached.sexo||'',
        unidade:row.unit_name||cached.unidade||'UAPS Sítio São João',
        historicoInicial:Array.isArray(cached.historicoInicial)?cached.historicoInicial:[],
        responsaveisVinculados:Array.isArray(cached.responsaveisVinculados)?cached.responsaveisVinculados:[],
        convitesResponsaveis:Array.isArray(cached.convitesResponsaveis)?cached.convitesResponsaveis:[],
        auditoriaResponsaveis:Array.isArray(cached.auditoriaResponsaveis)?cached.auditoriaResponsaveis:[]
      };
    }

    function localChildMatchesRow(local,row){
      if(!local||!row)return false;
      if(String(local.supabaseId||local.id||'')===String(row.id))return true;
      const localCpf=String(local.cpf||'').replace(/\D/g,'');
      const rowCpf=String(row.cpf||'').replace(/\D/g,'');
      return !!(localCpf&&rowCpf&&localCpf===rowCpf&&local.dataNascimento===row.birth_date);
    }

    async function createChildInSupabase(localChild){
      if(!currentAuthUser)throw new Error('Usuário não autenticado.');
      const {data,error}=await supabaseClient.rpc('create_child_safe',{
        p_full_name:localChild.nome.trim(),
        p_cpf:String(localChild.cpf||'').replace(/\D/g,''),
        p_birth_date:localChild.dataNascimento,
        p_address:localChild.endereco.trim(),
        p_cns:localChild.cns||null,
        p_sex:localChild.sexo||null,
        p_unit_name:localChild.unidade||'UAPS Sítio São João'
      });
      if(error)throw error;
      if(!data?.ok){
        const err=new Error(data?.message||'Cadastro da criança bloqueado pelo servidor.');
        err.code=data?.error_code||'';
        throw err;
      }
      return childDbToLocal(data.data,localChild);
    }

    function localStatusToDb(record){
      if(record?.status==='pendente_revisao')return 'pendente_revisao';
      if(record?.status==='concluida'||record?.resposta==='realizada')return 'realizada';
      if(record?.resposta==='nao_sei')return 'pendente_revisao';
      if(record?.status==='atrasada')return 'atrasada';
      return 'nao_realizada';
    }
    function dbStatusToLocal(row){
      if(row.status==='realizada')return {status:'concluida',resposta:'realizada'};
      if(row.status==='pendente_revisao')return {status:'pendente_revisao',resposta:row.reported_as_completed===true?'realizada':'nao_sei'};
      return {status:'atrasada',resposta:'nao_realizada'};
    }
    function vaccinationDbToLocal(row){
      const v=vaccineSchedule.find(item=>item.id===row.vaccine_code)||{};const mapped=dbStatusToLocal(row);
      return {supabaseRecordId:row.id,vacinaId:row.vaccine_code,vacina:v.nome||row.vaccine_code,dose:v.dose||'',idadeIndicada:v.grupo||'',dataPrevista:row.expected_date||null,dataAplicacao:row.application_date||null,dataAplicacaoDesconhecida:row.application_date_unknown===true,resposta:mapped.resposta,status:mapped.status,relatadaComoRealizada:row.reported_as_completed===true,motivoRevisao:row.review_reason||null,observacoes:row.notes||'',dataRegistro:row.created_at||new Date().toISOString(),dataUltimaEdicao:row.updated_at||null};
    }

    function influenzaAnnualDbToLocal(row){
      return {
        supabaseRecordId:row.id,
        vacinaId:`influenza-annual-${row.season_year}`,
        vacina:'Influenza',
        dose:`Dose anual ${row.season_year}`,
        idadeIndicada:`Temporada ${row.season_year}`,
        dataPrevista:row.expected_date||null,
        dataAplicacao:row.application_date||null,
        dataAplicacaoDesconhecida:row.application_date_unknown===true,
        resposta:'realizada',
        status:'concluida',
        relatadaComoRealizada:true,
        motivoRevisao:null,
        observacoes:row.notes||'',
        dataRegistro:row.created_at||new Date().toISOString(),
        dataUltimaEdicao:row.updated_at||null,
        isInfluenzaAnnual:true,
        seasonYear:Number(row.season_year)
      };
    }

    async function saveInfluenzaAnnualRecordToSupabase(child,record,operation='upsert'){
      const {data,error}=await supabaseClient.rpc('mutate_influenza_annual_record_safe',{
        p_operation:operation,
        p_child_id:child.supabaseId||child.id,
        p_season_year:Number(record.seasonYear),
        p_application_date:operation==='delete'?null:(record.dataAplicacao||null),
        p_application_date_unknown:operation==='delete'?false:(record.dataAplicacaoDesconhecida===true),
        p_notes:operation==='delete'?null:(record.observacoes||null),
        p_record_id:record.supabaseRecordId||null
      });
      if(error)throw error;
      if(!data?.ok)throw new Error(data?.message||'Operação da dose anual de influenza bloqueada pelo servidor.');
      return data.data;
    }

    async function setChildCovidProduct(child,product){
      const {data,error}=await supabaseClient.rpc('set_child_covid_product_safe',{
        p_child_id:child.supabaseId||child.id,
        p_product:product
      });
      if(error)throw error;
      if(!data?.ok)throw new Error(data?.message||'Não foi possível salvar o imunizante contra Covid-19.');
      child.covidProduct=data.data?.product||product;
      saveCurrentChild(child);
      return child.covidProduct;
    }
    async function saveVaccinationRecordToSupabase(child,record){
      const {data,error}=await supabaseClient.rpc('mutate_vaccination_record_safe',{
        p_operation:'upsert',
        p_child_id:child.supabaseId||child.id,
        p_vaccine_code:record.vacinaId,
        p_expected_date:record.dataPrevista||null,
        p_application_date:record.dataAplicacao||null,
        p_status:localStatusToDb(record),
        p_application_date_unknown:record.dataAplicacaoDesconhecida===true,
        p_notes:record.observacoes||null,
        p_record_id:record.supabaseRecordId||null
      });
      if(error)throw error;
      if(!data?.ok)throw new Error(data?.message||'Operação vacinal bloqueada pelo servidor.');
      return data.data;
    }
    async function loadVaccinationRecordsForChild(child){
      const childId=child.supabaseId||child.id;
      const [
        {data:regular,error:regularError},
        {data:annual,error:annualError},
        {data:covidSchedule,error:covidError}
      ]=await Promise.all([
        supabaseClient.from('vaccination_records').select('*').eq('child_id',childId).order('created_at',{ascending:true}),
        supabaseClient.from('influenza_annual_records').select('*').eq('child_id',childId).order('season_year',{ascending:true}),
        supabaseClient.from('child_covid_schedule').select('child_id,product').eq('child_id',childId).maybeSingle()
      ]);
      if(regularError)throw regularError;
      if(annualError)throw annualError;
      if(covidError)throw covidError;
      child.covidProduct=covidSchedule?.product||null;
      return [
        ...(regular||[]).map(vaccinationDbToLocal),
        ...(annual||[]).map(influenzaAnnualDbToLocal)
      ];
    }
    async function syncVaccinationHistory(child){
      // O servidor é a fonte canônica do histórico compartilhado.
      // Nunca reenviamos automaticamente o cache local ao carregar a criança,
      // pois um cache antigo de outro responsável poderia sobrescrever um
      // registro mais recente feito por alguém também vinculado.
      child.historicoInicial=await loadVaccinationRecordsForChild(child);
      return child;
    }

    async function loadMyGuardianLinks(){
      if(!currentAuthUser)return [];
      const {data,error}=await supabaseClient
        .from('child_guardians')
        .select('child_id,user_id,is_primary,linked_at')
        .eq('user_id',currentAuthUser.id)
        .order('linked_at',{ascending:true});
      if(error)throw error;
      return data||[];
    }


    function getChildSaveUserMessage(error){
      const code=String(error?.code||'').trim();
      const raw=String(error?.message||error?.details||error?.hint||error||'').toLowerCase();
      if(code==='23505'||raw.includes('children_cpf_unique_when_present')||raw.includes('duplicate key')){
        return 'Não foi possível cadastrar esta criança porque esse CPF já está associado a um cadastro existente. Para evitar duplicidade e proteger os dados da criança, o acesso deve ser feito por convite de um responsável já vinculado.';
      }
      if(code==='42501'||raw.includes('row-level security')||raw.includes('permission denied')){
        return 'Não foi possível cadastrar esta criança porque esta conta não tem permissão para criar ou alterar esse cadastro.';
      }
      if(!navigator.onLine)return 'Você está sem conexão. Reconecte-se à internet e tente novamente.';
      return 'Não foi possível salvar os dados da criança agora. Tente novamente em alguns instantes.';
    }

    async function loadChildrenFromSupabase(){
      if(!currentAuthUser)return [];

      // A criança só entra na lista do usuário quando existe um vínculo real em child_guardians.
      const guardianLinks=await loadMyGuardianLinks();
      const childIds=[...new Set(guardianLinks.map(link=>link.child_id).filter(Boolean))];
      let rows=[];
      if(childIds.length){
        const {data,error}=await supabaseClient
          .from('children')
          .select('id,full_name,cpf,birth_date,address,cns,sex,unit_name,created_by,created_at,updated_at,vaccination_records(*),influenza_annual_records(*),child_covid_schedule(child_id,product)')
          .in('id',childIds)
          .order('created_at',{ascending:true});
        if(error){
          // Fallback compatível para projetos com relacionamento PostgREST
          // ainda não exposto no schema cache. Preserva RLS e o fluxo anterior.
          console.warn('Consulta agregada indisponível; usando histórico individual:',error);
          const fallback=await supabaseClient.from('children')
            .select('id,full_name,cpf,birth_date,address,cns,sex,unit_name,created_by,created_at,updated_at')
            .in('id',childIds).order('created_at',{ascending:true});
          if(fallback.error)throw fallback.error;
          rows=fallback.data||[];
        }else{
          rows=(data||[]).map(row=>({...row,
            vaccination_records:(row.vaccination_records||[]).slice().sort((a,b)=>String(a.created_at||'').localeCompare(String(b.created_at||''))),
            influenza_annual_records:(row.influenza_annual_records||[]).slice().sort((a,b)=>Number(a.season_year)-Number(b.season_year))
          }));
        }
      }

      const localChildren=JSON.parse(localStorage.getItem('criancas')||'[]');
      const currentLocal=JSON.parse(localStorage.getItem('criancaAtual')||'null');

      const merged=rows.map(row=>{
        const child=childDbToLocal(row,localChildren.find(local=>localChildMatchesRow(local,row)));
        const link=guardianLinks.find(item=>String(item.child_id)===String(row.id));
        child.vinculoResponsavel={
          userId:currentAuthUser.id,
          principal:!!link?.is_primary,
          vinculadoEm:link?.linked_at||null
        };
        return child;
      });

      // Os históricos pertencem a crianças independentes: sincronizar em paralelo
      // preserva a ordem da lista e mantém as políticas RLS em cada consulta.
      const syncedChildren=await Promise.all(merged.map(async (child,index)=>{
        const embedded=rows[index];
        if(Array.isArray(embedded?.vaccination_records)&&Array.isArray(embedded?.influenza_annual_records)&&Object.prototype.hasOwnProperty.call(embedded,'child_covid_schedule')){
          const covidRelation=embedded.child_covid_schedule;
          const covidItem=Array.isArray(covidRelation)?covidRelation[0]:covidRelation;
          child.covidProduct=covidItem?.product||null;
          child.historicoInicial=[
            ...embedded.vaccination_records.map(vaccinationDbToLocal),
            ...embedded.influenza_annual_records.map(influenzaAnnualDbToLocal)
          ];
          return child;
        }
        try{return await syncVaccinationHistory(child)}
        catch(err){
          console.error('Falha ao sincronizar histórico vacinal:',err);
          return child;
        }
      }));
      merged.splice(0,merged.length,...syncedChildren);
      purgeRemovedChildrenLocalArtifacts(localChildren,merged);
      localStorage.setItem('criancas',JSON.stringify(merged));
      const previousCurrent=currentLocal&&merged.find(item=>localChildMatchesRow(currentLocal,{id:item.id,cpf:item.cpf,birth_date:item.dataNascimento}));
      if(previousCurrent)localStorage.setItem('criancaAtual',JSON.stringify(previousCurrent));
      else if(merged.length)localStorage.setItem('criancaAtual',JSON.stringify(merged[0]));
      else localStorage.removeItem('criancaAtual');
      return merged;
    }

    function getInviteUserMessage(error,fallback='Não foi possível concluir esta ação com o convite. Tente novamente.'){
      const raw=String(
        error?.message||
        error?.error_description||
        error?.error||
        error||
        ''
      ).trim();

      const normalized=raw.toLowerCase();

      if(normalized.includes('invite expired')||normalized.includes('invitation expired')){
        return 'Este convite expirou. Peça ao responsável principal para enviar um novo convite.';
      }
      if(normalized.includes('invite is not pending')||normalized.includes('only pending invitations')){
        return 'Este convite não está mais pendente. Ele pode já ter sido aceito, recusado, cancelado ou expirado.';
      }
      if(normalized.includes('invite email does not match')||normalized.includes('authenticated account')){
        return 'Esta conta Google não corresponde ao Gmail que recebeu o convite.';
      }
      if(normalized.includes('invite not found')){
        return 'Este convite não foi encontrado ou não está mais disponível.';
      }
      if(normalized.includes('already linked')){
        return 'Esta conta já possui acesso à criança.';
      }
      if(normalized.includes('already')&&normalized.includes('invite')){
        return 'Já existe um convite pendente para este e-mail.';
      }
      if(normalized.includes('not authorized')||normalized.includes('not allowed')){
        return 'Você não tem permissão para realizar esta ação neste convite.';
      }
      if(normalized.includes('authentication required')){
        return 'Sua sessão expirou. Entre novamente com a conta Google correta.';
      }
      if(normalized.includes('network')||normalized.includes('fetch')||normalized.includes('connection')){
        return 'Não foi possível conectar ao servidor. Verifique sua internet e tente novamente.';
      }

      return fallback;
    }

    async function copyInviteLinkWithFeedback(inviteUrl){
      try{
        if(!navigator.clipboard?.writeText)throw new Error('clipboard unavailable');
        await navigator.clipboard.writeText(inviteUrl);
        alert('Link do convite copiado com sucesso.');
      }catch(error){
        console.error('Falha ao copiar link do convite:',error);
        alert('Não foi possível copiar o link automaticamente. Tente novamente ou envie o convite por e-mail.');
      }
    }

    function askGuardianInviteDecision(invite,email){
      return new Promise(resolve=>{
        const overlay=document.createElement('div');
        overlay.style.cssText='position:fixed;inset:0;z-index:200000;background:rgba(7,28,50,.64);display:flex;align-items:center;justify-content:center;padding:22px;box-sizing:border-box';
        overlay.setAttribute('role','presentation');
        const dialog=document.createElement('section');
        dialog.setAttribute('role','dialog');
        dialog.setAttribute('aria-modal','true');
        dialog.setAttribute('aria-label','Convite de compartilhamento');
        dialog.style.cssText='width:min(100%,430px);background:#fff;border-radius:22px;padding:24px 20px;box-shadow:0 20px 70px #001a3359;color:#153c5e';
        dialog.innerHTML='<h2 style="margin:0 0 12px;font-size:21px">Convite para acompanhar vacinação</h2><p style="font-size:14px;line-height:1.6;margin:0 0 12px">Esta conta recebeu um convite para acompanhar o calendário e o histórico vacinal de uma criança.</p><p style="font-size:13px;margin:0 0 12px"><strong>Conta Google:</strong> <span id="guardianDecisionEmail"></span></p><p style="font-size:12px;color:#52697b;margin:0 0 19px">Aceite somente se reconhecer o convite. Decidir depois não cancela o convite.</p><div style="display:grid;gap:9px"><button type="button" data-choice="accept" class="primary-btn">Aceitar convite</button><button type="button" data-choice="later" class="secondary-btn">Decidir depois</button><button type="button" data-choice="reject" class="secondary-btn">Recusar convite</button></div>';
        dialog.querySelector('#guardianDecisionEmail').textContent=email;
        overlay.appendChild(dialog);document.body.appendChild(overlay);
        const finish=choice=>{document.removeEventListener('keydown',key);overlay.remove();resolve(choice)};
        dialog.querySelectorAll('[data-choice]').forEach(btn=>btn.addEventListener('click',()=>{
          const choice=btn.dataset.choice;
          if(choice==='reject'&&!window.confirm('Tem certeza de que deseja recusar este convite?'))return;
          finish(choice);
        }));
        overlay.addEventListener('click',e=>{if(e.target===overlay)finish('later')});
        const key=e=>{if(e.key==='Escape')finish('later')};
        document.addEventListener('keydown',key);
        dialog.querySelector('[data-choice="accept"]').focus();
      });
    }

    // Uma única avaliação de convites por conta, mesmo se a inicialização disparar em paralelo.
    const pendingInviteProcessingByUser=new Map();
    async function processPendingGuardianInvites(user){
      const processingKey=String(user?.id||'');
      if(processingKey&&pendingInviteProcessingByUser.has(processingKey)){
        return pendingInviteProcessingByUser.get(processingKey);
      }
      const processing=(async()=>processPendingGuardianInvitesOnce(user))();
      if(processingKey)pendingInviteProcessingByUser.set(processingKey,processing);
      try{return await processing}
      finally{
        if(processingKey&&pendingInviteProcessingByUser.get(processingKey)===processing){
          pendingInviteProcessingByUser.delete(processingKey);
        }
      }
    }

    async function processPendingGuardianInvitesOnce(user){
      const email=String(user?.email||'').trim().toLowerCase();
      if(!user?.id||!email)return {accepted:0,declined:0,failed:0,childIds:[]};

      const ctx=getInviteContextFromUrl();

      let query=supabaseClient
        .from('guardian_invites')
        .select('id,child_id,invited_email,invite_code,status,created_at,expires_at')
        .eq('status','pending')
        .ilike('invited_email',email)
        .gt('expires_at',new Date().toISOString())
        .order('created_at',{ascending:true});

      if(ctx.inviteCode){
        query=query.eq('invite_code',ctx.inviteCode);
      }

      const {data,error}=await query;
      if(error)throw error;

      let accepted=0;
      let declined=0;
      let failed=0;
      const childIds=[];

      for(const invite of data||[]){
        const decision=await askGuardianInviteDecision(invite,email);
        if(decision==='later')continue;

        if(decision==='reject'){
          const {data:rejectResult,error:rejectError}=await supabaseClient
            .rpc('reject_guardian_invite_safe',{p_invite_id:invite.id});

          if(rejectError||!rejectResult?.ok){
            failed++;
            console.error('Falha ao recusar convite:',rejectError||rejectResult);
            alert(getInviteUserMessage(rejectError||rejectResult,'Não foi possível recusar o convite agora. Tente novamente.'));
          }else{
            declined++;
            alert('Convite recusado. Nenhum acesso à criança foi criado para esta conta.');
            if(ctx.inviteCode===invite.invite_code&&ctx.invitedEmail===email){
              clearPendingInviteContext();
            }
          }
          continue;
        }

        const {data:acceptResult,error:updateError}=await supabaseClient
          .rpc('accept_guardian_invite_safe',{p_invite_id:invite.id});

        if(updateError||!acceptResult?.ok){
          failed++;
          console.error('Falha ao aceitar convite:',updateError||acceptResult);
          alert(getInviteUserMessage(updateError||acceptResult,'Não foi possível aceitar o convite agora. Tente novamente.'));
          continue;
        }

        localStorage.setItem('accountCreationOrigin','guardian_invite');
        accepted++;
        childIds.push(invite.child_id);
        alert('Convite aceito com sucesso. Seu acesso à criança foi vinculado a esta conta.');

        if(ctx.inviteCode===invite.invite_code&&ctx.invitedEmail===email){
          clearPendingInviteContext();
        }
      }

      return {accepted,declined,failed,childIds};
    }

    const PENDING_INVITE_CONTEXT_KEY='guardianInviteContext';
    const PENDING_PUSH_CONTEXT_KEY='pushNavigationContext';

    function getPushNavigationContextFromUrl(){
      const params=new URLSearchParams(window.location.search);
      const fromUrl={
        notification:String(params.get('notification')||'').trim(),
        open:String(params.get('open')||'').trim(),
        childId:String(params.get('child')||'').trim(),
        vaccineCode:String(params.get('vaccine')||'').trim()
      };

      if(fromUrl.notification||fromUrl.open||fromUrl.childId||fromUrl.vaccineCode){
        sessionStorage.setItem(PENDING_PUSH_CONTEXT_KEY,JSON.stringify(fromUrl));
        return fromUrl;
      }

      try{
        const stored=JSON.parse(sessionStorage.getItem(PENDING_PUSH_CONTEXT_KEY)||'null');
        if(stored&&(stored.notification||stored.open||stored.childId||stored.vaccineCode)){
          return {
            notification:String(stored.notification||'').trim(),
            open:String(stored.open||'').trim(),
            childId:String(stored.childId||'').trim(),
            vaccineCode:String(stored.vaccineCode||'').trim()
          };
        }
      }catch{}

      return {notification:'',open:'',childId:'',vaccineCode:''};
    }

    function clearPushNavigationContext(){
      sessionStorage.removeItem(PENDING_PUSH_CONTEXT_KEY);
      const url=new URL(window.location.href);
      url.searchParams.delete('notification');
      url.searchParams.delete('open');
      url.searchParams.delete('child');
      url.searchParams.delete('vaccine');
      history.replaceState({},document.title,url.pathname+url.search+url.hash);
    }

    function routePushNavigation(children=[]){
      const ctx=getPushNavigationContextFromUrl();
      if(!ctx.notification&&!ctx.open&&!ctx.childId&&!ctx.vaccineCode)return false;

      const list=Array.isArray(children)&&children.length
        ? children
        : (JSON.parse(localStorage.getItem('criancas')||'[]')||[]);

      const targetChild=ctx.childId
        ? list.find(child=>String(child?.supabaseId||child?.id||'')===ctx.childId)
        : null;

      if(ctx.childId&&!targetChild){
        console.warn('Contexto de push ignorado: criança não está acessível para esta conta.',ctx.childId);
        clearPushNavigationContext();
        if(list.length){
          const fallback=list[0];
          localStorage.setItem('criancaAtual',JSON.stringify(fallback));
          buildHome();
          showScreen(homeScreen);
        }
        return true;
      }

      if(targetChild){
        localStorage.setItem('criancaAtual',JSON.stringify(targetChild));
      }

      if(ctx.open==='responsibles'){
        clearPushNavigationContext();
        openLinkedResponsibles();
        return true;
      }

      if(ctx.vaccineCode){
        const selected=targetChild||JSON.parse(localStorage.getItem('criancaAtual')||'null');
        const vaccine=selected
          ? (getCalendar(selected).find(item=>String(item.id)===ctx.vaccineCode)
            ||vaccineSchedule.find(item=>String(item.id)===ctx.vaccineCode))
          : null;

        clearPushNavigationContext();

        if(selected&&vaccine){
          buildHome();
          openVaccineDetail(vaccine.id);
          return true;
        }

        console.warn('Contexto de push ignorado: vacina não encontrada ou indisponível.',ctx.vaccineCode);
        if(selected){
          buildHome();
          showScreen(homeScreen);
        }
        return true;
      }

      clearPushNavigationContext();
      if(targetChild){
        buildHome();
        showScreen(homeScreen);
        return true;
      }

      return false;
    }

    function getInviteContextFromUrl(){
      const params=new URLSearchParams(window.location.search);
      const fromUrl={
        inviteCode:String(params.get('invite')||'').trim(),
        invitedEmail:String(params.get('email')||'').trim().toLowerCase()
      };

      if(fromUrl.inviteCode&&fromUrl.invitedEmail){
        sessionStorage.setItem(PENDING_INVITE_CONTEXT_KEY,JSON.stringify(fromUrl));
        return fromUrl;
      }

      try{
        const stored=JSON.parse(sessionStorage.getItem(PENDING_INVITE_CONTEXT_KEY)||'null');
        if(stored?.inviteCode&&stored?.invitedEmail){
          return {
            inviteCode:String(stored.inviteCode).trim(),
            invitedEmail:String(stored.invitedEmail).trim().toLowerCase()
          };
        }
      }catch{}

      return {inviteCode:'',invitedEmail:''};
    }

    function clearPendingInviteContext(){
      sessionStorage.removeItem(PENDING_INVITE_CONTEXT_KEY);
      const url=new URL(window.location.href);
      url.searchParams.delete('invite');
      url.searchParams.delete('email');
      history.replaceState({},document.title,url.pathname+url.search+url.hash);
    }

    function updateInviteOnboardingUI(isInvited,user=null){
      const notice=document.getElementById('inviteOriginNotice');
      const emailNode=document.getElementById('inviteOriginEmail');
      const ctx=getInviteContextFromUrl();
      const email=String(user?.email||ctx.invitedEmail||'').trim().toLowerCase();

      if(notice)notice.classList.toggle('hidden',!isInvited);
      if(emailNode)emailNode.textContent=email||'conta convidada';

      if(isInvited){
        localStorage.setItem('accountCreationOrigin','guardian_invite');
        document.body.dataset.onboardingOrigin='guardian_invite';
      }else{
        delete document.body.dataset.onboardingOrigin;
      }
    }

    async function resolveInviteContextState(user){
      const ctx=getInviteContextFromUrl();
      const email=String(user?.email||'').trim().toLowerCase();

      if(!ctx.inviteCode||!ctx.invitedEmail){
        return {hasContext:false,terminal:false,status:null,invite:null};
      }

      const {data:invite,error}=await supabaseClient
        .from('guardian_invites')
        .select('id,child_id,invited_email,invite_code,status,invited_by,accepted_by,accepted_at,rejected_by,rejected_at,created_at,expires_at')
        .eq('invite_code',ctx.inviteCode)
        .ilike('invited_email',email)
        .maybeSingle();

      if(error)throw error;

      if(!invite){
        alert('Este link de convite não é válido para esta conta ou não existe mais.');
        clearPendingInviteContext();
        return {hasContext:true,terminal:true,status:'invalid',invite:null};
      }

      let status=String(invite.status||'').toLowerCase();

      // Se o prazo venceu antes da rotina automática, registra a expiração agora.
      if(status==='pending'&&new Date(invite.expires_at).getTime()<=Date.now()){
        const {data:expireResult,error:expireError}=await supabaseClient
          .rpc('expire_guardian_invite_safe',{p_invite_id:invite.id});

        if(expireError||!expireResult?.ok){
          console.error('Falha ao registrar expiração do convite:',expireError||expireResult);
        }else{
          status='expired';
          invite.status='expired';
        }
      }

      if(status==='pending'){
        return {hasContext:true,terminal:false,status:'pending',invite};
      }

      if(status==='accepted'){
        const acceptedByCurrent=String(invite.accepted_by||'')===String(user?.id||'');

        if(!acceptedByCurrent){
          alert('Este convite já foi aceito e não pode ser utilizado novamente por outra conta.');
          clearPendingInviteContext();
          return {hasContext:true,terminal:true,status:'accepted_other',invite};
        }

        // Um convite aceito cujo vínculo foi posteriormente removido deve ser tratado como acesso revogado.
        const {data:guardianLink,error:linkError}=await supabaseClient
          .from('child_guardians')
          .select('child_id,user_id')
          .eq('child_id',invite.child_id)
          .eq('user_id',user.id)
          .maybeSingle();

        if(linkError)console.error('Falha ao conferir vínculo do convite aceito:',linkError);

        if(!guardianLink){
          alert('O acesso concedido por este convite foi revogado. Peça ao responsável principal para enviar um novo convite.');
          clearPendingInviteContext();
          return {hasContext:true,terminal:true,status:'revoked',invite};
        }

        localStorage.setItem('accountCreationOrigin','guardian_invite');
        alert('Este convite já foi aceito por esta conta. O acesso à criança já está vinculado.');
        clearPendingInviteContext();
        return {hasContext:true,terminal:true,status:'accepted',invite};
      }

      if(status==='expired'){
        alert('Este convite expirou. Peça ao responsável principal para enviar um novo convite.');
        clearPendingInviteContext();
        return {hasContext:true,terminal:true,status:'expired',invite};
      }

      if(status==='cancelled'){
        alert('Este convite foi cancelado ou revogado pelo responsável e não pode mais ser utilizado. Peça um novo convite.');
        clearPendingInviteContext();
        return {hasContext:true,terminal:true,status:'cancelled',invite};
      }

      if(status==='rejected'){
        alert('Este convite foi recusado e não pode mais ser utilizado. Para ter acesso, será necessário receber um novo convite.');
        clearPendingInviteContext();
        return {hasContext:true,terminal:true,status:'rejected',invite};
      }

      alert('Este convite não está mais disponível para uso.');
      clearPendingInviteContext();
      return {hasContext:true,terminal:true,status:status||'invalid',invite};
    }

    async function getMatchingPendingInvites(user){
      const email=String(user?.email||'').trim().toLowerCase();
      if(!user?.id||!email)return [];
      const {data,error}=await supabaseClient
        .from('guardian_invites')
        .select('id,child_id,invited_email,invite_code,status,created_at,expires_at')
        .eq('status','pending')
        .ilike('invited_email',email)
        .gt('expires_at',new Date().toISOString())
        .order('created_at',{ascending:true});
      if(error)throw error;
      return data||[];
    }

    async function validateInviteLoginEmail(user){
      const ctx=getInviteContextFromUrl();
      if(!ctx.invitedEmail)return true;

      const signedEmail=String(user?.email||'').trim().toLowerCase();
      if(signedEmail===ctx.invitedEmail)return true;

      // O contexto do convite é preservado para a próxima tentativa.
      // A conta errada é imediatamente desconectada e nunca chega ao aceite.
      alert(`Este convite pertence a ${ctx.invitedEmail}. A conta ${signedEmail||'selecionada'} não pode aceitar este convite. Entre com exatamente o Gmail convidado.`);

      await supabaseClient.auth.signOut();
      clearAuthenticatedSessionCache();
      currentAuthUser=null;
      currentUserRole='responsavel';
      showScreen(loginScreen);
      return false;
    }

    function restoreOfflineShellFromCache(user=null){
      try{
        const activeUserId=String(localStorage.getItem(ACTIVE_STORAGE_USER_KEY)||'');
        const responsible=JSON.parse(localStorage.getItem('responsavel')||'null');
        const children=JSON.parse(localStorage.getItem('criancas')||'[]')||[];
        let child=JSON.parse(localStorage.getItem('criancaAtual')||'null');

        if(!activeUserId||!responsible||String(responsible.userId||'')!==activeUserId){
          return false;
        }

        if(user&&String(user.id||'')!==activeUserId){
          return false;
        }

        // Preserva a identidade da sessão já vinculada ao cache local sem exigir rede.
        // O logout explícito continua limpando ACTIVE_STORAGE_USER_KEY e os dados do usuário.
        if(user){
          prepareResponsibleFromAuth(user);
        }else if(!currentAuthUser){
          currentAuthUser={
            id:activeUserId,
            email:String(responsible.email||''),
            user_metadata:{full_name:responsible.nome||''}
          };
        }

        if(children.length){
          const currentId=String(child?.supabaseId||child?.id||'');
          const cachedCurrent=children.find(item=>String(item?.supabaseId||item?.id||'')===currentId);
          child=cachedCurrent||children[0];
          localStorage.setItem('criancaAtual',JSON.stringify(child));
          refreshNotifications(false);
          buildHome();
          showScreen(homeScreen);
          return true;
        }

        if(responsibleIsComplete(responsible)){
          buildProfilePage();
          showScreen(profileScreen);
          return true;
        }

        return false;
      }catch(err){
        console.error('Falha ao restaurar app shell offline:',err);
        return false;
      }
    }

    async function routeInitialSession(){
      let session=null;
      try{
        // Não aguardar indefinidamente uma resposta do SDK de autenticação.
        // O timeout não apaga tokens ou dados locais; o catch mostra o login.
        const authResult=await Promise.race([
          supabaseClient.auth.getSession(),
          new Promise((_,reject)=>setTimeout(()=>reject(new Error('Tempo limite para restaurar sessão.')),6500))
        ]);
        const {data:{session:storedSession},error}=authResult;
        if(error)throw error;
        session=storedSession;

        if(!session){
          if(!navigator.onLine&&restoreOfflineShellFromCache())return;
          clearAuthenticatedSessionCache();
          showScreen(loginScreen);
          return;
        }

        if(!(await validateInviteLoginEmail(session.user)))return;

        prepareResponsibleFromAuth(session.user);

        // Offline: usa somente os dados locais já sincronizados. Não força novo login
        // e não tenta validar convites, vínculos ou dados remotos até a conexão voltar.
        if(!navigator.onLine&&restoreOfflineShellFromCache(session.user))return;

        // Renderização antecipada apenas após o Supabase confirmar o usuário.
        // Nunca reutilizar cache de outra conta nem antecipar fluxos de convite.
        const inviteFromUrl=getInviteContextFromUrl();
        const canPreviewCache=!inviteFromUrl.inviteCode&&!inviteFromUrl.invitedEmail;
        if(canPreviewCache){
          const cachedHomeShown=restoreOfflineShellFromCache(session.user);
          if(!cachedHomeShown){
            setHomeLoading(true);
            showScreen(homeScreen);
          }
        }

        // Consultas independentes seguem em paralelo sem alterar as regras de segurança.
        const [responsible]=await Promise.all([
          loadResponsibleFromSupabase(session.user),
          refreshCurrentUserRole(),
          loadSystemConfigurationFromSupabase()
        ]);

        const inviteContextState=await resolveInviteContextState(session.user);

        // Links terminais não iniciam onboarding por convite novamente.
        const matchingInvites=inviteContextState.terminal
          ? []
          : await getMatchingPendingInvites(session.user);
        const invitedFlow=!inviteContextState.terminal&&matchingInvites.length>0;
        if(invitedFlow){
          localStorage.setItem('accountCreationOrigin','guardian_invite');
          document.body.dataset.onboardingOrigin='guardian_invite';
        }

        let children=[];
        if(responsibleIsComplete(responsible)){
          const inviteResult=inviteContextState.terminal
            ? {accepted:0,declined:0,failed:0,childIds:[]}
            : await processPendingGuardianInvites(session.user);

          children=await loadChildrenFromSupabase();

          if(invitedFlow && inviteResult.accepted>0 && !children.length){
            throw new Error('O convite foi aceito, mas o vínculo da criança ainda não ficou disponível.');
          }
        }

        const child=JSON.parse(localStorage.getItem('criancaAtual')||'null');

        if(responsibleIsComplete(responsible)&&child&&children.length){
          refreshNotifications(false);
          buildHome();
          syncExistingPushSubscription();
          if(routePushNavigation(children))return;
          // A inicialização pode terminar depois que a Home em cache já permitiu
          // ao usuário navegar. Não sobrescrever a aba escolhida com a Home.
          // Restrições de conta/convites continuam sendo verificadas acima.
          const userIsAlreadyBrowsing=currentVisibleScreen
            && currentVisibleScreen!==splashScreen
            && currentVisibleScreen!==loginScreen
            && currentVisibleScreen!==homeScreen;
          if(canPreviewCache&&userIsAlreadyBrowsing){
            if(currentVisibleScreen===profileScreen)buildProfilePage();
            return;
          }
          showScreen(homeScreen);
          return;
        }

        if(responsibleIsComplete(responsible)){
          if(invitedFlow){
            const refreshedInvites=await getMatchingPendingInvites(session.user);
            if(refreshedInvites.length){
              // O modal já informa sobre o convite: não mostrar alerta nativo redundante.
              const inviteResult=await processPendingGuardianInvites(session.user);
              children=await loadChildrenFromSupabase();
              if(inviteResult.accepted>0&&children.length){
                buildHome();
                if(routePushNavigation(children))return;
                showScreen(homeScreen);
                return;
              }

              if(invitedFlow){
                alert('Seu perfil está pronto. Para acessar a criança, é necessário aceitar o convite. Você não precisa cadastrar a criança novamente.');
                showScreen(responsibleScreen);
                return;
              }
            }
          }
          if(inviteContextState.terminal){
            buildProfilePage();
            showScreen(profileScreen);
            return;
          }

          childRegistrationOrigin='onboarding';
          resetChildForm();
          showScreen(childScreen);
          return;
        }

        // Se o link terminou expirado/cancelado/recusado antes de existir um perfil,
        // não cria cadastro independente silenciosamente a partir daquele convite.
        if(inviteContextState.terminal&&!responsible){
          await supabaseClient.auth.signOut();
          clearAuthenticatedSessionCache();
          showScreen(loginScreen);
          return;
        }

        if(responsible){
          responsibleName.value=responsible.nome||session.user.user_metadata?.full_name||session.user.user_metadata?.name||'';
          responsibleEmail.readOnly=false;
          responsibleEmail.value=String(session.user.email||'').trim();
          responsibleEmail.readOnly=true;
          responsibleEmail.classList.add('profile-readonly');
          responsibleCpf.value=responsible.cpf||'';
          responsiblePhone.value=responsible.telefone||'';
          responsibleAddress.value=responsible.endereco||'';
          checkResponsible();
        }

        updateInviteOnboardingUI(invitedFlow,session.user);
        showScreen(responsibleScreen);
      }catch(err){
        console.error('Falha ao restaurar sessão:',err);

        // Falha de rede não equivale a logout. Se já existe cache autenticado,
        // mantém o app utilizável com os últimos dados sincronizados.
        if(!navigator.onLine&&restoreOfflineShellFromCache(session?.user||null))return;

        const ctx=getInviteContextFromUrl();
        if(ctx.inviteCode||ctx.invitedEmail){
          alert(getInviteUserMessage(err,'Não foi possível verificar este convite agora. Tente novamente em instantes.'));
        }
        showScreen(loginScreen);
      }
    }
    window.__uapsGoogleLoginReady=true;
    async function loginSocial(provider){
      if(provider!=='google')return;
      if(location.protocol==='file:'){alert('Para testar o login Google, abra o app por http://localhost ou por uma URL publicada, como a Vercel.');return}

      const ctx=getInviteContextFromUrl();
      const pushCtx=getPushNavigationContextFromUrl();
      const redirectUrl=new URL('https://app-uaps-sitio-sao-joao.vercel.app');

      if(ctx.inviteCode&&ctx.invitedEmail){
        redirectUrl.searchParams.set('invite',ctx.inviteCode);
        redirectUrl.searchParams.set('email',ctx.invitedEmail);
        sessionStorage.setItem(PENDING_INVITE_CONTEXT_KEY,JSON.stringify(ctx));
      }

      if(pushCtx.notification)redirectUrl.searchParams.set('notification',pushCtx.notification);
      if(pushCtx.open)redirectUrl.searchParams.set('open',pushCtx.open);
      if(pushCtx.childId)redirectUrl.searchParams.set('child',pushCtx.childId);
      if(pushCtx.vaccineCode)redirectUrl.searchParams.set('vaccine',pushCtx.vaccineCode);
      if(pushCtx.notification||pushCtx.open||pushCtx.childId||pushCtx.vaccineCode){
        sessionStorage.setItem(PENDING_PUSH_CONTEXT_KEY,JSON.stringify(pushCtx));
      }

      const queryParams={
        // O logout do Supabase encerra a sessão do app, mas o Google pode manter
        // a conta do navegador ativa. Forçamos a seleção para permitir trocar
        // de Gmail com segurança em cada novo login.
        prompt:'select_account'
      };
      if(ctx.invitedEmail){
        // Ajuda o Google a destacar a conta correta; a validação real continua sendo feita após o OAuth.
        queryParams.login_hint=ctx.invitedEmail;
      }

      const {error}=await supabaseClient.auth.signInWithOAuth({
        provider:'google',
        options:{
          redirectTo:redirectUrl.toString(),
          queryParams
        }
      });

      if(error){
        console.error(error);
        alert('Não foi possível abrir o login com Google. Tente novamente em instantes.');
      }
    }

    supabaseClient.auth.onAuthStateChange(async(event,session)=>{
      if(session?.user){
        const validInviteEmail=await validateInviteLoginEmail(session.user);
        if(!validInviteEmail)return;
        prepareResponsibleFromAuth(session.user);
      }
      if(event==='SIGNED_OUT'){
        clearAuthenticatedSessionCache();
        showScreen(loginScreen);
      }
    });

    window.addEventListener('focus',()=>{if(currentAuthUser)reconcileGuardianAccess({navigate:true})});
    document.addEventListener('visibilitychange',()=>{
      if(document.visibilityState==='visible'&&currentAuthUser)reconcileGuardianAccess({navigate:true});
    });

    // Recuperação de boot: uma chamada de autenticação/rede pendente não pode
    // manter a apresentação inicial indefinidamente. Não apaga a sessão.
    const SPLASH_BOOT_TIMEOUT_MS=12000;
    const bootSessionRecoveryTimer=setTimeout(()=>{
      if(currentVisibleScreen||splashScreen.classList.contains('hidden'))return;
      console.warn('Inicialização excedeu o limite; exibindo acesso para nova tentativa.');
      pendingSplashTarget=null;
      if(pendingSplashTimer){
        clearTimeout(pendingSplashTimer);
        pendingSplashTimer=null;
      }
      splashScreen.classList.remove('is-leaving');
      applyScreen(loginScreen);
    },SPLASH_BOOT_TIMEOUT_MS);
    Promise.resolve().then(()=>routeInitialSession()).catch(error=>{
      console.error('Erro inesperado ao iniciar sessão:',error);
      if(!currentVisibleScreen&&splashScreen&&!splashScreen.classList.contains('hidden')){
        showScreen(loginScreen);
      }
    }).finally(()=>{
      clearTimeout(bootSessionRecoveryTimer);
    });

    function validateName(v){return /^[A-Za-zÀ-ÖØ-öø-ÿ'´`.-]+(?:\s+[A-Za-zÀ-ÖØ-öø-ÿ'´`.-]+)+$/.test(v.trim())}
    function validateEmail(v){return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())}
    function validatePhone(v){const d=v.replace(/\D/g,'');return d.length===10||d.length===11}
    function validateAddress(v){const c=v.trim();return c.length>=5&&/[A-Za-zÀ-ÖØ-öø-ÿ]/.test(c)}
    function validateCPF(value){const cpf=value.replace(/\D/g,'');if(cpf.length!==11||/^(\d)\1{10}$/.test(cpf))return false;let sum=0;for(let i=0;i<9;i++)sum+=Number(cpf[i])*(10-i);let digit=(sum*10)%11;if(digit===10)digit=0;if(digit!==Number(cpf[9]))return false;sum=0;for(let i=0;i<10;i++)sum+=Number(cpf[i])*(11-i);digit=(sum*10)%11;if(digit===10)digit=0;return digit===Number(cpf[10])}
    function fieldState(field,error,valid){field.classList.remove('valid','invalid');error.classList.remove('show');if(!field.value)return;if(valid)field.classList.add('valid');else{field.classList.add('invalid');error.classList.add('show')}}
    function maskCPF(input){let v=input.value.replace(/\D/g,'').slice(0,11);v=v.replace(/(\d{3})(\d)/,'$1.$2').replace(/(\d{3})(\d)/,'$1.$2').replace(/(\d{3})(\d{1,2})$/,'$1-$2');input.value=v}
    function maskPhone(input){let v=input.value.replace(/\D/g,'').slice(0,11);if(v.length>10)v=v.replace(/^(\d{2})(\d{5})(\d{4})$/,'($1) $2-$3');else if(v.length>6)v=v.replace(/^(\d{2})(\d{4})(\d{0,4})$/,'($1) $2-$3');else if(v.length>2)v=v.replace(/^(\d{2})(\d*)$/,'($1) $2');input.value=v}

    const responsibleForm=document.getElementById('responsibleForm');
    const responsibleName=document.getElementById('responsibleName');
    const responsibleEmail=document.getElementById('responsibleEmail');
    const responsibleCpf=document.getElementById('responsibleCpf');
    const responsiblePhone=document.getElementById('responsiblePhone');
    const responsibleAddress=document.getElementById('responsibleAddress');
    const responsibleContinue=document.getElementById('responsibleContinue');
    function checkResponsible(){const a=validateName(responsibleName.value),b=validateEmail(responsibleEmail.value),c=validateCPF(responsibleCpf.value),d=validatePhone(responsiblePhone.value),e=validateAddress(responsibleAddress.value);fieldState(responsibleName,document.getElementById('responsibleNameError'),a);fieldState(responsibleEmail,document.getElementById('responsibleEmailError'),b);fieldState(responsibleCpf,document.getElementById('responsibleCpfError'),c);fieldState(responsiblePhone,document.getElementById('responsiblePhoneError'),d);fieldState(responsibleAddress,document.getElementById('responsibleAddressError'),e);responsibleContinue.disabled=!(a&&b&&c&&d&&e)}
    [responsibleName,responsibleEmail,responsibleAddress].forEach(f=>f.addEventListener('input',checkResponsible));
    responsibleCpf.addEventListener('input',()=>{maskCPF(responsibleCpf);checkResponsible()});
    responsiblePhone.addEventListener('input',()=>{maskPhone(responsiblePhone);checkResponsible()});
    responsibleForm.addEventListener('submit',async e=>{
      e.preventDefault();
      if(responsibleContinue.disabled)return;
      responsibleContinue.disabled=true;
      responsibleContinue.textContent='Salvando...';
      try{
        const email=currentAuthUser?.email||responsibleEmail.value.trim();
        const onboardingOrigin=localStorage.getItem('accountCreationOrigin');
        await saveResponsibleToSupabase({
          userId:currentAuthUser?.id||null,
          nome:responsibleName.value.trim(),
          email,
          cpf:responsibleCpf.value,
          telefone:responsiblePhone.value,
          endereco:responsibleAddress.value.trim()
        });

        if(onboardingOrigin==='guardian_invite'){
          updateInviteOnboardingUI(true,currentAuthUser);
        }

        const inviteResult=await processPendingGuardianInvites(currentAuthUser);
        const linkedChildren=await loadChildrenFromSupabase();

        if(onboardingOrigin==='guardian_invite'){
          if(inviteResult.accepted>0&&linkedChildren.length){
            refreshNotifications(false);
            buildHome();
            showScreen(homeScreen);
            return;
          }

          alert('Seus dados foram salvos. Para acessar a criança, aceite o convite pendente. Não é necessário cadastrar a criança novamente.');
          updateInviteOnboardingUI(true,currentAuthUser);
          showScreen(responsibleScreen);
          return;
        }

        if(linkedChildren.length){
          refreshNotifications(false);
          buildHome();
          showScreen(homeScreen);
        }else{
          childRegistrationOrigin='onboarding';
          resetChildForm();
          showScreen(childScreen);
        }
      }catch(err){
        console.error('Falha ao salvar responsável:',err);
        alert('Não foi possível salvar os dados do responsável no servidor. Verifique sua conexão e tente novamente.');
        checkResponsible();
      }finally{
        responsibleContinue.textContent='Continuar';
      }
    });

    const childForm=document.getElementById('childForm');
    const childName=document.getElementById('childName');
    const childCpf=document.getElementById('childCpf');
    const childBirth=document.getElementById('childBirth');
    const childAddress=document.getElementById('childAddress');
    const childContinue=document.getElementById('childContinue');
    childBirth.max=formatDateInput(new Date());
    function validateChildAge(value){if(!value)return false;const birth=parseDate(value),today=new Date();return birth<=today&&today<addYears(birth,5)}
    [childName,childBirth,childAddress].forEach(f=>f.addEventListener('input',checkChild));
    childCpf.addEventListener('input',()=>{maskCPF(childCpf);checkChild()});
    childForm.addEventListener('submit',async e=>{
      e.preventDefault();
      if(childContinue.disabled)return;
      childContinue.disabled=true;
      childContinue.textContent='Salvando...';
      try{
        const draft={
          nome:childName.value.trim(),
          cpf:childCpf.value,
          dataNascimento:childBirth.value,
          endereco:childAddress.value.trim(),
          historicoInicial:[],
          responsaveisVinculados:[],
          convitesResponsaveis:[],
          auditoriaResponsaveis:[]
        };
        const child=await createChildInSupabase(draft);
        localStorage.setItem('criancaAtual',JSON.stringify(child));
        const children=JSON.parse(localStorage.getItem('criancas')||'[]');
        const idx=children.findIndex(item=>String(item.id)===String(child.id));
        if(idx>=0)children[idx]=child;else children.push(child);
        localStorage.setItem('criancas',JSON.stringify(children));
        try{
          await loadChildrenFromSupabase();
          const syncedChildren=JSON.parse(localStorage.getItem('criancas')||'[]');
          const syncedChild=syncedChildren.find(item=>String(item.id)===String(child.id));
          if(syncedChild){
            localStorage.setItem('criancaAtual',JSON.stringify(syncedChild));
          }else{
            localStorage.setItem('criancaAtual',JSON.stringify(child));
            const fallbackChildren=JSON.parse(localStorage.getItem('criancas')||'[]');
            if(!fallbackChildren.some(item=>String(item.id)===String(child.id))){
              fallbackChildren.push(child);
              localStorage.setItem('criancas',JSON.stringify(fallbackChildren));
            }
          }
        }catch(syncErr){
          console.error('Falha ao sincronizar a nova criança imediatamente:',syncErr);
        }
        buildVaccineHistory(JSON.parse(localStorage.getItem('criancaAtual')||JSON.stringify(child)));
      }catch(err){
        console.error('Falha ao salvar criança no Supabase:',err);
        alert(getChildSaveUserMessage(err));
        checkChild();
      }finally{
        childContinue.textContent='Continuar';
      }
    });
    function resetChildForm(){childForm.reset();[childName,childCpf,childBirth,childAddress].forEach(f=>f.classList.remove('valid','invalid'));document.querySelectorAll('#childScreen .field-error').forEach(e=>e.classList.remove('show'));childContinue.disabled=true;childBirth.max=formatDateInput(new Date())}
    function handleChildBack(){if(childRegistrationOrigin==='children'){openChildren()}else{showScreen(responsibleScreen)}}
    function startAddChild(){childRegistrationOrigin='children';resetChildForm();showScreen(childScreen)}

    function parseDate(value){const [y,m,d]=value.split('-').map(Number);return new Date(y,m-1,d)}
    function startOfDay(date){return new Date(date.getFullYear(),date.getMonth(),date.getDate())}
    function formatDateInput(date){return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`}
    function formatDateBR(date){return new Intl.DateTimeFormat('pt-BR').format(date)}
    function addYears(date,years){const day=date.getDate();const r=new Date(date.getFullYear()+years,date.getMonth(),1);const last=new Date(r.getFullYear(),r.getMonth()+1,0).getDate();r.setDate(Math.min(day,last));return r}
    function addMonths(date,months){const day=date.getDate();const r=new Date(date.getFullYear(),date.getMonth()+months,1);const last=new Date(r.getFullYear(),r.getMonth()+1,0).getDate();r.setDate(Math.min(day,last));return r}

    const vaccineSchedule=[
      {id:'bcg',nome:'BCG',idadeMeses:0,dose:'Dose única',grupo:'Ao nascer',tipo:'Dose inicial'},
      {id:'hep-b',nome:'Hepatite B',idadeMeses:0,dose:'Dose ao nascer',grupo:'Ao nascer',tipo:'Dose inicial'},
      {id:'penta1',nome:'Penta',idadeMeses:2,dose:'1ª dose',grupo:'2 meses',tipo:'Dose inicial'},
      {id:'vip1',nome:'VIP',idadeMeses:2,dose:'1ª dose',grupo:'2 meses',tipo:'Dose inicial'},
      {id:'pneumo20-1',nome:'Pneumocócica 20-valente',idadeMeses:2,dose:'1ª dose',grupo:'2 meses',tipo:'Dose inicial'},
      {id:'rota1',nome:'Rotavírus',idadeMeses:2,dose:'1ª dose',grupo:'2 meses',tipo:'Dose inicial'},
      {id:'meningo1',nome:'Meningocócica C',idadeMeses:3,dose:'1ª dose',grupo:'3 meses',tipo:'Dose inicial'},
      {id:'penta2',nome:'Penta',idadeMeses:4,dose:'2ª dose',grupo:'4 meses',tipo:'Dose subsequente'},
      {id:'vip2',nome:'VIP',idadeMeses:4,dose:'2ª dose',grupo:'4 meses',tipo:'Dose subsequente'},
      {id:'pneumo10',nome:'Pneumocócica 10-valente',idadeMeses:4,dose:'2ª dose',grupo:'4 meses',tipo:'Dose subsequente',nota:'Disponível enquanto houver estoque, conforme regra cadastrada pela unidade.'},
      {id:'rota2',nome:'Rotavírus',idadeMeses:4,dose:'2ª dose',grupo:'4 meses',tipo:'Dose subsequente'},
      {id:'meningo2',nome:'Meningocócica C',idadeMeses:5,dose:'2ª dose',grupo:'5 meses',tipo:'Dose subsequente'},
      {id:'penta3',nome:'Penta',idadeMeses:6,dose:'3ª dose',grupo:'6 meses',tipo:'Dose subsequente'},
      {id:'vip3',nome:'VIP',idadeMeses:6,dose:'3ª dose',grupo:'6 meses',tipo:'Dose subsequente'},
      {id:'influenza1',nome:'Influenza',idadeMeses:6,dose:'1ª dose',grupo:'6 meses',tipo:'Dose inicial'},
      {id:'covid1',nome:'Covid-19 infantil',idadeMeses:6,dose:'1ª dose',grupo:'6 meses',tipo:'Dose inicial'},
      {id:'influenza2',nome:'Influenza',idadeMeses:7,dose:'2ª dose',grupo:'7 meses',tipo:'Dose subsequente'},
      {id:'covid2',nome:'Covid-19 infantil',idadeMeses:7,dose:'2ª dose',grupo:'7 meses',tipo:'Dose subsequente'},
      {id:'covid3',nome:'Covid-19 infantil',idadeMeses:9,dose:'3ª dose',grupo:'9 meses',tipo:'Dose subsequente'},
      {id:'febre1',nome:'Febre Amarela',idadeMeses:9,dose:'1ª dose',grupo:'9 meses',tipo:'Dose inicial'},
      {id:'scr',nome:'Tríplice Viral (SCR)',idadeMeses:12,dose:'1ª dose',grupo:'12 meses',tipo:'Dose inicial'},
      {id:'pneumo20-ref',nome:'Pneumocócica 20-valente',idadeMeses:12,dose:'Reforço',grupo:'12 meses',tipo:'Reforço'},
      {id:'meningo-ref',nome:'Meningocócica ACWY',idadeMeses:12,dose:'1 dose',grupo:'12 meses',tipo:'Dose subsequente'},
      {id:'dtp1',nome:'DTP',idadeMeses:15,dose:'1º reforço',grupo:'15 meses',tipo:'Reforço'},
      {id:'vip-ref',nome:'VIP',idadeMeses:15,dose:'Reforço',grupo:'15 meses',tipo:'Reforço'},
      {id:'hep-a',nome:'Hepatite A',idadeMeses:15,dose:'Dose única',grupo:'15 meses',tipo:'Dose única'},
      {id:'scr2',nome:'Tríplice Viral (SCR)',idadeMeses:15,dose:'2ª dose',grupo:'15 meses',tipo:'Dose subsequente'},
      {id:'varicela1',nome:'Varicela',idadeMeses:15,dose:'1ª dose',grupo:'15 meses',tipo:'Dose inicial'},
      {id:'dtp2',nome:'DTP',idadeMeses:48,dose:'2º reforço',grupo:'4 anos',tipo:'Reforço'},
      {id:'vip4',nome:'VIP',idadeMeses:48,dose:'Reforço',grupo:'4 anos',tipo:'Reforço'},
      {id:'varicela2',nome:'Varicela',idadeMeses:48,dose:'2ª dose',grupo:'4 anos',tipo:'Dose subsequente'},
      {id:'febre-ref',nome:'Febre Amarela',idadeMeses:48,dose:'Reforço',grupo:'4 anos',tipo:'Reforço'}
    ];

    const vaccineInformation={
      'BCG':{diseases:'Formas graves de tuberculose.',notes:'Vacina indicada ao nascer.'},
      'Hepatite B':{diseases:'Hepatite B.',notes:'A dose ao nascer faz parte do esquema inicial.'},
      'Penta':{diseases:'Difteria, tétano, coqueluche, hepatite B e infecções por Haemophilus influenzae tipo b.',notes:'O esquema possui doses distribuídas ao longo dos primeiros meses de vida.'},
      'VIP':{diseases:'Poliomielite.',notes:'Vacina inativada contra a poliomielite.'},
      'Pneumocócica 20-valente':{diseases:'Doenças causadas por diferentes sorotipos do pneumococo.',notes:'O esquema inclui doses e reforço conforme a idade.'},
      'Pneumocócica 10-valente':{diseases:'Doenças causadas por diferentes sorotipos do pneumococo.',notes:'No aplicativo, esta vacina está cadastrada como disponível enquanto houver estoque na unidade.'},
      'Rotavírus':{diseases:'Gastroenterites causadas por rotavírus.',notes:'O esquema é realizado nos primeiros meses de vida.'},
      'Meningocócica C':{diseases:'Doenças meningocócicas causadas pelo sorogrupo C.',notes:'Doses aos 3 e 5 meses no Calendário Nacional de Vacinação 2026.'},
      'Meningocócica ACWY':{diseases:'Doenças meningocócicas causadas pelos sorogrupos A, C, W e Y.',notes:'1 dose aos 12 meses no Calendário Nacional de Vacinação 2026.'},
      'Influenza':{diseases:'Influenza (gripe) e suas complicações.',notes:'A partir de 6 meses, a vacinação é anual. Na primeira vacinação, são 2 doses com 30 dias de intervalo. As doses anuais após o esquema inicial ainda exigem conferência da campanha vigente na UAPS.'},
      'Covid-19 infantil':{diseases:'Covid-19 e suas possíveis complicações.',notes:'O calendário exibido usa o esquema Comirnaty de 3 doses. Quando a unidade utilizar Spikevax, o esquema de rotina é de 2 doses; confirme o imunizante disponível na UAPS.'},
      'Febre Amarela':{diseases:'Febre amarela.',notes:'O calendário inclui dose inicial e reforço.'},
      'Tríplice Viral (SCR)':{diseases:'Sarampo, caxumba e rubéola.',notes:'Faz parte do calendário infantil.'},
      'DTP':{diseases:'Difteria, tétano e coqueluche.',notes:'Utilizada nos reforços previstos do calendário.'},
      'Hepatite A':{diseases:'Hepatite A.',notes:'Dose prevista aos 15 meses no calendário configurado.'},
      'Varicela':{diseases:'Varicela.',notes:'1ª dose aos 15 meses e 2ª dose aos 4 anos no Calendário Nacional de Vacinação 2026.'}
    };


    let pastVaccines=[];
    function buildVaccineHistory(child){
      const today=startOfDay(new Date());
      const birth=parseDate(child.dataNascimento);
      const covidField=document.getElementById('historyCovidProductField');
      const covidSelect=document.getElementById('historyCovidProductSelect');
      const covidRelevant=today>=startOfDay(addMonths(birth,6));
      covidField.classList.toggle('hidden',!covidRelevant);

      if(covidRelevant){
        const choice=child.covidProduct||child.covidProductHistoryChoice||'';
        covidSelect.value=choice;
        if(!choice){
          pastVaccines=[];
          document.getElementById('historyChildName').textContent=child.nome;
          const waitingList=document.getElementById('historyVaccineList');
          waitingList.innerHTML='<div class="empty-history"><strong>Informe primeiro o imunizante contra Covid-19</strong><p>Essa informação é necessária para o app mostrar corretamente o esquema de 2 ou 3 doses. Se não souber, escolha “Não sei informar”.</p></div>';
          document.getElementById('historyProgress').textContent='Aguardando informação do imunizante.';
          document.getElementById('historyContinue').disabled=true;
          showScreen(vaccineHistoryScreen);
          return;
        }
      }else{
        covidSelect.value='';
      }

      pastVaccines=getCalendar(child).filter(v=>v.dateObject<today);
      document.getElementById('historyChildName').textContent=child.nome;
      const list=document.getElementById('historyVaccineList');list.innerHTML='';
      if(pastVaccines.length===0){list.innerHTML='<div class="empty-history"><strong>Nenhuma vacina anterior precisa ser confirmada</strong><p>Pela data de nascimento informada, ainda não existem doses anteriores à data atual.</p></div>';document.getElementById('historyProgress').textContent='Nenhuma confirmação necessária.';document.getElementById('historyContinue').disabled=false;showScreen(vaccineHistoryScreen);return}
      const groups={};pastVaccines.forEach(v=>{(groups[v.grupo]??=[]).push(v)});
      Object.entries(groups).forEach(([groupName,vaccines])=>{
        const group=document.createElement('div');group.className='history-age-group';group.innerHTML=`<h2 class="age-title">${groupName}</h2>`;
        vaccines.forEach(v=>{
          const card=document.createElement('div');card.className='vaccine-history-card';
          card.innerHTML=`<div class="vaccine-name">${v.nome}</div><div class="vaccine-details">${v.dose}<br>Data prevista: ${formatDateBR(v.dateObject)}</div><div class="history-question">Esta dose foi realizada?</div><div class="answer-options"><label class="answer-option"><input type="radio" name="history_${v.id}" value="realizada" onchange="onHistoryAnswerChange('${v.id}')">Realizada</label><label class="answer-option"><input type="radio" name="history_${v.id}" value="nao_realizada" onchange="onHistoryAnswerChange('${v.id}')">Não realizada</label><label class="answer-option"><input type="radio" name="history_${v.id}" value="nao_sei" onchange="onHistoryAnswerChange('${v.id}')">Não sei informar</label></div><div class="history-realized-details" id="historyDetails_${v.id}"><label class="history-date-label" for="historyDate_${v.id}">Data em que a vacina foi aplicada</label><input class="input" id="historyDate_${v.id}" type="date" min="${formatDateInput(v.dateObject)}" max="${formatDateInput(new Date())}" onchange="checkHistory()"><label class="history-unknown-date"><input id="historyUnknownDate_${v.id}" type="checkbox" onchange="toggleHistoryUnknownDate('${v.id}')">Não sei a data da aplicação</label><span class="history-date-error" id="historyDateError_${v.id}">A data deve ser igual ou posterior à data prevista da vacina. Se você não souber a data, marque “Não sei a data da aplicação”.</span></div>`;
          group.appendChild(card)
        });
        list.appendChild(group)
      });
      checkHistory();showScreen(vaccineHistoryScreen)
    }
    function onHistoryCovidProductChange(){
      const child=JSON.parse(localStorage.getItem('criancaAtual')||'null');
      const select=document.getElementById('historyCovidProductSelect');
      if(!child||!select)return;
      const choice=select.value;
      child.covidProductHistoryChoice=choice||null;
      child.covidProduct=choice==='comirnaty'||choice==='spikevax'?choice:null;
      saveCurrentChild(child);
      buildVaccineHistory(child);
    }

    function onHistoryAnswerChange(vaccineId){
      const selected=document.querySelector(`input[name="history_${vaccineId}"]:checked`);
      const details=document.getElementById(`historyDetails_${vaccineId}`);
      if(details)details.classList.toggle('show',selected?.value==='realizada');
      if(selected?.value!=='realizada'){
        const date=document.getElementById(`historyDate_${vaccineId}`),unknown=document.getElementById(`historyUnknownDate_${vaccineId}`),error=document.getElementById(`historyDateError_${vaccineId}`);
        if(date){date.value='';date.disabled=false}
        if(unknown)unknown.checked=false;
        if(error)error.classList.remove('show')
      }
      checkHistory()
    }
    function toggleHistoryUnknownDate(vaccineId){
      const date=document.getElementById(`historyDate_${vaccineId}`),unknown=document.getElementById(`historyUnknownDate_${vaccineId}`);
      if(!date||!unknown)return;
      date.disabled=unknown.checked;
      if(unknown.checked)date.value='';
      checkHistory()
    }
    function getHistoryRealizedData(vaccineId){
      const date=document.getElementById(`historyDate_${vaccineId}`),unknown=document.getElementById(`historyUnknownDate_${vaccineId}`);
      return {date:date?.value||null,unknown:unknown?.checked===true}
    }
    function checkHistory(){
      let answered=0,valid=true;
      pastVaccines.forEach(v=>{
        const selected=document.querySelector(`input[name="history_${v.id}"]:checked`);
        if(!selected)return;
        answered++;
        const error=document.getElementById(`historyDateError_${v.id}`);
        if(selected.value==='realizada'){
          const info=getHistoryRealizedData(v.id);
          const expectedValue=formatDateInput(v.dateObject);
          const dateValid=!!info.date&&info.date>=expectedValue&&info.date<=formatDateInput(new Date());
          const complete=dateValid||info.unknown;
          if(!complete)valid=false;
          if(error)error.classList.toggle('show',!complete)
        }else if(error){error.classList.remove('show')}
      });
      document.getElementById('historyProgress').textContent=`${answered} de ${pastVaccines.length} vacinas respondidas`;
      document.getElementById('historyContinue').disabled=answered!==pastVaccines.length||!valid
    }

    function getAutomaticStatus(date){const today=startOfDay(new Date()),target=startOfDay(date),difference=Math.round((target-today)/86400000);if(difference<0)return {key:'late',label:'Atrasada'};if(difference===0)return {key:'today',label:'Hoje'};if(difference<=7)return {key:'upcoming',label:'Próxima'};return {key:'future',label:'Futura'}}
    function getVaccineStatus(vaccine,child){const h=(child.historicoInicial||[]).find(i=>i.vacinaId===vaccine.id);if(h?.status==='concluida')return {key:'completed',label:h.dataAplicacaoDesconhecida===true?'Realizada · sem data':'Realizada · informada'};if(h?.status==='pendente_revisao')return {key:'review',label:'Revisar'};if(vaccine?.foraDaJanela)return {key:'review',label:'Fora da janela'};if(h?.status==='atrasada')return {key:'late',label:'Atrasada'};return getAutomaticStatus(vaccine.dateObject)}


    async function refreshSharedChildData(){
      if(!currentAuthUser)return JSON.parse(localStorage.getItem('criancaAtual')||'null');

      const previous=JSON.parse(localStorage.getItem('criancaAtual')||'null');
      const previousId=String(previous?.supabaseId||previous?.id||'');
      const children=await loadChildrenFromSupabase();

      if(!children.length)return null;

      const refreshed=previousId
        ? children.find(child=>String(child?.supabaseId||child?.id||'')===previousId)
        : children[0];

      if(refreshed){
        localStorage.setItem('criancaAtual',JSON.stringify(refreshed));
        return refreshed;
      }

      return children[0]||null;
    }

    let calendarFilter='all';
    async function openCalendar(){
      calendarFilter='all';
      document.querySelectorAll('.filter-btn').forEach(b=>b.classList.remove('active'));
      const first=document.querySelector('.filter-btn[data-filter="all"]');
      if(first)first.classList.add('active');

      showScreen(calendarScreen);
      requestAnimationFrame(()=>{if(currentVisibleScreen===calendarScreen)buildCalendarPage()});
      if(navigator.onLine)refreshSharedChildData().then(()=>{
        if(currentVisibleScreen===calendarScreen)buildCalendarPage();
      }).catch(err=>console.error('Falha ao atualizar dados compartilhados do calendário:',err));
    }
    async function openLateVaccines(){
      calendarFilter='late';
      document.querySelectorAll('.filter-btn').forEach(b=>b.classList.remove('active'));
      const btn=[...document.querySelectorAll('.filter-btn')].find(b=>b.textContent.trim()==='Atrasadas');
      if(btn)btn.classList.add('active');

      showScreen(calendarScreen);
      requestAnimationFrame(()=>{if(currentVisibleScreen===calendarScreen)buildCalendarPage()});
      if(navigator.onLine)refreshSharedChildData().then(()=>{
        if(currentVisibleScreen===calendarScreen)buildCalendarPage();
      }).catch(err=>console.error('Falha ao atualizar dados compartilhados do calendário:',err));
    }

    function openWhereToVaccinate(section='vaccination'){
      showScreen(whereToVaccinateScreen);
      requestAnimationFrame(()=>{
        if(section==='help'){
          const cards=whereToVaccinateScreen.querySelectorAll('.where-card');
          const helpCard=cards[2];
          if(helpCard)helpCard.scrollIntoView({behavior:'smooth',block:'start'});
        }else{
          whereToVaccinateScreen.scrollTo({top:0,behavior:'auto'});
        }
      });
    }
    function findNearbyVaccinationPost(){
      window.open('https://www.google.com/maps/search/posto+de+vacinação+perto+de+mim','_blank','noopener,noreferrer');
    }
    function openReferenceUnitMap(){
      window.open('https://www.google.com/maps/search/?api=1&query=UAPS+Sítio+São+João+Rua+Verde+Cinco+71+Fortaleza+CE','_blank','noopener,noreferrer');
    }

    function setCalendarFilter(filter,button){calendarFilter=filter;document.querySelectorAll('.filter-btn').forEach(b=>b.classList.remove('active'));button.classList.add('active');buildCalendarList()}
    function buildCalendarPage(){const child=JSON.parse(localStorage.getItem('criancaAtual'));if(!child)return;document.getElementById('calendarChildName').textContent=child.nome;document.getElementById('calendarChildAge').textContent=calculateAgeText(child.dataNascimento);buildCalendarList()}
    function getStatusSymbol(key){return key==='completed'?'✓':key==='late'?'!':key==='review'?'?':key==='today'?'•':key==='upcoming'?'→':'○'}
    function getStatusIconClass(key){return key==='completed'?'status-completed':key==='late'?'status-late':key==='review'?'status-review':key==='today'?'status-today':key==='upcoming'?'status-upcoming':'status-future'}
    function getBadgeClass(key){return key==='completed'?'badge-completed':key==='late'?'badge-late':key==='review'?'badge-review':key==='today'?'badge-today':key==='upcoming'?'badge-upcoming':'badge-future'}
    function buildCalendarList(){const child=JSON.parse(localStorage.getItem('criancaAtual'));if(!child)return;const calendar=getCalendar(child).map(v=>({...v,status:getVaccineStatus(v,child)}));const filtered=calendar.filter(v=>calendarFilter==='all'||(calendarFilter==='late'&&v.status.key==='late')||(calendarFilter==='completed'&&v.status.key==='completed')||(calendarFilter==='upcoming'&&(v.status.key==='today'||v.status.key==='upcoming')));const container=document.getElementById('calendarList');container.innerHTML='';if(!filtered.length)return;const groups={};filtered.forEach(v=>(groups[v.grupo]??=[]).push(v));Object.entries(groups).forEach(([groupName,vaccines])=>{const section=document.createElement('section');section.className='calendar-age-group';section.innerHTML=`<div class="calendar-age-title"><span class="calendar-age-dot"></span>${groupName}</div>`;vaccines.forEach(v=>{
        const card=document.createElement('button');
        card.type='button';
        card.className='calendar-card';
        card.onclick=()=>openVaccineDetail(v.id);

        const historyItem=(child.historicoInicial||[]).find(item=>item.vacinaId===v.id);
        let dateLabel=`Prevista para ${formatDateBR(v.dateObject)}`;

        if(v.status.key==='completed'){
          if(historyItem?.dataAplicacao&&!historyItem?.dataAplicacaoDesconhecida){
            dateLabel=`Aplicada em ${formatDateBR(parseDate(historyItem.dataAplicacao))}`;
          }else{
            dateLabel='Aplicação: data não informada';
          }
        }

        card.innerHTML=`<div class="calendar-status-icon ${getStatusIconClass(v.status.key)}">${getStatusSymbol(v.status.key)}</div><div class="calendar-card-main"><div class="calendar-card-title">${v.nome}</div><div class="calendar-card-dose">${v.dose}</div><div class="calendar-card-date">${dateLabel}</div></div><div class="calendar-card-right"><span class="status-badge ${getBadgeClass(v.status.key)}">${v.status.label}</span><span class="calendar-arrow">›</span></div>`;
        section.appendChild(card)
      });container.appendChild(section)})}

    function openHistory(){
      const alreadyVisible=currentVisibleScreen===recordsHistoryScreen;
      showScreen(recordsHistoryScreen);
      if(!alreadyVisible)requestAnimationFrame(()=>{if(currentVisibleScreen===recordsHistoryScreen)buildHistoryPage()});
      if(navigator.onLine)refreshSharedChildData().then(()=>{
        if(currentVisibleScreen===recordsHistoryScreen)buildHistoryPage();
      }).catch(err=>console.error('Falha ao atualizar histórico compartilhado:',err));
    }
    function buildHistoryPage(){
      const child=JSON.parse(localStorage.getItem('criancaAtual'));
      if(!child)return;
      document.getElementById('recordsChildName').textContent=child.nome;
      const completed=(child.historicoInicial||[]).filter(item=>item.status==='concluida'||(item.status==='pendente_revisao'&&item.relatadaComoRealizada===true)).slice().sort((a,b)=>{
        const aKnown=!!a.dataAplicacao&&!a.dataAplicacaoDesconhecida;
        const bKnown=!!b.dataAplicacao&&!b.dataAplicacaoDesconhecida;
        if(aKnown!==bKnown)return aKnown?-1:1;
        if(aKnown&&bKnown)return a.dataAplicacao.localeCompare(b.dataAplicacao);
        const aExpected=a.dataPrevista||'9999-12-31';
        const bExpected=b.dataPrevista||'9999-12-31';
        return aExpected.localeCompare(bExpected);
      });
      document.getElementById('recordsCount').textContent=completed.length;
      const list=document.getElementById('recordsHistoryList');
      list.innerHTML='';
      const consistencyBanner=document.getElementById('recordsConsistencyBanner');
      const issues=findConsistencyIssues(child);
      if(consistencyBanner){
        if(issues.length){
          consistencyBanner.classList.remove('hidden');
          consistencyBanner.innerHTML=`<strong>${issues.length} registro${issues.length>1?'s':''} para conferir</strong><span>Há informações que podem estar fora de sequência.</span><button type="button" onclick="openConsistencyReview()">Conferir agora</button>`;
        }else{
          consistencyBanner.classList.add('hidden');
          consistencyBanner.innerHTML='';
        }
      }
      if(!completed.length){
        list.innerHTML='<div class="records-empty"><strong>Nenhuma vacina registrada ainda</strong><p>Quando você registrar uma dose como realizada, ela aparecerá aqui.</p><button class="secondary-btn" type="button" onclick="openCalendar()">Ir para o calendário</button></div>';
        return;
      }
      completed.forEach(item=>{
        const card=document.createElement('button');
        card.type='button';
        card.className='record-card';
        card.onclick=()=>openVaccineDetail(item.vacinaId);
        const planned=item.dataPrevista?formatDateBR(parseDate(item.dataPrevista)):'Não informada';
        const unknownDate=item.dataAplicacaoDesconhecida===true;
        const applied=item.dataAplicacao?formatDateBR(parseDate(item.dataAplicacao)):(unknownDate?'Data não informada':'Não informada');
        const registered=item.dataRegistro?formatDateTimeBR(item.dataRegistro):'Não informado';
        const actor=item.responsavel||'Responsável';
        const reviewReported=item.status==='pendente_revisao'&&item.relatadaComoRealizada===true;
        const completedLabel=reviewReported?'Conferir · informada como realizada':(unknownDate?'Realizada · data não informada':'Registrada como realizada');
        const chronologyNote=unknownDate?'<br><strong>Observação:</strong> a posição deste registro usa a data prevista apenas para organização; ela não representa a data real da aplicação.':'';
        const reviewNote=reviewReported?'<br><strong>Revisão necessária:</strong> o responsável informou esta dose como realizada, mas existe etapa anterior da sequência sem confirmação.':'';
        card.innerHTML=`<div class="record-card-top"><div><div class="record-title">${item.vacina}</div><div class="record-dose">${item.dose||'Dose'}</div></div><span class="record-completed-badge">${completedLabel}</span></div><div class="record-dates"><div class="record-date-box"><small>Data prevista pelo calendário</small><strong>${planned}</strong></div><div class="record-date-box"><small>Data informada da aplicação</small><strong>${applied}</strong></div></div><div class="record-meta">Quando tomar: ${item.idadeIndicada||getVaccineGroup(item.vacinaId)}<br>Informado por ${actor} em ${registered}${chronologyNote}${reviewNote}</div>`;
        list.appendChild(card);
      });
    }
    function formatDateTimeBR(value){
      const date=new Date(value);
      if(Number.isNaN(date.getTime()))return 'Não informado';
      return new Intl.DateTimeFormat('pt-BR',{dateStyle:'short',timeStyle:'short'}).format(date);
    }
    function getVaccineGroup(vaccineId){
      const vaccine=vaccineSchedule.find(item=>item.id===vaccineId);
      return vaccine?vaccine.grupo:'Não informada';
    }

    async function openChildren(){
      // Navega imediatamente, sem permitir que uma resposta de rede antiga
      // abra Minhas crianças depois que o usuário já mudou de tela.
      buildChildrenPage();
      showScreen(childrenScreen);
      try{
        await loadChildrenFromSupabase();
        if(currentVisibleScreen===childrenScreen)buildChildrenPage();
      }catch(err){
        console.error('Falha ao atualizar a lista de crianças:',err);
      }
    }
    function buildChildrenPage(){
      const current=JSON.parse(localStorage.getItem('criancaAtual')||'null');
      let children=JSON.parse(localStorage.getItem('criancas')||'[]');
      if(current&&!children.some(item=>item.id===current.id)){children.push(current);localStorage.setItem('criancas',JSON.stringify(children))}
      const list=document.getElementById('childrenList');
      list.innerHTML='';
      if(!children.length){list.innerHTML='<div class="children-empty state-feedback" data-state="empty"><strong>Nenhuma criança cadastrada</strong><p>Adicione uma criança para acompanhar o calendário vacinal.</p></div>';return}
      children.forEach(child=>{
        const late=(child.historicoInicial||[]).filter(item=>item.status==='atrasada').length;
        const isActive=current&&child.id===current.id;
        const card=document.createElement('button');
        card.type='button';
        card.className='child-card-manage'+(isActive?' active':'');
        card.onclick=()=>selectChild(child.id);
        card.innerHTML=`<div class="child-card-head"><div><div class="child-card-name">${child.nome}</div><div class="child-card-age">${calculateAgeText(child.dataNascimento)}</div></div>${isActive?'<span class="active-child-badge">Selecionada</span>':''}</div><div class="child-card-status ${late?'warning':''}">${late?`${late} vacina${late>1?'s':''} atrasada${late>1?'s':''}`:'Sem vacinas atrasadas registradas'}</div>`;
        list.appendChild(card);
      });
    }
    function selectChild(childId){
      const children=JSON.parse(localStorage.getItem('criancas')||'[]');
      const selected=children.find(item=>String(item.id)===String(childId));
      if(!selected)return;
      localStorage.setItem('criancaAtual',JSON.stringify(selected));
      buildHome();
      showScreen(homeScreen);
    }

    function ensurePrimaryResponsible(child){
      const responsible=JSON.parse(localStorage.getItem('responsavel')||'null');
      if(!child||!responsible)return child;
      child.responsaveisVinculados=Array.isArray(child.responsaveisVinculados)?child.responsaveisVinculados:[];
      child.convitesResponsaveis=Array.isArray(child.convitesResponsaveis)?child.convitesResponsaveis:[];
      child.auditoriaResponsaveis=Array.isArray(child.auditoriaResponsaveis)?child.auditoriaResponsaveis:[];
      const email=(responsible.email||'').trim().toLowerCase();
      let primary=child.responsaveisVinculados.find(item=>item.tipo==='principal');
      if(!primary){
        primary={id:'principal-'+Date.now(),nome:responsible.nome||'Responsável principal',email,tipo:'principal',status:'ativo',dataVinculo:new Date().toISOString()};
        child.responsaveisVinculados.unshift(primary);
        child.auditoriaResponsaveis.push({acao:'responsavel_principal_definido',responsavel:primary.nome,email:primary.email,data:new Date().toISOString()});
      }else{
        primary.nome=responsible.nome||primary.nome;
        primary.email=email||primary.email;
        primary.status='ativo';
      }
      return child;
    }

    function saveCurrentChild(child){
      localStorage.setItem('criancaAtual',JSON.stringify(child));
      const children=JSON.parse(localStorage.getItem('criancas')||'[]');
      const idx=children.findIndex(item=>String(item.id)===String(child.id));
      if(idx>=0)children[idx]=child;else children.push(child);
      localStorage.setItem('criancas',JSON.stringify(children));
    }

    async function loadLinkedResponsiblesData(child){
      const childId=child?.supabaseId||child?.id;
      if(!childId)return {links:[],invites:[]};
      const {data:links,error:linksError}=await supabaseClient
        .from('child_guardians')
        .select('child_id,user_id,is_primary,linked_at')
        .eq('child_id',childId)
        .order('is_primary',{ascending:false})
        .order('linked_at',{ascending:true});
      if(linksError)throw linksError;
      const userIds=[...new Set((links||[]).map(item=>item.user_id).filter(Boolean))];
      let profiles=[];
      if(userIds.length){
        const {data,error}=await supabaseClient
          .from('profiles')
          .select('user_id,full_name,email')
          .in('user_id',userIds);
        if(error)throw error;
        profiles=data||[];
      }
      const profileMap=new Map(profiles.map(profile=>[profile.user_id,profile]));
      const normalizedLinks=(links||[]).map(link=>({
        ...link,
        nome:profileMap.get(link.user_id)?.full_name||'Responsável',
        email:profileMap.get(link.user_id)?.email||''
      }));
      const {data:invites,error:inviteError}=await supabaseClient
        .from('guardian_invites')
        .select('id,child_id,invited_email,invited_by,status,created_at,expires_at')
        .eq('child_id',childId)
        .eq('status','pending')
        .gt('expires_at',new Date().toISOString())
        .order('created_at',{ascending:false});
      if(inviteError)throw inviteError;
      return {links:normalizedLinks,invites:invites||[]};
    }

    async function openLinkedResponsibles(){
      const child=JSON.parse(localStorage.getItem('criancaAtual')||'null');
      if(!child)return;
      showScreen(linkedResponsiblesScreen);
      document.getElementById('linkedChildName').textContent=child.nome||'-';
      document.getElementById('linkedResponsibleCount').textContent='…';
      document.getElementById('linkedResponsibleList').innerHTML='<div class="linked-empty state-feedback" data-state="loading" role="status">Carregando responsáveis...</div>';
      document.getElementById('pendingInviteList').innerHTML='<div class="linked-empty state-feedback" data-state="loading" role="status">Carregando convites...</div>';
      try{
        const data=await loadLinkedResponsiblesData(child);
        if(currentVisibleScreen!==linkedResponsiblesScreen)return;
        buildLinkedResponsiblesPage(child,data);
      }catch(err){
        console.error('Falha ao carregar responsáveis vinculados:',err);
        document.getElementById('linkedResponsibleList').innerHTML='<div class="linked-empty">Não foi possível carregar os responsáveis agora.</div>';
        document.getElementById('pendingInviteList').innerHTML='<div class="linked-empty">Tente novamente em instantes.</div>';
      }
    }

    function buildLinkedResponsiblesPage(child,data){
      if(!child)return;
      const links=data?.links||[];
      const invites=data?.invites||[];
      document.getElementById('linkedChildName').textContent=child.nome;
      document.getElementById('linkedResponsibleCount').textContent=links.length;
      const currentLink=links.find(item=>item.user_id===currentAuthUser?.id);
      const currentIsPrimary=!!currentLink?.is_primary;
      const list=document.getElementById('linkedResponsibleList');
      list.innerHTML='';
      if(!links.length){
        list.innerHTML='<div class="linked-empty">Nenhum responsável ativo encontrado.</div>';
      }else{
        links.forEach(item=>{
          const card=document.createElement('div');
          card.className='responsible-card';
          const role=item.is_primary?'Principal':'Vinculado';
          let actions='';
          if(!item.is_primary&&currentIsPrimary&&item.user_id!==currentAuthUser?.id){
            actions=`<div class="responsible-actions"><button class="mini-btn danger" type="button" onclick="unlinkResponsible('${item.user_id}')">Desvincular</button></div>`;
          }else if(!item.is_primary&&item.user_id===currentAuthUser?.id){
            actions=`<div class="responsible-actions"><button class="mini-btn danger" type="button" onclick="unlinkResponsible('${item.user_id}')">Sair do acesso</button></div>`;
          }
          card.innerHTML=`<div class="responsible-card-top"><div><div class="responsible-name">${escapeHtml(item.nome||'Responsável')}</div><div class="responsible-email">${escapeHtml(item.email||'E-mail não informado')}</div></div><span class="role-badge">${role}</span></div>${actions}`;
          list.appendChild(card);
        });
      }
      const pendingList=document.getElementById('pendingInviteList');
      pendingList.innerHTML='';
      if(!invites.length){
        pendingList.innerHTML='<div class="linked-empty">Nenhum convite pendente.</div>';
      }else{
        invites.forEach(invite=>{
          const card=document.createElement('div');
          card.className='invite-card';
          const canCancel=invite.invited_by===currentAuthUser?.id;
          card.innerHTML=`<div class="invite-card-top"><div><div class="invite-email">${escapeHtml(invite.invited_email)}</div><div class="invite-date">Criado em ${formatDateTimeBR(invite.created_at)}${invite.expires_at?' · Expira em '+formatDateTimeBR(invite.expires_at):''}</div></div><span class="pending-badge">Pendente</span></div>${canCancel?`<div class="invite-actions"><button class="mini-btn" type="button" onclick="cancelInvite('${invite.id}')">Cancelar convite</button></div>`:''}`;
          pendingList.appendChild(card);
        });
      }
    }

    function openInviteResponsible(){
      const form=document.getElementById('inviteResponsibleForm');
      form.reset();
      document.getElementById('inviteResponsibleEmail').classList.remove('valid','invalid');
      document.getElementById('inviteResponsibleEmailError').classList.remove('show');
      document.getElementById('sendInviteButton').disabled=true;
      document.getElementById('inviteResult').classList.add('hidden');
      showScreen(inviteResponsibleScreen);
    }

    function inviteEmailAvailable(value){
      const email=value.trim().toLowerCase();
      return validateEmail(email)&&email!==String(currentAuthUser?.email||'').toLowerCase();
    }

    const inviteResponsibleForm=document.getElementById('inviteResponsibleForm');
    const inviteResponsibleEmail=document.getElementById('inviteResponsibleEmail');
    const sendInviteButton=document.getElementById('sendInviteButton');
    inviteResponsibleEmail.addEventListener('input',()=>{
      const valid=inviteEmailAvailable(inviteResponsibleEmail.value);
      fieldState(inviteResponsibleEmail,document.getElementById('inviteResponsibleEmailError'),valid);
      sendInviteButton.disabled=!valid;
    });

    inviteResponsibleForm.addEventListener('submit',async event=>{
      event.preventDefault();
      if(sendInviteButton.disabled||!currentAuthUser)return;
      const child=JSON.parse(localStorage.getItem('criancaAtual')||'null');
      if(!child)return;
      const childId=child.supabaseId||child.id;
      const email=inviteResponsibleEmail.value.trim().toLowerCase();
      sendInviteButton.disabled=true;
      sendInviteButton.textContent='Enviando...';
      try{
        const linkedData=await loadLinkedResponsiblesData(child);
        if(linkedData.links.some(item=>String(item.email||'').toLowerCase()===email)){
          throw new Error('Este e-mail já está vinculado à criança.');
        }
        if(linkedData.invites.some(item=>String(item.invited_email||'').toLowerCase()===email)){
          throw new Error('Já existe um convite pendente para este e-mail.');
        }
        const inviteCode=(crypto.randomUUID?crypto.randomUUID():String(Date.now())+Math.random()).replace(/[^a-zA-Z0-9]/g,'').slice(0,16).toUpperCase();
        const {data,error}=await supabaseClient
          .rpc('create_guardian_invite_safe',{
            p_child_id:childId,
            p_invited_email:email,
            p_invite_code:inviteCode
          });
        if(error)throw error;
        if(!data?.ok)throw new Error(data?.message||'Convite bloqueado pelo servidor.');

        const inviteId=data?.data?.id;
        if(!inviteId)throw new Error('O convite foi criado, mas não foi possível identificar o registro.');

        const inviteUrl=`${location.origin}${location.pathname}?invite=${encodeURIComponent(inviteCode)}&email=${encodeURIComponent(email)}`;

        const {data:emailResult,error:emailError}=await supabaseClient.functions.invoke(
          'send-guardian-invite-email',
          {body:{invite_id:inviteId}}
        );

        const resultTitle=document.getElementById('inviteResultTitle');
        const resultText=document.getElementById('generatedInviteEmail');

        if(emailError || !emailResult?.ok){
          if(resultTitle)resultTitle.textContent='Convite criado, mas e-mail não enviado';
          resultText.innerHTML=`O convite para <strong>${escapeHtml(email)}</strong> foi criado, mas o e-mail ainda não pôde ser enviado.<br><span class="invite-link-hint">Você pode compartilhar o link manualmente enquanto o envio de e-mail não estiver disponível.</span><br><button class="mini-btn" type="button" onclick="copyInviteLinkWithFeedback('${inviteUrl}')">Copiar link do convite</button>`;
          document.getElementById('inviteResult').classList.remove('hidden');
          console.error('Falha no envio real do convite:',emailError||emailResult);
        }else{
          if(resultTitle)resultTitle.textContent='Convite enviado com sucesso';
          resultText.innerHTML=`Enviamos o convite para <strong>${escapeHtml(email)}</strong>.<br><span class="invite-link-hint">A pessoa deve abrir o e-mail e entrar com exatamente esse Gmail.</span>`;
          document.getElementById('inviteResult').classList.remove('hidden');
        }

        inviteResponsibleEmail.value='';
      }catch(err){
        console.error('Falha ao criar convite:',err);
        alert(getInviteUserMessage(err,'Não foi possível criar o convite. Verifique os dados e tente novamente.'));
      }finally{
        sendInviteButton.textContent='Enviar convite';
        sendInviteButton.disabled=true;
      }
    });

    async function cancelInvite(inviteId){
      if(!confirm('Cancelar este convite? O link deixará de funcionar imediatamente.'))return;
      try{
        const {data,error}=await supabaseClient
          .rpc('cancel_guardian_invite_safe',{p_invite_id:inviteId});
        if(error)throw error;
        if(!data?.ok)throw new Error(data?.message||'Cancelamento bloqueado pelo servidor.');
        alert('Convite cancelado com sucesso. O link anterior não poderá mais ser utilizado.');
        await openLinkedResponsibles();
      }catch(err){
        console.error('Falha ao cancelar convite:',err);
        alert(getInviteUserMessage(err,'Não foi possível cancelar o convite. Tente novamente.'));
      }
    }

    async function unlinkResponsible(userId){
      const child=JSON.parse(localStorage.getItem('criancaAtual')||'null');
      if(!child||!currentAuthUser)return;
      const childId=child.supabaseId||child.id;
      const leavingSelf=userId===currentAuthUser.id;
      const message=leavingSelf
        ?`Sair do acesso compartilhado de ${child.nome}? Você deixará de ver o calendário e o histórico desta criança.`
        :`Desvincular este responsável de ${child.nome}? O acesso será removido imediatamente.`;
      if(!confirm(message))return;
      try{
        const {data,error}=await supabaseClient
          .rpc('unlink_guardian_safe',{
            p_child_id:childId,
            p_user_id:userId
          });
        if(error)throw error;
        if(!data?.ok)throw new Error(data?.message||'Desvinculação bloqueada pelo servidor.');
        const remaining=await loadChildrenFromSupabase();
        if(!remaining.length){
          childRegistrationOrigin='onboarding';
          resetChildForm();
          showScreen(childScreen);
          return;
        }
        if(leavingSelf){
          buildHome();
          showScreen(homeScreen);
          return;
        }
        await openLinkedResponsibles();
      }catch(err){
        console.error('Falha ao desvincular responsável:',err);
        alert('Não foi possível remover o vínculo.');
      }
    }

    function escapeHtml(value){
      return String(value??'').replace(/[&<>'"]/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[char]));
    }

    function openVaccineDetail(vaccineId){localStorage.setItem('vacinaSelecionada',vaccineId);buildVaccineDetail(vaccineId);showScreen(vaccineDetailScreen)}
    function calculateLateDays(expectedDate){return Math.max(0,Math.floor((startOfDay(new Date())-startOfDay(expectedDate))/86400000))}
    function backToCalendar(){buildCalendarPage();showScreen(calendarScreen)}

    function backToVaccineDetail(){
      const vaccineId=localStorage.getItem('vacinaSelecionada');
      if(vaccineId)buildVaccineDetail(vaccineId);
      showScreen(vaccineDetailScreen);
    }

    function getSelectedVaccineContext(){
      const child=JSON.parse(localStorage.getItem('criancaAtual')||'null');
      const vaccineId=localStorage.getItem('vacinaSelecionada');
      if(!child||!vaccineId)return {child:null,vaccine:null};
      const vaccine=getCalendar(child).find(v=>v.id===vaccineId)||vaccineSchedule.find(v=>v.id===vaccineId)||null;
      return {child,vaccine};
    }

    function isVaccineDue(vaccine){
      if(!vaccine)return false;
      const expected=vaccine.dateObject
        ? startOfDay(vaccine.dateObject)
        : vaccine.dataPrevista
          ? startOfDay(parseDate(vaccine.dataPrevista))
          : null;
      if(!expected)return false;
      return startOfDay(new Date())>=expected;
    }

    function validateApplicationDate(value,expectedDate=null){
      if(!value)return false;
      const {child,vaccine}=getSelectedVaccineContext();
      if(!child)return false;

      const date=startOfDay(parseDate(value));
      const birth=startOfDay(parseDate(child.dataNascimento));
      const today=startOfDay(new Date());
      const expected=expectedDate
        ? startOfDay(expectedDate)
        : vaccine?.dateObject
          ? startOfDay(vaccine.dateObject)
          : vaccine?.dataPrevista
            ? startOfDay(parseDate(vaccine.dataPrevista))
            : null;

      if(!expected)return false;
      return date>=birth&&date>=expected&&date<=today;
    }

    function toggleCompletionUnknownDate(){
      const unknown=document.getElementById('applicationDateUnknown').checked;
      const input=document.getElementById('applicationDate');
      input.disabled=unknown;
      if(unknown)input.value='';
      else if(!input.value)input.value=formatDateInput(new Date());
      checkCompletionForm();
    }

    function checkCompletionForm(){
      const input=document.getElementById('applicationDate');
      const error=document.getElementById('applicationDateError');
      const unknown=document.getElementById('applicationDateUnknown').checked;
      const {vaccine}=getSelectedVaccineContext();
      const due=isVaccineDue(vaccine);
      const validDate=due&&(unknown||validateApplicationDate(input.value,vaccine?.dateObject));
      fieldState(input,error,validDate);
      const covidSelect=document.getElementById('covidProductSelect');
      const isCovid=!!vaccine&&['covid1','covid2','covid3'].includes(vaccine.id);
      const covidValid=!isCovid||!!covidSelect.value;
      document.getElementById('covidProductField').classList.toggle('hidden',!isCovid);
      document.getElementById('covidProductError').classList.toggle('show',isCovid&&!covidValid);
      document.getElementById('saveCompletionButton').disabled=!(validDate&&covidValid&&document.getElementById('completionConfirm').checked);
    }

    document.getElementById('applicationDate').addEventListener('input',checkCompletionForm);
    document.getElementById('applicationDateUnknown').addEventListener('change',toggleCompletionUnknownDate);
    document.getElementById('completionConfirm').addEventListener('change',checkCompletionForm);
    document.getElementById('covidProductSelect').addEventListener('change',checkCompletionForm);

    document.getElementById('completionForm').addEventListener('submit',async event=>{
      event.preventDefault();const button=document.getElementById('saveCompletionButton');if(button.disabled)return;const child=JSON.parse(localStorage.getItem('criancaAtual'));const responsible=JSON.parse(localStorage.getItem('responsavel'))||{};const vaccineId=localStorage.getItem('vacinaSelecionada');const vaccine=getCalendar(child).find(v=>v.id===vaccineId);if(!child||!vaccine)return;
      if(!isVaccineDue(vaccine)){
        alert(`Esta vacina só pode ser registrada como realizada a partir de ${formatDateBR(vaccine.dateObject)}.`);
        buildVaccineDetail(vaccine.id);
        showScreen(vaccineDetailScreen);
        return;
      }
      const applicationDateUnknown=document.getElementById('applicationDateUnknown').checked;
      const applicationDateValue=document.getElementById('applicationDate').value;
      if(!applicationDateUnknown&&!validateApplicationDate(applicationDateValue,vaccine.dateObject)){
        document.getElementById('applicationDateError').classList.add('show');
        return;
      }
      const isCovid=['covid1','covid2','covid3'].includes(vaccine.id);
      const covidProduct=isCovid?document.getElementById('covidProductSelect').value:'';
      if(isCovid&&!covidProduct){document.getElementById('covidProductError').classList.add('show');return}
      if(vaccine.id==='covid3'&&covidProduct!=='comirnaty'){alert('A 3ª dose deste esquema corresponde à Comirnaty (Pfizer). Para Spikevax (Moderna), o esquema de rotina possui 2 doses.');return}
      const record={vacinaId:vaccine.id,vacina:vaccine.nome,dose:vaccine.dose,idadeIndicada:vaccine.grupo,dataPrevista:vaccine.dataPrevista,dataAplicacao:applicationDateUnknown?null:applicationDateValue,dataAplicacaoDesconhecida:applicationDateUnknown,resposta:'realizada',status:'concluida',dataRegistro:new Date().toISOString(),responsavel:responsible.nome||'Responsável',isInfluenzaAnnual:vaccine.isInfluenzaAnnual===true,seasonYear:vaccine.seasonYear||null};button.disabled=true;
      try{
        if(isCovid){await setChildCovidProduct(child,covidProduct);child.covidProduct=covidProduct}
        const saved=vaccine.isInfluenzaAnnual
          ?influenzaAnnualDbToLocal(await saveInfluenzaAnnualRecordToSupabase(child,record,'upsert'))
          :vaccinationDbToLocal(await saveVaccinationRecordToSupabase(child,record));
        child.historicoInicial=child.historicoInicial||[];
        const i=child.historicoInicial.findIndex(x=>x.vacinaId===vaccine.id);
        if(i>=0)child.historicoInicial[i]=saved;else child.historicoInicial.push(saved);
        saveCurrentChild(child);
        document.getElementById('completionSuccess').classList.remove('hidden');
        setTimeout(()=>{buildVaccineDetail(vaccine.id);showScreen(vaccineDetailScreen)},650)
      }catch(err){
        console.error(err);button.disabled=false;
        const message=String(err?.message||'');
        if(message.includes('before its expected date')||message.includes('earlier than the expected date'))alert('Esta vacina só pode ser registrada como realizada a partir da data prevista.');
        else if(message.includes('No prior influenza dose'))alert('A dose anual só é usada após existir vacinação contra influenza em temporada anterior. Confira primeiro o esquema inicial.');
        else alert('Não foi possível registrar a vacina no servidor.')
      }
    });


    /* ==================================================
       PERFIL E CONFIGURAÇÕES
    ================================================== */

    // Foto salva apenas no dispositivo, vinculada ao ID da conta autenticada.
    // Não altera dados de saúde nem expõe um bucket público.
    function profilePhotoKey(){
      const id=String(currentAuthUser?.id||localStorage.getItem(ACTIVE_STORAGE_USER_KEY)||'');
      return id?'uaps-profile-photo:'+id:null;
    }
    // Portaled popover avoids clipping by screen transitions, cards and headers.
    function closeProfilePhotoMenu(){
      const menu=document.getElementById('profilePhotoMenu');
      const button=document.getElementById('profilePhotoButton');
      if(menu)menu.classList.add('hidden');
      if(button)button.setAttribute('aria-expanded','false');
    }
    function toggleProfilePhotoMenu(){
      const menu=document.getElementById('profilePhotoMenu');
      const button=document.getElementById('profilePhotoButton');
      if(!menu||!button)return;
      const opening=menu.classList.contains('hidden');
      if(opening){
        if(menu.parentElement!==document.body)document.body.appendChild(menu);
        const box=button.getBoundingClientRect();
        const width=202;
        const left=Math.max(12,Math.min(window.innerWidth-width-12,box.right-width));
        const placeAbove=window.innerHeight-box.bottom<155;
        menu.style.left=left+'px';
        menu.style.right='auto';
        menu.style.top=(placeAbove?Math.max(12,box.top-111):box.bottom+10)+'px';
        menu.style.bottom='auto';
      }
      menu.classList.toggle('hidden',!opening);
      button.setAttribute('aria-expanded',String(opening));
    }
    document.addEventListener('pointerdown',event=>{
      const menu=document.getElementById('profilePhotoMenu');
      const button=document.getElementById('profilePhotoButton');
      if(menu&&!menu.contains(event.target)&&button&&!button.contains(event.target))closeProfilePhotoMenu();
    });
    document.addEventListener('keydown',event=>{
      if(event.key==='Escape')closeProfilePhotoMenu();
    });
    window.addEventListener('resize',closeProfilePhotoMenu);
    window.addEventListener('scroll',closeProfilePhotoMenu,true);
    function refreshProfilePhoto(){
      const key=profilePhotoKey();
      const photo=key?localStorage.getItem(key):null;
      const img=document.getElementById('profilePhotoPreview');
      const initial=document.getElementById('profilePageInitial');
      const remove=document.getElementById('profilePhotoRemove');
      const home=document.getElementById('profileInitial');
      const homePhoto=document.getElementById('homeProfilePhoto');
      const homeFallback=document.getElementById('homeProfileFallback');
      const responsible=JSON.parse(localStorage.getItem('responsavel')||'null');
      if(homeFallback)homeFallback.textContent=(responsible?.nome||'R').charAt(0).toUpperCase();
      if(home&&homePhoto&&homeFallback){
        if(photo&&photo.startsWith('data:image/')){
          homePhoto.src=photo;
          homePhoto.classList.remove('hidden');
          homeFallback.classList.add('hidden');
        }else{
          homePhoto.removeAttribute('src');
          homePhoto.classList.add('hidden');
          homeFallback.classList.remove('hidden');
        }
      }
      if(!img||!initial)return;
      if(photo&&photo.startsWith('data:image/')){
        img.src=photo;
        img.classList.remove('hidden');
        initial.classList.add('hidden');
        remove?.classList.remove('hidden');
      }else{
        img.removeAttribute('src');
        img.classList.add('hidden');
        initial.classList.remove('hidden');
        remove?.classList.add('hidden');
      }
    }
    let profilePhotoBusy=false;
    async function setProfilePhoto(event){
      const input=event.target;
      const file=input.files?.[0];
      if(!file||profilePhotoBusy)return;
      profilePhotoBusy=true;
      try{
        if(!file.type.startsWith('image/'))throw new Error('Escolha uma foto válida da galeria.');
        if(file.size>10*1024*1024)throw new Error('Escolha uma imagem de até 10 MB.');
        const key=profilePhotoKey();
        if(!key)throw new Error('Entre na sua conta antes de adicionar a foto.');
        // HTMLImageElement é compatível com mais versões do Android WebView/PWA.
        const objectUrl=URL.createObjectURL(file);
        let picture;
        try{
          picture=new Image();
          picture.decoding='async';
          picture.src=objectUrl;
          if(typeof picture.decode==='function')await picture.decode();
          else await new Promise((resolve,reject)=>{
            if(picture.complete&&picture.naturalWidth){resolve();return}
            picture.onload=resolve;
            picture.onerror=()=>reject(new Error('Não foi possível abrir esta foto.'));
          });
          if(!picture.naturalWidth||!picture.naturalHeight)throw new Error('Não foi possível ler esta foto.');
          const size=256,canvas=document.createElement('canvas');
          canvas.width=size;canvas.height=size;
          const ctx=canvas.getContext('2d');
          if(!ctx)throw new Error('Não foi possível processar a imagem.');
          const side=Math.min(picture.naturalWidth,picture.naturalHeight);
          ctx.drawImage(picture,(picture.naturalWidth-side)/2,(picture.naturalHeight-side)/2,side,side,0,0,size,size);
          const encoded=canvas.toDataURL('image/jpeg',.8);
          localStorage.setItem(key,encoded);
        }finally{URL.revokeObjectURL(objectUrl)}
        refreshProfilePhoto();
        closeProfilePhotoMenu();
      }catch(error){
        console.error('Foto do perfil:',error);
        alert(error.message||'Não foi possível adicionar a foto. Tente novamente.');
      }finally{
        input.value='';
        profilePhotoBusy=false;
      }
    }
    function removeProfilePhoto(){
      const key=profilePhotoKey();
      if(key)localStorage.removeItem(key);
      refreshProfilePhoto();
    }

    function buildProfilePage(){
      const responsible=JSON.parse(localStorage.getItem('responsavel')||'null');
      if(!responsible){showScreen(loginScreen);return}
      document.getElementById('profilePageName').textContent=responsible.nome||'Responsável';
      document.getElementById('profilePageEmail').textContent=responsible.email||'-';
      document.getElementById('profilePageInitial').textContent=(responsible.nome||'R').charAt(0).toUpperCase();
      refreshProfilePhoto();
      document.getElementById('profileCpf').textContent=responsible.cpf||'-';
      document.getElementById('profilePhone').textContent=responsible.telefone||'-';
      document.getElementById('profileAddress').textContent=responsible.endereco||'-';
      document.getElementById('profileEditCard').classList.add('hidden');
      document.getElementById('profileDataCard').classList.remove('hidden');
      const settings=JSON.parse(localStorage.getItem('configuracoesResponsavel')||'null')||{lembreteUmDiaAntes:true,lembreteHoje:true,lembreteAtrasadas:true,lembreteAcessos:true};
      document.getElementById('notificationTomorrow').checked=settings.lembreteUmDiaAntes!==false;
      document.getElementById('notificationToday').checked=settings.lembreteHoje!==false;
      document.getElementById('notificationLate').checked=settings.lembreteAtrasadas!==false;
      document.getElementById('notificationAccess').checked=settings.lembreteAcessos!==false;
      updatePushNotificationStatus();
      const selectedChild=JSON.parse(localStorage.getItem('criancaAtual')||'null');
      const selectedName=document.getElementById('profileSelectedChildName');
      const selectedAge=document.getElementById('profileSelectedChildAge');
      if(selectedName)selectedName.textContent=selectedChild?.nome||'Nenhuma criança selecionada';
      if(selectedAge)selectedAge.textContent=selectedChild?calculateAgeText(selectedChild.dataNascimento):'Selecione uma criança para acompanhar';
      syncAdminAccessUI();
    }

    function syncAdminAccessUI(){
      const isAdmin=currentUserRole==='admin';
      const adminCard=document.getElementById('adminProfileCard');
      const adminButton=document.getElementById('adminProfileButton');

      if(adminCard)adminCard.classList.toggle('hidden',!isAdmin);

      if(adminButton){
        adminButton.classList.toggle('hidden',!isAdmin);
        adminButton.setAttribute('aria-hidden',isAdmin?'false':'true');
        adminButton.tabIndex=isAdmin?0:-1;
      }

      return isAdmin;
    }

    async function refreshCurrentUserRole({refreshProfile=false}={}){
      if(!currentAuthUser){
        currentUserRole='responsavel';
        syncAdminAccessUI();
        return currentUserRole;
      }

      try{
        const {data,error}=await supabaseClient.rpc('get_my_access_role');

        if(error)throw error;

        currentUserRole=data==='admin'?'admin':'responsavel';
        syncAdminAccessUI();

        if(refreshProfile && !profileScreen.classList.contains('hidden')){
          buildProfilePage();
        }
      }catch(error){
        console.error('Falha ao atualizar permissão do usuário:',error);
        currentUserRole='responsavel';
        syncAdminAccessUI();
      }

      return currentUserRole;
    }

    function openProfileEdit(){
      const responsible=JSON.parse(localStorage.getItem('responsavel')||'null');
      if(!responsible)return;
      document.getElementById('profileEditName').value=responsible.nome||'';
      document.getElementById('profileEditEmail').value=responsible.email||'';
      document.getElementById('profileEditCpf').value=responsible.cpf||'';
      document.getElementById('profileEditPhone').value=responsible.telefone||'';
      document.getElementById('profileEditAddress').value=responsible.endereco||'';
      document.getElementById('profileDataCard').classList.add('hidden');
      document.getElementById('profileEditCard').classList.remove('hidden');
      validateProfileEdit();
    }

    function cancelProfileEdit(){
      document.getElementById('profileEditCard').classList.add('hidden');
      document.getElementById('profileDataCard').classList.remove('hidden');
    }

    function validateProfileEdit(){
      const name=document.getElementById('profileEditName');
      const phone=document.getElementById('profileEditPhone');
      const address=document.getElementById('profileEditAddress');
      const a=validateName(name.value),b=validatePhone(phone.value),c=validateAddress(address.value);
      fieldState(name,document.getElementById('profileEditNameError'),a);
      fieldState(phone,document.getElementById('profileEditPhoneError'),b);
      fieldState(address,document.getElementById('profileEditAddressError'),c);
      document.getElementById('saveProfileButton').disabled=!(a&&b&&c);
    }

    document.getElementById('profileEditName').addEventListener('input',validateProfileEdit);
    document.getElementById('profileEditAddress').addEventListener('input',validateProfileEdit);
    document.getElementById('profileEditPhone').addEventListener('input',()=>{maskPhone(document.getElementById('profileEditPhone'));validateProfileEdit()});

    document.getElementById('profileEditForm').addEventListener('submit',async event=>{
      event.preventDefault();
      validateProfileEdit();
      const button=document.getElementById('saveProfileButton');
      if(button.disabled)return;
      button.disabled=true;
      const originalText=button.textContent;
      button.textContent='Salvando...';
      try{
        const responsible=JSON.parse(localStorage.getItem('responsavel')||'{}');
        responsible.nome=document.getElementById('profileEditName').value.trim();
        responsible.telefone=document.getElementById('profileEditPhone').value.trim();
        responsible.endereco=document.getElementById('profileEditAddress').value.trim();
        const saved=await saveResponsibleToSupabase(responsible);

        let children=JSON.parse(localStorage.getItem('criancas')||'[]');
        children=children.map(child=>{
          if(Array.isArray(child.responsaveisVinculados)){
            child.responsaveisVinculados=child.responsaveisVinculados.map(linked=>linked.tipo==='principal'?{...linked,nome:saved.nome,email:saved.email,cpf:saved.cpf}:linked);
          }
          return child;
        });
        localStorage.setItem('criancas',JSON.stringify(children));
        const current=JSON.parse(localStorage.getItem('criancaAtual')||'null');
        if(current){
          const synced=children.find(child=>child.id===current.id);
          if(synced)localStorage.setItem('criancaAtual',JSON.stringify(synced));
        }
        buildProfilePage();
        buildHome();
      }catch(err){
        console.error('Falha ao atualizar responsável:',err);
        alert('Não foi possível atualizar os dados do responsável no servidor.');
      }finally{
        button.textContent=originalText;
        validateProfileEdit();
      }
    });

    async function saveProfileSettings(){
      const settings={
        lembreteUmDiaAntes:document.getElementById('notificationTomorrow').checked,
        lembreteHoje:document.getElementById('notificationToday').checked,
        lembreteAtrasadas:document.getElementById('notificationLate').checked,
        lembreteAcessos:document.getElementById('notificationAccess').checked
      };
      localStorage.setItem('configuracoesResponsavel',JSON.stringify(settings));
      if(!currentAuthUser)return;
      const {data,error}=await supabaseClient.rpc('save_own_notification_settings_safe',{
        p_notify_day_before:settings.lembreteUmDiaAntes,
        p_notify_today:settings.lembreteHoje,
        p_notify_late_weekly:settings.lembreteAtrasadas,
        p_notify_access:settings.lembreteAcessos
      });
      if(error||!data?.ok){
        console.error('Falha ao salvar preferências:',error||data);
        alert('A preferência foi salva neste dispositivo, mas não foi possível sincronizar com o servidor.');
      }
    }

    const legalTexts={
      terms:{title:'Termos de Uso',html:'<p><strong>{{APP_NAME}}</strong> é uma ferramenta de apoio ao acompanhamento do calendário vacinal infantil vinculado à {{UNIT_NAME}}.</p><p>O aplicativo organiza informações sobre vacinas, doses, datas previstas, registros informados pelos responsáveis e lembretes. As informações exibidas não substituem a caderneta de vacinação, o registro oficial da unidade de saúde nem a orientação de profissionais de saúde.</p><p>Os registros de vacina realizada são informados pelos responsáveis e devem corresponder ao que foi efetivamente aplicado. Sempre que possível, confirme as informações com a caderneta de vacinação ou com a equipe de saúde.</p><p>O usuário é responsável por manter corretos e atualizados os dados cadastrais, os dados da criança e os registros informados no aplicativo.</p><p>O acesso ao aplicativo é realizado por conta Google. Quando houver mais de um responsável vinculado à mesma criança, esses responsáveis poderão visualizar o mesmo calendário, histórico e registros compartilhados daquela criança.</p><p>Convites para novos responsáveis devem ser aceitos com a mesma conta Google para a qual o convite foi enviado. O acesso poderá ser revogado conforme as regras do aplicativo.</p><p>As notificações e lembretes são recursos de apoio e podem depender das permissões do dispositivo, conexão com a internet e funcionamento dos serviços de notificação. A ausência de uma notificação não altera a data prevista de uma vacina.</p><p>O aplicativo pode passar por atualizações para corrigir falhas, melhorar a segurança, atualizar regras de funcionamento ou adequar informações institucionais e de calendário.</p><p>Ao utilizar o aplicativo, o usuário declara que compreende que ele serve como apoio ao acompanhamento e não como comprovante oficial de vacinação.</p>'},privacy:{title:'Política de Privacidade',html:'<p>O aplicativo utiliza dados do responsável e das crianças vinculadas somente para as funções de acompanhamento vacinal previstas no projeto.</p><p>O acesso deve ser restrito aos responsáveis autorizados. A autenticação utiliza Supabase Auth com login Google. Os dados do aplicativo serão armazenados no backend com regras de acesso por usuário autorizado.</p>'},
      about:{title:'Sobre o aplicativo',html:'<p><strong>{{APP_NAME}}</strong><br>{{UNIT_NAME}}</p><p>O aplicativo foi criado para apoiar responsáveis no acompanhamento do calendário vacinal infantil, reunindo em um só lugar as próximas doses, o histórico informado de vacinação e lembretes relacionados às datas previstas.</p><p>As datas e doses exibidas seguem o calendário vacinal configurado no sistema. Os registros de aplicação são informados pelos responsáveis e podem ser corrigidos quando necessário.</p><p>Quando uma criança possui mais de um responsável vinculado, os responsáveis autorizados compartilham o mesmo calendário e histórico daquela criança.</p><p>O aplicativo também pode enviar lembretes sobre vacinas próximas, previstas para o dia ou em atraso, desde que as notificações estejam habilitadas no dispositivo.</p><p><strong>Importante:</strong> o aplicativo não substitui a caderneta de vacinação, o registro oficial da unidade de saúde nem a orientação de profissionais de saúde. As informações registradas no app servem como apoio ao acompanhamento.</p>'}
    };

    function openLegal(type){
      const item=legalTexts[type];
      if(!item)return;
      document.getElementById('legalTitle').textContent=item.title;
      const resolvedHtml=item.html
        .replaceAll('{{APP_NAME}}',escapeHtml(APP_NAME))
        .replaceAll('{{UNIT_NAME}}',escapeHtml(UNIT_NAME));
      document.getElementById('legalContent').innerHTML=resolvedHtml;
      document.getElementById('legalModal').classList.remove('hidden');
    }

    function closeLegal(){document.getElementById('legalModal').classList.add('hidden')}

    async function logoutApp(){
      if(!confirm('Deseja sair da conta neste dispositivo?'))return;
      try{
        const subscription=await getPushSubscription();
        if(subscription&&currentAuthUser){
          await supabaseClient.rpc('disable_push_subscription',{p_endpoint:subscription.endpoint});
        }
      }catch(err){
        console.error('Falha ao desativar assinatura push no logout:',err);
      }
      const {error}=await supabaseClient.auth.signOut();
      if(error){alert('Não foi possível encerrar a sessão. Tente novamente.');return}
      clearAuthenticatedSessionCache();
      showScreen(loginScreen);
    }


    /* ==================================================
       CAMADA FINAL DE REGRAS E CONSISTÊNCIA
    ================================================== */
    let vaccineDependencyRules={};
    let vaccineDependencyRulesLoaded=false;

    function readCachedDependencyRules(){
      try{return JSON.parse(localStorage.getItem('regrasDependenciaVacinal')||'{}')||{}}catch{return {}}
    }
    function setDependencyRulesFromCatalog(catalog){
      const rules={};
      (catalog||[]).forEach(item=>{
        rules[item.code]={
          dependencyCode:item.dependency_code||null,
          relationType:item.relation_type||'independent',
          minAgeMonths:Number.isInteger(item.min_age_months)?item.min_age_months:null,
          minAgeDays:Number(item.min_age_days||0),
          maxAgeMonths:Number.isInteger(item.max_age_months)?item.max_age_months:null,
          maxAgeDays:Number(item.max_age_days||0),
          maxAgeExclusiveMonths:Number.isInteger(item.max_age_exclusive_months)?item.max_age_exclusive_months:null,
          minIntervalMonths:Number(item.min_interval_months||0),
          minIntervalDays:Number(item.min_interval_days||0),
          optionalPreviousCodes:Array.isArray(item.optional_previous_codes)?item.optional_previous_codes:[],
          recurrenceRule:item.recurrence_rule||'none',
          clinicalVariant:item.clinical_variant||null,
          clinicalNotes:item.clinical_notes||''
        };
      });
      vaccineDependencyRules=rules;
      vaccineDependencyRulesLoaded=true;
      localStorage.setItem('regrasDependenciaVacinal',JSON.stringify(rules));
    }
    function ensureDependencyRulesCache(){
      if(vaccineDependencyRulesLoaded)return;
      const cached=readCachedDependencyRules();
      if(Object.keys(cached).length){vaccineDependencyRules=cached;vaccineDependencyRulesLoaded=true}
    }
    function getDependencyRule(vaccineId){
      ensureDependencyRulesCache();
      return vaccineDependencyRules[vaccineId]||{dependencyCode:null,relationType:'independent',minAgeMonths:null,minAgeDays:0,maxAgeMonths:null,maxAgeDays:0,maxAgeExclusiveMonths:null,minIntervalMonths:0,minIntervalDays:0,optionalPreviousCodes:[],recurrenceRule:'none',clinicalVariant:null,clinicalNotes:''};
    }
    function getDependencyChainIds(vaccineId){
      ensureDependencyRulesCache();
      const chain=[];
      const seen=new Set([vaccineId]);
      let current=vaccineId;
      while(true){
        const dependencyCode=getDependencyRule(current).dependencyCode;
        if(!dependencyCode)break;
        if(seen.has(dependencyCode)){
          console.error('Ciclo detectado nas dependências vacinais:',[...chain,dependencyCode]);
          break;
        }
        chain.push(dependencyCode);
        seen.add(dependencyCode);
        current=dependencyCode;
      }
      return chain;
    }

    function normalizeCpf(value){return String(value||'').replace(/\D/g,'')}
    function getSpecialDates(){
      try{return JSON.parse(localStorage.getItem('datasEspeciaisUaps')||'[]')}catch{return []}
    }
    function getSpecialDate(date){const key=formatDateInput(date);return getSpecialDates().find(item=>item.data===key&&item.ativo!==false)||null}
    function isBusinessDay(date){
      const special=getSpecialDate(date);
      if(special?.tipo==='working_exception')return true;
      if(special&&(special.tipo==='holiday'||special.tipo==='closure'))return false;
      return date.getDay()!==0&&date.getDay()!==6;
    }
    function businessDayInfo(date){
      const original=new Date(date);
      const adjusted=new Date(date);
      const reasons=[];
      let guard=0;
      while(!isBusinessDay(adjusted)&&guard<370){
        const special=getSpecialDate(adjusted);
        if(guard===0){
          if(special?.tipo==='holiday')reasons.push(`Feriado: ${special.nome}`);
          else if(special?.tipo==='closure')reasons.push(`Dia sem atendimento: ${special.nome}`);
          else if(adjusted.getDay()===6)reasons.push('Sábado');
          else if(adjusted.getDay()===0)reasons.push('Domingo');
        }
        adjusted.setDate(adjusted.getDate()+1);
        guard++;
      }
      if(guard>=370)throw new Error('Não foi possível localizar o próximo dia útil.');
      return {original,adjusted,shifted:formatDateInput(original)!==formatDateInput(adjusted),reason:reasons.join(' · ')};
    }
    function businessDay(date){return businessDayInfo(date).adjusted}

    function getScheduleConfig(){return JSON.parse(localStorage.getItem('configCalendarioVacinal')||'{}')}
    function vaccineIsActive(id){const config=getScheduleConfig();return config[id]?.ativo!==false}

    async function loadSystemConfigurationFromSupabase(){
      try{
        const [{data:catalog,error:catalogError},{data:holidays,error:holidayError},{data:influenzaSeasons,error:influenzaSeasonsError}]=await Promise.all([
          supabaseClient.from('vaccine_catalog').select('code,active,dependency_code,relation_type,min_age_months,min_age_days,max_age_months,max_age_days,max_age_exclusive_months,min_interval_months,min_interval_days,optional_previous_codes,recurrence_rule,clinical_variant,clinical_notes'),
          supabaseClient.from('holidays').select('holiday_date,name,active,date_type,scope,notes').eq('active',true).order('holiday_date',{ascending:true}),
          supabaseClient.from('influenza_seasons').select('season_year,start_date,end_date,active,source').eq('active',true).order('season_year',{ascending:true})
        ]);
        // As três fontes são independentes. Um 403 em feriados não deve
        // descartar o catálogo e as temporadas que foram carregados com êxito.
        if(catalogError){
          console.warn('Catálogo vacinal indisponível; preservando regras em cache:',catalogError);
          ensureDependencyRulesCache();
        }else{
          const config={};
          (catalog||[]).forEach(item=>{config[item.code]={ativo:item.active!==false}});
          localStorage.setItem('configCalendarioVacinal',JSON.stringify(config));
          setDependencyRulesFromCatalog(catalog||[]);
        }
        if(holidayError){
          console.warn('Feriados indisponíveis; preservando as datas já sincronizadas:',holidayError);
        }else{
          localStorage.setItem('datasEspeciaisUaps',JSON.stringify((holidays||[]).map(item=>({data:item.holiday_date,nome:item.name,ativo:item.active!==false,tipo:item.date_type||'holiday',escopo:item.scope||'unit',observacao:item.notes||''}))));
          localStorage.removeItem('feriadosUaps');
        }
        if(influenzaSeasonsError){
          console.warn('Temporadas de influenza indisponíveis; preservando o cache:',influenzaSeasonsError);
        }else{
          localStorage.setItem('temporadasInfluenza',JSON.stringify(influenzaSeasons||[]));
        }
      }catch(err){
        console.error('Falha ao carregar configuração do sistema:',err);
        ensureDependencyRulesCache();
      }
    }
    function addClinicalInterval(date,months=0,days=0){
      const result=addMonths(date,Number(months||0));
      result.setDate(result.getDate()+Number(days||0));
      return result;
    }
    function getCompletedHistoryItem(child,vaccineId){
      return (child?.historicoInicial||[]).find(item=>item.vacinaId===vaccineId&&item.status==='concluida')||null;
    }
    function getKnownCompletedDate(child,vaccineId){
      const item=getCompletedHistoryItem(child,vaccineId);
      return item?.dataAplicacao&&!item?.dataAplicacaoDesconhecida?parseDate(item.dataAplicacao):null;
    }
    function getLatestKnownCompletedDate(child,codes=[]){
      return (codes||[])
        .map(code=>getKnownCompletedDate(child,code))
        .filter(Boolean)
        .sort((a,b)=>b-a)[0]||null;
    }
    function getInfluenzaSeasons(){
      try{return JSON.parse(localStorage.getItem('temporadasInfluenza')||'[]')||[]}catch{return []}
    }
    function hasPriorInfluenzaHistoryForSeason(child,season){
      const start=parseDate(season.start_date);
      return (child?.historicoInicial||[]).some(item=>{
        if(item.status!=='concluida')return false;
        if(item.isInfluenzaAnnual){
          return Number(item.seasonYear)<Number(season.season_year);
        }
        if(!['influenza1','influenza2'].includes(item.vacinaId))return false;
        if(item.dataAplicacao&&!item.dataAplicacaoDesconhecida){
          return parseDate(item.dataAplicacao)<start;
        }
        const registered=item.dataRegistro?new Date(item.dataRegistro):null;
        return registered&&!Number.isNaN(registered.getTime())&&startOfDay(registered)<start;
      });
    }
    function getInfluenzaAnnualCalendarItems(child){
      const birth=parseDate(child.dataNascimento);
      const seasons=getInfluenzaSeasons();
      return seasons
        .filter(season=>season?.active!==false&&season?.start_date)
        .filter(season=>{
          const start=parseDate(season.start_date);
          return start>=addMonths(birth,6)&&start<addYears(birth,6)&&hasPriorInfluenzaHistoryForSeason(child,season);
        })
        .map(season=>{
          const start=parseDate(season.start_date);
          const info=businessDayInfo(start);
          const ageLimit=addYears(birth,6);
          const maxValidDate=new Date(ageLimit);maxValidDate.setDate(maxValidDate.getDate()-1);
          const completed=!!getCompletedHistoryItem(child,`influenza-annual-${season.season_year}`);
          return {
            id:`influenza-annual-${season.season_year}`,
            nome:'Influenza',
            idadeMeses:null,
            dose:`Dose anual ${season.season_year}`,
            grupo:`Temporada ${season.season_year}`,
            tipo:'Dose anual',
            dataOriginal:formatDateInput(start),
            dataClinicaBase:formatDateInput(start),
            dataPrevista:formatDateInput(info.adjusted),
            dateObject:info.adjusted,
            ajustadaPorDiaUtil:info.shifted,
            motivoAjuste:info.reason,
            maxValidDate,
            foraDaJanela:!completed&&startOfDay(new Date())>startOfDay(maxValidDate),
            clinicalNotes:'Dose anual de influenza para criança que já possui histórico vacinal em temporada anterior.',
            isInfluenzaAnnual:true,
            seasonYear:Number(season.season_year)
          };
        });
    }
    function getCalendar(child){
      const birth=parseDate(child.dataNascimento);
      const today=startOfDay(new Date());
      const annualItems=getInfluenzaAnnualCalendarItems(child);
      const annualReplacesPrimarySecond=annualItems.some(item=>startOfDay(item.dateObject)<=today);
      const base=vaccineSchedule
        .filter(v=>vaccineIsActive(v.id))
        .filter(v=>v.id!=='covid3'||child?.covidProduct==='comirnaty')
        .filter(v=>!(v.id==='influenza2'&&annualReplacesPrimarySecond&&!getCompletedHistoryItem(child,'influenza2')))
        .map(v=>{
          const rule=getDependencyRule(v.id);
          const originalNominal=addMonths(birth,v.idadeMeses);
          let clinicalNominal=new Date(originalNominal);

          if((rule.minIntervalMonths||rule.minIntervalDays)&&rule.dependencyCode){
            const previousDate=getKnownCompletedDate(child,rule.dependencyCode);
            if(previousDate){
              const candidate=addClinicalInterval(previousDate,rule.minIntervalMonths,rule.minIntervalDays);
              if(candidate>clinicalNominal)clinicalNominal=candidate;
            }
          }

          if((rule.minIntervalMonths||rule.minIntervalDays)&&rule.optionalPreviousCodes?.length){
            const previousDate=getLatestKnownCompletedDate(child,rule.optionalPreviousCodes);
            if(previousDate){
              const candidate=addClinicalInterval(previousDate,rule.minIntervalMonths,rule.minIntervalDays);
              if(candidate>clinicalNominal)clinicalNominal=candidate;
            }
          }

          const info=businessDayInfo(clinicalNominal);
          const maxValidDate=rule.maxAgeExclusiveMonths!==null
            ? (()=>{const limit=addMonths(birth,rule.maxAgeExclusiveMonths);limit.setDate(limit.getDate()-1);return limit})()
            : rule.maxAgeMonths===null
              ? null
              : addClinicalInterval(birth,rule.maxAgeMonths,rule.maxAgeDays);
          const completed=!!getCompletedHistoryItem(child,v.id);
          const foraDaJanela=!completed&&maxValidDate&&today>startOfDay(maxValidDate);

          return {
            ...v,
            dataOriginal:formatDateInput(originalNominal),
            dataClinicaBase:formatDateInput(clinicalNominal),
            dataPrevista:formatDateInput(info.adjusted),
            dateObject:info.adjusted,
            ajustadaPorDiaUtil:info.shifted,
            motivoAjuste:info.reason,
            maxValidDate,
            foraDaJanela,
            clinicalNotes:rule.clinicalNotes||''
          };
        });

      return [...base,...annualItems]
        .sort((a,b)=>a.dateObject-b.dateObject||String(a.id).localeCompare(String(b.id)));
    }

    function getCompletedIds(child){return new Set((child.historicoInicial||[]).filter(item=>item.status==='concluida').map(item=>item.vacinaId))}
    function getMissingDependencies(vaccineId,child){
      const completed=getCompletedIds(child);
      return getDependencyChainIds(vaccineId)
        .filter(id=>!completed.has(id))
        .map(id=>vaccineSchedule.find(v=>v.id===id))
        .filter(Boolean);
    }
    function findConsistencyIssues(child){
      ensureDependencyRulesCache();
      const completed=getCompletedIds(child),issues=[];
      completed.forEach(later=>{
        const missing=getMissingDependencies(later,child);
        if(!missing.length)return;
        const laterV=vaccineSchedule.find(v=>v.id===later);
        issues.push({laterId:later,later:laterV,missing});
      });
      return issues;
    }

    function addAudit(){/* Auditoria canônica é gerada exclusivamente por triggers do Supabase. */}

    function checkChild(){
      const a=validateName(childName.value),bBase=validateCPF(childCpf.value),c=validateChildAge(childBirth.value),d=validateAddress(childAddress.value);
      const cpf=normalizeCpf(childCpf.value),responsible=JSON.parse(localStorage.getItem('responsavel')||'{}'),children=JSON.parse(localStorage.getItem('criancas')||'[]');
      const duplicate=cpf&&(normalizeCpf(responsible.cpf)===cpf||children.some(item=>normalizeCpf(item.cpf)===cpf));
      const b=bBase&&!duplicate;
      const cpfError=document.getElementById('childCpfError');cpfError.textContent=duplicate?'Este CPF já está cadastrado no aplicativo.':'Informe um CPF válido.';
      fieldState(childName,document.getElementById('childNameError'),a);fieldState(childCpf,cpfError,b);fieldState(childBirth,document.getElementById('childBirthError'),c);fieldState(childAddress,document.getElementById('childAddressError'),d);childContinue.disabled=!(a&&b&&c&&d)
    }

    async function saveVaccineHistoryAtomic(child,records){
      if(!currentAuthUser)throw new Error('Usuário não autenticado.');
      const childId=child?.supabaseId||child?.id;
      if(!childId)throw new Error('Criança sem identificador do servidor.');
      if(!Array.isArray(records)||records.length===0)return [];
      const payload=records.map(record=>({
        vaccine_code:record.vacinaId,
        expected_date:record.dataPrevista||null,
        application_date:record.dataAplicacao||null,
        status:localStatusToDb(record),
        application_date_unknown:record.dataAplicacaoDesconhecida===true,
        notes:record.observacoes||null
      }));
      const {data,error}=await supabaseClient.rpc('save_late_vaccination_history_safe',{
        p_child_id:childId,
        p_records:payload
      });
      if(error)throw error;
      if(!data?.ok)throw new Error(data?.message||'O lote de histórico foi bloqueado pelo servidor.');
      return Array.isArray(data.data)?data.data:[];
    }

    async function saveVaccineHistory(){
      let child=JSON.parse(localStorage.getItem('criancaAtual'));child=ensurePrimaryResponsible(child);const responsible=JSON.parse(localStorage.getItem('responsavel'))||{};const now=new Date().toISOString();
      checkHistory();if(document.getElementById('historyContinue').disabled)return;
      const initialHistory=pastVaccines.map(v=>{const selected=document.querySelector(`input[name="history_${v.id}"]:checked`);if(!selected)return null;let status='pendente_revisao';if(selected.value==='realizada')status='concluida';if(selected.value==='nao_realizada')status='atrasada';const realized=selected.value==='realizada'?getHistoryRealizedData(v.id):{date:null,unknown:false};return {vacinaId:v.id,vacina:v.nome,dose:v.dose,idadeIndicada:v.grupo,dataPrevista:v.dataPrevista,resposta:selected.value,status,dataAplicacao:realized.date,dataAplicacaoDesconhecida:realized.unknown,dataRegistro:now,responsavel:responsible.nome||'Responsável'}}).filter(Boolean);
      try{
        const hasCovidHistory=initialHistory.some(record=>['covid1','covid2','covid3'].includes(record.vacinaId));
        if(hasCovidHistory&&['comirnaty','spikevax'].includes(child.covidProduct)){
          await setChildCovidProduct(child,child.covidProduct);
        }
        if(initialHistory.length>0){
          await saveVaccineHistoryAtomic(child,initialHistory);
          child.historicoInicial=await loadVaccinationRecordsForChild(child);
        }else{
          child.historicoInicial=await loadVaccinationRecordsForChild(child);
        }
      }catch(err){
        console.error(err);
        alert(`Não foi possível salvar o histórico. Nenhum registro deste envio foi gravado. ${err?.message||''}`.trim());
        return;
      }
      saveCurrentChild(child);
      try{
        await loadChildrenFromSupabase();
        const refreshedChildren=JSON.parse(localStorage.getItem('criancas')||'[]');
        const refreshedCurrent=refreshedChildren.find(item=>String(item.id)===String(child.id));
        if(refreshedCurrent){
          child=refreshedCurrent;
          localStorage.setItem('criancaAtual',JSON.stringify(refreshedCurrent));
        }
      }catch(syncErr){
        console.error('Falha ao atualizar a lista de crianças após o cadastro:',syncErr);
      }
      addAudit('Histórico inicial confirmado','Respostas iniciais de vacinação registradas com data da aplicação quando informada.');
      childRegistrationOrigin='onboarding';
      const issues=findConsistencyIssues(child);
      if(issues.length){
        buildConsistencyPage();
        showScreen(consistencyScreen);
      }else{
        buildHome();
        showScreen(homeScreen);
      }
    }

    function openConsistencyReview(){buildConsistencyPage();showScreen(consistencyScreen)}
    function buildConsistencyPage(){const child=JSON.parse(localStorage.getItem('criancaAtual')||'null');const list=document.getElementById('consistencyList');if(!child){list.innerHTML='<div class="notification-empty">Nenhuma criança selecionada.</div>';return}const issues=findConsistencyIssues(child);if(!issues.length){list.innerHTML='<div class="success-panel">Nenhum registro que precise de conferência foi encontrado.</div>';return}list.innerHTML='';issues.forEach(issue=>{const card=document.createElement('div');card.className='feature-card';const missingText=issue.missing.map(v=>`${v.nome} — ${v.dose}`).join(', ');card.innerHTML=`<h3>${escapeHtml(issue.later?.nome||issue.laterId)} — ${escapeHtml(issue.later?.dose||'')}</h3><p>Foi informada como realizada, mas falta conferir uma etapa anterior: <strong>${escapeHtml(missingText)}</strong>.</p><button class="dependency-link" type="button">Conferir primeiro registro</button>`;card.querySelector('button').onclick=()=>openVaccineDetail(issue.missing[0].id);list.appendChild(card)})}

    function openCompletionScreen(){
      const child=JSON.parse(localStorage.getItem('criancaAtual'));
      const vaccineId=localStorage.getItem('vacinaSelecionada');
      if(!child||!vaccineId)return;

      ensureDependencyRulesCache();
      if(!vaccineDependencyRulesLoaded){
        alert('Não foi possível validar a sequência vacinal com o servidor. Atualize o aplicativo e tente novamente.');
        return;
      }

      const missing=getMissingDependencies(vaccineId,child);
      if(missing.length){
        const names=missing.map(v=>`${v.nome} (${v.dose})`).join(', ');
        alert(`Antes de concluir esta dose, revise a sequência anterior sem registro: ${names}.`);
        openVaccineDetail(missing[0].id);
        return;
      }

      const vaccine=getCalendar(child).find(v=>v.id===vaccineId);
      if(!vaccine)return;

      if(!isVaccineDue(vaccine)){
        alert(`Esta vacina ainda não pode ser registrada como realizada. Ela ficará disponível a partir de ${formatDateBR(vaccine.dateObject)}.`);
        buildVaccineDetail(vaccine.id);
        showScreen(vaccineDetailScreen);
        return;
      }

      document.getElementById('completionChildName').textContent=child.nome;
      document.getElementById('completionVaccineName').textContent=vaccine.nome;
      document.getElementById('completionDose').textContent=vaccine.dose;
      document.getElementById('completionExpectedDate').textContent=formatDateBR(vaccine.dateObject);
      document.getElementById('completionAge').textContent=vaccine.grupo;

      const applicationDate=document.getElementById('applicationDate');
      applicationDate.value=formatDateInput(new Date());
      applicationDate.min=formatDateInput(vaccine.dateObject);
      applicationDate.max=formatDateInput(new Date());
      applicationDate.disabled=false;

      document.getElementById('applicationDateUnknown').checked=false;
      document.getElementById('completionConfirm').checked=false;

      const covidField=document.getElementById('covidProductField');
      const covidSelect=document.getElementById('covidProductSelect');
      const spikeOption=[...covidSelect.options].find(option=>option.value==='spikevax');
      const isCovid=['covid1','covid2','covid3'].includes(vaccine.id);
      covidField.classList.toggle('hidden',!isCovid);
      if(isCovid){
        if(spikeOption)spikeOption.disabled=vaccine.id==='covid3';
        covidSelect.value=vaccine.id==='covid3'
          ? 'comirnaty'
          : (child.covidProduct||'');
      }else{
        if(spikeOption)spikeOption.disabled=false;
        covidSelect.value='';
      }

      document.getElementById('completionSuccess').classList.add('hidden');
      checkCompletionForm();
      showScreen(completionScreen);
    }

    document.getElementById('completionForm').addEventListener('submit',()=>{setTimeout(()=>{const id=localStorage.getItem('vacinaSelecionada');const v=vaccineSchedule.find(x=>x.id===id);addAudit('Vacina concluída',v?`${v.nome} — ${v.dose}`:id);refreshNotifications(false)},20)});

    function openEditVaccineRecord(){
      const child=JSON.parse(localStorage.getItem('criancaAtual')||'null');
      const id=localStorage.getItem('vacinaSelecionada');
      if(!child||!id)return;

      const record=(child.historicoInicial||[]).find(i=>i.vacinaId===id);
      const vaccine=getCalendar(child).find(v=>v.id===id)||vaccineSchedule.find(v=>v.id===id);
      if(!record||record.status!=='concluida'||!vaccine)return;

      document.getElementById('editRecordVaccineName').textContent=vaccine.nome||record.vacina;
      document.getElementById('editRecordDose').textContent=vaccine.dose||record.dose;

      const input=document.getElementById('editApplicationDate');
      const unknown=document.getElementById('editApplicationDateUnknown');
      unknown.checked=record.dataAplicacaoDesconhecida===true;
      input.value=record.dataAplicacao||'';
      input.min=formatDateInput(vaccine.dateObject);
      input.max=formatDateInput(new Date());
      input.disabled=unknown.checked;

      const covidField=document.getElementById('editCovidProductField');
      const covidSelect=document.getElementById('editCovidProductSelect');
      const spikeOption=[...covidSelect.options].find(option=>option.value==='spikevax');
      const isCovid=['covid1','covid2','covid3'].includes(vaccine.id);
      covidField.classList.toggle('hidden',!isCovid);
      if(isCovid){
        if(spikeOption)spikeOption.disabled=vaccine.id==='covid3';
        covidSelect.value=vaccine.id==='covid3'?'comirnaty':(child.covidProduct||'');
      }else{
        if(spikeOption)spikeOption.disabled=false;
        covidSelect.value='';
      }

      validateEditRecord();
      showScreen(editRecordScreen);
    }

    function toggleEditUnknownDate(){
      const unknown=document.getElementById('editApplicationDateUnknown').checked;
      const input=document.getElementById('editApplicationDate');
      input.disabled=unknown;
      if(unknown)input.value='';
      else if(!input.value)input.value=formatDateInput(new Date());
      validateEditRecord();
    }

    function validateEditRecord(){
      const input=document.getElementById('editApplicationDate');
      const unknown=document.getElementById('editApplicationDateUnknown').checked;
      const {vaccine}=getSelectedVaccineContext();
      const due=isVaccineDue(vaccine);
      const validDate=due&&(unknown||validateApplicationDate(input.value,vaccine?.dateObject));
      fieldState(input,document.getElementById('editApplicationDateError'),validDate);

      const isCovid=!!vaccine&&['covid1','covid2','covid3'].includes(vaccine.id);
      const covidSelect=document.getElementById('editCovidProductSelect');
      const covidValid=!isCovid||!!covidSelect.value;
      document.getElementById('editCovidProductField').classList.toggle('hidden',!isCovid);
      document.getElementById('editCovidProductError').classList.toggle('show',isCovid&&!covidValid);

      const valid=validDate&&covidValid;
      document.getElementById('saveEditRecordButton').disabled=!valid;
      return valid;
    }

    document.getElementById('editApplicationDate').addEventListener('input',validateEditRecord);
    document.getElementById('editApplicationDateUnknown').addEventListener('change',toggleEditUnknownDate);
    document.getElementById('editCovidProductSelect').addEventListener('change',validateEditRecord);
    document.getElementById('editRecordForm').addEventListener('submit',async e=>{
      e.preventDefault();
      if(!validateEditRecord())return;
      let child=JSON.parse(localStorage.getItem('criancaAtual')||'null');
      const id=localStorage.getItem('vacinaSelecionada');
      const record=(child.historicoInicial||[]).find(i=>i.vacinaId===id);
      const vaccine=getCalendar(child).find(v=>v.id===id);
      if(!record||!vaccine)return;
      if(!isVaccineDue(vaccine)){
        alert(`Esta vacina só pode ser registrada como realizada a partir de ${formatDateBR(vaccine.dateObject)}.`);
        return;
      }

      const oldDate=record.dataAplicacao;
      const oldUnknown=record.dataAplicacaoDesconhecida===true;
      const unknown=document.getElementById('editApplicationDateUnknown').checked;
      const value=document.getElementById('editApplicationDate').value;
      if(!unknown&&!validateApplicationDate(value,vaccine.dateObject)){
        document.getElementById('editApplicationDateError').classList.add('show');
        return;
      }

      const isCovid=['covid1','covid2','covid3'].includes(vaccine.id);
      const covidProduct=isCovid?document.getElementById('editCovidProductSelect').value:'';
      if(vaccine.id==='covid3'&&covidProduct!=='comirnaty'){
        alert('A 3ª dose deste esquema corresponde à Comirnaty (Pfizer).');
        return;
      }

      record.dataAplicacao=unknown?null:value;
      record.dataAplicacaoDesconhecida=unknown;
      try{
        if(isCovid){
          await setChildCovidProduct(child,covidProduct);
          child.covidProduct=covidProduct;
        }

        const saved=vaccine.isInfluenzaAnnual
          ?influenzaAnnualDbToLocal(await saveInfluenzaAnnualRecordToSupabase(child,{...record,isInfluenzaAnnual:true,seasonYear:vaccine.seasonYear},'upsert'))
          :vaccinationDbToLocal(await saveVaccinationRecordToSupabase(child,record));

        Object.assign(record,saved);
        saveCurrentChild(child);
        addAudit('Registro de vacina editado',`${record.vacina}: ${oldUnknown?'data desconhecida':(oldDate||'sem data')} → ${unknown?'data desconhecida':record.dataAplicacao}`);
        buildVaccineDetail(id);
        showScreen(vaccineDetailScreen);
      }catch(err){
        console.error(err);
        alert(String(err?.message||'').includes('before')
          ?'A data da aplicação não pode ser anterior à data prevista da vacina.'
          :'Não foi possível atualizar o registro no servidor.');
      }
    });

    async function confirmVaccineUndo(){
      return new Promise(resolve=>{
        const overlay=document.createElement('div');
        overlay.className='vaccine-undo-overlay';
        overlay.innerHTML='<div class="vaccine-undo-dialog" role="alertdialog" aria-modal="true" aria-labelledby="vaccineUndoTitle" aria-describedby="vaccineUndoDesc"><h2 id="vaccineUndoTitle">Desfazer marcação?</h2><p id="vaccineUndoDesc">Deseja desmarcar esta vacina como realizada? O calendário será atualizado e o histórico da alteração será preservado.</p><div class="vaccine-undo-actions"><button type="button" class="vaccine-undo-cancel">Cancelar</button><button type="button" class="vaccine-undo-accept">Desfazer marcação</button></div></div>';
        const previousFocus=document.activeElement;
        const cancel=overlay.querySelector('.vaccine-undo-cancel');
        const accept=overlay.querySelector('.vaccine-undo-accept');
        const finish=value=>{
          document.removeEventListener('keydown',onKey);
          overlay.remove();
          if(previousFocus&&typeof previousFocus.focus==='function')previousFocus.focus();
          resolve(value);
        };
        const onKey=event=>{
          if(event.key==='Escape'){event.preventDefault();finish(false)}
          if(event.key==='Tab'){
            const target=document.activeElement;
            if(event.shiftKey&&target===cancel){event.preventDefault();accept.focus()}
            else if(!event.shiftKey&&target===accept){event.preventDefault();cancel.focus()}
          }
        };
        cancel.addEventListener('click',()=>finish(false));
        accept.addEventListener('click',()=>finish(true));
        overlay.addEventListener('click',event=>{if(event.target===overlay)finish(false)});
        document.body.appendChild(overlay);
        document.addEventListener('keydown',onKey);
        cancel.focus();
      });
    }

    async function undoVaccineCompletion(){
      if(!await confirmVaccineUndo())return;
      let child=JSON.parse(localStorage.getItem('criancaAtual')||'null');
      const id=localStorage.getItem('vacinaSelecionada');
      if(!child||!id)return;

      const record=(child.historicoInicial||[]).find(i=>i.vacinaId===id);
      const vaccine=getCalendar(child).find(v=>v.id===id);
      if(!record||record.status!=='concluida')return;

      try{
        if(vaccine?.isInfluenzaAnnual||record.isInfluenzaAnnual){
          await saveInfluenzaAnnualRecordToSupabase(
            child,
            {...record,seasonYear:vaccine?.seasonYear||record.seasonYear},
            'delete'
          );
        }else{
          const childId=child.supabaseId||child.id;
          const {data,error}=await supabaseClient.rpc('mutate_vaccination_record_safe',{
            p_operation:'delete',
            p_child_id:childId,
            p_vaccine_code:id,
            p_expected_date:null,
            p_application_date:null,
            p_status:null,
            p_application_date_unknown:false,
            p_notes:null,
            p_record_id:record.supabaseRecordId||null
          });
          if(error)throw error;
          if(!data?.ok)throw new Error(data?.message||'Rollback bloqueado pelo servidor.');
        }

        child.historicoInicial=(child.historicoInicial||[]).filter(item=>item.vacinaId!==id);
        saveCurrentChild(child);
        refreshNotifications(false);
        buildVaccineDetail(id);
        showScreen(vaccineDetailScreen);
      }catch(err){
        console.error(err);
        const message=String(err?.message||'');
        if(message.includes('Completed dependent vaccine')){
          alert('Não é possível desfazer esta dose porque existe uma dose dependente já concluída. Revise primeiro a sequência posterior.');
        }else{
          alert('Não foi possível desfazer a realização no servidor.');
        }
      }
    }

    function generateNotifications(){
      const settings=JSON.parse(localStorage.getItem('configuracoesResponsavel')||'null')||{lembreteUmDiaAntes:true,lembreteHoje:true,lembreteAtrasadas:true,lembreteAcessos:true};
      const children=JSON.parse(localStorage.getItem('criancas')||'[]');
      const today=startOfDay(new Date());
      const generated=[];

      children.forEach(child=>{
        getCalendar(child).forEach(v=>{
          const status=getVaccineStatus(v,child);
          if(status.key==='completed')return;
          const diff=Math.round((startOfDay(v.dateObject)-today)/86400000);

          if(settings.lembreteUmDiaAntes!==false&&diff===1){
            generated.push({
              key:`tomorrow:${child.id}:${v.id}:${formatDateInput(today)}`,
              title:'Vacina amanhã',
              message:`${child.nome}: ${v.nome} — ${v.dose}, prevista para ${formatDateBR(v.dateObject)}. Confira a caderneta e programe a ida à unidade de saúde.`,
              childId:child.id,vaccineId:v.id,type:'proxima'
            });
          }

          if(settings.lembreteHoje!==false&&diff===0){
            generated.push({
              key:`today:${child.id}:${v.id}:${formatDateInput(today)}`,
              title:'Vacina prevista para hoje',
              message:`Hoje é dia de vacina de ${child.nome}. ${v.nome} — ${v.dose} está prevista para hoje.`,
              childId:child.id,vaccineId:v.id,type:'hoje'
            });
          }

          if(settings.lembreteAtrasadas!==false&&diff<0){
            const days=Math.abs(diff);
            if(days===1||(days>1&&(days-1)%7===0)){
              generated.push({
                key:`late:${child.id}:${v.id}:${days}`,
                title:'Vacina atrasada — procure uma unidade',
                message:`${child.nome}: ${v.nome} — ${v.dose} está atrasada há ${days} dia${days===1?'':'s'}. Procure o posto de vacinação mais próximo para regularizar a dose.`,
                childId:child.id,vaccineId:v.id,type:'atrasada'
              });
            }
          }
        });
      });
      return generated;
    }
    function refreshNotifications(showBrowser){let stored=JSON.parse(localStorage.getItem('notificacoesApp')||'[]');const known=new Set(stored.map(n=>n.key));generateNotifications().forEach(n=>{if(known.has(n.key))return;const item={...n,id:Date.now()+Math.random(),createdAt:new Date().toISOString(),read:false};stored.unshift(item);known.add(n.key);if(showBrowser&&'Notification' in window&&Notification.permission==='granted'){new Notification(item.title,{body:item.message,icon:'/assets/ze-gotinha-notification-icon.webp?v=20',badge:'/assets/ze-gotinha-notification-badge.png?v=20'})}});localStorage.setItem('notificacoesApp',JSON.stringify(stored.slice(0,100)));if(!notificationScreen.classList.contains('hidden'))buildNotificationCenter()}
    function openNotificationCenter(){refreshNotifications(false);buildNotificationCenter();showScreen(notificationScreen)}
    function buildNotificationCenter(){const list=document.getElementById('notificationList');const items=JSON.parse(localStorage.getItem('notificacoesApp')||'[]');if(!items.length){list.innerHTML='<div class="notification-empty">Nenhum lembrete gerado até o momento.</div>';return}list.innerHTML='';items.forEach(item=>{const card=document.createElement('button');card.type='button';card.className=`notification-card ${item.read?'':'unread'}`;card.style.width='100%';card.style.textAlign='left';card.innerHTML=`<small>${escapeHtml(formatDateTimeBR(item.createdAt))}</small><strong>${escapeHtml(item.title)}</strong><p>${escapeHtml(item.message)}</p>`;card.onclick=()=>{markNotificationRead(item.id);const children=JSON.parse(localStorage.getItem('criancas')||'[]');const child=children.find(c=>String(c.id)===String(item.childId));if(child){localStorage.setItem('criancaAtual',JSON.stringify(child));openVaccineDetail(item.vaccineId)}};list.appendChild(card)})}
    function markNotificationRead(id){let items=JSON.parse(localStorage.getItem('notificacoesApp')||'[]');items=items.map(n=>String(n.id)===String(id)?{...n,read:true}:n);localStorage.setItem('notificacoesApp',JSON.stringify(items))}
    const PUSH_VAPID_PUBLIC_KEY='BLLUu6PK8zafYHgKhA-SvN1Q4S4OngfiE3P2-oqihbhuNj-9nhc2EN8s95PwoTgtJFx17ivQ_SccNpYnOw_Tv6g';

    function urlBase64ToUint8Array(base64String){
      const padding='='.repeat((4-base64String.length%4)%4);
      const base64=(base64String+padding).replace(/-/g,'+').replace(/_/g,'/');
      const rawData=atob(base64);
      return Uint8Array.from([...rawData].map(char=>char.charCodeAt(0)));
    }

    async function getPushSubscription(){
      if(!('serviceWorker' in navigator)||!('PushManager' in window))return null;
      const registration=await navigator.serviceWorker.ready;
      return registration.pushManager.getSubscription();
    }

    async function registerPushSubscriptionOnServer(subscription){
      if(!currentAuthUser)throw new Error('Faça login antes de ativar notificações.');
      const json=subscription.toJSON();
      const keys=json.keys||{};
      const timezone=Intl.DateTimeFormat().resolvedOptions().timeZone||'America/Fortaleza';
      const {error}=await supabaseClient.rpc('register_push_subscription',{
        p_endpoint:subscription.endpoint,
        p_p256dh:keys.p256dh,
        p_auth_key:keys.auth,
        p_timezone:timezone,
        p_user_agent:navigator.userAgent
      });
      if(error)throw error;
    }

    async function enablePushNotifications(){
      try{
        if(!('Notification' in window)||!('serviceWorker' in navigator)||!('PushManager' in window)){
          alert('Este dispositivo ou navegador não oferece suporte a notificações push.');
          return;
        }
        if(!currentAuthUser){
          alert('Entre na sua conta antes de ativar as notificações.');
          return;
        }

        const permission=await Notification.requestPermission();
        if(permission!=='granted'){
          alert('As notificações não foram autorizadas. Você pode liberá-las nas configurações do navegador ou do aplicativo.');
          updatePushNotificationStatus();
          return;
        }

        let registration=await navigator.serviceWorker.ready;
        let subscription=await registration.pushManager.getSubscription();

        if(!subscription){
          try{
            subscription=await registration.pushManager.subscribe({
              userVisibleOnly:true,
              applicationServerKey:urlBase64ToUint8Array(PUSH_VAPID_PUBLIC_KEY)
            });
          }catch(firstSubscribeError){
            console.warn('Primeira tentativa de criar assinatura push falhou. Reiniciando o Service Worker.',firstSubscribeError);

            const registrations=await navigator.serviceWorker.getRegistrations();
            for(const reg of registrations){
              if(reg.scope===new URL('/',location.origin).href){
                try{await reg.unregister()}catch(unregisterError){console.warn('Falha ao reiniciar Service Worker:',unregisterError)}
              }
            }

            await navigator.serviceWorker.register('/sw.js',{
              scope:'/',
              updateViaCache:'none'
            });

            registration=await navigator.serviceWorker.ready;
            subscription=await registration.pushManager.subscribe({
              userVisibleOnly:true,
              applicationServerKey:urlBase64ToUint8Array(PUSH_VAPID_PUBLIC_KEY)
            });
          }
        }

        await registerPushSubscriptionOnServer(subscription);
        showPwaToast('Notificações ativadas neste dispositivo.');
        await updatePushNotificationStatus();
      }catch(err){
        console.error('Falha ao ativar push:',err);
        const technicalMessage=String(err?.message||err||'erro desconhecido');
        alert('Não foi possível ativar as notificações neste dispositivo. Detalhe: '+technicalMessage);
        await updatePushNotificationStatus().catch(()=>{});
      }
    }

    async function syncExistingPushSubscription(){
      try{
        if(Notification.permission!=='granted'||!currentAuthUser)return;
        const subscription=await getPushSubscription();
        if(subscription)await registerPushSubscriptionOnServer(subscription);
      }catch(err){
        console.error('Falha ao sincronizar push existente:',err);
      }
    }

    async function updatePushNotificationStatus(){
      const profileStatus=document.getElementById('pushDeviceStatus');
      const centerStatus=document.getElementById('pushCenterStatus');
      const enableButton=document.getElementById('pushEnableButton');
      const centerEnableButton=document.getElementById('pushCenterEnableButton');

      let text='Notificações indisponíveis neste dispositivo.';
      let active=false;

      if('Notification' in window&&'serviceWorker' in navigator&&'PushManager' in window){
        if(Notification.permission==='denied'){
          text='Bloqueadas nas configurações do dispositivo.';
        }else if(Notification.permission==='granted'){
          const subscription=await getPushSubscription();

          if(subscription&&currentAuthUser){
            try{
              // Mantém o backend sincronizado com a assinatura real do navegador.
              // Se a assinatura estiver desativada no servidor, este registro a reativa.
              await registerPushSubscriptionOnServer(subscription);
              active=true;
              text='Ativas neste dispositivo.';
            }catch(err){
              console.error('Falha ao sincronizar status push com o servidor:',err);
              active=false;
              text='Permissão concedida, mas falta concluir a ativação. Toque em Ativar.';
            }
          }else if(subscription){
            active=true;
            text='Ativas neste dispositivo. Entre na conta para sincronizar.';
          }else{
            text='Permissão concedida. Toque em Ativar para concluir.';
          }
        }else{
          text='Ainda não ativadas neste dispositivo.';
        }
      }

      if(profileStatus)profileStatus.textContent=text;
      if(centerStatus){
        centerStatus.textContent=text;
        centerStatus.classList.toggle('is-active',active);
      }
      if(enableButton){
        enableButton.textContent=active?'Ativas':'Ativar';
        enableButton.disabled=active;
        enableButton.classList.toggle('is-active',active);
      }
      if(centerEnableButton){
        centerEnableButton.textContent=active?'Notificações ativas':'Ativar notificações';
        centerEnableButton.disabled=active;
        centerEnableButton.classList.toggle('is-active',active);
      }
    }

    async function sendTestPushNotification(){
      try{
        if(Notification.permission!=='granted'){
          await enablePushNotifications();
          if(Notification.permission!=='granted')return;
        }
        const registration=await navigator.serviceWorker.ready;
        await registration.showNotification(`${APP_NAME} — teste`,{
          body:'As notificações estão funcionando neste dispositivo.',
          icon:'/assets/ze-gotinha-notification-icon.webp?v=20',
          badge:'/assets/ze-gotinha-notification-badge.png?v=20',
          tag:'vacinsus-test',
          data:{url:'/'}
        });
      }catch(err){
        console.error(err);
        alert('Não foi possível enviar a notificação de teste.');
      }
    }

    async function requestNotificationPermission(){return enablePushNotifications();}

    async function ensureAdmin(){
      await refreshCurrentUserRole();
      return currentUserRole==='admin';
    }

    async function openAdmin(){
      if(!(await ensureAdmin())){alert('Esta área é restrita a administradores.');openProfile();return}
      showScreen(adminScreen);
      requestAnimationFrame(()=>{
        if(currentVisibleScreen!==adminScreen)return;
        buildAdminVaccines();
        buildHolidayList();
      });
      if(document.getElementById('adminAuditPanel')?.open)buildAuditList();
      loadSystemConfigurationFromSupabase().then(()=>{
        if(currentVisibleScreen!==adminScreen)return;
        buildAdminVaccines();
        buildHolidayList();
      }).catch(error=>console.error('Falha na atualização administrativa:',error));
    }
    async function buildAdminPage(){buildAdminVaccines();buildHolidayList();if(document.getElementById('adminAuditPanel')?.open)await buildAuditList()}
    function filterAdminVaccines(){
      const input=document.getElementById('adminVaccineSearch');
      const query=(input?.value||'').trim().toLocaleLowerCase('pt-BR');
      let matches=0;
      document.querySelectorAll('#adminVaccineList .admin-age-group').forEach(group=>{
        let groupMatches=0;
        const age=group.dataset.age||'';
        group.querySelectorAll('.admin-vaccine').forEach(item=>{
          const visible=!query||(item.dataset.search||'').includes(query)||age.includes(query);
          item.hidden=!visible;
          if(visible){groupMatches++;matches++}
        });
        group.hidden=groupMatches===0;
        if(query&&groupMatches)group.open=true;
      });
      document.getElementById('adminVaccineNoResults')?.classList.toggle('hidden',matches!==0);
    }
    let adminVaccineRenderVersion=0;
    function buildAdminVaccines(){
      const renderVersion=++adminVaccineRenderVersion;
      const list=document.getElementById('adminVaccineList');
      if(!list)return;
      const expandedAges=new Set([...list.querySelectorAll('.admin-age-group[open]')].map(group=>group.dataset.age));
      const hadGroups=list.querySelector('.admin-age-group')!==null;
      const config=getScheduleConfig();
      list.replaceChildren();
      const groups=new Map();
      let activeCount=0;
      vaccineSchedule.forEach(v=>{
        const age=String(v.grupo||'Outras idades');
        if(!groups.has(age))groups.set(age,[]);
        groups.get(age).push(v);
        if(config[v.id]?.ativo!==false)activeCount++;
      });
      const total=document.getElementById('adminTotalVaccines');
      const active=document.getElementById('adminActiveVaccines');
      if(total)total.textContent=String(vaccineSchedule.length);
      if(active)active.textContent=String(activeCount);
      const groupEntries=[...groups.entries()];
      const renderBatch=(from=0)=>{
        if(renderVersion!==adminVaccineRenderVersion)return;
        const fragment=document.createDocumentFragment();
        groupEntries.slice(from,from+3).forEach(([age,vaccines])=>{
        const section=document.createElement('details');
        section.className='admin-age-group';
        section.dataset.age=age.toLocaleLowerCase('pt-BR');
        section.open=hadGroups&&expandedAges.has(section.dataset.age);
        const heading=document.createElement('summary');
        heading.className='admin-age-heading';
        const label=document.createElement('span');
        label.textContent=age;
        const count=document.createElement('small');
        count.textContent=vaccines.length+' dose'+(vaccines.length===1?'':'s');
        heading.append(label,count);
        section.appendChild(heading);
        const items=document.createElement('div');
        items.className='admin-age-items';
        vaccines.forEach(v=>{
          const item=document.createElement('div');
          item.className='admin-vaccine';
          item.dataset.search=(v.nome+' '+v.dose+' '+age).toLocaleLowerCase('pt-BR');
          const enabled=config[v.id]?.ativo!==false;
          item.innerHTML=`<div class="admin-vaccine-top"><div class="admin-vaccine-info"><strong>${escapeHtml(v.nome)}</strong><span>${escapeHtml(v.dose)}</span></div><label class="switch" aria-label="Ativar ou desativar ${escapeHtml(v.nome)}"><input type="checkbox" ${enabled?'checked':''}><span class="slider"></span></label></div>`;
          item.querySelector('input').onchange=e=>toggleVaccineActive(v.id,e.target.checked);
          items.appendChild(item);
        });
        section.appendChild(items);
        fragment.appendChild(section);
        });
        list.appendChild(fragment);
        filterAdminVaccines();
        if(from+3<groupEntries.length)requestAnimationFrame(()=>renderBatch(from+3));
      };
      renderBatch();
    }
    async function toggleVaccineActive(id,active){
      if(!(await ensureAdmin())){alert('Acesso administrativo necessário.');await loadSystemConfigurationFromSupabase();buildAdminVaccines();return}
      const input=document.querySelector(`#adminVaccineList input`);
      const {data,error}=await supabaseClient.rpc('admin_set_vaccine_active_safe',{p_code:id,p_active:active});
      if(error||!data?.ok){console.error(error||data);alert('Não foi possível alterar a vacina no servidor.');await loadSystemConfigurationFromSupabase();buildAdminVaccines();return}
      await loadSystemConfigurationFromSupabase();buildAdminVaccines();buildHome();
    }
    document.getElementById('holidayForm').addEventListener('submit',async e=>{
      e.preventDefault();
      if(!(await ensureAdmin())){alert('Acesso administrativo necessário.');return}
      const date=document.getElementById('holidayDate').value,name=document.getElementById('holidayName').value.trim(),dateType=document.getElementById('holidayType').value,scope=document.getElementById('holidayScope').value,notes=document.getElementById('holidayNotes').value.trim();if(!date||!name)return;
      const {data,error}=await supabaseClient.rpc('admin_upsert_holiday_safe',{
        p_holiday_date:date,
        p_name:name,
        p_date_type:dateType,
        p_scope:scope,
        p_notes:notes||null
      });
      if(error||!data?.ok){console.error(error||data);alert('Não foi possível salvar o feriado no servidor.');return}
      e.target.reset();await loadSystemConfigurationFromSupabase();buildHolidayList();buildHome();await buildAuditList();
    });
    function buildHolidayList(){const box=document.getElementById('holidayList');const list=getSpecialDates();if(!list.length){box.innerHTML='<p style="color:#81939f;font-size:12px">Nenhuma data especial cadastrada.</p>';return}const typeLabel={holiday:'Feriado',closure:'Sem atendimento',working_exception:'Atendimento excepcional'},scopeLabel={unit:'UAPS',municipal:'Municipal',state:'Estadual',national:'Nacional'};box.innerHTML='';list.forEach(h=>{const row=document.createElement('div');row.className='holiday-item';const open=h.tipo==='working_exception';row.innerHTML=`<div><strong>${escapeHtml(h.nome)}</strong><span>${formatDateBR(parseDate(h.data))}</span><div class="special-date-meta"><span class="special-date-tag ${open?'open':'closed'}">${escapeHtml(typeLabel[h.tipo]||'Data especial')}</span><span class="special-date-tag">${escapeHtml(scopeLabel[h.escopo]||'UAPS')}</span></div>${h.observacao?`<span style="margin-top:4px">${escapeHtml(h.observacao)}</span>`:''}</div><button class="mini-danger" type="button">Remover</button>`;row.querySelector('button').onclick=()=>removeHoliday(h.data);box.appendChild(row)})}
    async function removeHoliday(date){
      if(!(await ensureAdmin())){alert('Acesso administrativo necessário.');return}
      const item=getSpecialDates().find(h=>h.data===date);
      const {data,error}=await supabaseClient.rpc('admin_delete_holiday_safe',{p_holiday_date:date});
      if(error||!data?.ok){console.error(error||data);alert('Não foi possível remover o feriado no servidor.');return}
      await loadSystemConfigurationFromSupabase();buildHolidayList();buildHome();await buildAuditList();
    }
    document.getElementById('adminAuditPanel')?.addEventListener('toggle',event=>{
      if(event.target.open&&currentVisibleScreen===adminScreen)buildAuditList();
    });
    const auditActionLabels={
      guardian_linked:'Responsável vinculado',guardian_unlinked:'Acesso de responsável revogado',
      guardian_access_revoked:'Acesso revogado',vaccination_record_created:'Vacina marcada como realizada',
      vaccination_record_updated:'Registro de vacinação atualizado',vaccination_record_deleted:'Registro de vacinação removido',
      vaccine_catalog_update:'Configuração de vacina atualizada',vaccine_catalog_insert:'Vacina cadastrada',
      vaccine_activated:'Vacina ativada',vaccine_deactivated:'Vacina desativada',
      holiday_insert:'Data especial cadastrada',holiday_delete:'Data especial removida',
      invite_created:'Convite enviado',invite_accepted:'Convite aceito',
      invite_cancelled:'Convite cancelado',invite_rejected:'Convite recusado',
      admin_allowlist_insert:'Administrador autorizado',
      insert:'Registro cadastrado',update:'Registro atualizado',delete:'Registro removido'
    };
    let auditRequestSequence=0;
    async function buildAuditList(){
      const box=document.getElementById('auditList');
      if(!box)return;
      const sequence=++auditRequestSequence;
      if(currentUserRole!=='admin'){
        box.innerHTML='<p class="audit-empty-state">Acesso restrito.</p>';
        return;
      }
      box.innerHTML='<div class="audit-empty-state state-feedback" data-state="loading" role="status">Carregando atividades...</div>';
      const {data,error}=await supabaseClient.from('audit_log')
        .select('action,created_at,user_id,child_id,entity_type')
        .order('created_at',{ascending:false}).limit(30);
      if(sequence!==auditRequestSequence||currentUserRole!=='admin')return;
      if(error){
        console.error('Erro ao carregar histórico de atividades:',error);
        box.innerHTML='<div class="audit-empty-state state-feedback" data-state="error" role="alert">Não foi possível carregar as atividades. Feche e abra este painel para tentar novamente.</div>';
        return;
      }
      const items=data||[];
      if(!items.length){
        box.innerHTML='<div class="audit-empty-state state-feedback" data-state="empty">Nenhuma atividade registrada ainda.</div>';
        return;
      }
      const actorIds=[...new Set(items.map(item=>item.user_id).filter(Boolean))];
      const childIds=[...new Set(items.map(item=>item.child_id).filter(Boolean))];
      const [actorResult,childResult]=await Promise.all([
        actorIds.length?supabaseClient.from('profiles').select('user_id,full_name').in('user_id',actorIds):Promise.resolve({data:[]}),
        childIds.length?supabaseClient.from('children').select('id,full_name').in('id',childIds):Promise.resolve({data:[]})
      ]);
      if(sequence!==auditRequestSequence||currentUserRole!=='admin')return;
      const actors=new Map((actorResult.data||[]).map(a=>[String(a.user_id),a.full_name]));
      const childrenById=new Map((childResult.data||[]).map(c=>[String(c.id),c.full_name]));
      box.replaceChildren();
      items.forEach(item=>{
        const action=String(item.action||'').toLowerCase();
        const label=auditActionLabels[action]||'Atividade registrada';
        const row=document.createElement('div');
        row.className='audit-item';
        const heading=document.createElement('strong');
        heading.textContent=label;
        const date=document.createElement('span');
        date.textContent=formatDateTimeBR(item.created_at);
        const meta=document.createElement('div');
        meta.className='audit-item-meta';
        const actorName=actors.get(String(item.user_id))||'Usuário não identificado';
        const childName=childrenById.get(String(item.child_id));
        meta.textContent='Por: '+actorName+(childName?' · Criança: '+childName:'');
        row.append(heading,date,meta);
        box.appendChild(row);
      });
    }


    function setHomeLoading(loading){
      const home=document.getElementById('homeScreen');
      if(!home)return;
      let shell=document.getElementById('homeLoadingSkeleton');
      if(!shell){
        shell=document.createElement('div');
        shell.id='homeLoadingSkeleton';
        shell.className='home-loading-skeleton hidden';
        shell.setAttribute('role','status');
        shell.setAttribute('aria-label','Carregando informações da criança');
        shell.innerHTML='<div class="home-skeleton-line short"></div><div class="home-skeleton-line medium"></div><div class="home-skeleton-card"></div><div class="home-skeleton-card tall"></div><div class="home-skeleton-line medium"></div>';
        home.appendChild(shell);
      }
      shell.classList.toggle('hidden',!loading);
      home.classList.toggle('is-loading-home',loading);
      home.setAttribute('aria-busy',String(loading));
    }
    function buildHome(){
      const responsible=JSON.parse(localStorage.getItem('responsavel')),child=JSON.parse(localStorage.getItem('criancaAtual'));
      if(!responsible||!child){
        if(currentVisibleScreen===homeScreen&&currentAuthUser)setHomeLoading(true);
        return;
      }
      setHomeLoading(false);
      document.getElementById('homeResponsibleName').textContent=getFirstName(responsible.nome);
      refreshProfilePhoto();
      document.getElementById('homeChildName').textContent=child.nome;

      const ageText=calculateAgeText(child.dataNascimento);
      document.getElementById('homeChildAge').textContent=ageText;

      const stage=document.getElementById('homeChildStage');
      if(stage){
        const birth=parseDate(child.dataNascimento),today=startOfDay(new Date());
        const days=Math.max(0,Math.floor((today-birth)/86400000));
        stage.textContent=days<=28?'Recém-nascido':'Primeira infância';
      }

      const calendar=getCalendar(child).map(v=>({...v,status:getVaccineStatus(v,child)}));
      const late=calendar.filter(v=>v.status.key==='late');
      const completed=calendar.filter(v=>v.status.key==='completed').length;
      const issues=findConsistencyIssues(child);

      const summary=document.getElementById('statusSummary'),
            title=document.getElementById('statusSummaryTitle'),
            text=document.getElementById('statusSummaryText'),
            lateBox=document.getElementById('lateBox'),
            vaccineBadge=document.getElementById('homeChildVaccineBadge');

      const mascot=document.getElementById('homeStatusMascot');
      if(mascot){
        const overdue=late.length>0;
        const src=overdue?'/assets/ze-gotinha-triste.webp?v=2':'/assets/ze-gotinha-feliz.webp?v=2';
        if(mascot.getAttribute('src')!==src)mascot.setAttribute('src',src);
        mascot.alt=overdue
          ? 'Zé Gotinha preocupado, fazendo sinal de negativo porque existem vacinas atrasadas'
          : 'Zé Gotinha feliz, fazendo sinal de positivo';
        mascot.hidden=issues.length>0&&!overdue;
      }
      if(issues.length){
        summary.classList.add('warning');
        title.textContent=`${issues.length} registro${issues.length>1?'s':''} para conferir`;
        text.textContent='Encontramos informações que podem estar fora de sequência. Confira os registros.';
        lateBox.classList.remove('hidden');
        lateBox.innerHTML=`<button type="button" style="border:0;background:transparent;color:inherit;font:inherit;font-weight:700" onclick="openConsistencyReview()">Conferir registros ›</button>`;
        if(vaccineBadge){
          vaccineBadge.textContent='Revisar';
          vaccineBadge.className='child-vaccine-status is-review';
        }
      }else if(late.length){
        summary.classList.add('warning');
        title.textContent=`${late.length} vacina${late.length>1?'s':''} atrasada${late.length>1?'s':''}`;
        text.textContent='Procure uma unidade de saúde próxima para regularizar a vacinação.';
        lateBox.classList.remove('hidden');
        lateBox.innerHTML=`<div class="late-action-copy"><strong>${late.length} dose${late.length>1?'s':''} atrasada${late.length>1?'s':''}</strong><span>Veja quais são e encontre um posto de vacinação.</span></div><div class="late-action-buttons"><button type="button" onclick="openLateVaccines()">Ver atrasadas</button><button type="button" onclick="openWhereToVaccinate()">Encontrar posto</button></div>`;
        if(vaccineBadge){
          vaccineBadge.textContent=`${late.length} atrasada${late.length>1?'s':''}`;
          vaccineBadge.className='child-vaccine-status is-warning';
        }
      }else{
        summary.classList.remove('warning');
        title.textContent='Calendário vacinal em dia!';
        text.textContent='Continue acompanhando as próximas doses.';
        lateBox.classList.add('hidden');
        const pct=calendar.length?Math.round((completed/calendar.length)*100):100;
        if(vaccineBadge){
          vaccineBadge.textContent=`${pct}% em dia`;
          vaccineBadge.className='child-vaccine-status is-success';
        }
      }

      const today=startOfDay(new Date());
      const next=calendar.find(v=>v.dateObject>=today&&v.status.key!=='completed');
      const detailBtn=document.getElementById('nextVaccineDetailButton');

      const nextCard=document.querySelector('#homeScreen .clean-next-vaccine-card');
      if(nextCard){
        nextCard.classList.toggle('is-complete',!next);
        nextCard.classList.toggle('is-due-today',!!next&&next.status.key==='today');
        nextCard.classList.toggle('is-overdue',!!next&&next.status.key==='late');
      }
      if(next){
        document.getElementById('nextVaccineName').textContent=next.nome;
        document.getElementById('nextVaccineDose').textContent=next.dose;
        document.getElementById('nextVaccineDate').textContent=formatDateBR(next.dateObject);
        document.getElementById('nextVaccineStatus').textContent=next.status.label;
        if(detailBtn){
          detailBtn.disabled=false;
          detailBtn.textContent='Ver detalhes';
          detailBtn.onclick=()=>openVaccineDetail(next.id);
        }
      }else{
        document.getElementById('nextVaccineName').textContent='Calendário concluído';
        document.getElementById('nextVaccineDose').textContent='Não há novas doses previstas.';
        document.getElementById('nextVaccineDate').textContent='-';
        document.getElementById('nextVaccineStatus').textContent='Concluído';
        if(detailBtn){
          detailBtn.disabled=true;
          detailBtn.textContent='Nenhuma próxima vacina';
          detailBtn.onclick=null;
        }
      }
    }

    function goHome(){
      const alreadyHome=currentVisibleScreen===homeScreen;
      showScreen(homeScreen);
      if(!alreadyHome)requestAnimationFrame(()=>{if(currentVisibleScreen===homeScreen){refreshNotifications(false);buildHome()}});
    }
    async function openProfile(){
      const alreadyVisible=currentVisibleScreen===profileScreen;
      showScreen(profileScreen);
      if(!alreadyVisible)requestAnimationFrame(()=>{if(currentVisibleScreen===profileScreen){refreshNotifications(false);buildProfilePage()}});
      if(navigator.onLine)refreshCurrentUserRole().then(()=>{if(currentVisibleScreen===profileScreen)buildProfilePage()}).catch(error=>console.error('Falha ao atualizar permissão:',error));
    }

    // Segurança adicional no detalhe: mostra dependência pendente antes de concluir.
    function buildVaccineDetail(vaccineId){
      const child=JSON.parse(localStorage.getItem('criancaAtual'));
      if(!child)return;
      const vaccine=getCalendar(child).find(v=>v.id===vaccineId)||vaccineSchedule.find(v=>v.id===vaccineId);
      if(!vaccine)return;

      const status=getVaccineStatus(vaccine,child);
      const historyItem=(child.historicoInicial||[]).find(i=>i.vacinaId===vaccine.id);
      const information=vaccineInformation[vaccine.nome]||{diseases:'Informação será cadastrada posteriormente.',notes:'Sem observações adicionais.'};

      document.getElementById('detailChildName').textContent=child.nome;
      document.getElementById('detailStatus').textContent=status.label;
      document.getElementById('detailVaccineName').textContent=vaccine.nome;
      document.getElementById('detailDose').textContent=vaccine.dose;
      document.getElementById('detailAge').textContent=vaccine.grupo;

      const date=vaccine.dateObject||businessDay(addMonths(parseDate(child.dataNascimento),vaccine.idadeMeses));
      document.getElementById('detailDate').textContent=formatDateBR(date);
      if(vaccine.ajustadaPorDiaUtil&&vaccine.motivoAjuste){
        document.getElementById('detailDate').textContent+=' (próximo dia útil)';
      }

      document.getElementById('detailType').textContent=vaccine.tipo||'Dose';
      document.getElementById('detailDiseases').textContent=information.diseases;
      const covidProductLabel=child.covidProduct==='comirnaty'?'Comirnaty (Pfizer)':child.covidProduct==='spikevax'?'Spikevax (Moderna)':'';
      const detailNotes=[
        vaccine.nota||information.notes,
        vaccine.clinicalNotes||'',
        ['covid1','covid2','covid3'].includes(vaccine.id)&&covidProductLabel?`Imunizante registrado para esta criança: ${covidProductLabel}.`:''
      ].filter(Boolean);
      document.getElementById('detailNotes').textContent=[...new Set(detailNotes)].join(' ');

      const app=document.getElementById('detailApplicationDate');
      if(historyItem?.dataAplicacao)app.textContent=formatDateBR(parseDate(historyItem.dataAplicacao));
      else if(status.key==='completed'&&historyItem?.dataAplicacaoDesconhecida===true)app.textContent='Data não informada pelo responsável';
      else if(status.key==='completed')app.textContent='Não informada';
      else app.textContent='Ainda não registrada';

      const alertBox=document.getElementById('detailAlert');
      alertBox.className='detail-alert hidden';
      const missing=getMissingDependencies(vaccine.id,child);

      if(status.key!=='completed'&&missing.length){
        alertBox.className='detail-alert review';
        alertBox.innerHTML=`<strong>Confira uma dose anterior antes de continuar.</strong><br>${escapeHtml(missing.map(v=>`${v.nome} — ${v.dose}`).join(', '))}`;
      }else if(status.key==='late'){
        const days=calculateLateDays(date);
        alertBox.className='detail-alert late';
        alertBox.innerHTML=`<strong>Esta vacina está atrasada há ${days} dia${days===1?'':'s'}.</strong><br>Procure uma unidade de saúde próxima para regularizar a vacinação.<button class="inline-location-btn" type="button" onclick="openWhereToVaccinate()">Encontrar posto de vacinação</button>`;
      }else if(status.key==='review'){
        alertBox.className='detail-alert review';
        if(vaccine.foraDaJanela){
          alertBox.textContent='A faixa etária permitida para esta dose já terminou. Não registre uma aplicação nova pelo app; procure a equipe da UAPS para avaliar a caderneta e a conduta adequada.';
        }else{
          alertBox.textContent=historyItem?.relatadaComoRealizada===true
            ?'O responsável informou esta dose como realizada, mas existe uma regra clínica ou etapa anterior que precisa ser conferida. Confira o registro.'
            :'No cadastro inicial foi informado que não há certeza sobre esta dose. Confira a informação quando possível.';
        }
      }else if(status.key==='completed'){
        alertBox.className='detail-alert completed';
        alertBox.textContent=historyItem?.dataAplicacaoDesconhecida===true
          ?'Registrada como realizada pelo responsável. A data da aplicação não foi informada.'
          :'Registrada como realizada pelo responsável.';
      }

      const complete=document.getElementById('detailCompleteButton');
      const edit=document.getElementById('detailEditButton');
      const help=document.getElementById('detailActionHelp');

      if(status.key==='completed'){
        complete.classList.add('hidden');
        edit.classList.remove('hidden');
        if(help)help.textContent='Se a marcação estiver errada, você pode corrigir ou desfazer o registro.';
      }else{
        complete.classList.remove('hidden');
        edit.classList.add('hidden');

        const due=isVaccineDue(vaccine);
        if(vaccine.foraDaJanela){
          complete.disabled=true;
          complete.textContent='Fora da faixa etária';
          if(help)help.textContent='Esta dose ultrapassou a janela etária oficial. Procure a UAPS para avaliação.';
          complete.onclick=null;
        }else if(!due){
          complete.disabled=true;
          complete.textContent=`Disponível em ${formatDateBR(vaccine.dateObject)}`;
          if(help)help.textContent='Esta vacina ainda não está no período previsto. O registro como realizada será liberado na data indicada.';
          complete.onclick=null;
        }else if(missing.length){
          complete.disabled=true;
          complete.textContent='Conferir dose anterior';
          if(help)help.textContent='Confira a sequência antes de registrar esta dose.';
          complete.onclick=()=>openVaccineDetail(missing[0].id);
        }else{
          complete.disabled=false;
          complete.textContent='Registrar como realizada';
          if(help)help.textContent='Registre aqui uma vacina que já foi aplicada. Esta marcação é informada pelo responsável.';
          complete.onclick=openCompletionScreen;
        }
      }
    }


    function calculateAgeText(birthValue){const birth=parseDate(birthValue),today=new Date();let months=(today.getFullYear()-birth.getFullYear())*12+today.getMonth()-birth.getMonth();if(today.getDate()<birth.getDate())months--;if(months<1){const days=Math.max(0,Math.floor((startOfDay(today)-startOfDay(birth))/86400000));return `${days} dia${days===1?'':'s'}`}if(months<12)return `${months} meses`;const years=Math.floor(months/12),remaining=months%12;return remaining===0?`${years} ano${years>1?'s':''}`:`${years} ano${years>1?'s':''} e ${remaining} meses`}
    function getFirstName(name){return name.trim().split(' ')[0]}
    function openPlaceholder(name){alert(`${name}: essa tela ainda será construída.`)}
  

    /* ===== PWA ===== */
    let deferredPwaInstallPrompt=null;

    function isStandaloneMode(){
      return window.matchMedia('(display-mode: standalone)').matches
        || window.navigator.standalone===true;
    }

    function showPwaToast(message,timeout=3200){
      const toast=document.getElementById('pwaToast');
      if(!toast)return;
      // Não reiniciar o mesmo aviso enquanto já está visível.
      if(!toast.classList.contains('hidden')&&toast.textContent===message)return;
      toast.textContent=message;
      toast.classList.remove('hidden');
      clearTimeout(window.__pwaToastTimer);
      window.__pwaToastTimer=setTimeout(()=>toast.classList.add('hidden'),timeout);
    }

    function updateInstallPwaButton(){
      const button=document.getElementById('installPwaButton');
      if(!button)return;
      const canPrompt=!!deferredPwaInstallPrompt;
      button.classList.toggle('hidden',isStandaloneMode()||!canPrompt);
    }

    async function installPwa(){
      if(isStandaloneMode()){
        showPwaToast(`O ${APP_NAME} já está instalado neste dispositivo.`);
        return;
      }

      if(deferredPwaInstallPrompt){
        deferredPwaInstallPrompt.prompt();
        const choice=await deferredPwaInstallPrompt.userChoice;
        deferredPwaInstallPrompt=null;
        updateInstallPwaButton();
        if(choice?.outcome==='accepted')showPwaToast('Instalação iniciada.');
        return;
      }

      const isiOS=/iphone|ipad|ipod/i.test(navigator.userAgent);
      if(isiOS){
        showPwaToast('No iPhone/iPad: toque em Compartilhar e escolha “Adicionar à Tela de Início”.',5200);
      }else{
        showPwaToast('Use o menu do navegador e escolha “Instalar app” ou “Adicionar à tela inicial”.',5200);
      }
    }

    window.addEventListener('beforeinstallprompt',event=>{
      event.preventDefault();
      deferredPwaInstallPrompt=event;
      updateInstallPwaButton();
    });

    window.addEventListener('appinstalled',()=>{
      deferredPwaInstallPrompt=null;
      updateInstallPwaButton();
      showPwaToast(`${APP_NAME} instalado com sucesso.`);
    });

    document.addEventListener('visibilitychange',()=>{
      if(document.visibilityState==='visible' && currentAuthUser){
        refreshCurrentUserRole({refreshProfile:true}).catch(()=>{});
      }
    });

    window.addEventListener('focus',()=>{
      if(currentAuthUser){
        refreshCurrentUserRole({refreshProfile:true}).catch(()=>{});
      }
    });

    window.addEventListener('DOMContentLoaded',()=>{
      // Trabalho secundário só após o primeiro quadro e quando a thread estiver livre.
      // Um limite garante que configurações e preferências não fiquem indefinidamente pendentes.
      // Login/OAuth, restauração de sessão e a primeira tela não dependem desse agendamento.
      updateInstallPwaButton();
      const afterFirstPaint=callback=>{
        requestAnimationFrame(()=>setTimeout(callback,0));
      };
      const afterStartupIdle=(callback,timeout=2500)=>new Promise((resolve,reject)=>{
        afterFirstPaint(()=>{
          const run=()=>Promise.resolve().then(callback).then(resolve,reject);
          if('requestIdleCallback' in window){
            window.requestIdleCallback(run,{timeout});
          }else{
            setTimeout(run,Math.min(timeout,450));
          }
        });
      });
      afterStartupIdle(()=>{
        loadAppConfig().catch(error=>console.warn('Configuração não disponível:',error));
        updatePushNotificationStatus().catch(()=>{});
      },1500);

      if('serviceWorker' in navigator){
        const AUTO_UPDATE_INTERVAL_MS=5*60*1000;
        let refreshing=false;
        let swRegistration=null;
        let updateTimer=null;

        const requestServiceWorkerUpdate=async()=>{
          if(!swRegistration)return;
          try{
            await swRegistration.update();

            if(swRegistration.waiting){
              swRegistration.waiting.postMessage({type:'SKIP_WAITING'});
            }
          }catch(error){
            console.warn('Não foi possível verificar atualização do aplicativo:',error);
          }
        };

        const scheduleServiceWorkerChecks=()=>{
          if(updateTimer)clearInterval(updateTimer);
          updateTimer=setInterval(()=>{
            if(document.visibilityState==='visible' && navigator.onLine){
              requestServiceWorkerUpdate();
            }
          },AUTO_UPDATE_INTERVAL_MS);
        };

        afterStartupIdle(()=>navigator.serviceWorker.register('/sw.js',{
          scope:'/',
          updateViaCache:'none'
        }),2200)
          .then(registration=>{
            swRegistration=registration;

            registration.addEventListener('updatefound',()=>{
              const installing=registration.installing;
              if(!installing)return;

              installing.addEventListener('statechange',()=>{
                if(
                  installing.state==='installed' &&
                  navigator.serviceWorker.controller &&
                  registration.waiting
                ){
                  registration.waiting.postMessage({type:'SKIP_WAITING'});
                }
              });
            });

            // Instalação está pronta; consulta de atualização não compete
            // com a primeira renderização nem com a restauração da sessão.
            afterFirstPaint(()=>requestServiceWorkerUpdate());
            scheduleServiceWorkerChecks();
          })
          .catch(error=>{
            console.error('Falha ao registrar o Service Worker:',error);
          });

        const handleServiceWorkerChange=()=>{
          if(refreshing)return;
          refreshing=true;
          // A nova versão assume o controle sem desmontar a interface atual.
          // O código atualizado entra naturalmente na próxima abertura do PWA,
          // evitando splash/reload no meio da navegação.
          showPwaToast('Aplicativo atualizado. A nova versão será usada na próxima abertura.',2600);
          setTimeout(()=>{refreshing=false},3000);
        };

        navigator.serviceWorker.addEventListener('controllerchange',handleServiceWorkerChange);

        document.addEventListener('visibilitychange',()=>{
          if(document.visibilityState==='visible'){
            requestServiceWorkerUpdate();
          }
        });

        window.addEventListener('focus',requestServiceWorkerUpdate);
        window.addEventListener('online',requestServiceWorkerUpdate);
      }
    });


