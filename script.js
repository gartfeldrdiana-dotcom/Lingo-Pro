// ДАННЫЕ КУРСА
const courseData = {
    1: { title: "Основы общения", lessons: [
        { word: 'Apple', translation: 'Яблоко', image: 'https://cdn-icons-png.flaticon.com/512/415/415733.png', dialogue: 'An apple a day.' },
        { word: 'Dog', translation: 'Собака', image: 'https://cdn-icons-png.flaticon.com/512/616/616408.png', dialogue: 'My dog is big.' }
    ]},
    2: { title: "Семья и Дом", lessons: [
        { word: 'Mother', translation: 'Мама', image: 'https://i.pinimg.com/originals/33/8b/55/338b55a61cb2d7627fb371faac7b90cf.jpg?nii=t', dialogue: 'I love my mother.' },
        { word: 'House', translation: 'Дом', image: 'https://cdn-icons-png.flaticon.com/512/619/619153.png', dialogue: 'My house is small.' }
    ]}
};

let state = {
    xp: parseInt(localStorage.getItem('xp')) || 0,
    level: parseInt(localStorage.getItem('level')) || 1,
    currentUnit: parseInt(localStorage.getItem('currentUnit')) || 1,
    userName: localStorage.getItem('userName') || '',
    lives: 3,
    index: 0, 
    dictionary: JSON.parse(localStorage.getItem('dictionary')) || [],
    achievements: JSON.parse(localStorage.getItem('achievements')) || { firstSteps: false, masterQuiz: false }
};

let quizStats = { correct: 0, total: 0, xpGained: 0 };

function speak(text) {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel(); 
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
}

function calculateLevel() {
    state.level = Math.floor(state.xp / 100) + 1;
    localStorage.setItem('level', state.level);
    return state.level;
}

function loginUser() {
    const input = document.getElementById('username-input');
    const name = input.value.trim();
    if (name.length >= 2) {
        state.userName = name;
        localStorage.setItem('userName', name);
        document.getElementById('auth-screen').style.display = 'none';
        document.getElementById('app-interface').classList.remove('hidden');
        updateStats();
        showSection('home-screen');
    }
}

function renderUnits() {
    const container = document.getElementById('units-container');
    if (!container) return;
    container.innerHTML = '';

    Object.keys(courseData).forEach(unitId => {
        const unit = courseData[unitId];
        const isActive = unitId == state.currentUnit;
        const isLocked = unitId > state.currentUnit;
        const isCompleted = unitId < state.currentUnit;

        const card = document.createElement('div');
        card.className = `unit-node ${isCompleted ? 'completed' : ''} ${isActive ? 'active' : ''} ${isLocked ? 'locked' : ''}`;
        card.innerHTML = `
            <div class="unit-icon">${isCompleted ? '✅' : (isActive ? '🚀' : '🔒')}</div>
            <div class="unit-details">
                <span class="unit-num">РАЗДЕЛ ${unitId}</span>
                <h3 class="unit-name">${unit.title}</h3>
            </div>
        `;
        if (!isLocked) card.onclick = () => { state.currentUnit = parseInt(unitId); startLearning(); };
        container.appendChild(card);
    });
}

function updateStats() {
    calculateLevel();
    checkAchievements();
    renderUnits();
    renderDictionary();
    
    if(document.getElementById('user-name-welcome')) document.getElementById('user-name-welcome').innerText = state.userName;
    if(document.getElementById('home-level')) document.getElementById('home-level').innerText = state.level;
    if(document.getElementById('xp-count')) document.getElementById('xp-count').innerText = state.xp;
    if(document.getElementById('lives-count')) document.getElementById('lives-count').innerText = state.lives;
    if(document.getElementById('level-display')) document.getElementById('level-display').innerText = state.level;
    if(document.getElementById('user-display-name')) document.getElementById('user-display-name').innerText = state.userName;
    if(document.getElementById('stats-xp')) document.getElementById('stats-xp').innerText = state.xp;
    if(document.getElementById('stats-lvl')) document.getElementById('stats-lvl').innerText = state.level;
}

function showSection(id, btn) {
    document.querySelectorAll('.screen-content').forEach(s => s.classList.remove('active'));
    const target = document.getElementById(id);
    if(target) target.classList.add('active');
    if (id === 'profile-screen' || id === 'dictionary-screen') updateStats();
    if (btn) {
        document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
        btn.classList.add('active');
    }
}

function renderDictionary() {
    const dictList = document.getElementById('dict-list');
    if (!dictList) return;
    dictList.innerHTML = '';

    if (state.dictionary.length === 0) {
        dictList.innerHTML = '<p style="text-align:center; color:gray; margin-top:20px;">Библиотека пуста 🐣</p>';
        return;
    }

    state.dictionary.forEach(item => {
        const row = document.createElement('div');
        row.className = 'learning-card';
        row.style = 'display:flex; justify-content:space-between; align-items:center; padding:15px; margin-bottom:10px; cursor:pointer;';
        row.onclick = () => speak(item.word);
        row.innerHTML = `
            <div style="text-align:left;">
                <strong style="font-size:18px; color:var(--blue);">${item.word}</strong><br>
                <span style="color:var(--gray);">${item.translation}</span>
            </div>
            <div style="font-size:20px; color:var(--blue);">🔊</div>
        `;
        dictList.appendChild(row);
    });
}

