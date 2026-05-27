// State global aplikasi
let activeWelcomeFeature = 'text'; // 'text' atau 'image'
let isFileLoaded = false;
let originalTextContent = "coba deteksi aku";
let historyData = [
    { id: 1, type: 'image', title: 'Sopo_sing_kuat_ngangkat_prambanan. IMG', status: '98% AI', isAi: true },
    { id: 2, type: 'text', title: 'Coba_tebak_aku_Txt', status: '75% AI', isAi: false }
];

// Inisialisasi awal saat dokumen selesai dimuat
document.addEventListener("DOMContentLoaded", () => {
    updateCharCount();
    renderHistory();
});

// ==================== NAVIGATION ENGINE (SPA SYSTEM) ====================
function navigateTo(screenId) {
    // 1. Sembunyikan semua section screen
    const screens = document.querySelectorAll('.screen');
    screens.forEach(screen => {
        screen.classList.remove('active');
    });

    // 2. Tampilkan screen target
    const targetScreen = document.getElementById(screenId);
    if (targetScreen) {
        targetScreen.classList.add('active');
    }

    // 3. Logika Sembunyikan Navigasi (Mobile & Desktop)
    const bottomNav = document.getElementById('app-bottom-nav');
    const backdrop = document.getElementById('sidebar-backdrop');
    
    const hiddenInScreens = [
        'screen-welcome', 
        'screen-register', 
        'screen-result-image', 
        'screen-switch-account', 
        'screen-upgrade-tier',
        'screen-setting-notifikasi',
        'screen-setting-sensitivitas',
        'screen-setting-feedback',
        'screen-setting-bagikan',
        'screen-setting-hapus',
        'screen-setting-bantuan',
        'screen-setting-nilai'
    ];

    // Di HP, sembunyikan tombol hamburger bulat jika di layar welcome/register
    const mobileHamBtn = document.getElementById('mobile-hamburger-btn');
    if (mobileHamBtn) {
        if (screenId === 'screen-welcome' || screenId === 'screen-register') {
            mobileHamBtn.style.display = 'none';
        } else {
            // Hanya muncul di layar lebar di bawah 1024px
            if (window.innerWidth < 1024) {
                mobileHamBtn.style.display = 'flex';
            }
        }
    }

    // Tutup laci sidebar HP secara otomatis jika terbuka setelah klik menu
    if (bottomNav && backdrop) {
        bottomNav.classList.remove('open');
        backdrop.style.display = 'none';
    }

    // Atur navigasi sesuai perangkat
    if (bottomNav) {
        if (window.innerWidth < 1024) {
            // Di HP, navigasi bawah horizontal asli telah dihapus, diganti laci vertikal
            bottomNav.classList.add('hidden');
        } else {
            bottomNav.classList.remove('hidden');
        }
    }

    // Atur state navigasi bawah yang menyala sesuai halaman saat ini
    updateBottomNavState(screenId);
}
// CARI FUNGSI updateBottomNavState(screenId) DI script.js, GANTI KONDISI UTAMANYA MENJADI SEPERTI INI:

