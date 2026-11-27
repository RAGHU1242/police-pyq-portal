/**
 * Police Exam PYQ Practice Portal - Application Engine
 */

(function() {
  'use strict';

  // --- State ---
  const state = {
    theme: localStorage.getItem('police_exam_theme') || 'light',
    activeState: 'AP', // 'AP' or 'TS'
    currentPaperId: 'AP_2023_SET_A',
    questions: [],
    currentIndex: 0,
    answers: {},            // { [qId]: optionNumber (1..4) }
    markedForReview: {},    // { [qId]: boolean }
    visited: {},            // { [qId]: boolean }
    activeSectionFilter: 'All',
    totalDurationSeconds: 180 * 60, // 3 Hours (10800 s)
    remainingSeconds: 180 * 60,
    timerInterval: null,
    isTimerRunning: false,
    solutionsFilter: 'all',
    testStartTime: null,
    testEndTime: null
  };

  // --- Subject Sections Metadata ---
  const SECTIONS = [
    { name: 'All', start: 1, end: 200 },
    { name: 'English', start: 1, end: 30 },
    { name: 'Arithmetic', start: 31, end: 60 },
    { name: 'Reasoning & Mental Ability', start: 61, end: 80 },
    { name: 'General Science', start: 81, end: 110 },
    { name: 'History & Culture', start: 111, end: 140 },
    { name: 'Geography', start: 141, end: 160 },
    { name: 'Polity & Economy', start: 161, end: 180 },
    { name: 'Current Affairs', start: 181, end: 200 }
  ];

  // --- DOM Elements ---
  const dom = {
    themeToggleBtn: document.getElementById('theme-toggle-btn'),
    timerHeader: document.getElementById('exam-timer-header'),
    timerDisplay: document.getElementById('timer-display'),
    
    // Views
    homeView: document.getElementById('home-view'),
    examView: document.getElementById('exam-view'),
    resultsView: document.getElementById('results-view'),
    
    // State Selection
    cardAP: document.getElementById('card-ap'),
    cardTS: document.getElementById('card-ts'),
    papersContainerAP: document.getElementById('papers-container-ap'),
    papersContainerTS: document.getElementById('papers-container-ts'),
    
    // Exam Controls & Display
    examPaperTitle: document.getElementById('exam-paper-title'),
    subjectPillsContainer: document.getElementById('subject-pills-container'),
    btnSubmitExam: document.getElementById('btn-submit-exam'),
    
    // Question Area
    qBadge: document.getElementById('q-badge'),
    qSectionTag: document.getElementById('q-section-tag'),
    qMarksTag: document.getElementById('q-marks-tag'),
    qContextBox: document.getElementById('q-context-box'),
    qStatement: document.getElementById('q-statement'),
    qImageContainer: document.getElementById('q-image-container'),
    optionsGrid: document.getElementById('options-grid'),
    
    // Bottom Controls
    btnPrev: document.getElementById('btn-prev'),
    btnNext: document.getElementById('btn-next'),
    btnClear: document.getElementById('btn-clear'),
    btnReview: document.getElementById('btn-review'),
    btnSaveNext: document.getElementById('btn-save-next'),
    
    // Palette & Legend
    paletteGrid: document.getElementById('palette-grid'),
    cntAnswered: document.getElementById('cnt-answered'),
    cntNotAnswered: document.getElementById('cnt-not-answered'),
    cntNotVisited: document.getElementById('cnt-not-visited'),
    cntReview: document.getElementById('cnt-review'),
    cntReviewAnswered: document.getElementById('cnt-review-answered'),
    
    // Submit Modal
    submitModal: document.getElementById('submit-modal'),
    modalAnswered: document.getElementById('modal-answered'),
    modalNotAnswered: document.getElementById('modal-not-answered'),
    modalReview: document.getElementById('modal-review'),
    modalTimeRemaining: document.getElementById('modal-time-remaining'),
    btnModalReturn: document.getElementById('btn-modal-return'),
    btnModalConfirm: document.getElementById('btn-modal-confirm'),
    
    // Results
    resScoreNum: document.getElementById('res-score-num'),
    resScorePercent: document.getElementById('res-score-percent'),
    resVerdictTag: document.getElementById('res-verdict-tag'),
    resCorrectCnt: document.getElementById('res-correct-cnt'),
    resWrongCnt: document.getElementById('res-wrong-cnt'),
    resUnattemptedCnt: document.getElementById('res-unattempted-cnt'),
    resAccuracy: document.getElementById('res-accuracy'),
    resTimeTaken: document.getElementById('res-time-taken'),
    subjectPerfGrid: document.getElementById('subject-perf-grid'),
    solutionsList: document.getElementById('solutions-list'),
    solutionsFiltersBar: document.getElementById('solutions-filters-bar'),
    btnRetake: document.getElementById('btn-retake'),
    btnBackHome: document.getElementById('btn-back-home'),
    btnPrintScorecard: document.getElementById('btn-print-scorecard'),
    brandHomeLink: document.getElementById('brand-home-link')
  };

  // --- Initialize App ---
  function init() {
    applyTheme(state.theme);
    bindEvents();
    renderStateSelection('AP');
  }

  // --- Theme Handling ---
  function applyTheme(theme) {
    state.theme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('police_exam_theme', theme);
  }

  function toggleTheme() {
    const nextTheme = state.theme === 'light' ? 'dark' : 'light';
    applyTheme(nextTheme);
  }

  // --- Navigation & State Selection ---
  function renderStateSelection(stateCode) {
    state.activeState = stateCode;
    if (stateCode === 'AP') {
      dom.cardAP.classList.add('active');
      dom.cardTS.classList.remove('active');
      dom.papersContainerAP.style.display = 'block';
      dom.papersContainerTS.style.display = 'none';
    } else {
      dom.cardTS.classList.add('active');
      dom.cardAP.classList.remove('active');
      dom.papersContainerTS.style.display = 'block';
      dom.papersContainerAP.style.display = 'none';
    }
  }

  // --- Start Exam Session ---
  function startExam(paperId, customDurationMinutes) {
    state.currentPaperId = paperId;
    
    if (paperId === 'AP_2023_SET_A') {
      if (window.AP_PC_2023_SET_A && window.AP_PC_2023_SET_A.length > 0) {
        state.questions = window.AP_PC_2023_SET_A;
      } else {
        alert('AP Question Paper data is still loading. Please try again.');
        return;
      }
    } else if (paperId === 'TS_2022_PREVIEW') {
      if (window.TS_PC_2022_PREVIEW && window.TS_PC_2022_PREVIEW.length > 0) {
        state.questions = window.TS_PC_2022_PREVIEW;
      } else {
        alert('TS Model Paper data is not available.');
        return;
      }
    }

    // Set duration
    const minutes = customDurationMinutes || 180;
    state.totalDurationSeconds = minutes * 60;
    state.remainingSeconds = state.totalDurationSeconds;
    
    // Reset test state
    state.currentIndex = 0;
    state.answers = {};
    state.markedForReview = {};
    state.visited = { 1: true };
    state.activeSectionFilter = 'All';
    state.testStartTime = new Date();

    // Switch View
    dom.homeView.classList.remove('active');
    dom.resultsView.classList.remove('active');
    dom.examView.classList.add('active');
    dom.timerHeader.style.display = 'flex';

    if (paperId === 'AP_2023_SET_A') {
      dom.examPaperTitle.textContent = 'AP Police Constable Prelims 2023 (Set A)';
    } else {
      dom.examPaperTitle.textContent = 'TS Police Constable Prelims (Model Set)';
    }

    // Start Timer
    startTimer();

    // Render Section Pills
    renderSubjectPills();

    // Render Palette Grid
    renderPaletteGrid();

    // Render Question 1
    renderCurrentQuestion();
    updateLegendCounts();
  }

  // --- Timer Engine ---
  function startTimer() {
    clearInterval(state.timerInterval);
    state.isTimerRunning = true;
    updateTimerDisplay();

    state.timerInterval = setInterval(() => {
      if (state.remainingSeconds > 0) {
        state.remainingSeconds--;
        updateTimerDisplay();

        // Warning when < 10 minutes (600s)
        if (state.remainingSeconds <= 600) {
          dom.timerHeader.classList.add('warning');
        } else {
          dom.timerHeader.classList.remove('warning');
        }
      } else {
        clearInterval(state.timerInterval);
        state.isTimerRunning = false;
        alert('Time is up! Your examination paper will be automatically submitted.');
        finalSubmitTest();
      }
    }, 1000);
  }

  function updateTimerDisplay() {
    const hours = Math.floor(state.remainingSeconds / 3600);
    const minutes = Math.floor((state.remainingSeconds % 3600) / 60);
    const seconds = state.remainingSeconds % 60;
    
    const formatted = 
      (hours > 0 ? String(hours).padStart(2, '0') + ':' : '') +
      String(minutes).padStart(2, '0') + ':' +
      String(seconds).padStart(2, '0');
      
    dom.timerDisplay.textContent = formatted;
  }

  // --- Subject Pills in Exam Sub-Header ---
  function renderSubjectPills() {
    dom.subjectPillsContainer.innerHTML = '';
    
    // Only show sections that have questions in current paper
    const maxQ = state.questions.length;
    const availableSections = SECTIONS.filter(s => s.name === 'All' || s.start <= maxQ);

    availableSections.forEach(sec => {
      const pill = document.createElement('div');
      pill.className = `sec-pill ${sec.name === state.activeSectionFilter ? 'active' : ''}`;
      pill.textContent = sec.name;
      pill.addEventListener('click', () => {
        state.activeSectionFilter = sec.name;
        document.querySelectorAll('.sec-pill').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        
        // Jump to first question of this section
        if (sec.name !== 'All') {
          const targetIndex = sec.start - 1;
          if (targetIndex < state.questions.length) {
            goToQuestion(targetIndex);
          }
        }
      });
      dom.subjectPillsContainer.appendChild(pill);
    });
  }

  // --- Question Palette Rendering ---
  function renderPaletteGrid() {
    dom.paletteGrid.innerHTML = '';
    
    state.questions.forEach((q, idx) => {
      const qNum = q.questionNumber || (idx + 1);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = getPaletteButtonClass(qNum);
      btn.textContent = qNum;
      btn.setAttribute('data-index', idx);
      btn.title = `Question ${qNum} (${q.subject || 'General'})`;

      btn.addEventListener('click', () => {
        goToQuestion(idx);
      });

      dom.paletteGrid.appendChild(btn);
    });
  }

  function getPaletteButtonClass(qNum) {
    const isCurrent = state.currentIndex === (qNum - 1);
    const hasAnswer = state.answers[qNum] !== undefined;
    const isMarked = state.markedForReview[qNum] === true;
    const isVisited = state.visited[qNum] === true;

    let cls = 'palette-q-btn';
    if (isCurrent) cls += ' current';

    if (isMarked && hasAnswer) {
      cls += ' review-answered';
    } else if (isMarked) {
      cls += ' review';
    } else if (hasAnswer) {
      cls += ' answered';
    } else if (isVisited) {
      cls += ' not-answered';
    } else {
      cls += ' not-visited';
    }

    return cls;
  }

  function updatePaletteGrid() {
    const buttons = dom.paletteGrid.querySelectorAll('.palette-q-btn');
    buttons.forEach((btn, idx) => {
      const qNum = idx + 1;
      btn.className = getPaletteButtonClass(qNum);
    });
  }

  // --- Render Current Question ---
  function renderCurrentQuestion() {
    if (!state.questions || state.questions.length === 0) return;
    
    const q = state.questions[state.currentIndex];
    const qNum = q.questionNumber || (state.currentIndex + 1);
    
    // Mark as visited
    state.visited[qNum] = true;

    // Header info
    dom.qBadge.textContent = `Question ${qNum} of ${state.questions.length}`;
    dom.qSectionTag.textContent = q.subject || 'General Studies';
    dom.qMarksTag.textContent = 'Marks: +1.0, -0.0';

    // Context / Passage
    if (q.context && q.context.trim()) {
      dom.qContextBox.style.display = 'block';
      dom.qContextBox.innerHTML = formatRichText(q.context);
    } else {
      dom.qContextBox.style.display = 'none';
    }

    // Question statement (supports formatting like <u>underlines</u>, math, etc.)
    dom.qStatement.innerHTML = formatRichText(q.question);

    // Image (e.g. Q82 Circuit diagram)
    if (q.imageData || q.image) {
      dom.qImageContainer.style.display = 'inline-block';
      dom.qImageContainer.innerHTML = `<img src="${q.imageData || q.image}" alt="Question Diagram" />`;
    } else {
      dom.qImageContainer.style.display = 'none';
      dom.qImageContainer.innerHTML = '';
    }

    // Options Rendering
    dom.optionsGrid.innerHTML = '';
    const currentAnswer = state.answers[qNum];

    (q.options || []).forEach((optText, optIdx) => {
      const optionNum = optIdx + 1;
      const isSelected = currentAnswer === optionNum;

      const optEl = document.createElement('div');
      optEl.className = `option-item ${isSelected ? 'selected' : ''}`;
      optEl.innerHTML = `
        <div class="option-radio">
          <div class="option-radio-dot"></div>
        </div>
        <div class="option-label-index">(${optionNum})</div>
        <div class="option-text">${escapeHtml(optText)}</div>
      `;

      optEl.addEventListener('click', () => {
        selectOption(optionNum);
      });

      dom.optionsGrid.appendChild(optEl);
    });

    // Control buttons state
    dom.btnPrev.disabled = (state.currentIndex === 0);
    dom.btnNext.disabled = (state.currentIndex === state.questions.length - 1);
    
    if (state.markedForReview[qNum]) {
      dom.btnReview.classList.add('marked');
      dom.btnReview.innerHTML = `
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
        </svg>
        Unmark Review
      `;
    } else {
      dom.btnReview.classList.remove('marked');
      dom.btnReview.innerHTML = `
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
        </svg>
        Mark for Review
      `;
    }

    updatePaletteGrid();
    updateLegendCounts();
  }

  // --- Option Selection (No Right/Wrong Indicator Shown!) ---
  function selectOption(optionNumber) {
    const qNum = state.currentIndex + 1;
    state.answers[qNum] = optionNumber;

    // Update UI highlights
    const optItems = dom.optionsGrid.querySelectorAll('.option-item');
    optItems.forEach((item, idx) => {
      if (idx + 1 === optionNumber) {
        item.classList.add('selected');
      } else {
        item.classList.remove('selected');
      }
    });

    updatePaletteGrid();
    updateLegendCounts();
  }

  function clearOption() {
    const qNum = state.currentIndex + 1;
    delete state.answers[qNum];

    const optItems = dom.optionsGrid.querySelectorAll('.option-item');
    optItems.forEach(item => item.classList.remove('selected'));

    updatePaletteGrid();
    updateLegendCounts();
  }

  function toggleReview() {
    const qNum = state.currentIndex + 1;
    state.markedForReview[qNum] = !state.markedForReview[qNum];
    renderCurrentQuestion();
  }

  function goToQuestion(index) {
    if (index >= 0 && index < state.questions.length) {
      state.currentIndex = index;
      renderCurrentQuestion();
    }
  }

  function prevQuestion() {
    if (state.currentIndex > 0) {
      goToQuestion(state.currentIndex - 1);
    }
  }

  function nextQuestion() {
    if (state.currentIndex < state.questions.length - 1) {
      goToQuestion(state.currentIndex + 1);
    }
  }

  function saveAndNext() {
    if (state.currentIndex < state.questions.length - 1) {
      goToQuestion(state.currentIndex + 1);
    } else {
      // Last question reached
      openSubmitModal();
    }
  }

  // --- Counts Calculation for Legend & Modal ---
  function calculateCounts() {
    let answered = 0;
    let notAnswered = 0;
    let notVisited = 0;
    let review = 0;
    let reviewAnswered = 0;

    const total = state.questions.length;
    for (let i = 1; i <= total; i++) {
      const hasAnswer = (state.answers[i] !== undefined);
      const isMarked = (state.markedForReview[i] === true);
      const isVisited = (state.visited[i] === true);

      if (isMarked && hasAnswer) {
        reviewAnswered++;
      } else if (isMarked) {
        review++;
      } else if (hasAnswer) {
        answered++;
      } else if (isVisited) {
        notAnswered++;
      } else {
        notVisited++;
      }
    }

    return {
      answered,
      notAnswered,
      notVisited,
      review,
      reviewAnswered,
      totalAnswered: answered + reviewAnswered,
      totalUnanswered: notAnswered + notVisited + review
    };
  }

  function updateLegendCounts() {
    const c = calculateCounts();
    dom.cntAnswered.textContent = c.answered;
    dom.cntNotAnswered.textContent = c.notAnswered;
    dom.cntNotVisited.textContent = c.notVisited;
    dom.cntReview.textContent = c.review;
    dom.cntReviewAnswered.textContent = c.reviewAnswered;
  }

  // --- Submit Modal ---
  function openSubmitModal() {
    const c = calculateCounts();
    dom.modalAnswered.textContent = c.totalAnswered;
    dom.modalNotAnswered.textContent = c.totalUnanswered;
    dom.modalReview.textContent = c.review + c.reviewAnswered;

    const hours = Math.floor(state.remainingSeconds / 3600);
    const minutes = Math.floor((state.remainingSeconds % 3600) / 60);
    const seconds = state.remainingSeconds % 60;
    dom.modalTimeRemaining.textContent = 
      (hours > 0 ? `${hours}h ` : '') + `${minutes}m ${seconds}s`;

    dom.submitModal.classList.add('active');
  }

  function closeSubmitModal() {
    dom.submitModal.classList.remove('active');
  }

  // --- Final Exam Submission & Score Calculation ---
  function finalSubmitTest() {
    clearInterval(state.timerInterval);
    state.isTimerRunning = false;
    state.testEndTime = new Date();
    closeSubmitModal();

    // Calculate Scores & Subject Analytics
    let totalCorrect = 0;
    let totalWrong = 0;
    let totalUnattempted = 0;

    const subjectStats = {};

    state.questions.forEach((q, idx) => {
      const qNum = q.questionNumber || (idx + 1);
      const userChoice = state.answers[qNum];
      const correctChoice = Number(q.correctAnswer);
      const subj = q.subject || 'General Studies';

      if (!subjectStats[subj]) {
        subjectStats[subj] = { total: 0, correct: 0, wrong: 0, unattempted: 0 };
      }
      subjectStats[subj].total++;

      if (userChoice === undefined) {
        totalUnattempted++;
        subjectStats[subj].unattempted++;
      } else if (Number(userChoice) === correctChoice) {
        totalCorrect++;
        subjectStats[subj].correct++;
      } else {
        totalWrong++;
        subjectStats[subj].wrong++;
      }
    });

    const totalQuestions = state.questions.length;
    // AP Police Constable standard scheme: +1 per correct, 0 for wrong (no negative marking)
    const marksObtained = totalCorrect * 1;
    const maxMarks = totalQuestions * 1;
    const percentage = ((marksObtained / maxMarks) * 100).toFixed(1);
    
    const timeTakenSeconds = state.totalDurationSeconds - state.remainingSeconds;
    const timeTakenMins = Math.floor(timeTakenSeconds / 60);
    const timeTakenSecs = timeTakenSeconds % 60;
    
    const accuracy = totalQuestions - totalUnattempted > 0 
      ? (((totalCorrect) / (totalQuestions - totalUnattempted)) * 100).toFixed(1) 
      : '0.0';

    // Switch View
    dom.examView.classList.remove('active');
    dom.homeView.classList.remove('active');
    dom.resultsView.classList.add('active');
    dom.timerHeader.style.display = 'none';

    // Populate Results
    dom.resScoreNum.textContent = marksObtained;
    dom.resScorePercent.textContent = `(${percentage}%)`;
    
    // Verdict
    if (marksObtained >= 80) {
      dom.resVerdictTag.textContent = '🌟 Excellent Score! Qualified for Next Stage';
      dom.resVerdictTag.style.background = 'rgba(16, 185, 129, 0.25)';
    } else if (marksObtained >= 60) {
      dom.resVerdictTag.textContent = '👍 Good Effort! Close to Cutoff';
      dom.resVerdictTag.style.background = 'rgba(245, 158, 11, 0.25)';
    } else {
      dom.resVerdictTag.textContent = '📖 Keep Practicing! Review Solutions Below';
      dom.resVerdictTag.style.background = 'rgba(239, 68, 68, 0.25)';
    }

    dom.resCorrectCnt.textContent = totalCorrect;
    dom.resWrongCnt.textContent = totalWrong;
    dom.resUnattemptedCnt.textContent = totalUnattempted;
    dom.resAccuracy.textContent = `${accuracy}%`;
    dom.resTimeTaken.textContent = `${timeTakenMins}m ${timeTakenSecs}s`;

    // Render Subject Breakdown
    renderSubjectPerformance(subjectStats);

    // Render Solutions Review
    renderSolutionsReview('all');

    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // --- Subject Performance Section ---
  function renderSubjectPerformance(stats) {
    dom.subjectPerfGrid.innerHTML = '';
    
    Object.keys(stats).forEach(subj => {
      const s = stats[subj];
      const pct = ((s.correct / s.total) * 100).toFixed(0);

      const card = document.createElement('div');
      card.className = 'subj-perf-card';
      card.innerHTML = `
        <div class="subj-name">
          <span>${subj}</span>
          <span>${s.correct}/${s.total}</span>
        </div>
        <div class="subj-progress-bg">
          <div class="subj-progress-fill" style="width: ${pct}%;"></div>
        </div>
        <div class="subj-stat-sub">
          <span>Accuracy: ${pct}%</span>
          <span>Wrong: ${s.wrong} | Skipped: ${s.unattempted}</span>
        </div>
      `;
      dom.subjectPerfGrid.appendChild(card);
    });
  }

  // --- Solutions & Review Mode ---
  function renderSolutionsReview(filter) {
    state.solutionsFilter = filter;
    dom.solutionsList.innerHTML = '';

    // Filter Buttons state
    const btns = dom.solutionsFiltersBar.querySelectorAll('.sol-filter-btn');
    btns.forEach(btn => {
      if (btn.getAttribute('data-filter') === filter) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    state.questions.forEach((q, idx) => {
      const qNum = q.questionNumber || (idx + 1);
      const userChoice = state.answers[qNum];
      const correctChoice = Number(q.correctAnswer);
      const isMarked = state.markedForReview[qNum] === true;

      const isUnattempted = (userChoice === undefined);
      const isCorrect = !isUnattempted && (Number(userChoice) === correctChoice);
      const isWrong = !isUnattempted && !isCorrect;

      // Filter check
      if (filter === 'correct' && !isCorrect) return;
      if (filter === 'wrong' && !isWrong) return;
      if (filter === 'unattempted' && !isUnattempted) return;
      if (filter === 'review' && !isMarked) return;

      const solCard = document.createElement('div');
      solCard.className = 'sol-item-card';

      let statusBadgeHtml = '';
      if (isCorrect) {
        statusBadgeHtml = `<span class="sol-status-badge correct">✓ Correct (+1)</span>`;
      } else if (isWrong) {
        statusBadgeHtml = `<span class="sol-status-badge incorrect">✗ Incorrect (0)</span>`;
      } else {
        statusBadgeHtml = `<span class="sol-status-badge unattempted">○ Unattempted (0)</span>`;
      }

      let optionsHtml = '';
      (q.options || []).forEach((opt, oIdx) => {
        const optNum = oIdx + 1;
        const isOfficialCorrect = (optNum === correctChoice);
        const isUserSelected = (userChoice === optNum);

        let rowClass = 'sol-option-row';
        let badgeIcon = `(${optNum})`;

        if (isOfficialCorrect) {
          rowClass += ' is-correct';
          badgeIcon = `✓ (${optNum})`;
        } else if (isUserSelected && !isOfficialCorrect) {
          rowClass += ' is-user-wrong';
          badgeIcon = `✗ (${optNum})`;
        }

        optionsHtml += `
          <div class="${rowClass}">
            <div style="font-weight: 700; width: 36px;">${badgeIcon}</div>
            <div style="flex: 1;">${escapeHtml(opt)}</div>
            ${isUserSelected ? '<span style="font-size:0.75rem; font-weight:700; padding:2px 8px; border-radius:4px; background:var(--bg-active);">Your Choice</span>' : ''}
            ${isOfficialCorrect ? '<span style="font-size:0.75rem; font-weight:700; padding:2px 8px; border-radius:4px; background:#10b981; color:white;">Official Key</span>' : ''}
          </div>
        `;
      });

      solCard.innerHTML = `
        <div class="sol-header">
          <div style="display: flex; align-items: center; gap: 0.75rem;">
            <span style="font-weight: 800; font-size: 1.1rem; color: var(--primary);">Question ${qNum}</span>
            <span class="q-section-tag">${q.subject || 'General'}</span>
            ${isMarked ? '<span style="font-size:0.75rem; font-weight:700; color:var(--status-review);">[Marked for Review]</span>' : ''}
          </div>
          <div>${statusBadgeHtml}</div>
        </div>
        ${q.context ? `<div class="q-context-box" style="margin-bottom: 1rem;">${formatRichText(q.context)}</div>` : ''}
        <div class="q-statement" style="font-size: 1.05rem;">${formatRichText(q.question)}</div>
        ${q.imageData || q.image ? `<div class="q-image-container"><img src="${q.imageData || q.image}" alt="Diagram" /></div>` : ''}
        <div style="margin-top: 1.25rem;">${optionsHtml}</div>
      `;

      dom.solutionsList.appendChild(solCard);
    });
  }

  // --- Event Bindings ---
  function bindEvents() {
    // Theme toggle
    dom.themeToggleBtn.addEventListener('click', toggleTheme);

    // State Cards
    dom.cardAP.addEventListener('click', () => renderStateSelection('AP'));
    dom.cardTS.addEventListener('click', () => renderStateSelection('TS'));

    // Start Exam buttons
    const btnStartAPFull = document.getElementById('btn-start-ap-full');
    if (btnStartAPFull) {
      btnStartAPFull.addEventListener('click', () => startExam('AP_2023_SET_A', 180));
    }

    const btnStartAPPractice = document.getElementById('btn-start-ap-practice');
    if (btnStartAPPractice) {
      btnStartAPPractice.addEventListener('click', () => startExam('AP_2023_SET_A', 60));
    }

    const btnStartTSPreview = document.getElementById('btn-start-ts-preview');
    if (btnStartTSPreview) {
      btnStartTSPreview.addEventListener('click', () => startExam('TS_2022_PREVIEW', 30));
    }

    // Exam Nav Buttons
    dom.btnPrev.addEventListener('click', prevQuestion);
    dom.btnNext.addEventListener('click', nextQuestion);
    dom.btnClear.addEventListener('click', clearOption);
    dom.btnReview.addEventListener('click', toggleReview);
    dom.btnSaveNext.addEventListener('click', saveAndNext);

    // Submit Modal Triggers
    dom.btnSubmitExam.addEventListener('click', openSubmitModal);
    dom.btnModalReturn.addEventListener('click', closeSubmitModal);
    dom.btnModalConfirm.addEventListener('click', finalSubmitTest);

    // Keyboard Shortcuts
    document.addEventListener('keydown', (e) => {
      // Only active during exam
      if (!dom.examView.classList.contains('active')) return;
      if (dom.submitModal.classList.contains('active')) return;

      if (e.key === 'ArrowRight' || e.key === 'n' || e.key === 'N') {
        nextQuestion();
      } else if (e.key === 'ArrowLeft' || e.key === 'p' || e.key === 'P') {
        prevQuestion();
      } else if (e.key === '1') {
        selectOption(1);
      } else if (e.key === '2') {
        selectOption(2);
      } else if (e.key === '3') {
        selectOption(3);
      } else if (e.key === '4') {
        selectOption(4);
      } else if (e.key === 'm' || e.key === 'M') {
        toggleReview();
      } else if (e.key === 'c' || e.key === 'C') {
        clearOption();
      }
    });

    // Solutions Filter buttons
    const filterBtns = dom.solutionsFiltersBar.querySelectorAll('.sol-filter-btn');
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const f = btn.getAttribute('data-filter');
        renderSolutionsReview(f);
      });
    });

    // Retake and Home
    dom.btnRetake.addEventListener('click', () => {
      startExam(state.currentPaperId, 180);
    });

    dom.btnBackHome.addEventListener('click', returnToHome);
    dom.brandHomeLink.addEventListener('click', returnToHome);

    // Print
    dom.btnPrintScorecard.addEventListener('click', () => {
      window.print();
    });
  }

  function returnToHome() {
    clearInterval(state.timerInterval);
    state.isTimerRunning = false;
    dom.examView.classList.remove('active');
    dom.resultsView.classList.remove('active');
    dom.homeView.classList.add('active');
    dom.timerHeader.style.display = 'none';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Helper
  function escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function formatRichText(str) {
    if (!str) return '';
    // Preserve allowed HTML tags like <u>, </u>, <b>, </b>, <i>, </i>, <sup>, </sup>, <sub>, </sub>, <span>, </span>
    // Replace newlines with <br> for clean formatting
    return String(str).replace(/\n/g, '<br>');
  }

  // Run init when DOM is loaded
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();

