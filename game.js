// 数字消除2048+ - 游戏核心逻辑

class Game2048 {
    constructor() {
        this.gridSize = 4;
        this.grid = [];
        this.score = 0;
        this.bestScore = localStorage.getItem('bestScore2048') || 0;
        this.gameOver = false;
        this.gameWon = false;
        this.moves = [];
        this.gameMode = 'classic';
        this.timer = 60;
        this.timerInterval = null;
        
        this.powerUps = {
            shuffle: 3,
            undo: 5,
            bomb: 2
        };
        
        this.init();
    }
    
    init() {
        this.createGrid();
        this.addRandomTile();
        this.addRandomTile();
        this.updateUI();
    }
    
    createGrid() {
        this.grid = Array(this.gridSize).fill().map(() => Array(this.gridSize).fill(0));
    }
    
    addRandomTile() {
        const emptyCells = [];
        for (let row = 0; row < this.gridSize; row++) {
            for (let col = 0; col < this.gridSize; col++) {
                if (this.grid[row][col] === 0) {
                    emptyCells.push({ row, col });
                }
            }
        }
        
        if (emptyCells.length > 0) {
            const { row, col } = emptyCells[Math.floor(Math.random() * emptyCells.length)];
            this.grid[row][col] = Math.random() < 0.9 ? 2 : 4;
            return { row, col, value: this.grid[row][col] };
        }
        return null;
    }
    
    move(direction) {
        if (this.gameOver || this.gameWon) return false;
        
        // 保存当前状态用于撤销
        const prevState = {
            grid: JSON.parse(JSON.stringify(this.grid)),
            score: this.score
        };
        
        let moved = false;
        const size = this.gridSize;
        
        // 根据方向移动
        switch(direction) {
            case 'up':
                for (let col = 0; col < size; col++) {
                    const column = [];
                    for (let row = 0; row < size; row++) {
                        column.push(this.grid[row][col]);
                    }
                    const newColumn = this.slideAndMerge(column);
                    if (JSON.stringify(column) !== JSON.stringify(newColumn)) {
                        moved = true;
                    }
                    for (let row = 0; row < size; row++) {
                        this.grid[row][col] = newColumn[row];
                    }
                }
                break;
                
            case 'down':
                for (let col = 0; col < size; col++) {
                    const column = [];
                    for (let row = size - 1; row >= 0; row--) {
                        column.push(this.grid[row][col]);
                    }
                    const newColumn = this.slideAndMerge(column);
                    if (JSON.stringify(column) !== JSON.stringify(newColumn)) {
                        moved = true;
                    }
                    for (let row = 0; row < size; row++) {
                        this.grid[size - 1 - row][col] = newColumn[row];
                    }
                }
                break;
                
            case 'left':
                for (let row = 0; row < size; row++) {
                    const rowArray = this.grid[row];
                    const newRow = this.slideAndMerge(rowArray);
                    if (JSON.stringify(rowArray) !== JSON.stringify(newRow)) {
                        moved = true;
                    }
                    this.grid[row] = newRow;
                }
                break;
                
            case 'right':
                for (let row = 0; row < size; row++) {
                    const rowArray = [...this.grid[row]].reverse();
                    const newRow = this.slideAndMerge(rowArray);
                    if (JSON.stringify(rowArray) !== JSON.stringify(newRow)) {
                        moved = true;
                    }
                    this.grid[row] = newRow.reverse();
                }
                break;
        }
        
        if (moved) {
            this.moves.push(prevState);
            if (this.moves.length > 10) {
                this.moves.shift();
            }
            
            const newTile = this.addRandomTile();
            this.updateUI();
            
            // 检查游戏状态
            this.checkGameState();
            
            // 触发移动音效
            this.playSound('move');
            
            return { moved: true, newTile };
        }
        
        return { moved: false };
    }
    
    slideAndMerge(line) {
        // 移除0，合并相同数字
        let filtered = line.filter(cell => cell !== 0);
        
        // 合并相邻相同数字
        for (let i = 0; i < filtered.length - 1; i++) {
            if (filtered[i] === filtered[i + 1]) {
                filtered[i] *= 2;
                this.score += filtered[i];
                filtered.splice(i + 1, 1);
            }
        }
        
        // 补全0
        while (filtered.length < this.gridSize) {
            filtered.push(0);
        }
        
        return filtered;
    }
    
    checkGameState() {
        // 检查是否达到2048
        for (let row = 0; row < this.gridSize; row++) {
            for (let col = 0; col < this.gridSize; col++) {
                if (this.grid[row][col] === 2048) {
                    this.gameWon = true;
                    this.showWinModal();
                    return;
                }
            }
        }
        
        // 检查是否还有空位
        for (let row = 0; row < this.gridSize; row++) {
            for (let col = 0; col < this.gridSize; col++) {
                if (this.grid[row][col] === 0) {
                    return;
                }
            }
        }
        
        // 检查是否还能移动
        for (let row = 0; row < this.gridSize; row++) {
            for (let col = 0; col < this.gridSize; col++) {
                const current = this.grid[row][col];
                
                // 检查右侧
                if (col < this.gridSize - 1 && this.grid[row][col + 1] === current) {
                    return;
                }
                
                // 检查下方
                if (row < this.gridSize - 1 && this.grid[row + 1][col] === current) {
                    return;
                }
            }
        }
        
        this.gameOver = true;
        this.showGameOverModal();
    }
    