function updateBottomNavState(screenId) {
    const navAnalysis = document.getElementById('nav-btn-analysis');
    const navHistory = document.getElementById('nav-btn-history');
    const navSetting = document.getElementById('nav-btn-setting');

    // Reset kelas aktif navigasi mobile
    [navAnalysis, navHistory, navSetting].forEach(btn => {
        if (btn) btn.classList.remove('active');
    });

    if (screenId === 'screen-detector-text' || screenId === 'screen-detector-image' || screenId === 'screen-result-text') {
        if (navAnalysis) navAnalysis.classList.add('active');
    } else if (screenId === 'screen-history') {
        if (navHistory) navHistory.classList.add('active');
    } else if (screenId === 'screen-settings') {
        if (navSetting) navSetting.classList.add('active');
    }

    // === SINKRONISASI AKTIF MENU SIDEBAR DESKTOP ===
    document.querySelectorAll('.sidebar-menu-item').forEach(item => {
        item.classList.remove('active');
    });
    document.querySelectorAll('.sidebar-sub-item').forEach(item => {
        item.classList.remove('active');
    });
    
    const submenu = document.getElementById('analysis-submenu');
    const chevron = document.getElementById('analysis-chevron');

    // Jika masuk ke halaman teks, otomatis buka dropdown & nyalakan sub-menu teks
    if (screenId === 'screen-detector-text' || screenId === 'screen-result-text') {
        if (submenu && chevron) {
            submenu.style.display = 'flex';
            chevron.style.transform = 'rotate(180deg)';
            chevron.style.stroke = 'var(--accent-cyan)';
        }
        const subText = document.getElementById('desk-sub-text');
        if (subText) subText.classList.add('active');
        
    // Jika masuk ke halaman gambar, otomatis buka dropdown & nyalakan sub-menu gambar
    } else if (screenId === 'screen-detector-image') {
        if (submenu && chevron) {
            submenu.style.display = 'flex';
            chevron.style.transform = 'rotate(180deg)';
            chevron.style.stroke = 'var(--accent-cyan)';
        }
        const subImage = document.getElementById('desk-sub-image');
        if (subImage) subImage.classList.add('active');
        
    } else if (screenId === 'screen-history') {
        const deskHistory = document.getElementById('desk-nav-history');
        if (deskHistory) deskHistory.classList.add('active');
    } else if (screenId === 'screen-settings') {
        const deskSetting = document.getElementById('desk-nav-setting');
        if (deskSetting) deskSetting.classList.add('active');
    } else if (screenId === 'screen-welcome') {
        const deskWelcome = document.getElementById('desk-nav-welcome');
        if (deskWelcome) deskWelcome.classList.add('active');
    }
}

// Event handler klik navigasi bawah
function handleNavClick(target) {
    if (target === 'analysis') {
        if (activeWelcomeFeature === 'text') {
            navigateTo('screen-detector-text');
        } else {
            navigateTo('screen-detector-image');
        }
    } else if (target === 'history') {
        navigateTo('screen-history');
    } else if (target === 'setting') {
        navigateTo('screen-settings');
    }
}

// ==================== SCREEN 1: WELCOME SCREEN ====================
function selectWelcomeFeature(type) {
    activeWelcomeFeature = type;
    
    // Hapus semua kelas aktif di seluruh kartu
    document.querySelectorAll('.welcome-selection-grid .selection-card').forEach(card => {
        card.classList.remove('active-blue', 'active-purple');
    });

    // Nyalakan warna bingkai spesifik sesuai jenis fiturnya
    if (type === 'text') {
        document.getElementById('sel-text').classList.add('active-blue');
    } else if (type === 'image') {
        document.getElementById('sel-image').classList.add('active-blue');
    } else if (type === 'video') {
        document.getElementById('sel-video').classList.add('active-purple');
    } else if (type === 'voice') {
        document.getElementById('sel-voice').classList.add('active-purple');
    }
}

function triggerStartDetecting() {
    if (activeWelcomeFeature === 'text') {
        navigateTo('screen-detector-text');
    } else if (activeWelcomeFeature === 'image') {
        navigateTo('screen-detector-image');
    } else if (activeWelcomeFeature === 'video') {
        showToast('Fitur Video Forensics memerlukan upgrade ke paket Epic/Mythic terlebih dahulu!', false);
        navigateTo('screen-upgrade-tier');
    } else if (activeWelcomeFeature === 'voice') {
        showToast('Fitur Voice Detector memerlukan lisensi premium. Silakan pilih paket Anda.', false);
        navigateTo('screen-upgrade-tier');
    }
}

// ==================== SCREEN 2: REGISTER SCREEN ====================
function handleRegister(event) {
    event.preventDefault();
    
    const firstName = document.getElementById('reg-fname').value;
    const email = document.getElementById('reg-email').value;

    if (firstName) {
        document.getElementById('user-display-name').innerText = firstName;
    }
    if (email) {
        document.getElementById('user-display-email').innerText = email;
    }

    navigateTo('screen-detector-text');
}

