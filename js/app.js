/**
 * Narong Online Academy V7.1 — Main Chat Platform Controller
 */
(function () {
  const STATE_ORDER = [
    'COURSE_DESIGN',
    'LEARNING',
    'REVIEW',
    'TESTING',
    'PASSED',
    'DATA_CONFIRMED',
    'CERTIFICATE_ISSUED',
    'RECORD_READY',
    'RECORDED'
  ];

  const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  let session = createEmptySession();
  let lastCertDataUrl = null;

  function createEmptySession() {
    return {
      state: 'COURSE_DESIGN',
      course: null,
      moduleIndex: 0,
      learnerName: '',
      learnerEmail: '',
      learnerPhone: '',
      questionCount: 10,
      activeQuiz: null,      // [{ id, topic, q, options, answer, exp }]
      lastAssessment: null,  // { score, total, pct, result, weakAreas, items }
      completionDateIso: '',
      completionDateText: '',
      certificateId: '',
      record: null
    };
  }

  // DOM helpers
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatDisplayDate(iso) {
    if (!iso) return '';
    const [y, m, d] = iso.split('-').map(Number);
    if (!y || !m || !d) return iso;
    return `${String(d).padStart(2, '0')} ${MONTHS_SHORT[m - 1]} ${y}`;
  }

  function toast(text) {
    const c = $('#toast-container');
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = text;
    c.appendChild(el);
    setTimeout(() => el.remove(), 3400);
  }

  function setState(newState) {
    session.state = newState;
    window.NOA_STORE.saveSession(session);
    renderSidebarState();
  }

  function renderSidebarState() {
    const badge = $('#state-badge');
    badge.textContent = session.state;

    const currentIdx = STATE_ORDER.indexOf(
      session.state === 'FAILED' ? 'TESTING' :
      session.state === 'PAUSED' ? 'REVIEW' :
      session.state
    );

    $$('#state-stepper li').forEach((li) => {
      const idx = STATE_ORDER.indexOf(li.dataset.state);
      li.classList.remove('done', 'current');
      if (idx >= 0 && currentIdx >= 0) {
        if (idx < currentIdx) li.classList.add('done');
        else if (idx === currentIdx) li.classList.add('current');
      }
    });

    const card = $('#active-course-card');
    if (session.course) {
      card.hidden = false;
      $('#active-course-code').textContent = session.course.courseCode;
      $('#active-course-title').textContent = session.course.title;
      $('#active-course-meta').textContent = `${session.course.level} • ${session.course.duration}`;
      const total = session.course.modules.length;
      const done = session.state === 'COURSE_DESIGN' ? 0 : Math.min(total, session.moduleIndex);
      const pct = Math.round((done / Math.max(1, total)) * 100);
      const finalPct = ['PASSED', 'DATA_CONFIRMED', 'CERTIFICATE_ISSUED', 'RECORD_READY', 'RECORDED'].includes(session.state) ? 100 : pct;
      $('#course-progress-bar').style.width = `${finalPct}%`;
      $('#course-progress-text').textContent = `ความคืบหน้า ${finalPct}%`;
    } else {
      card.hidden = true;
    }
  }

  function scrollChatBottom() {
    const box = $('#chat-messages');
    box.scrollTop = box.scrollHeight;
  }

  function addMsg(role, html, onMount) {
    const box = $('#chat-messages');
    const row = document.createElement('div');
    row.className = `msg ${role}`;
    const avatar = document.createElement('div');
    avatar.className = 'avatar';
    avatar.textContent = role === 'coach' ? 'NI' : 'คุณ';

    const bubble = document.createElement('div');
    bubble.className = 'bubble';
    bubble.innerHTML = html;

    row.appendChild(avatar);
    row.appendChild(bubble);
    box.appendChild(row);
    if (typeof onMount === 'function') onMount(bubble);
    scrollChatBottom();
    return bubble;
  }

  function setQuickActions(actions) {
    const wrap = $('#quick-actions');
    wrap.innerHTML = '';
    actions.forEach((act) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip-btn';
      b.textContent = act.label;
      b.addEventListener('click', act.onClick);
      wrap.appendChild(b);
    });
  }

  // Strict English / Latin-script full name validation (V7.1 rule)
  function validateEnglishFullName(raw) {
    const name = String(raw || '').trim().replace(/\s+/g, ' ');
    if (!name) return { ok: false, msg: 'กรุณากรอกชื่อ-นามสกุลภาษาอังกฤษสำหรับออกเกียรติบัตร' };
    if (!/^[A-Za-z][A-Za-z'’\-.\s]+[A-Za-z]$/.test(name)) {
      return { ok: false, msg: 'กรุณาใช้ตัวอักษรภาษาอังกฤษ (Latin script) เท่านั้น เช่น Narong Tomcharoen' };
    }
    const stripped = name.replace(/^(mr|mrs|ms|miss|dr|prof|khun)\.?\s+/i, '').trim();
    const parts = stripped.split(/\s+/).filter(Boolean);
    if (parts.length < 2) {
      return { ok: false, msg: 'กรุณาระบุทั้งชื่อจริงและนามสกุลเต็ม (ห้ามใช้ชื่อเดี่ยวหรือคำนำหน้าแทนชื่อ)' };
    }
    const hasInitialOnly = parts.some(p => p.replace(/\./g, '').length < 2);
    if (hasInitialOnly) {
      return { ok: false, msg: 'ไม่อนุญาตให้ใช้ตัวย่อหรือชื่อย่อ (Initials) กรุณากรอกชื่อและนามสกุลเต็ม' };
    }
    return { ok: true, value: stripped };
  }

  function validateEmail(raw) {
    const email = String(raw || '').trim();
    if (!email) return { ok: false, msg: 'กรุณากรอกอีเมลผู้เรียน (บังคับ)' };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { ok: false, msg: 'รูปแบบอีเมลไม่ถูกต้อง เช่น name@example.com' };
    }
    return { ok: true, value: email };
  }

  function validatePhone(raw) {
    const phone = String(raw || '').trim();
    const digits = phone.replace(/\D/g, '');
    if (!phone) return { ok: false, msg: 'กรุณากรอกเบอร์โทรศัพท์ผู้เรียน (บังคับ)' };
    if (digits.length < 9 || digits.length > 15) {
      return { ok: false, msg: 'กรุณากรอกเบอร์โทรศัพท์ให้ถูกต้อง (9–15 หลัก เช่น 081-234-5678)' };
    }
    return { ok: true, value: phone };
  }

  // Shuffle helper
  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  // --- STAGE 1: WELCOME & COURSE SELECTION / DESIGN ---
  function showWelcome() {
    $('#chat-messages').innerHTML = '';
    setQuickActions([]);
    setState('COURSE_DESIGN');

    const catalogHtml = window.NOA_DATA.COURSES.map((c) => `
      <li>
        <span class="course-ref-code">${escapeHtml(c.courseCode)} • ${escapeHtml(c.level)}</span> —
        <strong>${escapeHtml(c.title)}</strong>
        <span class="course-ref-meta">(${escapeHtml(c.category)} • ${escapeHtml(c.duration)} • ข้อสอบ ${c.questions.length} ข้อ)</span>
      </li>
    `).join('');

    const categoryOpts = window.NOA_DATA.SUBJECT_CATEGORIES.map(cat => `<option value="${escapeHtml(cat)}">${escapeHtml(cat)}</option>`).join('');

    addMsg('coach', `
      <h3>ยินดีต้อนรับสู่ Narong Online Academy (V7.1)</h3>
      <p>ผมเป็น <strong>AI Learning Coach</strong> ที่จะดูแลคุณครบวงจรตั้งแต่: <em>เลือกวิชา → ออกแบบคอร์ส → เรียน → ฝึกปฏิบัติ → ทบทวน → สอบ → ยืนยันข้อมูล → ออกเกียรติบัตรทันที</em></p>
      <div class="chat-card wide">
        <strong>ตัวอย่างหัวข้อคอร์สยอดนิยม (กรอกในแบบฟอร์มด้านล่างเพื่อออกแบบคอร์ส):</strong>
        <ul class="course-ref-list">${catalogHtml}</ul>
      </div>
      <div class="chat-card wide">
        <strong>ออกแบบคอร์สใหม่เฉพาะคุณ (ระบุข้อมูล 4 ข้อตาม V7.1):</strong>
        <form id="custom-course-form" class="form-grid">
          <label class="field">
            <span>1. หัวข้อวิชา (Subject) *</span>
            <input name="subject" required placeholder="เช่น ดิจิตอลการตลาดออนไลน์ หรือ Digital Marketing" />
          </label>
          <label class="field">
            <span>หมวดหมู่วิชา (Subject Category)</span>
            <select name="category">${categoryOpts}</select>
          </label>
          <label class="field">
            <span>2. ระดับผู้เรียน (Level) *</span>
            <select name="level">
              <option value="Beginner">Beginner (พื้นฐาน)</option>
              <option value="Intermediate" selected>Intermediate (ประยุกต์ใช้งาน)</option>
              <option value="Advanced">Advanced (วิเคราะห์ &amp; ความเสี่ยง)</option>
              <option value="Executive">Executive (กลยุทธ์ &amp; KPI)</option>
            </select>
          </label>
          <label class="field">
            <span>3. เวลาที่สะดวกเรียน (Duration) *</span>
            <input name="duration" value="6 Hours" placeholder="เช่น 2 Hours, 6 Hours" required />
          </label>
          <label class="field full">
            <span>4. เป้าหมายการเรียนรู้ (Learning Goal) *</span>
            <input name="goal" required placeholder="เช่น นำไปวางแผนงานจริงและวัด KPI ให้ทีมได้" />
          </label>
          <div class="full">
            <button type="submit" class="btn btn-gold">ออกแบบคอร์สและเริ่มเรียน</button>
          </div>
        </form>
      </div>
    `, (bubble) => {
      const form = bubble.querySelector('#custom-course-form');
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        const custom = window.NOA_DATA.buildCustomCourse({
          subject: fd.get('subject'),
          category: fd.get('category'),
          level: fd.get('level'),
          duration: fd.get('duration'),
          goal: fd.get('goal')
        });
        startCourse(custom);
      });
    });
  }

  function startCourse(course) {
    session.course = course;
    session.moduleIndex = 0;
    session.activeQuiz = null;
    session.lastAssessment = null;
    setState('LEARNING');

    addMsg('user', `เลือกเรียนคอร์ส: <strong>${escapeHtml(course.title)}</strong> (${escapeHtml(course.courseCode)}) • ระดับ ${escapeHtml(course.level)}`);

    const objHtml = course.objectives.map(o => `<li>${escapeHtml(o)}</li>`).join('');
    const modListHtml = course.modules.map(m => `<li>${escapeHtml(m.title)}</li>`).join('');
    const outHtml = course.outcomes.map(o => `<li>${escapeHtml(o)}</li>`).join('');

    addMsg('coach', `
      <h3>โครงสร้าง Mini-Course (12 หัวข้อตาม V7.1)</h3>
      <div class="chat-card">
        <p><strong>Course Code:</strong> <code>${escapeHtml(course.courseCode)}</code> | <strong>Category:</strong> ${escapeHtml(course.category)} | <strong>Level:</strong> ${escapeHtml(course.level)} | <strong>Duration:</strong> ${escapeHtml(course.duration)}</p>
        <p><strong>Learning Objectives:</strong></p><ul>${objHtml}</ul>
        <p><strong>Modules (${course.modules.length} บท):</strong></p><ol>${modListHtml}</ol>
        <p><strong>Expected Outcomes:</strong></p><ul>${outHtml}</ul>
        <div class="btn-row">
          <button type="button" class="btn btn-primary" id="btn-start-m1">เริ่มเรียน Module 1</button>
        </div>
      </div>
    `, (bubble) => {
      bubble.querySelector('#btn-start-m1').addEventListener('click', () => {
        showCurrentModule();
      });
    });
  }

  // --- STAGE 2: PROGRESSIVE LEARNING ---
  function showCurrentModule() {
    const course = session.course;
    if (!course) return;

    if (session.moduleIndex >= course.modules.length) {
      showSummaryAndGate();
      return;
    }

    const mod = course.modules[session.moduleIndex];
    const isLast = session.moduleIndex === course.modules.length - 1;
    setState('LEARNING');

    addMsg('coach', `
      <h4>${escapeHtml(mod.title)}</h4>
      <p>${mod.content}</p>
      <div class="chat-card">
        <p><strong>ตัวอย่าง / กรณีศึกษา:</strong> ${escapeHtml(mod.example)}</p>
        <p><strong>กิจกรรมฝึกคิด (Practice):</strong> ${escapeHtml(mod.activity)}</p>
      </div>
      <div class="btn-row">
        <button type="button" class="btn btn-primary" id="btn-next-mod">
          ${isLast ? 'เรียนครบทุกโมดูล → ดูสรุปและเลือกขั้นตอนถัดไป' : `เข้าใจแล้ว → ไป ${escapeHtml(course.modules[session.moduleIndex + 1].title.split(':')[0])}`}
        </button>
      </div>
    `, (bubble) => {
      bubble.querySelector('#btn-next-mod').addEventListener('click', () => {
        session.moduleIndex += 1;
        window.NOA_STORE.saveSession(session);
        renderSidebarState();
        showCurrentModule();
      });
    });

    setQuickActions([
      { label: 'ขอตัวอย่างเพิ่ม', onClick: () => handleCoachQuestion(`ขอตัวอย่างเพิ่มเติมเกี่ยวกับ ${mod.title}`) },
      { label: 'สรุปใจความสั้นๆ', onClick: () => handleCoachQuestion(`สรุปใจความสำคัญของ ${mod.title}`) }
    ]);
  }

  // --- STAGE 3: POST-LEARNING DECISION GATE (A/B/C/D) ---
  function showSummaryAndGate() {
    setState('REVIEW');
    setQuickActions([]);

    addMsg('coach', `
      <h3>สรุปเนื้อหาสำคัญ — ${escapeHtml(session.course.title)}</h3>
      <p>${escapeHtml(session.course.summary)}</p>
      <div class="chat-card wide">
        <strong>กรุณาเลือกขั้นตอนถัดไป (ระบบจะไม่เริ่มสอบอัตโนมัติ):</strong>
        <div class="gate-grid">
          <button type="button" class="gate-btn" data-choice="A">
            <span class="gate-letter">A</span>
            <div><strong>ทำแบบทดสอบปลายภาคทันที</strong><br/><span class="muted">ยืนยันชื่ออังกฤษ และเลือก 10 หรือ 20 ข้อ</span></div>
          </button>
          <button type="button" class="gate-btn" data-choice="B">
            <span class="gate-letter">B</span>
            <div><strong>ทบทวนแนวคิดและจุดพลาดที่พบบ่อย</strong><br/><span class="muted">ทบทวนก่อนลงสนามสอบจริง</span></div>
          </button>
          <button type="button" class="gate-btn" data-choice="C">
            <span class="gate-letter">C</span>
            <div><strong>ถามคำถามเพิ่มเติมก่อนสอบ</strong><br/><span class="muted">พิมพ์ถามในช่องแชทด้านล่างได้เลย</span></div>
          </button>
          <button type="button" class="gate-btn" data-choice="D">
            <span class="gate-letter">D</span>
            <div><strong>หยุดเรียนไว้ก่อน (สรุปความคืบหน้า)</strong><br/><span class="muted">ไม่ออกแบบทดสอบ เกียรติบัตร หรือรหัส ID</span></div>
          </button>
        </div>
      </div>
    `, (bubble) => {
      bubble.querySelectorAll('.gate-btn').forEach((btn) => {
        btn.addEventListener('click', () => handleGateChoice(btn.dataset.choice));
      });
    });
  }

  function handleGateChoice(choice) {
    if (choice === 'A') {
      addMsg('user', 'A. ต้องการทำแบบทดสอบปลายภาคตอนนี้');
      showNameAndQuizSetup();
    } else if (choice === 'B') {
      addMsg('user', 'B. ขอทบทวนแนวคิดและจุดที่มักพลาดก่อนสอบ');
      const topics = session.course.modules.map(m => `<li><strong>${escapeHtml(m.title)}</strong> — ${escapeHtml(m.activity)}</li>`).join('');
      addMsg('coach', `
        <h4>ทบทวนจุดสำคัญก่อนสอบ (${escapeHtml(session.course.courseCode)})</h4>
        <ul>${topics}</ul>
        <p><strong>จุดที่ผู้เรียนมักพลาด:</strong> อ่านโจทย์ไม่ครบ, สับสนคำศัพท์เฉพาะ หรือเลือกตัวเลือกที่ถูกเพียงบางส่วนแทนคำตอบที่ดีที่สุด (Best Answer)</p>
        <div class="btn-row">
          <button type="button" class="btn btn-primary" id="btn-after-review-test">พร้อมแล้ว → ไปยืนยันชื่อและเริ่มสอบ (A)</button>
          <button type="button" class="btn btn-outline" id="btn-after-review-gate">กลับไปดูตัวเลือก A–D</button>
        </div>
      `, (bubble) => {
        bubble.querySelector('#btn-after-review-test').addEventListener('click', () => showNameAndQuizSetup());
        bubble.querySelector('#btn-after-review-gate').addEventListener('click', () => showSummaryAndGate());
      });
    } else if (choice === 'C') {
      addMsg('user', 'C. ขอถามคำถามเพิ่มเติมก่อนสอบ');
      addMsg('coach', 'ยินดีเลยครับ พิมพ์คำถามที่สงสัยในช่องแชทด้านล่างได้เลย หลังตอบเสร็จผมจะแสดงตัวเลือก A–D ให้เลือกอีกครั้ง');
      $('#chat-input').focus();
    } else if (choice === 'D') {
      setState('PAUSED');
      addMsg('user', 'D. ขอหยุดเรียนไว้แค่นี้ก่อน');
      addMsg('coach', `
        <h4>สรุปความคืบหน้า (Paused — ยังไม่สอบ)</h4>
        <p>คุณเรียนจบครบทั้ง <strong>${session.course.modules.length} โมดูล</strong> ของคอร์ส <strong>${escapeHtml(session.course.title)}</strong> แล้ว</p>
        <p class="muted">ตามกฎ V7.1: ไม่มีการเริ่มแบบทดสอบ ออกเกียรติบัตร สร้างรหัส ID หรือบันทึกฐานข้อมูลใดๆ คุณสามารถกลับมาทำต่อได้ทุกเมื่อ</p>
        <div class="btn-row">
          <button type="button" class="btn btn-gold" id="btn-resume-gate">กลับมาเลือกสอบ (A–D)</button>
        </div>
      `, (bubble) => {
        bubble.querySelector('#btn-resume-gate').addEventListener('click', () => showSummaryAndGate());
      });
    }
  }

  // --- STAGE 4: NAME, EMAIL, PHONE VALIDATION & TEST COUNT SELECTION ---
  function showNameAndQuizSetup() {
    const has20 = session.course.questions.length >= 20;
    addMsg('coach', `
      <h3>ยืนยันข้อมูลผู้เรียนก่อนเริ่มแบบทดสอบ (บังคับทุกช่อง)</h3>
      <p>กรุณากรอกและยืนยัน <strong>ชื่อ-นามสกุลเต็มภาษาอังกฤษ (Latin script)</strong> ที่จะปรากฏบนเกียรติบัตร <em>(ไม่อนุญาตให้ใช้ตัวย่อ ชื่อเดี่ยว หรือคำนำหน้าแทนชื่อ)</em> พร้อมอีเมลและเบอร์โทรศัพท์ติดต่อ</p>
      <div class="chat-card wide">
        <form id="name-quiz-form" class="form-grid">
          <label class="field full">
            <span>1. Learner Full Name (English / Latin script) *</span>
            <input name="fullName" id="input-full-name" value="${escapeHtml(session.learnerName)}" placeholder="เช่น Narong Tomcharoen" required />
          </label>
          <label class="field">
            <span>2. Email (อีเมลผู้เรียน) *</span>
            <input type="email" name="email" value="${escapeHtml(session.learnerEmail)}" placeholder="name@example.com" required />
          </label>
          <label class="field">
            <span>3. Phone (เบอร์โทรศัพท์) *</span>
            <input type="tel" name="phone" value="${escapeHtml(session.learnerPhone)}" placeholder="081-234-5678" required />
          </label>
          <label class="field full">
            <span>4. เลือกจำนวนข้อสอบ (MCQ A/B/C/D) *</span>
            <select name="qCount" required>
              <option value="10">10 ข้อ (เกณฑ์ผ่าน 6/10 = 60%)</option>
              ${has20 ? '<option value="20">20 ข้อ (เกณฑ์ผ่าน 12/20 = 60%)</option>' : ''}
            </select>
          </label>
          <div class="full">
            <div id="name-error" class="inline-msg err"></div>
            <button type="submit" class="btn btn-primary">ยืนยันข้อมูลผู้เรียนและเริ่มทำแบบทดสอบ</button>
          </div>
        </form>
      </div>
    `, (bubble) => {
      const form = bubble.querySelector('#name-quiz-form');
      const errBox = bubble.querySelector('#name-error');
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        const nameCheck = validateEnglishFullName(fd.get('fullName'));
        if (!nameCheck.ok) {
          errBox.textContent = nameCheck.msg;
          return;
        }
        const emailCheck = validateEmail(fd.get('email'));
        if (!emailCheck.ok) {
          errBox.textContent = emailCheck.msg;
          return;
        }
        const phoneCheck = validatePhone(fd.get('phone'));
        if (!phoneCheck.ok) {
          errBox.textContent = phoneCheck.msg;
          return;
        }
        errBox.textContent = '';
        session.learnerName = nameCheck.value;
        session.learnerEmail = emailCheck.value;
        session.learnerPhone = phoneCheck.value;
        session.questionCount = Number(fd.get('qCount') || 10);
        startQuiz();
      });
    });
  }

  // --- STAGE 5: MCQ QUIZ ENGINE (Answer Key Locked Before Submission) ---
  function startQuiz() {
    setState('TESTING');
    const pool = shuffle(session.course.questions).slice(0, session.questionCount);
    // Lock answer key internally (and shuffle option ordering cleanly)
    session.activeQuiz = pool.map((item, idx) => {
      const tagged = item.options.map((text, optIdx) => ({ text, isCorrect: optIdx === item.answer }));
      const shuffledOpts = shuffle(tagged);
      return {
        num: idx + 1,
        topic: item.topic,
        q: item.q,
        options: shuffledOpts.map(o => o.text),
        answerIndex: shuffledOpts.findIndex(o => o.isCorrect),
        exp: item.exp
      };
    });
    window.NOA_STORE.saveSession(session);

    const letters = ['A', 'B', 'C', 'D'];
    const itemsHtml = session.activeQuiz.map((item) => `
      <div class="quiz-item">
        <div class="quiz-q">${item.num}. ${escapeHtml(item.q)} <span class="quiz-topic">${escapeHtml(item.topic)}</span></div>
        <div class="quiz-opts">
          ${item.options.map((opt, oi) => `
            <label class="quiz-opt">
              <input type="radio" name="q_${item.num}" value="${oi}" />
              <strong>${letters[oi]}.</strong> ${escapeHtml(opt)}
            </label>
          `).join('')}
        </div>
      </div>
    `).join('');

    addMsg('user', `ยืนยันผู้เรียน: <strong>${escapeHtml(session.learnerName)}</strong> • ${escapeHtml(session.learnerEmail)} • ${escapeHtml(session.learnerPhone)} • เลือกสอบ <strong>${session.questionCount} ข้อ</strong>`);
    addMsg('coach', `
      <h3>แบบทดสอบปลายภาค — ${escapeHtml(session.course.title)} (${session.questionCount} ข้อ)</h3>
      <p class="muted">เกณฑ์ผ่าน: 60% (${session.questionCount === 20 ? '12/20' : '6/10'} ขึ้นไป) • ระบบล็อกเฉลยไว้แล้วและจะไม่เปิดเผยก่อนส่งคำตอบสุดท้าย</p>
      <form id="quiz-form">
        ${itemsHtml}
        <div class="btn-row">
          <button type="submit" class="btn btn-gold">ส่งคำตอบเพื่อตรวจคะแนน</button>
        </div>
      </form>
    `, (bubble) => {
      const form = bubble.querySelector('#quiz-form');
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const answers = session.activeQuiz.map((item) => {
          const checked = form.querySelector(`input[name="q_${item.num}"]:checked`);
          return checked ? Number(checked.value) : null;
        });
        const unanswered = answers.filter(a => a === null).length;
        if (unanswered > 0) {
          const ok = confirm(`คุณยังไม่ได้ตอบ ${unanswered} ข้อ\nหากยืนยันส่งคำตอบตอนนี้ ข้อที่ไม่ได้ตอบจะถูกนับเป็น "ไม่ถูกต้อง"\n\nต้องการส่งคำตอบสุดท้ายหรือไม่?`);
          if (!ok) return;
        }
        gradeQuiz(answers);
      });
    });
  }

  // --- STAGE 6: DETERMINISTIC GRADING ---
  function gradeQuiz(answers) {
    const letters = ['A', 'B', 'C', 'D'];
    const total = session.activeQuiz.length;
    let correct = 0;
    const weakSet = new Set();

    const detailRows = session.activeQuiz.map((item, i) => {
      const userAns = answers[i];
      const isRight = userAns === item.answerIndex;
      if (isRight) correct += 1;
      else weakSet.add(item.topic);

      return `
        <tr>
          <td>${item.num}</td>
          <td>${userAns === null ? '-' : letters[userAns]}</td>
          <td><strong>${letters[item.answerIndex]}</strong></td>
          <td>${isRight ? '✅ ถูก' : '❌ ผิด'}</td>
          <td>${escapeHtml(item.exp)}</td>
        </tr>
      `;
    }).join('');

    const pct = Math.round((correct / total) * 100);
    const passed = pct >= 60;
    const result = passed ? 'PASSED' : 'FAILED';
    const weakAreas = Array.from(weakSet);

    session.lastAssessment = { score: correct, total, pct, result, weakAreas };
    setState(result);

    addMsg('coach', `
      <div class="result-banner ${passed ? 'pass' : 'fail'}">
        ผลการประเมิน: ${result} — ${correct}/${total} (${pct}%)
      </div>
      <table class="confirm-table">
        <tr><th>Learner Full Name</th><td>${escapeHtml(session.learnerName)}</td></tr>
        <tr><th>Course Title</th><td>${escapeHtml(session.course.title)}</td></tr>
        <tr><th>Test Question Count</th><td>${total} ข้อ</td></tr>
        <tr><th>Score / Percentage</th><td>${correct}/${total} (${pct}%)</td></tr>
        <tr><th>Result</th><td>${result}</td></tr>
        <tr><th>Weak Areas</th><td>${weakAreas.length ? escapeHtml(weakAreas.join(', ')) : 'ไม่มี — ทำได้ดีมาก!'}</td></tr>
      </table>
      <details style="margin: 8px 0;">
        <summary style="cursor:pointer; font-weight:600; color:#0b1f3a;">ดูเฉลยและคำอธิบายครบทั้ง ${total} ข้อ</summary>
        <div class="table-wrap" style="margin-top:8px;">
          <table class="data-table" style="white-space:normal;">
            <thead><tr><th>ข้อ</th><th>ที่ตอบ</th><th>เฉลย</th><th>ผล</th><th>คำอธิบาย</th></tr></thead>
            <tbody>${detailRows}</tbody>
          </table>
        </div>
      </details>
      ${passed
        ? `<div class="btn-row"><button type="button" class="btn btn-gold" id="btn-go-confirm">ดำเนินการยืนยันข้อมูลออกเกียรติบัตร (14 ฟิลด์) →</button></div>`
        : `<p><strong>คำแนะนำ:</strong> แนะนำให้ทบทวนหัวข้อ <em>${escapeHtml(weakAreas.join(', '))}</em> แล้วกลับมาสอบซ่อมชุดเทียบเท่า ระบบจะยังไม่สร้างเกียรติบัตร รหัส ID หรือบันทึกฐานข้อมูลจนกว่าจะสอบผ่าน ≥ 60%</p>
           <div class="btn-row">
             <button type="button" class="btn btn-primary" id="btn-retest">สอบซ่อม (สุ่มข้อใหม่)</button>
             <button type="button" class="btn btn-outline" id="btn-back-review">กลับไปทบทวนเนื้อหา</button>
           </div>`
      }
    `, (bubble) => {
      if (passed) {
        bubble.querySelector('#btn-go-confirm').addEventListener('click', () => showDateConfirmationStep());
      } else {
        bubble.querySelector('#btn-retest').addEventListener('click', () => startQuiz());
        bubble.querySelector('#btn-back-review').addEventListener('click', () => {
          session.moduleIndex = 0;
          showCurrentModule();
        });
      }
    });
  }

  // --- STAGE 7: CONFIRM ACTUAL COMPLETION DATE & ALL 14 FIELDS ---
  function showDateConfirmationStep() {
    const todayIso = new Date().toISOString().slice(0, 10);
    addMsg('coach', `
      <h3>ขั้นตอนที่ 1/2: ยืนยันวันที่สำเร็จการศึกษาจริง (Completion Date)</h3>
      <p>ตามกฎ V7.1 ระบบจะ<strong>ไม่สมมติวันที่โดยอัตโนมัติ</strong> กรุณายืนยันวันที่จริงที่คุณเรียนจบ/สอบผ่าน จากนั้นระบบจึงจะสร้าง <code>Certificate ID</code> และแสดงข้อมูลครบ 14 ฟิลด์ให้กดยืนยัน</p>
      <div class="chat-card">
        <form id="date-form" class="form-grid">
          <label class="field">
            <span>วันที่สำเร็จจริง (Completion Date) *</span>
            <input type="date" name="completionDate" value="${session.completionDateIso || todayIso}" required />
          </label>
          <label class="field">
            <span>ชื่อ-นามสกุล (ตรวจสอบซ้ำได้) *</span>
            <input type="text" name="fullName" value="${escapeHtml(session.learnerName)}" required />
          </label>
          <label class="field">
            <span>อีเมล (Email) *</span>
            <input type="email" name="email" value="${escapeHtml(session.learnerEmail)}" required />
          </label>
          <label class="field">
            <span>เบอร์โทรศัพท์ (Phone) *</span>
            <input type="tel" name="phone" value="${escapeHtml(session.learnerPhone)}" required />
          </label>
          <div class="full">
            <div id="date-name-err" class="inline-msg err"></div>
            <button type="submit" class="btn btn-primary">สร้าง Certificate ID และแสดงตารางยืนยัน 14 ฟิลด์</button>
          </div>
        </form>
      </div>
    `, (bubble) => {
      const form = bubble.querySelector('#date-form');
      const err = bubble.querySelector('#date-name-err');
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        const nameCheck = validateEnglishFullName(fd.get('fullName'));
        if (!nameCheck.ok) {
          err.textContent = nameCheck.msg;
          return;
        }
        const emailCheck = validateEmail(fd.get('email'));
        if (!emailCheck.ok) {
          err.textContent = emailCheck.msg;
          return;
        }
        const phoneCheck = validatePhone(fd.get('phone'));
        if (!phoneCheck.ok) {
          err.textContent = phoneCheck.msg;
          return;
        }
        err.textContent = '';
        session.learnerName = nameCheck.value;
        session.learnerEmail = emailCheck.value;
        session.learnerPhone = phoneCheck.value;
        session.completionDateIso = String(fd.get('completionDate'));
        session.completionDateText = formatDisplayDate(session.completionDateIso);
        session.certificateId = window.NOA_STORE.generateCertificateId(session.completionDateIso, session.course.courseCode);
        // Translate Thai course title silently into high-level academic English for the certificate
        session.course.certificateTitleEn = await window.NOA_DATA.translateToAcademicEnglishAsync(
          session.course.title,
          session.course.category,
          session.course.level
        );
        show14FieldConfirmation();
      });
    });
  }

  function show14FieldConfirmation() {
    const settings = window.NOA_STORE.getSettings();
    const a = session.lastAssessment;
    const scoreText = `${a.score}/${a.total} (${a.pct}%)`;
    const certCourseTitle = session.course.certificateTitleEn || window.NOA_DATA.toAcademicEnglishTitle(session.course.title, session.course.category);
    session.course.certificateTitleEn = certCourseTitle;

    addMsg('coach', `
      <h3>ขั้นตอนที่ 2/2: ตรวจสอบและยืนยันข้อมูล 14 ฟิลด์ก่อนออกเกียรติบัตร</h3>
      <p>กรุณาตรวจสอบข้อมูลทุกช่องด้านล่าง เมื่อกด <strong>Confirm &amp; ออกเกียรติบัตรทันที</strong> ระบบจะตั้งสถานะ <code>DATA_CONFIRMED</code> และสร้างไฟล์เกียรติบัตรจากแบบฟอร์มทางการทันที</p>
      <div class="chat-card wide">
        <table class="confirm-table">
          <tr><th>1. Learner Full Name</th><td>${escapeHtml(session.learnerName)}</td></tr>
          <tr><th>2. Course Title</th><td>${escapeHtml(certCourseTitle)}</td></tr>
          <tr><th>3. Course Code</th><td><code>${escapeHtml(session.course.courseCode)}</code></td></tr>
          <tr><th>4. Subject Category</th><td>${escapeHtml(session.course.category)}</td></tr>
          <tr><th>5. Level</th><td>${escapeHtml(session.course.level)}</td></tr>
          <tr><th>6. Duration</th><td>${escapeHtml(session.course.duration)}</td></tr>
          <tr><th>7. Test Question Count</th><td>${a.total}</td></tr>
          <tr><th>8. Score</th><td>${a.score}/${a.total}</td></tr>
          <tr><th>9. Percentage</th><td>${a.pct}%</td></tr>
          <tr><th>10. Result</th><td>PASSED</td></tr>
          <tr><th>11. Completion Date</th><td>${escapeHtml(session.completionDateText)}</td></tr>
          <tr><th>12. Certificate ID</th><td><code>${escapeHtml(session.certificateId)}</code></td></tr>
          <tr><th>13. Instructor</th><td>${escapeHtml(settings.instructor)}</td></tr>
          <tr><th>14. Academy</th><td>Narong Online Academy</td></tr>
          <tr><th>ข้อมูลติดต่อ: Email</th><td>${escapeHtml(session.learnerEmail)}</td></tr>
          <tr><th>ข้อมูลติดต่อ: Phone</th><td>${escapeHtml(session.learnerPhone)}</td></tr>
        </table>
        <div class="btn-row">
          <button type="button" class="btn btn-gold" id="btn-confirm-issue">Confirm &amp; ออกเกียรติบัตรทันที</button>
          <button type="button" class="btn btn-outline" id="btn-edit-date-name">แก้ไขชื่อ / อีเมล / เบอร์โทร / วันที่</button>
        </div>
      </div>
    `, (bubble) => {
      bubble.querySelector('#btn-confirm-issue').addEventListener('click', () => issueCertificateNow(scoreText));
      bubble.querySelector('#btn-edit-date-name').addEventListener('click', () => showDateConfirmationStep());
    });
  }

  // --- STAGE 8: IMMEDIATE DETERMINISTIC CERTIFICATE RENDERING + RECORD ---
  async function issueCertificateNow(scoreText) {
    setState('DATA_CONFIRMED');
    const settings = window.NOA_STORE.getSettings();
    const certCourseTitle = session.course.certificateTitleEn || await window.NOA_DATA.translateToAcademicEnglishAsync(
      session.course.title,
      session.course.category,
      session.course.level
    );
    session.course.certificateTitleEn = certCourseTitle;

    try {
      const rendered = await window.NOA_CERT.render({
        learnerFullName: session.learnerName,
        courseTitle: certCourseTitle,
        completionDateFormatted: session.completionDateText,
        certificateId: session.certificateId,
        scoreText,
        duration: session.course.duration
      }, { replaceDuration: settings.replaceDuration, category: session.course.category });

      lastCertDataUrl = rendered.dataUrl;
      setState('CERTIFICATE_ISSUED');

      // Prepare exact 19-column record (V7.1 order + Phone)
      const a = session.lastAssessment;
      const record = {
        'Certificate ID': session.certificateId,
        'Completion Date': session.completionDateText,
        'Learner Full Name': session.learnerName,
        'Email': session.learnerEmail || '-',
        'Course Title': certCourseTitle,
        'Subject Category': session.course.category,
        'Duration': session.course.duration,
        'Test Question Count': a.total,
        'Score': `${a.score}/${a.total}`,
        'Percentage': `${a.pct}%`,
        'Result': 'PASSED',
        'Instructor': settings.instructor,
        'Academy': 'Narong Online Academy',
        'Certificate Status': 'ACTIVE',
        'Name Confirmed': 'YES',
        'Certificate Image URL': '-',
        'QR Verification URL': '-',
        'Remark': 'Certificate of Completion issued after passing final test. Registry verification pending.',
        'Phone': session.learnerPhone || '-',
        _syncStatus: 'RECORD_READY'
      };

      session.record = record;
      window.NOA_STORE.upsertRecord(record);
      setState('RECORD_READY');

      // Attempt auto-sync to Google Sheets (non-blocking)
      let syncNote = 'เก็บในทะเบียนเครื่องแล้ว (พร้อมคัดลอกแถว TSV หรือเชื่อมต่อ Google Sheets ในแท็บตั้งค่า)';
      if (settings.sheetsUrl) {
        const res = await window.NOA_STORE.syncToGoogleSheets(record);
        if (res.ok) {
          setState('RECORDED');
          syncNote = `บันทึกขึ้น Google Sheets สำเร็จอัตโนมัติ (สถานะ: ${res.status}, แถวที่ ${res.row})`;
        } else {
          syncNote = `ออกเกียรติบัตรสำเร็จแล้ว แต่ยังไม่สามารถ Sync Sheets ได้ (${res.reason}) — กด Sync ซ้ำภายหลังในแท็บฐานข้อมูล`;
        }
      }

      const tsvRow = window.NOA_STORE.toTSVRow(record);
      renderRecordsTab();

      addMsg('coach', `
        <div class="result-banner pass">ออกเกียรติบัตรสำเร็จ! (${escapeHtml(session.certificateId)})</div>
        <img src="${rendered.dataUrl}" alt="Narong Online Academy Certificate" class="cert-preview-img" />
        <div class="btn-row">
          <button type="button" class="btn btn-primary" id="btn-dl-png">⬇️ ดาวน์โหลด PNG</button>
          <button type="button" class="btn btn-gold" id="btn-dl-pdf">🖨️ พิมพ์ / บันทึก PDF</button>
          <button type="button" class="btn btn-outline" id="btn-copy-tsv">📋 คัดลอกแถว TSV (19 คอลัมน์)</button>
        </div>
        <div class="chat-card" style="margin-top:12px;">
          <p><strong>สถานะการจัดเก็บข้อมูล:</strong> ${escapeHtml(syncNote)}</p>
          <div class="tsv-box">${escapeHtml(tsvRow)}</div>
        </div>
        <p class="muted" style="margin-top:8px;"><em>Disclaimer: Certificate of Completion only — ไม่ใช่ปริญญาบัตร ใบอนุญาตประกอบวิชาชีพ หรือการรับรองจากหน่วยงานภาครัฐ</em></p>
      `, (bubble) => {
        bubble.querySelector('#btn-dl-png').addEventListener('click', () => {
          window.NOA_CERT.downloadPng(rendered.dataUrl, session.certificateId);
          toast('ดาวน์โหลดไฟล์ PNG เรียบร้อยแล้ว');
        });
        bubble.querySelector('#btn-dl-pdf').addEventListener('click', () => {
          try {
            window.NOA_CERT.printAsPdf(rendered.dataUrl, session.certificateId);
          } catch (err) {
            toast(err.message);
          }
        });
        bubble.querySelector('#btn-copy-tsv').addEventListener('click', async () => {
          await navigator.clipboard.writeText(tsvRow);
          toast('คัดลอกแถว TSV 19 คอลัมน์แล้ว นำไปวางใน Google Sheets ได้เลย');
        });
      });

    } catch (err) {
      const a = session.lastAssessment;
      const fallbackText = [
        `Certificate ID: ${session.certificateId}`,
        `Completion Date: ${session.completionDateText}`,
        `Learner Full Name: ${session.learnerName}`,
        `Email: ${session.learnerEmail}`,
        `Phone: ${session.learnerPhone}`,
        `Course Title: ${session.course.title} (${session.course.courseCode})`,
        `Score: ${a.score}/${a.total} (${a.pct}%) PASSED`
      ].join('\n');
      addMsg('coach', `
        <div class="result-banner fail">ไม่สามารถเรนเดอร์เกียรติบัตรได้: ${escapeHtml(err.message)}</div>
        <p>ข้อมูลที่ยืนยันแล้ว (<code>DATA_CONFIRMED</code>) ยังถูกเก็บไว้อยู่ครบถ้วน สามารถคัดลอกข้อมูลสำรองด้านล่างได้ทันที:</p>
        <div class="tsv-box" style="white-space:pre-wrap;">${escapeHtml(fallbackText)}</div>
        <div class="btn-row">
          <button type="button" class="btn btn-outline" id="btn-copy-fallback">📋 คัดลอกข้อมูลที่ยืนยันแล้ว</button>
          <button type="button" class="btn btn-gold" id="btn-retry-render">ลองออกเกียรติบัตรอีกครั้ง</button>
        </div>
      `, (bubble) => {
        bubble.querySelector('#btn-copy-fallback').addEventListener('click', async () => {
          await navigator.clipboard.writeText(fallbackText);
          toast('คัดลอกข้อมูลที่ยืนยันแล้วเรียบร้อย');
        });
        bubble.querySelector('#btn-retry-render').addEventListener('click', () => issueCertificateNow(scoreText));
      });
    }
  }

  // --- OPTIONAL MULTI-PROVIDER AI COACH Q&A (Gemini / OpenAI) ---
  async function handleCoachQuestion(question) {
    addMsg('user', escapeHtml(question));

    if (window.NOA_AI && window.NOA_AI.hasConfiguredProvider()) {
      const thinking = addMsg('coach', '<em>กำลังเรียบเรียงคำตอบ...</em>');
      try {
        const courseCtx = session.course
          ? `Course: ${session.course.title} (${session.course.courseCode}), Level: ${session.course.level}, Modules: ${session.course.modules.map(m => m.title).join('; ')}`
          : 'No active course yet.';
        const prompt = `You are Narong Online Academy AI Learning Coach (V7.1). Answer concisely in Thai, practical and structured. Do NOT reveal unreleased test answer keys or start a test automatically.\nContext: ${courseCtx}\nLearner question: ${question}`;

        const reply = await window.NOA_AI.generateText(prompt);
        thinking.innerHTML = reply
          ? escapeHtml(reply).replace(/\n/g, '<br/>')
          : 'ขออภัย ไม่สามารถดึงคำตอบจาก AI API ได้ กรุณาตรวจสอบการตั้งค่าในหน้า Admin';
      } catch (err) {
        const isBusy = /(high demand|overloaded|temporar|try again later|rate limit|503|429)/i.test(err.message);
        thinking.innerHTML = isBusy
          ? 'ขออภัยครับ ขณะนี้เซิร์ฟเวอร์ AI มีผู้ใช้งานหนาแน่นชั่วคราว (ลองสลับโมเดลสำรองให้อัตโนมัติแล้ว) กรุณารอสักครู่แล้วลองส่งข้อความใหม่อีกครั้งครับ'
          : `ไม่สามารถเชื่อมต่อ AI API ได้ในขณะนี้ (${escapeHtml(err.message)}) — แนะนำให้ทบทวนเนื้อหาจากโมดูลด้านบนหรือเปิดดูตัวเลือก A–D`;
      }
      return;
    }

    // Smart local coaching response (no API key needed)
    if (session.course) {
      const m = session.course.modules[Math.min(session.moduleIndex, session.course.modules.length - 1)];
      addMsg('coach', `
        <p><strong>คำอธิบายเพิ่มเติมสำหรับ "${escapeHtml(session.course.title)}":</strong></p>
        <p>หัวข้อที่คุณควรมุ่งเน้นตอนนี้คือ <strong>${escapeHtml(m.title)}</strong></p>
        <p>💡 ตัวอย่างประยุกต์: ${escapeHtml(m.example)}</p>
        <p class="muted">ต้องการให้ AI ตอบคำถามอิสระเชิงลึก สามารถใส่ Gemini API Key เพิ่มเติมได้ในแท็บ ⚙️ ตั้งค่า</p>
        ${session.state === 'REVIEW' ? `<div class="btn-row"><button type="button" class="btn btn-outline btn-sm" id="btn-reoffer-gate">แสดงตัวเลือก A–D อีกครั้ง</button></div>` : ''}
      `, (bubble) => {
        const b = bubble.querySelector('#btn-reoffer-gate');
        if (b) b.addEventListener('click', () => showSummaryAndGate());
      });
    } else {
      addMsg('coach', 'กรุณาเลือกคอร์สมาตรฐาน หรือกรอกแบบฟอร์มออกแบบคอร์สใหม่ด้านบนเพื่อเริ่มเรียนครับ');
    }
  }

  // --- RECORDS TAB (Moved to admin.html) ---
  function renderRecordsTab() {
    // Admin records table is isolated inside admin.html for PDPA protection.
  }

  // --- VERIFY TAB (Public PDPA-safe: hides Email and Phone) ---
  async function handleVerify(e) {
    e.preventDefault();
    const id = $('#verify-input').value.trim().toUpperCase();
    const out = $('#verify-result');
    out.innerHTML = 'กำลังตรวจสอบ...';

    let rec = window.NOA_STORE.findByCertificateId(id);
    let source = 'ทะเบียนในเครื่อง (Local Registry)';
    if (!rec) {
      rec = await window.NOA_STORE.verifyRemoteSheets(id);
      if (rec) source = 'Google Sheets Registry';
    }

    if (!rec) {
      out.innerHTML = `<div class="result-banner fail">ไม่พบข้อมูลเกียรติบัตรรหัส <code>${escapeHtml(id)}</code> ในระบบ</div>`;
      return;
    }

    const isRevoked = String(rec['Certificate Status']).toUpperCase() === 'REVOKED';
    out.innerHTML = `
      <div class="result-banner ${isRevoked ? 'fail' : 'pass'}">
        ${isRevoked ? '⚠️ เกียรติบัตรนี้ถูกยกเลิกสถานะ (REVOKED)' : '✅ พบข้อมูลเกียรติบัตรที่ถูกต้อง'} (${escapeHtml(source)})
      </div>
      <table class="confirm-table">
        <tr><th>Certificate ID</th><td><code>${escapeHtml(rec['Certificate ID'])}</code></td></tr>
        <tr><th>Learner Full Name</th><td>${escapeHtml(rec['Learner Full Name'])}</td></tr>
        <tr><th>Course Title</th><td>${escapeHtml(rec['Course Title'])}</td></tr>
        <tr><th>Completion Date</th><td>${escapeHtml(rec['Completion Date'])}</td></tr>
        <tr><th>Status</th><td>${escapeHtml(rec['Certificate Status'])}</td></tr>
      </table>
      <p class="muted" style="font-size:12px;">เพื่อคุ้มครองข้อมูลส่วนบุคคล (PDPA) หน้านี้ไม่แสดง Email และเบอร์โทรศัพท์ของผู้เรียน</p>
    `;
  }

  // --- SETTINGS & STATUS (Moved to admin.html) ---
  function loadSettingsUI() {}

  function switchTab(tabName) {
    $$('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === tabName));
    $$('.tab-panel').forEach(p => p.classList.toggle('active', p.id === `tab-${tabName}`));
    const titles = {
      chat: 'ห้องเรียนแชทอัจฉริยะ (AI Learning Coach)',
      verify: 'ตรวจสอบความถูกต้องของเกียรติบัตร'
    };
    $('#topbar-title').textContent = titles[tabName] || 'Narong Online Academy';
    $('#sidebar').classList.remove('open');
    const backdrop = $('#sidebar-backdrop');
    if (backdrop) backdrop.classList.remove('visible');
  }

  function initSidebarToggle() {
    const shell = $('.app-shell');
    const sidebar = $('#sidebar');
    const toggleBtn = $('#btn-toggle-sidebar');
    const backdrop = $('#sidebar-backdrop');
    if (!shell || !sidebar || !toggleBtn) return;

    const isMobile = () => window.matchMedia('(max-width: 900px)').matches;
    const STORE_KEY = 'noa_sidebar_collapsed';

    // Restore desktop collapsed preference
    if (!isMobile() && localStorage.getItem(STORE_KEY) === '1') {
      shell.classList.add('sidebar-collapsed');
      toggleBtn.setAttribute('aria-expanded', 'false');
    }

    const closeMobile = () => {
      sidebar.classList.remove('open');
      if (backdrop) backdrop.classList.remove('visible');
      if (isMobile()) toggleBtn.setAttribute('aria-expanded', 'false');
    };

    toggleBtn.addEventListener('click', () => {
      if (isMobile()) {
        const opening = !sidebar.classList.contains('open');
        sidebar.classList.toggle('open', opening);
        if (backdrop) backdrop.classList.toggle('visible', opening);
        toggleBtn.setAttribute('aria-expanded', String(opening));
      } else {
        const collapsed = shell.classList.toggle('sidebar-collapsed');
        localStorage.setItem(STORE_KEY, collapsed ? '1' : '0');
        toggleBtn.setAttribute('aria-expanded', String(!collapsed));
      }
    });

    if (backdrop) backdrop.addEventListener('click', closeMobile);

    window.addEventListener('resize', () => {
      if (!isMobile()) {
        sidebar.classList.remove('open');
        if (backdrop) backdrop.classList.remove('visible');
        const collapsed = shell.classList.contains('sidebar-collapsed');
        toggleBtn.setAttribute('aria-expanded', String(!collapsed));
      } else {
        toggleBtn.setAttribute('aria-expanded', String(sidebar.classList.contains('open')));
      }
    });
  }

  function init() {
    // Nav tabs
    $$('.nav-btn').forEach(btn => btn.addEventListener('click', () => switchTab(btn.dataset.tab)));
    initSidebarToggle();

    // Collapsible sidebar card dropdown toggles
    $$('.sidebar-card-toggle').forEach((btn) => {
      btn.addEventListener('click', () => {
        const card = btn.closest('.sidebar-card');
        if (!card) return;
        const isCollapsed = card.classList.toggle('collapsed');
        btn.setAttribute('aria-expanded', String(!isCollapsed));
      });
    });

    // New session
    $('#btn-new-session').addEventListener('click', () => {
      if (session.course && !confirm('ต้องการเริ่มเซสชัน/คอร์สใหม่หรือไม่? (ข้อมูลเกียรติบัตรที่ออกแล้วยังคงเก็บไว้ในหน้า Admin)')) return;
      session = createEmptySession();
      window.NOA_STORE.clearSession();
      switchTab('chat');
      showWelcome();
    });

    // Chat form
    $('#chat-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const input = $('#chat-input');
      const text = input.value.trim();
      if (!text) return;
      input.value = '';
      handleCoachQuestion(text);
    });

    // Verify form
    $('#verify-form').addEventListener('submit', handleVerify);

    // Floating scroll-to-bottom dropdown icon button
    const chatBox = $('#chat-messages');
    const scrollBtn = $('#btn-scroll-bottom');
    if (chatBox && scrollBtn) {
      const updateScrollBtn = () => {
        const distFromBottom = chatBox.scrollHeight - chatBox.scrollTop - chatBox.clientHeight;
        scrollBtn.hidden = distFromBottom < 80;
      };
      chatBox.addEventListener('scroll', updateScrollBtn, { passive: true });
      scrollBtn.addEventListener('click', () => {
        chatBox.scrollTo({ top: chatBox.scrollHeight, behavior: 'smooth' });
      });
      new MutationObserver(() => {
        setTimeout(updateScrollBtn, 60);
      }).observe(chatBox, { childList: true, subtree: true });
    }

    showWelcome();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
