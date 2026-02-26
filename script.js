// ========== المتغيرات العامة ==========
const screens = {
    welcome: document.getElementById('welcomeScreen'),
    game: document.getElementById('gameScreen'),
    result: document.getElementById('resultScreen')
};

const elements = {
    // شاشة الترحيب
    modeBtns: document.querySelectorAll('.mode-btn'),
    bestScoreDisplay: document.getElementById('bestScoreDisplay'),
    
    // شاشة اللعب
    currentMode: document.getElementById('currentMode'),
    levelDisplay: document.getElementById('levelDisplay'),
    scoreDisplay: document.getElementById('scoreDisplay'),
    timerDisplay: document.getElementById('timerDisplay'),
    numberDisplay: document.getElementById('numberDisplay'),
    numberInput: document.getElementById('numberInput'),
    correctCount: document.getElementById('correctCount'),
    wrongCount: document.getElementById('wrongCount'),
    speedDisplay: document.getElementById('speedDisplay'),
    exitBtn: document.getElementById('exitBtn'),
    motivationMessage: document.getElementById('motivationMessage'),
    
    // شاشة النتائج
    newRecordBadge: document.getElementById('newRecordBadge'),
    finalScore: document.getElementById('finalScore'),
    finalCorrect: document.getElementById('finalCorrect'),
    finalWrong: document.getElementById('finalWrong'),
    finalSpeed: document.getElementById('finalSpeed'),
    finalLevel: document.getElementById('finalLevel'),
    ratingText: document.getElementById('ratingText'),
    retryBtn: document.getElementById('retryBtn'),
    homeBtn: document.getElementById('homeBtn'),
    resultTitle: document.getElementById('resultTitle'),
    resultSubtitle: document.getElementById('resultSubtitle'),
    
    // التأثيرات
    feedbackOverlay: document.getElementById('feedbackOverlay')
};

// حالة اللعبة
let gameState = {
    mode: '',
    level: 1,
    score: 0,
    correct: 0,
    wrong: 0,
    currentNumber: '',
    startTime: null,
    timer: null,
    timeLeft: 30,
    isPlaying: false,
    answersInMinute: [],
    consecutiveCorrect: 0
};

// رسائل التحفيز لجهاد
const motivationMessages = {
    start: [
        'هيا يا جهاد! 💪',
        'أنت قادر على ذلك يا جهاد! 🌟',
        'لنبدأ التحدي يا جهاد! 🚀',
        'أرني مهاراتك يا جهاد! ⚡'
    ],
    correct: [
        'رائع يا جهاد! 🎉',
        'ممتاز يا جهاد! ⭐',
        'أحسنت يا جهاد! 👏',
        'عظيم يا جهاد! 🔥',
        'مذهل يا جهاد! 💫',
        'واصل يا جهاد! 🎯'
    ],
    streak: [
        'سلسلة رائعة يا جهاد! 🔥🔥',
        'لا تتوقف يا جهاد! 🚀',
        'أنت في القمة يا جهاد! 👑',
        'إنجاز مذهل يا جهاد! 💎'
    ],
    levelUp: [
        'مستوى جديد يا جهاد! 🎊',
        'تقدم رائع يا جهاد! 📈',
        'أنت تتطور يا جهاد! 🌟'
    ],
    encouragement: [
        'لا تستسلم يا جهاد! 💪',
        'ركز يا جهاد! 🎯',
        'أنت أفضل من ذلك يا جهاد! ⚡',
        'حاول مرة أخرى يا جهاد! 🌟'
    ]
};

// ========== الأصوات ==========
const sounds = {
    correct: () => {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = 800;
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.2);
    },
    
    wrong: () => {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = 200;
        oscillator.type = 'sawtooth';
        
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.3);
    }
};

// ========== التخزين المحلي ==========
const storage = {
    getBestScore: () => {
        return parseInt(localStorage.getItem('bestScore') || '0');
    },
    
    setBestScore: (score) => {
        localStorage.setItem('bestScore', score.toString());
    }
};

// ========== وظائف التنقل بين الشاشات ==========
function showScreen(screenName) {
    Object.values(screens).forEach(screen => screen.classList.remove('active'));
    screens[screenName].classList.add('active');
}

// ========== توليد الأرقام ==========
function generateNumber(mode, level) {
    switch(mode) {
        case 'random':
            // رقم واحد عشوائي من 0-9
            return Math.floor(Math.random() * 10).toString();
            
        case 'speed':
            // رقم واحد عشوائي من 0-9
            return Math.floor(Math.random() * 10).toString();
            
        case 'challenge':
            // أرقام من 4-6 خانات
            const length = Math.floor(Math.random() * 3) + 4; // 4, 5, أو 6
            let number = '';
            for(let i = 0; i < length; i++) {
                number += Math.floor(Math.random() * 10);
            }
            return number;
            
        case 'level':
            // الصعوبة تزيد مع المستوى
            const digits = Math.min(level, 6); // حد أقصى 6 خانات
            let levelNumber = '';
            for(let i = 0; i < digits; i++) {
                levelNumber += Math.floor(Math.random() * 10);
            }
            return levelNumber;
            
        default:
            return '0';
    }
}

