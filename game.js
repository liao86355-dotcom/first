class Game1024 {
    constructor() {
        this.board = [];
        this.score = 0;
        this.bestScore = localStorage.getItem('best1024Score') || 0;
        this.gameOver = false;
        this.won = false;
        this.history = [];
        
        this.boardElement = document.getElementById('gameBoard');
        this.scoreElement = document.getElementById('score');
        this.bestElement = document.getElementById('best');
        this.statusElement = document.getElementById('status');
        
        this.bestElement.textContent = this.bestScore;
        
        this.initBoard();
        this.setupEventListeners();
        this.render();
    }

    initBoard() {
        this.board = Array(16).fill(0);
        this.addNewTile();
        this.addNewTile();
        this.gameOver = false;
        this.won = false;
        this.statusElement.className = 'status';
    }

    addNewTile() {
        const emptyIndices = this.board
            .map((val, idx) => val === 0 ? idx : null)
            .filter(val => val !== null);
        
        if (emptyIndices.length === 0) return;
        
        const randomIndex = emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
        const value = Math.random() < 0.9 ? 2 : 4;
        this.board[randomIndex] = value;
    }

    move(direction) {
        if (this.gameOver || this.won) return;

        this.history.push(JSON.parse(JSON.stringify(this.board)));
        const oldBoard = JSON.parse(JSON.stringify(this.board));
        
        this.board = this.slideAndMerge(this.board, direction);

        if (JSON.stringify(oldBoard) !== JSON.stringify(this.board)) {
            this.addNewTile();
        } else {
            this.history.pop();
        }

        this.updateScore();
        this.checkGameState();
        this.render();
    }

    slideAndMerge(board, direction) {
        const newBoard = [...board];
        
        for (let i = 0; i < 4; i++) {
            let line = this.getLine(newBoard, i, direction);
            line = this.mergeLine(line);
            newBoard = this.setLine(newBoard, i, direction, line);
        }
        
        return newBoard;
    }

    getLine(board, index, direction) {
        const line = [];
        
        if (direction === 'left' || direction === 'right') {
            for (let i = 0; i < 4; i++) {
                line.push(board[index * 4 + i]);
            }
            if (direction === 'right') line.reverse();
        } else {
            for (let i = 0; i < 4; i++) {
                line.push(board[i * 4 + index]);
            }
            if (direction === 'down') line.reverse();
        }
        
        return line;
    }

    mergeLine(line) {
        line = line.filter(val => val !== 0);
        
        for (let i = 0; i < line.length - 1; i++) {
            if (line[i] === line[i + 1]) {
                line[i] *= 2;
                this.score += line[i];
                line.splice(i + 1, 1);
            }
        }
        
        while (line.length < 4) {
            line.push(0);
        }
        
        return line;
    }

    setLine(board, index, direction, line) {
        const newBoard = [...board];
        
        if (direction === 'right') line.reverse();
        if (direction === 'down') line.reverse();
        
        if (direction === 'left' || direction === 'right') {
            for (let i = 0; i < 4; i++) {
                newBoard[index * 4 + i] = line[i];
            }
        } else {
            for (let i = 0; i < 4; i++) {
                newBoard[i * 4 + index] = line[i];
            }
        }
        
        return newBoard;
    }

    updateScore() {
        this.scoreElement.textContent = this.score;
        
        if (this.score > this.bestScore) {
            this.bestScore = this.score;
            this.bestElement.textContent = this.bestScore;
            localStorage.setItem('best1024Score', this.bestScore);
        }
    }

    checkGameState() {
        if (this.board.includes(1024) && !this.won) {
            this.won = true;
            this.statusElement.className = 'status won';
            this.statusElement.textContent = '🎉 恭喜！你赢得了游戏！';
        }

        if (this.canMove()) return;

        this.gameOver = true;
        this.statusElement.className = 'status game-over';
        this.statusElement.textContent = '💀 游戏结束！没有可用的移动。';
    }

    canMove() {
        const testBoard = [...this.board];
        
        for (const direction of ['left', 'right', 'up', 'down']) {
            const newBoard = this.slideAndMerge([...testBoard], direction);
            if (JSON.stringify(testBoard) !== JSON.stringify(newBoard)) {
                return true;
            }
        }
        
        return false;
    }

    undo() {
        if (this.history.length === 0) return;
        
        this.board = this.history.pop();
        this.render();
    }

    reset() {
        this.score = 0;
        this.history = [];
        this.scoreElement.textContent = '0';
        this.initBoard();
        this.render();
    }

    render() {
        this.boardElement.innerHTML = '';
        
        for (let i = 0; i < 16; i++) {
            const tile = document.createElement('div');
            const value = this.board[i];
            
            tile.className = 'tile';
            
            if (value === 0) {
                tile.className += ' empty';
            } else {
                if (value > 2048) {
                    tile.className += ' tile-2048-plus';
                } else {
                    tile.className += ` tile-${value}`;
                }
                tile.textContent = value;
            }
            
            this.boardElement.appendChild(tile);
        }
    }

    setupEventListeners() {
        document.addEventListener('keydown', (e) => {
            const keyMap = {
                'ArrowLeft': 'left',
                'ArrowRight': 'right',
                'ArrowUp': 'up',
                'ArrowDown': 'down',
                'a': 'left',
                'A': 'left',
                'd': 'right',
                'D': 'right',
                'w': 'up',
                'W': 'up',
                's': 'down',
                'S': 'down'
            };
            
            if (keyMap[e.key]) {
                e.preventDefault();
                this.move(keyMap[e.key]);
            }
        });

        document.getElementById('newGameBtn').addEventListener('click', () => {
            this.reset();
        });

        document.getElementById('undoBtn').addEventListener('click', () => {
            this.undo();
        });
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new Game1024();
});