    updateUI() {
        // 更新分数显示
        document.getElementById('score').textContent = this.score.toLocaleString();
        document.getElementById('best-score').textContent = this.bestScore.toLocaleString();
        
        // 更新最高分
        if (this.score > this.bestScore) {
            this.bestScore = this.score;
            localStorage.setItem('bestScore2048', this.bestScore);
        }
        
        // 更新道具数量
        document.getElementById('shuffle-count').textContent = this.powerUps.shuffle;
        document.getElementById('undo-count').textContent = this.powerUps.undo;
        document.getElementById('bomb-count').textContent = this.powerUps.bomb;
        
        // 更新游戏棋盘
        this.renderGrid();
    }
    
    renderGrid() {
        const gameBoard = document.getElementById('game-board');
        gameBoard.innerHTML = '';
        
        // 创建网格单元格
        for (let row = 0; row < this.gridSize; row++) {
            for (let col = 0; col < this.gridSize; col++) {
                const cell = document.createElement('div');
                cell.className = 'grid-cell';
                cell.dataset.row = row;
                cell.dataset.col = col;
                gameBoard.appendChild(cell);
            }
        }
        
        // 添加数字方块
        for (let row = 0; row < this.gridSize; row++) {
            for (let col = 0; col < this.gridSize; col++) {
                const value = this.grid[row][col];
                if (value > 0) {
                    const tile = document.createElement('div');
                    tile.className = `tile tile-${value}`;
                    tile.textContent = value;
                    tile.style.left = `calc(${col} * (25% + 15px) + 15px)`;
                    tile.style.top = `calc(${row} * (25% + 15px) + 15px)`;
                    gameBoard.appendChild(tile);
                }
            }
        }
    }
    
    startTimer() {
        if (this.gameMode === 'timed') {
            this.timer = 60;
            document.getElementById('timer-box').style.display = 'block';
            
            this.timerInterval = setInterval(() => {
                this.timer--;
                document.getElementById('timer').textContent = this.timer;
                
                if (this.timer <= 0) {
                    clearInterval(this.timerInterval);
                    this.gameOver = true;
                    this.showGameOverModal();
                }
            }, 1000);
        }
    }
    
    usePowerUp(powerUp) {
        if (this.powerUps[powerUp] > 0) {
            this.powerUps[powerUp]--;
            
            switch(powerUp) {
                case 'shuffle':
                    this.shuffleTiles();
                    break;
                case 'undo':
                    this.undoMove();
                    break;
                case 'bomb':
                    this.useBomb();
                    break;
            }
            
            this.updateUI();
            this.playSound('powerup');
            return true;
        }
        return false;
    }
    
    shuffleTiles() {
        // 收集所有非零方块
        const tiles = [];
        for (let row = 0; row < this.gridSize; row++) {
            for (let col = 0; col < this.gridSize; col++) {
                if (this.grid[row][col] > 0) {
                    tiles.push(this.grid[row][col]);
                    this.grid[row][col] = 0;
                }
            }
        }
        
        // 随机重新放置
        tiles.forEach(value => {
            const emptyCells = [];
            for (let row = 0; row < this.gridSize; row++) {
                for (let col = 0; col < this.gridSize; col++) {
                    if (this.grid[row][col] === 0) {
                        emptyCells.push({ row, col });
                    }
                }
            }
            
            if (emptyCells.length > 0) {
                const { row, col } = emptyCells[Math.floor(Math.random() * emptyCells.length)];
                this.grid[row][col] = value;
            }
        });
    }
    
    undoMove() {
        if (this.moves.length > 0) {
            const prevState = this.moves.pop();
            this.grid = prevState.grid;
            this.score = prevState.score;
        }
    }
    
    useBomb() {
        // 移除一个随机方块
        const nonZeroCells = [];
        for (let row = 0; row < this.gridSize; row++) {
            for (let col = 0; col < this.gridSize; col++) {
                if (this.grid[row][col] > 0) {
                    nonZeroCells.push({ row, col });
                }
            }
        }
        
        if (nonZeroCells.length > 0) {
            const { row, col } = nonZeroCells[Math.floor(Math.random() * nonZeroCells.length)];
            this.grid[row][col] = 0;
        }
    }
    
    resetGame() {
        this.grid = [];
        this.score = 0;
        this.gameOver = false;
        this.gameWon = false;
        this.moves = [];
        
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
        }
        
        this.init();
        
        if (this.gameMode === 'timed') {
            this.startTimer();
        }
        
        this.playSound('reset');
    }
    
    setGameMode(mode) {
        this.gameMode = mode;
        
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            document.getElementById('timer-box').style.display = 'none';
        }
        
        if (mode === 'timed') {
            this.startTimer();
        }
        
        this.resetGame();
    }
    
    showGameOverModal() {
        document.getElementById('final-score').textContent = this.score.toLocaleString();
        document.getElementById('game-over-modal').style.display = 'flex';
        this.playSound('gameover');
    }
    
    showWinModal() {
        document.getElementById('win-modal').style.display = 'flex';
        this.playSound('win');
    }
    
    playSound(soundType) {
        // 这里可以添加音效
        console.log(`播放音效: ${soundType}`);
    }
}

// 创建游戏实例
const game = new Game2048();