function startLearning() {
    state.index = 0;
    showSection('learning');
    renderCard();
}

function renderCard() {
    const unit = courseData[state.currentUnit];
    const card = unit.lessons[state.index];
    
    if (!state.dictionary.some(item => item.word === card.word)) {
        state.dictionary.push({ word: card.word, translation: card.translation });
        localStorage.setItem('dictionary', JSON.stringify(state.dictionary));
    }

    document.getElementById('word').innerHTML = `${card.word} <span onclick="speak('${card.word}')" style="cursor:pointer; font-size:24px; vertical-align:middle; margin-left:10px;">🔊</span>`;
    document.getElementById('translation').innerText = card.translation;
    document.getElementById('image').src = card.image;
    document.getElementById('dialogue').innerText = card.dialogue;
    document.getElementById('translation').classList.add('hidden-text');
}

function nextWord() {
    const totalInUnit = courseData[state.currentUnit].lessons.length;
    if (state.index < totalInUnit - 1) {
        state.index++;
        renderCard();
    } else {
        finishUnit();
    }
}

function finishUnit() {
    state.xp += 50;
    localStorage.setItem('xp', state.xp);
    updateStats();
    showSection('congrats-screen');
    
    const nextBtn = document.getElementById('next-unit-btn');
    const nextUnitNum = state.currentUnit + 1;

    if (courseData[nextUnitNum]) {
        nextBtn.innerText = `ПЕРЕЙТИ К РАЗДЕЛУ ${nextUnitNum}`;
        nextBtn.onclick = () => {
            state.currentUnit = nextUnitNum;
            localStorage.setItem('currentUnit', state.currentUnit);
            showSection('home-screen');
            updateStats();
        };
    } else {
        nextBtn.innerText = "ВЕРНУТЬСЯ НА ГЛАВНУЮ";
        nextBtn.onclick = () => showSection('home-screen');
    }
}

function startQuiz() {
    state.lives = 3;
    state.index = 0;
    quizStats = { correct: 0, total: 0, xpGained: 0 };
    showSection('quiz');
    nextQuestion();
}

function nextQuestion() {
    updateStats();
    const unit = courseData[state.currentUnit];
    const totalQuestions = unit.lessons.length;

    if (state.index >= totalQuestions || state.lives <= 0) {
        showQuizResults();
        return;
    }

    const correct = unit.lessons[state.index]; 
    document.getElementById('quiz-word').innerHTML = `
        (${state.index + 1}/${totalQuestions}) <br>
        <span onclick="speak('${correct.word}')" style="color:var(--blue); text-decoration:underline; cursor:pointer;">
            "${correct.word}" 🔊
        </span>?`;
    
    const container = document.getElementById('answers');
    container.innerHTML = '';
    
    const options = [...unit.lessons].sort(() => Math.random() - 0.5);

    options.forEach(opt => {
        const div = document.createElement('div');
        div.className = 'quiz-option';
        div.innerText = opt.translation;
        div.onclick = () => {
            quizStats.total++;
            if (opt.translation === correct.translation) {
                quizStats.correct++;
                quizStats.xpGained += 15;
                state.xp += 15;
                localStorage.setItem('xp', state.xp);
                div.style.background = "#d7ffb8";
                state.index++; 
                setTimeout(nextQuestion, 600);
            } else {
                state.lives--;
                div.style.background = "#ffdfe0";
                if (state.lives <= 0) setTimeout(showQuizResults, 600);
                else { 
                    updateStats(); 
                    state.index++; 
                    setTimeout(nextQuestion, 600); 
                }
            }
        };
        container.appendChild(div);
    });
}

function showQuizResults() {
    showSection('quiz-results');
    const accuracy = quizStats.total > 0 ? Math.round((quizStats.correct / quizStats.total) * 100) : 0;
    document.getElementById('res-xp').innerText = `+${quizStats.xpGained}`;
    document.getElementById('res-accuracy').innerText = `${accuracy}%`;
    updateStats();
}

function checkAchievements() {
    let changed = false;
    if (!state.achievements.firstSteps && state.xp >= 50) { state.achievements.firstSteps = true; changed = true; }
    if (!state.achievements.masterQuiz && state.level >= 3) { state.achievements.masterQuiz = true; changed = true; }
    if (changed) localStorage.setItem('achievements', JSON.stringify(state.achievements));
}

function resetProgress() { if(confirm("Сбросить?")) { localStorage.clear(); location.reload(); } }

window.onload = () => {
    if (state.userName) {
        document.getElementById('auth-screen').style.display = 'none';
        document.getElementById('app-interface').classList.remove('hidden');
        updateStats();
    }
};