// ========== بدء اللعبة ==========
function startGame(mode) {
    // إعادة تعيين حالة اللعبة
    gameState = {
        mode: mode,
        level: 1,
        score: 0,
        correct: 0,
        wrong: 0,
        currentNumber: '',
        startTime: Date.now(),
        timer: null,
        timeLeft: 30,
        isPlaying: true,
        answersInMinute: [],
        consecutiveCorrect: 0
    };
    
    // تحديث الواجهة
    updateUI();
    
    // عرض اسم الوضع
    const modeNames = {
        'random': 'التدريب العشوائي',
        'speed': 'وضع السرعة',
        'challenge': 'وضع التحدي',
        'level': 'وضع المستوى'
    };
    elements.currentMode.textContent = modeNames[mode];
    
    // رسالة تحفيز البداية
    showMotivation('start');
    
    // بدء المؤقت في وضع السرعة
    if(mode === 'speed') {
        startTimer();
    } else {
        elements.timerDisplay.textContent = '--';
    }
    
    // عرض الشاشة
    showScreen('game');
    
    // توليد أول رقم
    nextNumber();
    
    // التركيز على حقل الإدخال
    elements.numberInput.focus();
}

// ========== المؤقت ==========
function startTimer() {
    gameState.timeLeft = 30;
    elements.timerDisplay.textContent = gameState.timeLeft;
    
    gameState.timer = setInterval(() => {
        gameState.timeLeft--;
        elements.timerDisplay.textContent = gameState.timeLeft;
        
        if(gameState.timeLeft <= 0) {
            clearInterval(gameState.timer);
            endGame();
        }
    }, 1000);
}

// ========== الرقم التالي ==========
function nextNumber() {
    gameState.currentNumber = generateNumber(gameState.mode, gameState.level);
    elements.numberDisplay.textContent = gameState.currentNumber;
    elements.numberInput.value = '';
    elements.numberInput.focus();
}

// ========== التحقق من الإجابة ==========
function checkAnswer() {
    const userAnswer = elements.numberInput.value.trim();
    
    if(userAnswer === '') return;
    
    if(userAnswer === gameState.currentNumber) {
        // إجابة صحيحة
        handleCorrectAnswer();
    } else {
        // إجابة خاطئة
        handleWrongAnswer();
    }
}

// ========== معالجة الإجابة الصحيحة ==========
function handleCorrectAnswer() {
    gameState.correct++;
    gameState.score += gameState.level * 10;
    gameState.consecutiveCorrect++;
    
    // تسجيل وقت الإجابة لحساب السرعة
    gameState.answersInMinute.push(Date.now());
    
    // تأثيرات بصرية وصوتية
    showFeedback('correct');
    sounds.correct();
    
    // رسائل تحفيز متنوعة
    if(gameState.consecutiveCorrect >= 5) {
        showMotivation('streak');
    } else {
        showMotivation('correct');
    }
    
    // زيادة المستوى في وضع المستوى
    if(gameState.mode === 'level' && gameState.correct % 5 === 0) {
        gameState.level++;
        showMotivation('levelUp');
    }
    
    // تحديث الواجهة
    updateUI();
    
    // الرقم التالي
    setTimeout(() => nextNumber(), 300);
}

// ========== معالجة الإجابة الخاطئة ==========
function handleWrongAnswer() {
    gameState.wrong++;
    gameState.consecutiveCorrect = 0;
    
    // تأثيرات بصرية وصوتية
    showFeedback('wrong');
    sounds.wrong();
    
    // رسالة تشجيع
    showMotivation('encouragement');
    
    // تحديث الواجهة
    updateUI();
    
    // الرقم التالي
    setTimeout(() => nextNumber(), 500);
}

// ========== التأثيرات البصرية ==========
function showFeedback(type) {
    elements.feedbackOverlay.classList.remove('correct', 'wrong');
    elements.feedbackOverlay.classList.add(type);
    
    setTimeout(() => {
        elements.feedbackOverlay.classList.remove(type);
    }, 500);
}

// ========== عرض رسائل التحفيز ==========
function showMotivation(type) {
    const messages = motivationMessages[type];
    const randomMessage = messages[Math.floor(Math.random() * messages.length)];
    
    elements.motivationMessage.textContent = randomMessage;
    elements.motivationMessage.style.animation = 'none';
    
    setTimeout(() => {
        elements.motivationMessage.style.animation = 'motivationPulse 2s ease-in-out infinite';
    }, 10);
}