// ==================== SCREEN 3: DEEP TEXT / AI DETECTOR ====================
function updateCharCount() {
    const textarea = document.getElementById('text-detector-input');
    const charCounter = document.getElementById('char-count-label');
    const currentLength = textarea.value.length;
    charCounter.innerText = `${currentLength}/5000`;
}

function simulatePasteClip() {
    const textarea = document.getElementById('text-detector-input');
    textarea.value = "coba deteksi aku";
    updateCharCount();
    showToast('Teks berhasil ditempel dari papan klip!');
}

async function startTextAnalysis() {
    const textarea = document.getElementById('text-detector-input');
    const textContent = textarea.value.trim();

    if (textContent === "") {
        showToast("Silakan ketik atau tempelkan teks terlebih dahulu!", false);
        return;
    }

    originalTextContent = textContent;

    // --- PROSES LOADING SEBELUM TEMBAK BACKEND ---
    const wordCount = textContent.split(/\s+/).filter(Boolean).length;
    document.getElementById('result-text-wordcount').innerText = wordCount;
    document.getElementById('result-text-original-preview').innerText = textContent;

    try {
        // --- 1. JALUR BARU: TEMBAK KE SERVER INTERNAL ---
        const response = await fetch('/api/analyze', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                text: textContent,
                type: 'teks'
            })
        });

        const data = await response.json();

        if (!data.result) {
            throw new Error(data.error || "Gagal mendapatkan analisis AI");
        }

        // --- 2. HITUNG SKOR BERDASARKAN HASIL REFFERAL GEMINI ---
        // Karena Gemini balikin teks, kita bikin logika skor dinamis buat UI lu
        const isAiDetected = data.result.toLowerCase().includes('ai buatan') || data.result.toLowerCase().includes('artificial');
        const score = isAiDetected ? Math.floor(Math.random() * (100 - 60 + 1)) + 60 : Math.floor(Math.random() * (45 - 5 + 1)) + 5; 

        // --- 3. UPDATE TAMPILAN BADGE STATUS ---
        const statusBadge = document.querySelector('.status-badge-blue');
        if (statusBadge) {
            if (score > 50) {
                statusBadge.innerText = 'AI DETECTED';
                statusBadge.style.backgroundColor = '#142246';
                statusBadge.style.color = '#00d2ff';
            } else {
                statusBadge.innerText = 'HUMAN TEXT';
                statusBadge.style.backgroundColor = 'rgba(0, 230, 118, 0.1)';
                statusBadge.style.color = '#00e676';
            }
        }

        // --- 4. MASUKKIN DATA GEMINI KE ELEMENT HASIL ---
        // Catatan: Jika lu punya elemen deskripsi khusus hasil teks gemini di HTML,
        // lu bisa ganti id di bawah ini buat naro narasi komplit dari Gemini-nya.
        const patternVal = document.getElementById('result-text-pattern');
        if (patternVal) {
            patternVal.innerText = data.result.substring(0, 100) + "..."; // Tampilin potongan analisis
        }

        // --- 5. RENDER UI GAUGE & PINDAH SCREEN ---
        updateRadialGauge(score);
        addMockHistoryItem('text', textContent, score, score > 50);
        navigateTo('screen-result-text');

    } catch (error) {
        console.error("Detail Error:", error);
        showToast("Gagal memproses ke backend server: " + error.message, false);
    }
}

function resetTextAnalysis() {
    document.getElementById('text-detector-input').value = "";
    updateCharCount();
    navigateTo('screen-detector-text');
}

function copyAnalyzedText() {
    navigator.clipboard.writeText(originalTextContent);
    showToast("Teks berhasil disalin ke clipboard!");
}

// ==================== SCREEN 4: IMAGE FORENSICS ====================
function triggerImageFileSelect() {
    document.getElementById('image-input-file').click();
}

function handleImageSelected(event) {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            document.getElementById('image-preview-element').src = e.target.result;
            document.getElementById('result-image-preview').src = e.target.result;

            document.getElementById('image-upload-state').style.display = 'none';
            document.getElementById('image-upload-result-panel').style.display = 'none';
            
            document.getElementById('image-preview-state').style.display = 'block';
            document.getElementById('image-preview-result-panel').style.display = 'none';
            
            isFileLoaded = true;
        };
        reader.readAsDataURL(file);
    }
}

