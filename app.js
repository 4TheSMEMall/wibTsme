// WIBG 2026 - Main Application Logic

document.addEventListener('DOMContentLoaded', () => {
  // Navigation & Scroll Event
  const header = document.getElementById('main-header');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });

  // --- RESPONSIVE HAMBURGER MENU ---
  const hamburgerBtn = document.getElementById('hamburger-btn');
  const navDrawer = document.getElementById('nav-drawer');
  const navOverlay = document.getElementById('nav-overlay');

  const toggleMobileMenu = () => {
    const isOpen = navDrawer.classList.toggle('open');
    hamburgerBtn.classList.toggle('active');
    hamburgerBtn.setAttribute('aria-expanded', isOpen);
    navOverlay.classList.toggle('active');
    document.body.classList.toggle('menu-open');
  };

  const closeMobileMenu = () => {
    navDrawer.classList.remove('open');
    hamburgerBtn.classList.remove('active');
    hamburgerBtn.setAttribute('aria-expanded', 'false');
    navOverlay.classList.remove('active');
    document.body.classList.remove('menu-open');
  };

  hamburgerBtn.addEventListener('click', toggleMobileMenu);
  navOverlay.addEventListener('click', closeMobileMenu);

  // Mobile Dropdown Toggle
  const navDropdowns = document.querySelectorAll('.nav-dropdown');
  navDropdowns.forEach(dropdown => {
    const link = dropdown.querySelector('.nav-link');
    link.addEventListener('click', (e) => {
      if (window.innerWidth <= 1024) {
        e.preventDefault();
        dropdown.classList.toggle('active');
      }
    });
  });

  // Close menu when a standard nav link or dropdown item is clicked
  const menuLinks = document.querySelectorAll('.nav-drawer .nav-link:not(.nav-dropdown > .nav-link), .nav-dropdown-item');
  menuLinks.forEach(link => {
    link.addEventListener('click', closeMobileMenu);
  });

  // Close menu when action buttons are clicked
  document.querySelectorAll('.nav-drawer .nav-actions .btn').forEach(btn => {
    btn.addEventListener('click', closeMobileMenu);
  });

  // Close menu on window resize back to desktop
  window.addEventListener('resize', () => {
    if (window.innerWidth > 1024) {
      closeMobileMenu();
    }
  });

  // --- VIEW ROUTING (LANDING PAGE vs APPLICATION PORTAL) ---
  const landingView = document.getElementById('landing-view');
  const portalView = document.getElementById('portal-view');
  
  // Navigation Action Buttons
  const btnNavApply = document.getElementById('btn-nav-apply');
  const btnHeroApply = document.getElementById('btn-hero-apply');
  const btnEligibilityAction = document.getElementById('btn-eligibility-action');
  const btnFooterApply = document.getElementById('footer-lnk-apply');
  const btnBackLanding = document.getElementById('btn-back-landing');
  const btnSuccessClose = document.getElementById('btn-success-close');

  const showPortal = (passedBhcCode = null) => {
    landingView.style.display = 'none';
    portalView.style.display = 'block';
    window.scrollTo({ top: 0, behavior: 'smooth' });
    
    // Reset to T&C stage on opening portal
    document.getElementById('tc-section-container').style.display = 'block';
    document.getElementById('bhc-verification-container').style.display = 'none';
    document.getElementById('app-form-card-container').style.display = 'none';
    document.getElementById('app-success-container').style.display = 'none';
    
    // If user paid BHC, autofill and auto-check T&C BHC
    if (passedBhcCode) {
      document.getElementById('app-bhc-ref').value = passedBhcCode;
      document.getElementById('chk-tc-bhc').checked = true;
      checkTcStatus();
    }
  };

  const showLanding = () => {
    portalView.style.display = 'none';
    landingView.style.display = 'block';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  btnNavApply.addEventListener('click', () => showPortal());
  btnHeroApply.addEventListener('click', () => showPortal());
  btnEligibilityAction.addEventListener('click', () => showPortal());
  btnFooterApply.addEventListener('click', (e) => {
    e.preventDefault();
    showPortal();
  });
  btnBackLanding.addEventListener('click', showLanding);
  btnSuccessClose.addEventListener('click', () => {
    showLanding();
    // Reset entire application form
    document.getElementById('wibg-pitch-form').reset();
    resetUploadedFiles();
  });

  // --- FAQ ACCORDION LOGIC ---
  const faqQuestions = document.querySelectorAll('.faq-question');
  faqQuestions.forEach(question => {
    question.addEventListener('click', () => {
      const faqItem = question.parentElement;
      const isActive = faqItem.classList.contains('active');
      
      // Close other FAQs
      document.querySelectorAll('.faq-item').forEach(item => {
        item.classList.remove('active');
        item.querySelector('.faq-answer').style.maxHeight = null;
      });

      if (!isActive) {
        faqItem.classList.add('active');
        const answer = faqItem.querySelector('.faq-answer');
        answer.style.maxHeight = answer.scrollHeight + 'px';
      }
    });
  });

  // --- WEBINAR TAB SELECTOR ---
  window.switchWebinarTab = (pillarId) => {
    document.querySelectorAll('.tab-content').forEach(content => {
      content.classList.remove('active');
    });
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.classList.remove('active');
    });

    document.getElementById(pillarId).classList.add('active');
    if (pillarId === 'pillar1') {
      document.getElementById('tab-pillar1-btn').classList.add('active');
    } else {
      document.getElementById('tab-pillar2-btn').classList.add('active');
    }
  };

  // --- ELIGIBILITY CHECKER ---
  const eligibilityItems = document.querySelectorAll('.eligibility-item');
  const checkedItems = new Set();

  eligibilityItems.forEach(item => {
    item.addEventListener('click', () => {
      const id = item.dataset.id;
      item.classList.toggle('checked');
      
      if (item.classList.contains('checked')) {
        checkedItems.add(id);
      } else {
        checkedItems.delete(id);
      }
      
      updateEligibilityResult();
    });
  });

  const updateEligibilityResult = () => {
    const icon = document.getElementById('eligibility-status-icon');
    const title = document.getElementById('eligibility-result-title');
    const desc = document.getElementById('eligibility-result-desc');
    
    if (checkedItems.size === 5) {
      icon.className = 'eligibility-status-icon success';
      icon.innerHTML = '✓';
      title.innerHTML = 'Eligible to Apply';
      title.style.color = 'var(--accent-red)';
      desc.innerHTML = 'You satisfy all criteria for WIBG 2026. Click below to enter the portal and register your pitch.';
      btnEligibilityAction.disabled = false;
    } else {
      icon.className = 'eligibility-status-icon';
      icon.innerHTML = '?';
      title.innerHTML = 'Check Your Eligibility';
      title.style.color = 'var(--primary-navy)';
      desc.innerHTML = `Please select all 5 criteria to verify your application status. (${checkedItems.size}/5 checked)`;
      btnEligibilityAction.disabled = true;
    }
  };

  // --- TICKET MODAL OVERLAYS ---
  const ticketModal = document.getElementById('ticket-modal');
  const btnTicketClose = document.getElementById('btn-ticket-close');
  const btnTicketDone = document.getElementById('btn-ticket-done');

  // --- ATTENDEE REGISTRATION FORM ---
  const attendeeForm = document.getElementById('attendee-form');
  const btnNavAttend = document.getElementById('btn-nav-attend');
  const btnHeroRegister = document.getElementById('btn-hero-register');

  const scrollToAttendForm = () => {
    const registerSection = document.getElementById('register');
    registerSection.scrollIntoView({ behavior: 'smooth' });
  };

  btnNavAttend.addEventListener('click', scrollToAttendForm);
  btnHeroRegister.addEventListener('click', scrollToAttendForm);

  attendeeForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    // Extract info for ticket
    const name = document.getElementById('att-name').value;
    const randCode = Math.floor(1000 + Math.random() * 9000);
    
    document.getElementById('tkt-name').innerHTML = name;
    document.getElementById('tkt-barcode').innerHTML = `#WIBG-T-${randCode}`;
    
    ticketModal.classList.add('active');
    attendeeForm.reset();
  });

  btnTicketClose.addEventListener('click', () => ticketModal.classList.remove('active'));
  btnTicketDone.addEventListener('click', () => ticketModal.classList.remove('active'));

  // --- TERMS & CONDITIONS CHECKLIST ---
  const chkTcInputs = [
    document.getElementById('chk-tc-gender'),
    document.getElementById('chk-tc-bhc'),
    document.getElementById('chk-tc-webinar'),
    document.getElementById('chk-tc-agree')
  ];
  const btnTcAccept = document.getElementById('btn-tc-accept');

  const checkTcStatus = () => {
    const allChecked = chkTcInputs.every(input => input.checked);
    btnTcAccept.disabled = !allChecked;
  };

  chkTcInputs.forEach(input => {
    input.addEventListener('change', checkTcStatus);
  });

  btnTcAccept.addEventListener('click', () => {
    document.getElementById('tc-section-container').style.display = 'none';
    document.getElementById('bhc-verification-container').style.display = 'block';
  });

  // --- BHC VERIFICATION LOGIC ---
  const verifyBhcRef = document.getElementById('verify-bhc-ref');
  const btnVerifyBhc = document.getElementById('btn-verify-bhc');

  verifyBhcRef.addEventListener('input', () => {
    // Basic validation: user must enter at least 5 characters
    btnVerifyBhc.disabled = verifyBhcRef.value.trim().length < 5;
  });

  btnVerifyBhc.addEventListener('click', () => {
    // Auto-fill the BHC ref in the application form (Step 4)
    document.getElementById('app-bhc-ref').value = verifyBhcRef.value.trim();
    
    // Transition to the main application form
    document.getElementById('bhc-verification-container').style.display = 'none';
    document.getElementById('app-form-card-container').style.display = 'block';
  });

  // --- MULTI-STEP APPLICATION FORM ---
  let currentFormStep = 1;
  const totalFormSteps = 4;
  const wibgForm = document.getElementById('wibg-pitch-form');
  const btnFormPrev = document.getElementById('btn-form-prev');
  const btnFormNext = document.getElementById('btn-form-next');
  const btnFormSubmit = document.getElementById('btn-form-submit');

  const updateFormStepUI = () => {
    // Indicators class states
    document.querySelectorAll('.form-step-indicator').forEach(ind => {
      const step = parseInt(ind.dataset.targetStep);
      ind.className = 'form-step-indicator';
      if (step === currentFormStep) {
        ind.classList.add('active');
      } else if (step < currentFormStep) {
        ind.classList.add('completed');
      }
    });

    // Step cards visibility
    document.querySelectorAll('.app-form-step').forEach(step => {
      step.classList.remove('active');
      if (parseInt(step.dataset.step) === currentFormStep) {
        step.classList.add('active');
      }
    });

    // Navigation buttons
    btnFormPrev.style.display = currentFormStep === 1 ? 'none' : 'block';
    
    if (currentFormStep === totalFormSteps) {
      btnFormNext.style.display = 'none';
      btnFormSubmit.style.display = 'block';
    } else {
      btnFormNext.style.display = 'block';
      btnFormSubmit.style.display = 'none';
    }

    // Scroll to top of form card
    document.getElementById('app-form-card-container').scrollIntoView({ behavior: 'smooth' });
  };

  // Click on indicators directly to skip back
  document.querySelectorAll('.form-step-indicator').forEach(ind => {
    ind.addEventListener('click', () => {
      const step = parseInt(ind.dataset.targetStep);
      if (step < currentFormStep) {
        currentFormStep = step;
        updateFormStepUI();
      }
    });
  });

  // Validation functions
  const getWordCount = (text) => {
    return text.trim() === '' ? 0 : text.trim().split(/\s+/).length;
  };

  const validateField = (field, errorMsg) => {
    if (!field.value.trim()) {
      alert(errorMsg);
      field.focus();
      return false;
    }
    return true;
  };

  const validateStep = (step) => {
    if (step === 1) {
      const founderName = document.getElementById('app-founder-name');
      const founderEmail = document.getElementById('app-founder-email');
      const founderPhone = document.getElementById('app-founder-phone');
      const bizName = document.getElementById('app-biz-name');
      const cacStatus = document.getElementById('app-cac-status');
      
      if (!validateField(founderName, 'Please enter the founder name.')) return false;
      if (!validateField(founderEmail, 'Please enter the email address.')) return false;
      if (!validateField(founderPhone, 'Please enter the phone number.')) return false;
      if (!validateField(bizName, 'Please enter your business name.')) return false;
      if (!validateField(cacStatus, 'Please select your CAC registration status.')) return false;
      
      return true;
    }
    
    if (step === 2) {
      const problem = document.getElementById('app-problem');
      const solution = document.getElementById('app-solution');
      const market = document.getElementById('app-market');

      const wcP = getWordCount(problem.value);
      const wcS = getWordCount(solution.value);
      const wcM = getWordCount(market.value);

      if (wcP < 30 || wcP > 80) {
        alert(`Problem statement word count must be between 30 and 80 words. (Currently: ${wcP} words)`);
        problem.focus();
        return false;
      }
      if (wcS < 30 || wcS > 80) {
        alert(`Solution statement word count must be between 30 and 80 words. (Currently: ${wcS} words)`);
        solution.focus();
        return false;
      }
      if (wcM < 30 || wcM > 80) {
        alert(`Market statement word count must be between 30 and 80 words. (Currently: ${wcM} words)`);
        market.focus();
        return false;
      }
      
      return true;
    }

    if (step === 3) {
      const traction = document.getElementById('app-traction');
      const revenue = document.getElementById('app-revenue-3m');
      const projection = document.getElementById('app-proj-12m');
      const bhcRef = document.getElementById('app-bhc-ref');
      const stage = document.getElementById('app-biz-stage');

      const wcT = getWordCount(traction.value);

      if (wcT < 30 || wcT > 80) {
        alert(`Traction statement word count must be between 30 and 80 words. (Currently: ${wcT} words)`);
        traction.focus();
        return false;
      }
      if (!validateField(revenue, 'Please enter your revenue for the last 3 months.')) return false;
      if (!validateField(projection, 'Please project your revenue for the next 12 months.')) return false;
      if (!validateField(bhcRef, 'Please enter a valid BHC Reference code (e.g. BHC-2026-1234).')) return false;
      if (!validateField(stage, 'Please select your current business stage.')) return false;

      // Validate BHC Format: BHC-2026-\d{4}
      const refRegex = /^BHC-2026-\d{4}$/;
      if (!refRegex.test(bhcRef.value.trim())) {
        alert('Invalid BHC reference format. It must follow: BHC-2026-XXXX (e.g., BHC-2026-1024).');
        bhcRef.focus();
        return false;
      }

      return true;
    }

    if (step === 4) {
      const fileVideo = document.getElementById('app-file-video');

      if (!fileVideo.files[0]) {
        alert('Please upload your 2-minute Video Pitch.');
        return false;
      }

      return true;
    }

    return true;
  };

  btnFormNext.addEventListener('click', () => {
    if (validateStep(currentFormStep)) {
      currentFormStep++;
      updateFormStepUI();
    }
  });

  btnFormPrev.addEventListener('click', () => {
    if (currentFormStep > 1) {
      currentFormStep--;
      updateFormStepUI();
    }
  });

  // Word count listeners
  const bindWordCounter = (textareaId, counterId) => {
    const el = document.getElementById(textareaId);
    const counter = document.getElementById(counterId);
    el.addEventListener('input', () => {
      const count = getWordCount(el.value);
      counter.innerHTML = `${count} / 80 words`;
      if (count < 30 || count > 80) {
        counter.style.color = '#DC2626';
      } else {
        counter.style.color = 'var(--accent-red)';
      }
    });
  };

  bindWordCounter('app-problem', 'wc-problem');
  bindWordCounter('app-solution', 'wc-solution');
  bindWordCounter('app-market', 'wc-market');
  bindWordCounter('app-traction', 'wc-traction');

  // --- FILE UPLOADS LOGIC ---
  const handleUploadBehavior = (wrapperId, inputId, previewId, nameId, removeId, targetPattern) => {
    const wrapper = document.getElementById(wrapperId);
    const input = document.getElementById(inputId);
    const preview = document.getElementById(previewId);
    const nameEl = document.getElementById(nameId);
    const removeBtn = document.getElementById(removeId);

    wrapper.addEventListener('dragover', (e) => {
      e.preventDefault();
      wrapper.style.borderColor = 'var(--accent-red)';
      wrapper.style.backgroundColor = 'rgba(212, 32, 56, 0.02)';
    });

    wrapper.addEventListener('dragleave', () => {
      wrapper.style.borderColor = 'var(--border-color)';
      wrapper.style.backgroundColor = 'var(--bg-light)';
    });

    wrapper.addEventListener('drop', (e) => {
      e.preventDefault();
      wrapper.style.borderColor = 'var(--border-color)';
      wrapper.style.backgroundColor = 'var(--bg-light)';
      
      const file = e.dataTransfer.files[0];
      if (file) {
        input.files = e.dataTransfer.files;
        handleFileChange(file);
      }
    });

    input.addEventListener('change', () => {
      const file = input.files[0];
      if (file) handleFileChange(file);
    });

    const handleFileChange = (file) => {
      // Validate file extension
      const ext = file.name.split('.').pop().toLowerCase();
      const allowed = input.accept.split(',').map(x => x.replace('.', '').trim());
      
      if (!allowed.includes(ext)) {
        alert(`Invalid file format. Allowed extensions are: ${allowed.join(', ')}`);
        input.value = '';
        return;
      }

      // Check size (20MB for video)
      const maxSize = 20 * 1024 * 1024;
      if (file.size > maxSize) {
        alert('File size exceeds limit. Maximum allowed size is 20MB.');
        input.value = '';
        return;
      }

      nameEl.innerHTML = file.name;
      preview.classList.add('active');
      wrapper.style.display = 'none';
    };

    removeBtn.addEventListener('click', () => {
      input.value = '';
      preview.classList.remove('active');
      wrapper.style.display = 'block';
    });
  };

  handleUploadBehavior('upload-wrapper-video', 'app-file-video', 'preview-video', 'preview-name-video', 'btn-remove-video', 'video');

  const resetUploadedFiles = () => {
    document.getElementById('app-file-video').value = '';
    document.getElementById('preview-video').classList.remove('active');
    document.getElementById('upload-wrapper-video').style.display = 'block';
  };

  // --- SUBMIT APPLICATION FORM ---
  wibgForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    if (!validateStep(4)) return;

    // Simulate database saving
    const founderName = document.getElementById('app-founder-name').value;
    const bizName = document.getElementById('app-biz-name').value;
    const bhcRef = document.getElementById('app-bhc-ref').value;
    const cacStatus = document.getElementById('app-cac-status').options[document.getElementById('app-cac-status').selectedIndex].text;
    const summaryFile = document.getElementById('app-file-video').files[0].name;
    const randReceiptNum = Math.floor(1000 + Math.random() * 9000);

    // Populate receipt UI
    document.getElementById('rec-founder').innerHTML = founderName;
    document.getElementById('rec-biz').innerHTML = bizName;
    document.getElementById('rec-bhc').innerHTML = bhcRef;
    document.getElementById('rec-cac').innerHTML = cacStatus;
    document.getElementById('rec-filename').innerHTML = summaryFile;
    document.getElementById('rec-number').innerHTML = `#WIBG-2026-${randReceiptNum}`;

    // Show success view
    document.getElementById('app-form-card-container').style.display = 'none';
    document.getElementById('app-success-container').style.display = 'block';
    
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

});
