document.addEventListener('DOMContentLoaded', () => {
  const welcomeScreen = document.getElementById('welcome-screen');
  const setupScreen = document.getElementById('setup-screen');
  const gameScreen = document.getElementById('game-screen');
  const startBtn = document.getElementById('start-btn');
  const playBtn = document.getElementById('play-btn');
  const playAgainBtn = document.getElementById('play-again-btn');

  const playerNameInput = document.getElementById('player-name');
  const gameModeSelect = document.getElementById('game-mode');
  const difficultySelect = document.getElementById('difficulty');
  const greeting = document.getElementById('greeting');
  const gameBoard = document.getElementById('game-board');
  const turnIndicator = document.getElementById('turn-indicator');

  const emojis = ['🍎','🍌','🍇','🍓','🍒','🍍','🥝','🍉','🥥','🍑','🍋','🍊'];
  let flippedCards = [];
  let matchedCards = [];
  let currentPlayer = 1;
  let mode = 'computer';
  let isComputerTurn = false;

  let player1Score = 0;
  let player2Score = 0;

  startBtn.addEventListener('click', () => {
    welcomeScreen.classList.add('hidden');
    setupScreen.classList.remove('hidden');
  });

  playBtn.addEventListener('click', () => {
    const name = playerNameInput.value.trim();
    mode = gameModeSelect.value;
    const difficulty = difficultySelect.value;

    if (!name) {
      alert("Please enter your name!");
      return;
    }

    setupScreen.classList.add('hidden');
    gameScreen.classList.remove('hidden');
    playAgainBtn.classList.add('hidden');

    greeting.textContent = `👋 Hello ${name}! You chose "${mode}" mode on "${difficulty}" difficulty. Let's play!`;

    let pairs = difficulty === 'easy' ? 4 : difficulty === 'medium' ? 8 : 12;
    let selectedEmojis = emojis.slice(0, pairs);
    let cards = [...selectedEmojis, ...selectedEmojis].sort(() => Math.random() - 0.5);

    gameBoard.innerHTML = '';
    gameBoard.style.gridTemplateColumns = `repeat(${Math.ceil(Math.sqrt(cards.length))}, 1fr)`;

    flippedCards = [];
    matchedCards = [];
    currentPlayer = 1;
    isComputerTurn = false;
    player1Score = 0;
    player2Score = 0;

    cards.forEach((emoji, index) => {
      const card = document.createElement('div');
      card.classList.add('card');
      card.dataset.emoji = emoji;
      card.dataset.index = index;
      card.textContent = '❓';
      card.addEventListener('click', () => handleCardClick(card));
      gameBoard.appendChild(card);
    });

    updateTurnIndicator();
  });

  function handleCardClick(card) {
    if (isComputerTurn || flippedCards.length === 2 || card.classList.contains('flipped') || matchedCards.includes(card)) return;

    card.textContent = card.dataset.emoji;
    card.classList.add('flipped');
    flippedCards.push(card);

    if (flippedCards.length === 2) {
      const [card1, card2] = flippedCards;
      if (card1.dataset.emoji === card2.dataset.emoji) {
        matchedCards.push(card1, card2);
        if (mode === 'friend') {
          currentPlayer === 1 ? player1Score++ : player2Score++;
        } else {
          player1Score++;
        }
        flippedCards = [];
        if (matchedCards.length === gameBoard.children.length) {
          setTimeout(declareWinner, 500);
        } else {
          updateTurnIndicator();
        }
      } else {
        setTimeout(() => {
          card1.textContent = '❓';
          card2.textContent = '❓';
          card1.classList.remove('flipped');
          card2.classList.remove('flipped');
          flippedCards = [];
          switchTurn();
        }, 1000);
      }
    }
  }

  function switchTurn() {
    if (mode === 'friend') {
      currentPlayer = currentPlayer === 1 ? 2 : 1;
      updateTurnIndicator();
    } else {
      isComputerTurn = true;
      updateTurnIndicator();
      setTimeout(computerTurn, 1000);
    }
  }

  function updateTurnIndicator() {
    if (mode === 'friend') {
      turnIndicator.textContent = `👤 Player ${currentPlayer}'s turn`;
    } else {
      turnIndicator.textContent = isComputerTurn ? `🤖 Computer's turn` : `🧠 Your turn`;
    }
  }

  function computerTurn() {
    let unflipped = Array.from(gameBoard.children).filter(card => !card.classList.contains('flipped') && !matchedCards.includes(card));
    if (unflipped.length < 2) return;

    let [card1, card2] = unflipped.sort(() => Math.random() - 0.5).slice(0, 2);

    card1.textContent = card1.dataset.emoji;
    card2.textContent = card2.dataset.emoji;
    card1.classList.add('flipped');
    card2.classList.add('flipped');

    flippedCards = [card1, card2];

    setTimeout(() => {
      if (card1.dataset.emoji === card2.dataset.emoji) {
        matchedCards.push(card1, card2);
        player2Score++;
        flippedCards = [];
        if (matchedCards.length === gameBoard.children.length) {
          declareWinner();
        } else {
          setTimeout(computerTurn, 1000);
        }
      } else {
        card1.textContent = '❓';
        card2.textContent = '❓';
        card1.classList.remove('flipped');
        card2.classList.remove('flipped');
        flippedCards = [];
        isComputerTurn = false;
        updateTurnIndicator();
      }
    }, 1000);
  }

  function declareWinner() {
    let winnerText = '';
    if (mode === 'friend') {
      if (player1Score > player2Score) {
        winnerText = '🎉 Player 1 wins!';
      } else if (player2Score > player1Score) {
        winnerText = '🎉 Player 2 wins!';
      } else {
        winnerText = '🤝 It\'s a tie!';
      }
    } else {
      if (player1Score > player2Score) {
        winnerText = '🎉 You win!';
      } else if (player2Score > player1Score) {
        winnerText = '🤖 Computer wins!';
      } else {
        winnerText = '🤝 It\'s a tie!';
      }
    }

    alert(`${winnerText}\nFinal Score:\nPlayer 1: ${player1Score}\n${mode === 'friend' ? 'Player 2' : 'Computer'}: ${player2Score}`);
    playAgainBtn.classList.remove('hidden');
  }

  playAgainBtn.addEventListener('click', () => {
    // Reset screens
    gameScreen.classList.add('hidden');
    setupScreen.classList.add('hidden');
    welcomeScreen.classList.remove('hidden');
    playAgainBtn.classList.add('hidden');

    // Reset game state
    flippedCards = [];
    matchedCards = [];
    currentPlayer = 1;
    isComputerTurn = false;
    player1Score = 0;
    player2Score = 0;
  });
});