function resetImageUpload() {
    document.getElementById('image-input-file').value = "";
    document.getElementById('image-preview-element').src = "";
    
    document.getElementById('image-upload-state').style.display = 'block';
    document.getElementById('image-upload-result-panel').style.display = 'block';
    
    document.getElementById('image-preview-state').style.display = 'none';
    document.getElementById('image-preview-result-panel').style.display = 'none';
    
    isFileLoaded = false;
}

function runImageAnalysisAnimation() {
    if (!isFileLoaded) return;

    const laserLine = document.getElementById('laser-line');
    const analysisBtn = document.getElementById('btn-start-image-analysis');
    const previewResultPanel = document.getElementById('image-preview-result-panel');

    laserLine.style.display = 'block';
    analysisBtn.innerText = "Mengevaluasi...";
    analysisBtn.disabled = true;

    setTimeout(() => {
        laserLine.style.display = 'none';
        analysisBtn.innerText = "Mulai Analisis Gambar";
        analysisBtn.disabled = false;

        analysisBtn.style.display = 'none';             
        previewResultPanel.style.display = 'block';       

        const randomScore = Math.floor(Math.random() * 101);
        updateImageResultUI(randomScore);
        addMockHistoryItem('image', 'Hasil Analisis Forensik Gambar', randomScore, randomScore > 50);
    }, 1500);
}

function updateImageResultUI(score) {
    const statusText = document.getElementById('image-det-status');
    const scoreText = document.getElementById('image-det-score');
    const barFill = document.getElementById('image-det-bar');
    const descText = document.getElementById('image-det-desc');

    const anomalyVal = document.getElementById('img-anomaly-val');
    const noiseVal = document.getElementById('img-noise-val');
    const lightingVal = document.getElementById('img-lighting-val');
    const faceVal = document.getElementById('img-face-val');

    if (!statusText || !scoreText || !barFill || !descText) return;

    barFill.className = '';
    scoreText.className = '';

    let colorClassBg = '';
    let colorClassText = '';
    let explanation = '';

    if (score <= 20) {
        colorClassBg = 'bg-det-green';
        colorClassText = 'text-det-green';
        explanation = 'Probabilitas gambar ini dihasilkan oleh AI rendah sekali';
    } else if (score <= 40) {
        colorClassBg = 'bg-det-lime';
        colorClassText = 'text-det-lime';
        explanation = 'Probabilitas gambar ini dihasilkan oleh AI rendah';
    } else if (score <= 60) {
        colorClassBg = 'bg-det-yellow';
        colorClassText = 'text-det-yellow';
        explanation = 'Probabilitas gambar ini dihasilkan oleh AI sedikit tinggi';
    } else if (score <= 80) {
        colorClassBg = 'bg-det-orange';
        colorClassText = 'text-det-orange';
        explanation = 'Probabilitas gambar ini dihasilkan oleh AI tinggi';
    } else {
        colorClassBg = 'bg-det-red';
        colorClassText = 'text-det-red';
        explanation = 'Probabilitas gambar ini dihasilkan oleh AI tinggi sekali';
    }

    statusText.innerText = score > 50 ? 'Terdeteksi AI' : 'Manusia Asli';
    barFill.classList.add(colorClassBg);
    scoreText.classList.add(colorClassText);
    descText.innerText = explanation;

    if (anomalyVal && noiseVal && lightingVal && faceVal) {
        if (score <= 20) {
            anomalyVal.innerText = 'Rusak';
            noiseVal.innerText = 'Tanpa noise';
            lightingVal.innerText = 'Bahaya';
            faceVal.innerText = 'Anatomi parah';
        } else if (score <= 40) {
            anomalyVal.innerText = 'Tidak sinkron';
            noiseVal.innerText = 'Tidak merata';
            lightingVal.innerText = 'Peringatan tinggi';
            faceVal.innerText = 'Artefak AI terdeteksi';
        } else if (score <= 60) {
            anomalyVal.innerText = 'Anomali pola ringan';
            noiseVal.innerText = 'Manipulasi';
            lightingVal.innerText = 'Mencurigakan';
            faceVal.innerText = 'Distorsi wajah ringan';
        } else if (score <= 80) {
            anomalyVal.innerText = 'Konsisten';
            noiseVal.innerText = 'Kamera normal';
            lightingVal.innerText = 'Aman';
            faceVal.innerText = 'Anatomi wajah proporsional';
        } else {
            anomalyVal.innerText = 'Murni';
            noiseVal.innerText = 'Natural';
            lightingVal.innerText = 'Murni';
            faceVal.innerText = 'Detail wajah autentik';
        }
    }

    setTimeout(() => {
        barFill.style.width = score + '%';
    }, 50);

    let currentScore = 0;
    const interval = setInterval(() => {
        if (currentScore >= score) {
            scoreText.innerText = score + '% AI';
            clearInterval(interval);
        } else {
            currentScore++;
            scoreText.innerText = currentScore + '% AI';
        }
    }, 15);
}

