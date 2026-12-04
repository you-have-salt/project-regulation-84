const audioConfig = {
  click: './sounds/click.mp3',
  keypress: './sounds/keypress.mp3',
  success: './sounds/success.mp3',
  error: './sounds/error.mp3'
};
const audioVolumeConfig = {
  click: 0.3,
  keypress: 0.1,
  success: 0.8,
  error: 0.2,
  bgm: 0.2
};
const sceneAssets = {
  phase1: {
    bgm: './sounds/bgm.mp3',
    bootInitial: './images/logo1.PNG',
    bootCompleted: './images/logo2.PNG',
    headerTitle: 'ARG // Project Regulation 84',
    pageTitle: 'Project Regulation 84',
    favicon: './images/favicon1.PNG'
  },
  phase2: {
    bgm: './sounds/bgm2.mp3',
    bootInitial: './images/logo3.PNG',
    bootCompleted: './images/logo4.PNG',
    headerTitle: 'ARG // Hell Mart',
    pageTitle: 'Hell Mart',
    favicon: './images/favicon2.PNG'
  }
};

let isMuted = localStorage.getItem('arg_terminal_muted') === 'true';
let isPhaseTwoUnlocked = localStorage.getItem('arg_phase_two_unlocked') === 'true';
let bgmStarted = false;
let isSwitchingBgm = false;
const activeAudioPool = {};

function getActiveSceneAssets() {
  return isPhaseTwoUnlocked ? sceneAssets.phase2 : sceneAssets.phase1;
}

function applySceneTheme() {
  const activeAssets = getActiveSceneAssets();

  if (isPhaseTwoUnlocked) {
    document.body.classList.add('phase-two');
  } else {
    document.body.classList.remove('phase-two');
  }

  const systemTitleEl = document.querySelector('.system-title');
  if (systemTitleEl) {
    systemTitleEl.textContent = activeAssets.headerTitle;
  }

  document.title = activeAssets.pageTitle;

  const faviconEl = document.getElementById('favicon');
  if (faviconEl && activeAssets.favicon) {
    faviconEl.href = activeAssets.favicon;
  }
}

function switchBackgroundMusic(newSrc) {
  const bgm = document.getElementById('bgmAudio');
  if (!bgm || !newSrc || isSwitchingBgm) return;

  const currentSrc = bgm.getAttribute('src') || '';
  if (currentSrc === newSrc) {
    if (!isMuted && bgmStarted && bgm.paused) {
      bgm.play().catch(() => {});
    }
    return;
  }

  isSwitchingBgm = true;
  const wasPlaying = !bgm.paused;

  try {
    bgm.pause();
    bgm.setAttribute('src', newSrc);
    bgm.load();
    bgm.volume = audioVolumeConfig.bgm || 0.2;

    setTimeout(() => {
      if (!isMuted && (wasPlaying || bgmStarted)) {
        bgm.play().then(() => {
          bgmStarted = true;
        }).catch(() => {});
      }
      isSwitchingBgm = false;
    }, 120);
  } catch (err) {
    isSwitchingBgm = false;
  }
}

function triggerPhaseTwoEnvironment() {
  if (isPhaseTwoUnlocked) return;
  isPhaseTwoUnlocked = true;
  localStorage.setItem('arg_phase_two_unlocked', 'true');
  applySceneTheme();
  switchBackgroundMusic(sceneAssets.phase2.bgm);
  appendConsoleLog('[SYSTEM OVERRIDE] 偵測到第五層密鑰解鎖：場景環境與音訊核心已變更。', 'success');
}

function playSound(type) {
  if (isMuted || !audioConfig[type]) return;

  try {
    if (activeAudioPool[type]) {
      activeAudioPool[type].currentTime = 0;
      activeAudioPool[type].play().catch(() => {});
      return;
    }
    const audio = new Audio(audioConfig[type]);
    audio.volume = audioVolumeConfig[type] !== undefined ? audioVolumeConfig[type] : 0.1;
    activeAudioPool[type] = audio;
    audio.play().catch(() => {});
    audio.onended = () => {
      delete activeAudioPool[type];
    };
  } catch (err) {
  }
}

