
// State Management
const state = {
    currentQuestionIndex: 0,
    score: 0,
    currentWord: null,
    options: [],
    isAnswered: false,
    shuffledVocab: []
};

// DOM Elements
const elements = {
    startScreen: document.getElementById('start-screen'),
    quizScreen: document.getElementById('quiz-screen'),
    startBtn: document.getElementById('start-btn'),
    questionKanji: document.getElementById('question-kanji'),
    questionKana: document.getElementById('question-kana'),
    questionRomaji: document.getElementById('question-romaji'),
    optionsContainer: document.getElementById('options-container'),
    scoreDisplay: document.getElementById('score'),
    progressBar: document.getElementById('progress-bar'),
    feedbackOverlay: document.getElementById('feedback-overlay'),
    feedbackIcon: document.getElementById('feedback-icon'),
    feedbackText: document.getElementById('feedback-text'),
    feedbackDetail: document.getElementById('feedback-detail'),
    nextBtn: document.getElementById('next-btn'),
    totalWordsSpan: document.getElementById('total-words')
};

// Utils
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

function init() {
    elements.totalWordsSpan.textContent = vocabularyList.length;
    elements.startBtn.addEventListener('click', startGame);
    elements.nextBtn.addEventListener('click', nextQuestion);
}

function startGame() {
    state.score = 0;
    state.currentQuestionIndex = 0;
    // Crée une copie mélangée de la liste de vocabulaire
    state.shuffledVocab = shuffleArray([...vocabularyList]);

    updateScore();

    // UI Switch
    elements.startScreen.classList.remove('active');
    setTimeout(() => {
        elements.startScreen.classList.add('hidden');
        elements.quizScreen.classList.remove('hidden');
        setTimeout(() => elements.quizScreen.classList.add('active'), 10);
        showQuestion();
    }, 400);
}

function showQuestion() {
    state.isAnswered = false;

    // Reset word cycle if end reached (Infinite Mode) or Stop
    // Ici on fait une boucle infinie pour l'entrainement
    if (state.currentQuestionIndex >= state.shuffledVocab.length) {
        state.shuffledVocab = shuffleArray([...vocabularyList]);
        state.currentQuestionIndex = 0;
    }

    state.currentWord = state.shuffledVocab[state.currentQuestionIndex];

    // Update Progress
    const progress = (state.currentQuestionIndex / state.shuffledVocab.length) * 100; // Pas très utile en mode infini, mais bon pour visualiser le cycle
    elements.progressBar.style.width = `${progress}%`;

    // Display Word
    elements.questionKanji.textContent = state.currentWord.kanji;

    // Astuce : Certains mots n'ont pas de Kanji commun (ou c'est le même), on gère l'affichage
    if (state.currentWord.kanji === state.currentWord.kana) {
        elements.questionKana.textContent = "";
    } else {
        elements.questionKana.textContent = state.currentWord.kana;
    }

    // Add Romaji
    elements.questionRomaji.textContent = `(${state.currentWord.romaji})`;

    generateOptions();
}

function generateOptions() {
    elements.optionsContainer.innerHTML = '';

    // 1 Correct answer + 3 Distractors
    const correctAnswer = state.currentWord;

    // Filter out current word to get potential distractors
    const otherWords = vocabularyList.filter(w => w.id !== correctAnswer.id);
    const distractors = shuffleArray(otherWords).slice(0, 3);

    const options = shuffleArray([correctAnswer, ...distractors]);

    options.forEach(option => {
        const btn = document.createElement('button');
        btn.classList.add('option-btn');
        btn.textContent = option.fr; // On affiche le français
        btn.onclick = () => handleAnswer(option, btn);
        elements.optionsContainer.appendChild(btn);
    });
}

function handleAnswer(selectedOption, btnElement) {
    if (state.isAnswered) return;
    state.isAnswered = true;

    const isCorrect = selectedOption.id === state.currentWord.id;

    if (isCorrect) {
        btnElement.classList.add('correct');
        state.score += 10;
        updateScore();
        showFeedback(true);
    } else {
        btnElement.classList.add('wrong');
        // Highlight correct one
        const buttons = elements.optionsContainer.querySelectorAll('.option-btn');
        buttons.forEach(b => {
            if (b.textContent === state.currentWord.fr) {
                b.classList.add('correct');
            }
        });
        showFeedback(false);
    }
}

function showFeedback(isCorrect) {
    setTimeout(() => {
        elements.feedbackOverlay.classList.remove('hidden');

        if (isCorrect) {
            elements.feedbackIcon.textContent = "正解"; // Seikai (Correct)
            elements.feedbackIcon.style.color = "var(--success)";
            elements.feedbackText.textContent = "Correct !";
            elements.feedbackDetail.textContent = `${state.currentWord.kanji} (${state.currentWord.kana}) = ${state.currentWord.fr}`;
        } else {
            elements.feedbackIcon.textContent = "不正解"; // Fuseikai (Incorrect)
            elements.feedbackIcon.style.color = "var(--error)";
            elements.feedbackText.textContent = "Dommage...";
            elements.feedbackDetail.textContent = `La réponse était : ${state.currentWord.fr}`;
        }
    }, 600);
}

function nextQuestion() {
    elements.feedbackOverlay.classList.add('hidden');
    state.currentQuestionIndex++;
    showQuestion();
}

function updateScore() {
    elements.scoreDisplay.textContent = state.score;
}

// Start
init();