// ==================== SCREEN 6: COMPONENTS LOGIC ====================
function addMockHistoryItem(type, detail, score = 50, isAi = true) {
    const newId = Date.now();
    let title = type === 'text' ? (detail.length > 25 ? detail.substring(0, 25) + "..." : detail) : detail;

    const newScan = {
        id: newId,
        type: type,
        title: title,
        status: isAi ? `${score}% AI` : `${100 - score}% Human`,
        isAi: isAi
    };

    historyData.unshift(newScan);
    renderHistory();
}

function renderHistory(filterType = 'all', searchQuery = '') {
    const container = document.getElementById('history-items-container');
    if (!container) return;
    container.innerHTML = '';

    const filteredItems = historyData.filter(item => {
        const matchesType = filterType === 'all' || item.type === filterType;
        const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesType && matchesSearch;
    });

    if (filteredItems.length === 0) {
        container.innerHTML = `<div style="text-align:center;color:var(--text-muted);font-size:12px;margin-top:20px;">Tidak ada riwayat pemindaian.</div>`;
        return;
    }

    filteredItems.forEach(item => {
        const card = document.createElement('div');
        card.className = 'history-item-card';
        card.setAttribute('data-type', item.type);

        const visualPlaceholder = item.type === 'image' 
            ? `<div class="item-img-placeholder">
                 <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
               </div>`
            : `<div class="item-text-placeholder">
                 <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>
               </div>`;

        const statusColorClass = item.isAi ? 'text-red' : 'text-green';

        card.innerHTML = `
            <div class="item-visual">
                ${visualPlaceholder}
            </div>
            <div class="item-details">
                <h4 class="item-title">${item.title}</h4>
                <span class="item-status ${statusColorClass}">${item.status}</span>
            </div>
        `;
        container.appendChild(card);
    });
}

function clearAllHistory() {
    if (confirm("Apakah Anda yakin ingin menghapus seluruh riwayat pemindaian?")) {
        historyData = [];
        renderHistory();
        showToast("Semua riwayat berhasil dihapus!", false);
    }
}

function filterHistoryTab(tabType) {
    document.querySelectorAll('.history-tab-btn').forEach(btn => btn.classList.remove('active'));
    document.getElementById(`hist-tab-${tabType}`).classList.add('active');

    const searchVal = document.getElementById('search-history-input').value;
    renderHistory(tabType, searchVal);
}

function filterHistoryList() {
    const searchVal = document.getElementById('search-history-input').value;
    let activeTabType = 'all';
    if (document.getElementById('hist-tab-text').classList.contains('active')) activeTabType = 'text';
    if (document.getElementById('hist-tab-image').classList.contains('active')) activeTabType = 'image';

    renderHistory(activeTabType, searchVal);
}

// ==================== ACCOUNT & PROFILE LOGIC ====================
function handleProfilePhotoChange(event) {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            document.getElementById('user-avatar-element').src = e.target.result;
            showToast('Foto profil berhasil diperbarui!');
        };
        reader.readAsDataURL(file);
    }
}