function initBGM() {
  const bgm = document.getElementById('bgmAudio');
  if (!bgm) return;
  bgm.setAttribute('src', getActiveSceneAssets().bgm);
  bgm.volume = audioVolumeConfig.bgm || 0.2;
  const playBGM = () => {
    if (!isMuted && bgm.paused) {
      bgm.play().then(() => {
        bgmStarted = true;
      }).catch(() => {});
    }
  };
  playBGM();

  const handleFirstInteraction = () => {
    if (!bgmStarted && !isMuted) {
      playBGM();
    }
    if (bgmStarted) {
      removeInteractionListeners();
    }
  };
  const removeInteractionListeners = () => {
    document.removeEventListener('click', handleFirstInteraction);
    document.removeEventListener('touchstart', handleFirstInteraction);
    document.removeEventListener('mousemove', handleFirstInteraction);
    document.removeEventListener('scroll', handleFirstInteraction);
    document.removeEventListener('keydown', handleFirstInteraction);
  };
  document.addEventListener('click', handleFirstInteraction, { passive: true });
  document.addEventListener('touchstart', handleFirstInteraction, { passive: true });
  document.addEventListener('mousemove', handleFirstInteraction, { passive: true });
  document.addEventListener('scroll', handleFirstInteraction, { passive: true });
  document.addEventListener('keydown', handleFirstInteraction, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (!bgm.paused) {
        bgm.pause();
      }
    } else {
      if (!isMuted && bgmStarted) {
        bgm.play().catch(() => {});
      }
    }
  });
}

function toggleAudio() {
  isMuted = !isMuted;
  localStorage.setItem('arg_terminal_muted', isMuted);
  const bgm = document.getElementById('bgmAudio');
  if (bgm) {
    if (isMuted) {
      bgm.pause();
    } else {
      bgm.play().catch(() => {});
    }
  }
  updateAudioButtonUI();
}

function updateAudioButtonUI() {
  const btn = document.getElementById('audio-toggle-btn');
  if (!btn) return;
  if (isMuted) {
    btn.textContent = 'AUDIO';
    btn.classList.add('muted');
  } else {
    btn.textContent = 'AUDIO';
    btn.classList.remove('muted');
  }
}