// ========== تحديث الواجهة ==========
function updateUI() {
    elements.levelDisplay.textContent = gameState.level;
    elements.scoreDisplay.textContent = gameState.score;
    elements.correctCount.textContent = gameState.correct;
    elements.wrongCount.textContent = gameState.wrong;
    
    // حساب السرعة (أرقام في الدقيقة)
    const speed = calculateSpeed();
    elements.speedDisplay.textContent = speed;
}

// ========== حساب السرعة ==========
function calculateSpeed() {
    if(gameState.answersInMinute.length === 0) return 0;
    
    const now = Date.now();
    const oneMinuteAgo = now - 60000;
    
    // عد الإجابات في آخر دقيقة
    const recentAnswers = gameState.answersInMinute.filter(time => time > oneMinuteAgo);
    
    return recentAnswers.length;
}

// ========== إنهاء اللعبة ==========
function endGame() {
    gameState.isPlaying = false;
    
    if(gameState.timer) {
        clearInterval(gameState.timer);
    }
    
    // حساب الإحصائيات النهائية
    const totalTime = (Date.now() - gameState.startTime) / 1000; // بالثواني
    const finalSpeed = Math.round((gameState.correct / totalTime) * 60); // أرقام في الدقيقة
    
    // التحقق من الرقم القياسي
    const bestScore = storage.getBestScore();
    const isNewRecord = gameState.score > bestScore;
    
    if(isNewRecord) {
        storage.setBestScore(gameState.score);
        elements.newRecordBadge.classList.remove('hidden');
        elements.resultTitle.textContent = '🏆 رقم قياسي جديد!';
        elements.resultSubtitle.textContent = 'مبروك يا جهاد! أنت بطل حقيقي! 🎊';
    } else {
        elements.newRecordBadge.classList.add('hidden');
        elements.resultTitle.textContent = '🎉 انتهى التحدي!';
        
        // رسائل تحفيز متنوعة حسب الأداء
        if(gameState.score >= 500) {
            elements.resultSubtitle.textContent = 'أداء رائع يا جهاد! 🌟';
        } else if(gameState.score >= 300) {
            elements.resultSubtitle.textContent = 'عمل جيد يا جهاد! 👏';
        } else if(gameState.score >= 100) {
            elements.resultSubtitle.textContent = 'بداية جيدة يا جهاد! 💪';
        } else {
            elements.resultSubtitle.textContent = 'واصل التدريب يا جهاد! 🚀';
        }
    }
    
    // عرض النتائج
    elements.finalScore.textContent = gameState.score;
    elements.finalCorrect.textContent = gameState.correct;
    elements.finalWrong.textContent = gameState.wrong;
    elements.finalSpeed.textContent = finalSpeed;
    elements.finalLevel.textContent = gameState.level;
    
    // حساب التقييم
    const rating = calculateRating();
    elements.ratingText.textContent = rating;
    
    // عرض شاشة النتائج
    showScreen('result');
}

// ========== حساب التقييم ==========
function calculateRating() {
    const accuracy = gameState.correct / (gameState.correct + gameState.wrong) * 100;
    
    if(accuracy >= 95 && gameState.score >= 500) {
        return '🏆 محترف متميز';
    } else if(accuracy >= 90 && gameState.score >= 300) {
        return '⭐ محترف';
    } else if(accuracy >= 80 && gameState.score >= 200) {
        return '🎯 متقدم';
    } else if(accuracy >= 70 && gameState.score >= 100) {
        return '📈 متوسط متقدم';
    } else if(accuracy >= 60) {
        return '📊 متوسط';
    } else {
        return '🌱 مبتدئ';
    }
}

// ========== الأحداث ==========

// اختيار وضع اللعب
elements.modeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const mode = btn.getAttribute('data-mode');
        startGame(mode);
    });
});

// إدخال الرقم
elements.numberInput.addEventListener('input', () => {
    if(!gameState.isPlaying) return;
    
    const userAnswer = elements.numberInput.value.trim();
    
    // التحقق التلقائي عندما يطابق الطول
    if(userAnswer.length === gameState.currentNumber.length) {
        checkAnswer();
    }
});

// منع إدخال غير الأرقام
elements.numberInput.addEventListener('keypress', (e) => {
    if(!/[0-9]/.test(e.key) && e.key !== 'Enter') {
        e.preventDefault();
    }
});

// زر الخروج
elements.exitBtn.addEventListener('click', () => {
    if(confirm('هل تريد إنهاء اللعبة؟')) {
        endGame();
    }
});

// زر إعادة المحاولة
elements.retryBtn.addEventListener('click', () => {
    startGame(gameState.mode);
});

// زر العودة للقائمة
elements.homeBtn.addEventListener('click', () => {
    showScreen('welcome');
    updateBestScore();
});

// ========== تحديث أفضل نتيجة ==========
function updateBestScore() {
    elements.bestScoreDisplay.textContent = storage.getBestScore();
}

// ========== التهيئة الأولية ==========
function init() {
    updateBestScore();
    showScreen('welcome');
}

// بدء التطبيق
init();