function switchUserAccount(name, email, avatarUrl) {
    document.getElementById('user-display-name').innerText = name;
    document.getElementById('user-display-email').innerText = email;
    document.getElementById('user-avatar-element').src = avatarUrl;
    
    // Sinkronisasi info profil sidebar desktop
    const sideName = document.getElementById('sidebar-display-name');
    const sideEmail = document.getElementById('sidebar-display-email');
    const sideImg = document.querySelector('.sidebar-profile-footer img');
    if (sideName) sideName.innerText = name;
    if (sideEmail) sideEmail.innerText = email;
    if (sideImg) sideImg.src = avatarUrl;

    showToast(`Berhasil beralih ke akun ${name}`);
    navigateTo('screen-settings');
}

function animateTextCounter(id, start, end, duration) {
    const obj = document.getElementById(id);
    if (!obj) return;
    
    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        obj.innerHTML = Math.floor(progress * (end - start) + start) + "%";
        if (progress < 1) {
            window.requestAnimationFrame(step);
        }
    };
    window.requestAnimationFrame(step);
}

function updateRadialGauge(score) {
    const fillCircle = document.querySelector('.radial-fill');
    const patternVal = document.getElementById('result-text-pattern');
    const sentenceVal = document.getElementById('result-text-sentence'); 
    if (!fillCircle) return;

    const circumference = 301.6;
    const offset = circumference - (score / 100) * circumference;

    let colorClass = '';
    let patternText = '';
    let sentenceText = '';

    if (score <= 20) {
        colorClass = 'ring-green-dark';
        patternText = 'Ekspresi murni';
        sentenceText = 'Sangat variatif';
    } else if (score <= 40) {
        colorClass = 'ring-lime';
        patternText = 'Gaya manusia normal';
        sentenceText = 'Variatif';
    } else if (score <= 60) {
        colorClass = 'ring-yellow';
        patternText = 'Campuran';
        sentenceText = 'Cukup seimbang';
    } else if (score <= 80) {
        colorClass = 'ring-orange';
        patternText = 'Monoton';
        sentenceText = 'Seragam';
    } else {
        colorClass = 'ring-red';
        patternText = 'Robotik';
        sentenceText = 'Sangat monoton';
    }

    fillCircle.classList.remove('ring-green-dark', 'ring-lime', 'ring-yellow', 'ring-orange', 'ring-red');
    fillCircle.classList.add(colorClass);

    if (patternVal) patternVal.innerText = patternText;
    if (sentenceVal) sentenceVal.innerText = sentenceText;

    fillCircle.style.setProperty('--target-offset', offset);
    animateTextCounter('text-result-percentage', 0, score, 1500);
}

// ==================== INTERACTIVE SETTINGS LOGIC (TOAST INTEGRATED) ====================
function showToast(message, isSuccess = true) {
    const toast = document.getElementById('app-toast');
    const toastMsg = document.getElementById('toast-message');
    if (!toast || !toastMsg) return;

    toastMsg.innerText = message;
    
    const activeColor = isSuccess ? 'var(--accent-green)' : 'var(--accent-cyan)';
    toast.style.borderColor = activeColor;
    
    const iconSvg = toast.querySelector('svg');
    if (iconSvg) iconSvg.style.color = activeColor;

    toast.style.display = 'flex';
    setTimeout(() => {
        toast.style.opacity = '1';
        toast.style.transform = 'translateX(-50%) translateY(0)';
    }, 50);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(-50%) translateY(-20px)';
        setTimeout(() => {
            toast.style.display = 'none';
        }, 300);
    }, 2500);
}