const levelDatabase = [
  {
    level: 1,
    title: "黑暗中閃爍的綠光",
    summary: "一台需要授權的電腦，解開終端金鑰以獲取初步權限",
    clueText: "觀察社群貼文中發布的神秘畫面\n提示：便利貼的英文和上面的黑線是否與畫面有關聯?\n嘗試著由左到右串聯起來吧",
    passcodes: ["unlock 81230", "81230"],
    isReleased: true,
    reward: {
      title: "報告：機密檔案已開啟",
      text: "【系統警告】授權成功\n你發現了一張看似員工手冊條規說明的圖片\n其中畫面上重要的內容被塗黑了",
      imageUrl: "./images/level1.png",
      audioUrl: "",
      videoUrl: ""
    }
  },
  {
    level: 2,
    title: "非日常籌備",
    summary: "一張貼在牆上的營運表",
    clueText: "觀察社群貼文中發布的圖片\n提示：部分數字被圈起來是有什麼目的嗎?\n為什麼有幾串數字的顏色不一樣?",
    passcodes: ["unlock 63015", "63015"],
    isReleased: false,
    reward: {
      title: "報告：機密檔案已開啟",
      text: "【系統警告】授權成功\n一張被撕掉的告示表\n除了內容被塗黑外好像在哪看過它?",
      imageUrl: "./images/level2.PNG",
      audioUrl: "",
      videoUrl: ""
    }
  },
  {
    level: 3,
    title: "除舊換新",
    summary: "防火牆阻擋了去路",
    clueText: "請靜待社群發布線索",
    passcodes: ["unlock 003", "003"],
    isReleased: false,
    reward: {
      title: "報告：機密檔案已開啟",
      text: "【系統通知】一張手寫筆記的照片\n據說只找到作者第一天的紀錄",
      imageUrl: "",
      audioUrl: "",
      videoUrl: ""
    }
  },
  {
    level: 4,
    title: "可行性",
    summary: "最後的防火牆阻擋了去路，拼湊所有舊線索解開總機密。",
    clueText: "【機密線索 #03】\n將所有過關獲得的關鍵字組合成最終金鑰。",
    passcodes: ["unlock 004", "004"],
    isReleased: false,
    reward: {
      title: "第三階段：通關機密檔案",
      text: "【恭喜通關】你已完成全數關卡，解開最終迷局！",
      imageUrl: "",
      audioUrl: "",
      videoUrl: ""
    }
  },
  {
    level: 5,
    title: "新時代的開端",
    summary: "突破第五層鎖定，觸發系統核心重構。",
    clueText: "【機密線索 #05】\n輸入最終指令，重寫終端環境。",
    passcodes: ["unlock 005", "005"],
    isReleased: false,
    reward: {
      title: "第五線索：核心重構已啟動",
      text: "【警告】終端環境已切換至新狀態，請技術人員確認",
      imageUrl: "",
      audioUrl: "",
      videoUrl: ""
    }
  },
  {
    level: 6,
    title: "第五階段：深層貨架",
    summary: "進入變更後的賣場深處，尋找隱藏記錄。",
    clueText: "【機密線索 #06】\n請填入第六關提示與密鑰。",
    passcodes: ["unlock 006", "006"],
    isReleased: false,
    reward: {
      title: "第六線索：深層檔案已開啟",
      text: "【系統紀錄】已取得第六層資料。",
      imageUrl: "",
      audioUrl: "",
      videoUrl: ""
    }
  },
  {
    level: 7,
    title: "第六階段：最終結算",
    summary: "面對最終稽核，完成最後授權。",
    clueText: "【機密線索 #07】\n請填入第七關提示與密鑰。",
    passcodes: ["unlock 007", "007"],
    isReleased: false,
    reward: {
      title: "第七線索：最終檔案已開啟",
      text: "【系統紀錄】已完成第七層驗證。",
      imageUrl: "",
      audioUrl: "",
      videoUrl: ""
    }
  }
];
let currentLevelIndex = 0;

function loadProgress() {
  const savedLevel = localStorage.getItem('arg_current_level');
  const parsed = savedLevel !== null ? parseInt(savedLevel, 10) : 0;

  if (Number.isNaN(parsed) || parsed < 0) {
    currentLevelIndex = 0;
  } else if (parsed >= levelDatabase.length) {
    currentLevelIndex = levelDatabase.length - 1;
  } else {
    currentLevelIndex = parsed;
  }
}

function saveProgress() {
  localStorage.setItem('arg_current_level', String(currentLevelIndex));
}

function startLoadingAnimation() {
  const loader = document.getElementById('boot-loader');
  const img = document.getElementById('boot-img');
  const fill = document.getElementById('boot-progress-fill');
  const percentText = document.getElementById('boot-percentage');
  const statusText = document.getElementById('boot-status-text');

  if (!loader) return;

  const activeAssets = getActiveSceneAssets();
  const imageInitial = activeAssets.bootInitial;
  const imageCompleted = activeAssets.bootCompleted;

  let progress = 0;
  let finished = false;

  const finishBoot = () => {
    if (finished) return;
    finished = true;

    if (fill) {
      fill.style.width = '100%';
      fill.style.backgroundColor = isPhaseTwoUnlocked ? 'var(--accent-red)' : 'var(--accent-green)';
    }
    if (percentText) {
      percentText.textContent = '100%';
      percentText.style.color = isPhaseTwoUnlocked ? 'var(--accent-red)' : 'var(--accent-green)';
    }
    if (statusText) {
      statusText.textContent = isPhaseTwoUnlocked
        ? 'PHASE 02 OVERRIDE COMPLETE. ACCESS GRANTED.'
        : 'DECRYPTION COMPLETE. ACCESS GRANTED.';
      statusText.style.color = isPhaseTwoUnlocked ? 'var(--accent-red)' : 'var(--accent-green)';
    }
    if (img && imageCompleted) {
      img.src = imageCompleted;
    }

    setTimeout(() => {
      loader.classList.add('fade-out');
      loader.style.pointerEvents = 'none';
    }, 800);
  };

  if (img) {
    img.onerror = function() {
      this.onerror = null;
      this.src = 'https://placehold.co/400x200/0d1117/8be9fd?text=PROJECT+REGULATION+84';
    };
    img.src = imageInitial;
  }

  const interval = setInterval(() => {
    progress += Math.floor(Math.random() * 6) + 3;
    if (progress >= 100) {
      progress = 100;
      clearInterval(interval);
      finishBoot();
    } else {
      if (fill) fill.style.width = progress + '%';
      if (percentText) percentText.textContent = progress + '%';
    }
  }, 60);

  setTimeout(() => {
    clearInterval(interval);
    finishBoot();
  }, 3500);
}

