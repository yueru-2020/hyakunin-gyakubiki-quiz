// ===========================================
// ★ 1. 変数の初期定義 (グローバル変数として定義)
// ===========================================
let HYAKUNIN_ISSHU_DATA = []; // データを格納する配列を空で準備
let currentQuiz = null;
let score = 0;
let answered = false;
// lastShownInfo変数は削除

// ===========================================
// ★ 2. HTML要素の取得（変更なし）
// ===========================================
const kamiNoKuElement = document.getElementById('kamiNoKu');
const choiceButtons = document.querySelectorAll('.choice-button');
const scoreDisplayElement = document.getElementById('scoreDisplay');
const nextQuizButton = document.getElementById('nextQuizButton');
const showMeaningButton = document.getElementById('showMeaningButton');
const showAuthorButton = document.getElementById('showAuthorButton');
const infoDisplayArea = document.getElementById('infoDisplayArea');
const meaningTextElement = document.getElementById('meaningText');
const authorTextElement = document.getElementById('authorText');

// ===========================================
// ★ 3. 汎用関数（変更なし）
// ===========================================
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

// 漢字と仮名からルビ付きHTMLを生成する関数
function createRubyHtml(text, kana) {
    if (!text || !kana) return text || ''; // どちらかが無い場合はそのまま返す
    return `<ruby>${text}<rt>${kana}</rt></ruby>`;
}

// ===========================================
// ★ 4. データの初期化
// ===========================================
function loadDataAndInitialize() {
    // 1番から50番までの歌に絞り込む (data.js で定義された HYAKUNIN_ISSHU_RAW_DATA を使用)
    HYAKUNIN_ISSHU_DATA = HYAKUNIN_ISSHU_RAW_DATA.filter(item => item.id >= 1 && item.id <= 50);
    loadQuiz();
}

// ===========================================
// ★ 5. loadQuiz 関数
// ===========================================
function loadQuiz() {
    // 解答フラグをリセット
    answered = false;
    // 「次の問題へ」「情報を見る」ボタンと情報表示エリアを非表示にする
    nextQuizButton.style.display = 'none';
    showMeaningButton.style.display = 'none';
    showAuthorButton.style.display = 'none';

    // 現代語訳・作者名表示エリアを非表示に戻す
    infoDisplayArea.style.display = 'none';
    meaningTextElement.textContent = '';
    authorTextElement.textContent = '';

    // HYAKUNIN_ISSHU_DATA からランダムに1つ歌を選ぶ
    const quizIndex = Math.floor(Math.random() * HYAKUNIN_ISSHU_DATA.length);
    currentQuiz = HYAKUNIN_ISSHU_DATA[quizIndex];

    // 問題として「下の句」を表示 (IDはそのまま表示)
    kamiNoKuElement.innerHTML = `
        <span class="quiz-id">第${currentQuiz.id}番:</span>
        <span class="quiz-text">${createRubyHtml(currentQuiz.shimoNoKu, currentQuiz.shimoNoKuKana)}</span>
    `;

    // 選択肢として「上の句」を準備
    let choices = [];
    const correctKamiNoKuHtml = createRubyHtml(currentQuiz.kamiNoKu, currentQuiz.kamiNoKuKana);
    choices.push(correctKamiNoKuHtml);

    // ダミーの選択肢を2つ選ぶ (上の句から選ぶ)
    while (choices.length < 3) {
        const dummyIndex = Math.floor(Math.random() * HYAKUNIN_ISSHU_DATA.length);
        const dummyKamiNoKuHtml = createRubyHtml(
            HYAKUNIN_ISSHU_DATA[dummyIndex].kamiNoKu,
            HYAKUNIN_ISSHU_DATA[dummyIndex].kamiNoKuKana
        );

        if (dummyKamiNoKuHtml !== correctKamiNoKuHtml && !choices.includes(dummyKamiNoKuHtml)) {
            choices.push(dummyKamiNoKuHtml);
        }
    }

    // 選択肢をシャッフル
    choices = shuffleArray(choices);

    // シャッフルされた選択肢をボタンに設定し、スタイルをリセット
    choiceButtons.forEach((button, index) => {
        button.innerHTML = choices[index];
        button.style.backgroundColor = '#ffdab9';
        button.style.border = '3px solid #cd5c5c';
        button.style.color = '#333';
        button.disabled = false;
        button.style.cursor = 'pointer';
    });

    // スコア表示を更新
    if (scoreDisplayElement) {
        scoreDisplayElement.textContent = `スコア: ${score}`;
    }
}

// ===========================================
// ★ 6. イベントリスナーの設定
// ===========================================

// 選択肢ボタンのクリック処理 (変更なし)
choiceButtons.forEach(button => {
    button.addEventListener('click', () => {
        if (answered) {
            return;
        }
        answered = true;

        choiceButtons.forEach(btn => {
            btn.disabled = true;
            btn.style.cursor = 'default';
        });

        const correctKamiNoKuHtml = createRubyHtml(currentQuiz.kamiNoKu, currentQuiz.kamiNoKuKana);
        const selectedKamiNoKuHtml = button.innerHTML;

        if (selectedKamiNoKuHtml === correctKamiNoKuHtml) {
            button.style.backgroundColor = '#90ee90';
            button.style.border = '3px solid #006400';
            score++;
            if (scoreDisplayElement) {
                scoreDisplayElement.textContent = `スコア: ${score}`;
            }
        } else {
            button.style.backgroundColor = '#ff6347';
            button.style.border = '3px solid #b22222';
            choiceButtons.forEach(btn => {
                if (btn.innerHTML === correctKamiNoKuHtml) {
                    btn.style.backgroundColor = '#90ee90';
                    btn.style.border = '3px solid #006400';
                }
            });
        }

        // 「次の問題へ」「情報を見る」ボタンを表示する
        nextQuizButton.style.display = 'block';
        showMeaningButton.style.display = 'inline-block';
        showAuthorButton.style.display = 'inline-block';

        // 【重要】解答後に情報エリアも一旦表示（まだ内容は空）
        infoDisplayArea.style.display = 'block';
    });
});

// 現代語訳ボタンのクリック処理 (トグル機能なし)
showMeaningButton.addEventListener('click', () => {
    meaningTextElement.textContent = `現代語訳: ${currentQuiz.translation}`;
    authorTextElement.textContent = ''; // 作者情報は消す
});

// 作者名ボタンのクリック処理 (トグル機能なし)
showAuthorButton.addEventListener('click', () => {
    authorTextElement.textContent = `作者: ${currentQuiz.author}`;
    meaningTextElement.textContent = ''; // 現代語訳は消す
});

// 「次の問題へ」ボタンがクリックされた時の処理
nextQuizButton.addEventListener('click', () => {
    loadQuiz();
});

// ===========================================
// ★ 7. アプリ起動時の処理（呼び出す関数を変更）
// ===========================================
loadDataAndInitialize();