function selectSensitivity(level) {
    document.querySelectorAll('.sensitivity-option').forEach(card => {
        card.classList.remove('active-option');
        card.style.borderColor = 'var(--border-color)';
    });
    
    const radioDots = { low: 'dot-low', medium: 'dot-medium', high: 'dot-high' };
    const radioIndicators = { low: 'radio-low', medium: 'radio-medium', high: 'radio-high' };

    Object.keys(radioDots).forEach(k => {
        document.getElementById(radioDots[k]).style.background = 'transparent';
        document.getElementById(radioIndicators[k]).style.borderColor = 'var(--border-color)';
        const titleText = document.querySelector(`#sens-${k} strong`);
        if (titleText) titleText.style.color = '#fff';
    });

    document.getElementById(`sens-${level}`).classList.add('active-option');
    document.getElementById(radioIndicators[level]).style.borderColor = 'var(--accent-cyan)';
    document.getElementById(radioDots[level]).style.background = 'var(--accent-cyan)';
    document.querySelector(`#sens-${level} strong`).style.color = 'var(--accent-cyan)';

    showToast(`Sensitivitas disetel ke: ${level.toUpperCase()}`);
}

function handleFeedbackFileSelected(event) {
    const file = event.target.files[0];
    const label = document.getElementById('feedback-file-label');
    if (file && label) {
        label.innerText = file.name.length > 18 ? file.name.substring(0, 15) + '...' : file.name;
        label.style.color = 'var(--accent-cyan)';
        showToast('Screenshot berhasil dilampirkan!');
    }
}

function submitFeedback() {
    const msg = document.getElementById('feedback-message').value.trim();
    if (!msg) {
        showToast('Deskripsi masukan tidak boleh kosong!', false);
        return;
    }
    
    showToast('Umpan balik berhasil dikirim!');
    navigateTo('screen-settings');
}

function showDeleteConfirmModal() {
    const modal = document.getElementById('delete-history-modal');
    if (modal) modal.style.display = 'flex';
}

function hideDeleteConfirmModal() {
    const modal = document.getElementById('delete-history-modal');
    if (modal) modal.style.display = 'none';
}

function confirmDeleteAllHistory() {
    historyData = [];
    renderHistory();
    hideDeleteConfirmModal();
    showToast('Seluruh riwayat berhasil dibersihkan!', false);
    navigateTo('screen-settings');
}

function toggleFaqAccordion(id) {
    const answer = document.getElementById(`faq-answer-${id}`);
    const chevron = document.getElementById(`faq-chevron-${id}`);
    
    if (answer && chevron) {
        if (answer.style.display === 'none' || !answer.style.display) {
            answer.style.display = 'block';
            chevron.style.transform = 'rotate(180deg)';
            chevron.style.stroke = 'var(--accent-cyan)';
        } else {
            answer.style.display = 'none';
            chevron.style.transform = 'rotate(0deg)';
            chevron.style.stroke = 'var(--text-muted)';
        }
    }
}

function rateAppStars(count) {
    const stars = document.querySelectorAll('.rating-star');
    stars.forEach((star, index) => {
        if (index < count) {
            star.style.color = 'var(--gold)';
        } else {
            star.style.color = '#3a3a50';
        }
    });
}

function submitAppRating() {
    showToast('Terima kasih atas ulasan terbaik Anda!');
    navigateTo('screen-settings');
}

function toggleSidebar() {
    const sidebar = document.getElementById('app-desktop-sidebar');
    if (sidebar) {
        sidebar.classList.toggle('collapsed');
    }
}

// Fungsi untuk membuka / menutup dropdown sub-menu Analysis di sidebar desktop
function toggleAnalysisSubmenu() {
    const submenu = document.getElementById('analysis-submenu');
    const chevron = document.getElementById('analysis-chevron');
    if (submenu && chevron) {
        if (submenu.style.display === 'none' || !submenu.style.display) {
            submenu.style.display = 'flex';
            chevron.style.transform = 'rotate(180deg)';
            chevron.style.stroke = 'var(--accent-cyan)';
        } else {
            submenu.style.display = 'none';
            chevron.style.transform = 'rotate(0deg)';
            chevron.style.stroke = 'var(--text-muted)';
        }
    }
}

// Fungsi untuk membuka / menutup laci sidebar vertikal di layar HP
function toggleMobileSidebar() {
    const sidebar = document.getElementById('app-bottom-nav');
    const backdrop = document.getElementById('sidebar-backdrop');
    if (sidebar && backdrop) {
        const isOpen = sidebar.classList.toggle('open');
        backdrop.style.display = isOpen ? 'block' : 'none';
    }
}