document.addEventListener('DOMContentLoaded', () => {
  loadProgress();
  applySceneTheme();
  updateAudioButtonUI();
  startLoadingAnimation();
  initBGM();
  const audioBtn = document.getElementById('audio-toggle-btn');
  if (audioBtn) {
    audioBtn.addEventListener('click', toggleAudio);
  }
  const executeBtn = document.getElementById('execute-btn');
  const cmdInput = document.getElementById('terminal-input');
  if (executeBtn && cmdInput) {
    executeBtn.addEventListener('click', handleExecute);
    cmdInput.addEventListener('keydown', (e) => {
      playSound('keypress');
      if (e.key === 'Enter') {
        handleExecute();
      }
    });
  }
  renderUI();
});

function renderUI() {
  if (!Array.isArray(levelDatabase) || levelDatabase.length === 0) return;
  if (currentLevelIndex < 0 || currentLevelIndex >= levelDatabase.length) {
    currentLevelIndex = 0;
  }

  const currentData = levelDatabase[currentLevelIndex];
  const clearanceBadge = document.getElementById('current-clearance');
  const formattedLevel = String(currentData.level).padStart(2, '0');
  if (clearanceBadge) {
    clearanceBadge.textContent = `CLEARANCE: LEVEL ${formattedLevel}`;
  }
  const cmdInput = document.getElementById('terminal-input');
  const executeBtn = document.getElementById('execute-btn');
  if (cmdInput && executeBtn) {
    if (!currentData.isReleased) {
      cmdInput.disabled = true;
      executeBtn.disabled = true;
      cmdInput.placeholder = "系統鎖定：靜待指定社群公布最新線索";
    } else {
      cmdInput.disabled = false;
      executeBtn.disabled = false;
      cmdInput.placeholder = `請在此輸入 LEVEL ${formattedLevel} 解鎖指令...`;
    }
  }
  renderCluesList();
}

function handleExecute() {
  const cmdInput = document.getElementById('terminal-input');
  if (!cmdInput) return;
  const inputVal = cmdInput.value.trim();
  if (!inputVal) return;

  const consoleOutput = document.getElementById('console-output');
  const currentData = levelDatabase[currentLevelIndex];
  if (!currentData) return;

  appendConsoleLog(`> ${inputVal}`, 'system');
  const isCorrect = currentData.passcodes.some(code => code.toLowerCase() === inputVal.toLowerCase());
  if (isCorrect) {
    playSound('success');
    appendConsoleLog(`[SUCCESS] 存取授權成功！已解開 LEVEL ${String(currentData.level).padStart(2, '0')} 密鑰`, 'success');
    cmdInput.value = '';

    const unlockedLevel = currentData.level;
    const rewardIndex = currentLevelIndex;

    if (currentLevelIndex < levelDatabase.length - 1) {
      currentLevelIndex++;
      saveProgress();
      renderUI();
    } else {
      appendConsoleLog(`ALL CLEARED 你已破譯所有已知層級的終端協定！`, 'success');
    }

    openRewardModal(rewardIndex);

    if (unlockedLevel === 5) {
      triggerPhaseTwoEnvironment();
    }
  } else {
    playSound('error');
    appendConsoleLog(`ERROR 金鑰錯誤或權限不足，請重新驗證指令`, 'error');
  }

  if (consoleOutput) {
    consoleOutput.scrollTop = consoleOutput.scrollHeight;
  }
}

function appendConsoleLog(text, type) {
  const consoleOutput = document.getElementById('console-output');
  if (!consoleOutput) return;
  const entry = document.createElement('div');
  entry.className = `log-entry ${type}`;
  entry.textContent = text;
  consoleOutput.appendChild(entry);
}

function renderCluesList() {
  const container = document.getElementById('clues-container');
  if (!container) return;
  container.innerHTML = '';
  levelDatabase.forEach((lvl, index) => {
    if (index > currentLevelIndex && !lvl.isReleased) return;
    const card = document.createElement('div');
    let statusClass = '';
    let statusBadgeText = '';
    let statusBadgeColor = '';
    if (index < currentLevelIndex) {
      statusClass = 'cleared';
      statusBadgeText = 'CLEAR';
      statusBadgeColor = 'green';
    } else if (index === currentLevelIndex) {
      if (lvl.isReleased) {
        statusClass = 'active';
        statusBadgeText = 'ACT';
        statusBadgeColor = 'red';
      } else {
        statusClass = 'locked';
        statusBadgeText = 'LOCK';
        statusBadgeColor = 'yellow';
      }
    }
    card.className = `clue-card ${statusClass}`;
    let actionsHTML = '';
    if (lvl.isReleased) {
      actionsHTML += `<button class="action-btn view-clue-btn" onclick="openClueModal(${index})">代碼提示</button>`;
    }
    if (index < currentLevelIndex) {
      actionsHTML += `<button class="action-btn view-reward-btn" onclick="openRewardModal(${index})">已解線索</button>`;
    }
    card.innerHTML = `
      <div class="clue-card-header">
        <div class="clue-title-group">
          <span class="clue-level-tag">LEVEL ${String(lvl.level).padStart(2, '0')}</span>
          <span class="clue-card-title">${lvl.title}</span>
        </div>
        <span class="status-badge ${statusBadgeColor}">${statusBadgeText}</span>
      </div>
      <div class="clue-card-body">
        <p>${lvl.summary}</p>
      </div>
      ${actionsHTML ? `<div class="clue-card-actions">${actionsHTML}</div>` : ''}
    `;

    container.appendChild(card);
  });
}

function openClueModal(index) {
  playSound('click');
  const lvl = levelDatabase[index];
  if (!lvl) return;
  document.getElementById('modal-clue-title').textContent = `LEVEL ${String(lvl.level).padStart(2, '0')} 機密線索`;
  document.getElementById('modal-clue-text').textContent = lvl.clueText;
  document.getElementById('clue-modal').classList.add('active');
}
function closeClueModal() {
  playSound('click');
  document.getElementById('clue-modal').classList.remove('active');
}
function openRewardModal(index) {
  playSound('click');
  const lvl = levelDatabase[index];
  if (!lvl || !lvl.reward) return;
  const reward = lvl.reward;
  document.getElementById('reward-modal-title').textContent = `${reward.title}`;
  document.getElementById('reward-text-content').textContent = reward.text;
  const mediaContainer = document.getElementById('reward-media-container');
  mediaContainer.innerHTML = '';
  if (reward.imageUrl) {
    const img = document.createElement('img');
    img.src = reward.imageUrl;
    mediaContainer.appendChild(img);
  }
  if (reward.audioUrl) {
    const audio = document.createElement('audio');
    audio.controls = true;
    audio.src = reward.audioUrl;
    mediaContainer.appendChild(audio);
  }
  if (reward.videoUrl) {
    const video = document.createElement('video');
    video.controls = true;
    video.src = reward.videoUrl;
    mediaContainer.appendChild(video);
  }
  document.getElementById('reward-modal').classList.add('active');
}
function closeRewardModal() {
  playSound('click');
  document.getElementById('reward-modal').classList.remove('active');
}