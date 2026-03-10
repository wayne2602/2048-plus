// UI交互和事件处理

document.addEventListener('DOMContentLoaded', function() {
    // 初始化游戏
    initGame();
    
    // 设置键盘控制
    setupKeyboardControls();
    
    // 设置按钮事件
    setupButtonEvents();
    
    // 设置模式切换
    setupModeSwitching();
    
    // 设置道具点击事件
    setupPowerUpEvents();
    
    // 设置弹窗事件
    setupModalEvents();
    
    // 设置分享按钮
    setupShareButtons();
});

function initGame() {
    console.log('游戏初始化完成！');
    
    // 显示欢迎消息
    setTimeout(() => {
        console.log('欢迎游玩数字消除2048+！使用方向键或WASD移动方块。');
    }, 1000);
}

function setupKeyboardControls() {
    document.addEventListener('keydown', function(event) {
        let direction = null;
        
        switch(event.key) {
            case 'ArrowUp':
            case 'w':
            case 'W':
                direction = 'up';
                break;
            case 'ArrowDown':
            case 's':
            case 'S':
                direction = 'down';
                break;
            case 'ArrowLeft':
            case 'a':
            case 'A':
                direction = 'left';
                break;
            case 'ArrowRight':
            case 'd':
            case 'D':
                direction = 'right';
                break;
        }
        
        if (direction) {
            event.preventDefault();
            game.move(direction);
        }
    });
}

function setupButtonEvents() {
    // 新游戏按钮
    document.getElementById('new-game').addEventListener('click', function() {
        game.resetGame();
        showMessage('新游戏开始！');
    });
    
    // 提示按钮
    document.getElementById('hint').addEventListener('click', function() {
        showHint();
    });
    
    // 音效切换按钮
    document.getElementById('sound-toggle').addEventListener('click', function() {
        toggleSound();
    });
}

function setupModeSwitching() {
    const modeButtons = document.querySelectorAll('.mode-btn');
    
    modeButtons.forEach(button => {
        button.addEventListener('click', function() {
            // 移除所有按钮的active类
            modeButtons.forEach(btn => btn.classList.remove('active'));
            
            // 给当前按钮添加active类
            this.classList.add('active');
            
            // 设置游戏模式
            const mode = this.dataset.mode;
            game.setGameMode(mode);
            
            // 显示模式切换消息
            const modeNames = {
                'classic': '经典模式',
                'timed': '限时挑战',
                'endless': '无尽模式'
            };
            showMessage(`已切换到${modeNames[mode]}！`);
        });
    });
}

function setupPowerUpEvents() {
    const powerUpItems = document.querySelectorAll('.powerup-item');
    
    powerUpItems.forEach(item => {
        item.addEventListener('click', function() {
            const powerUp = this.dataset.powerup;
            
            if (game.usePowerUp(powerUp)) {
                const powerUpNames = {
                    'shuffle': '洗牌',
                    'undo': '撤销',
                    'bomb': '炸弹'
                };
                showMessage(`使用了${powerUpNames[powerUp]}道具！`);
                
                // 添加点击效果
                this.style.transform = 'scale(0.95)';
                setTimeout(() => {
                    this.style.transform = '';
                }, 200);
            } else {
                showMessage('道具数量不足！');
            }
        });
    });
}

function setupModalEvents() {
    // 游戏结束弹窗
    document.getElementById('play-again').addEventListener('click', function() {
        document.getElementById('game-over-modal').style.display = 'none';
        game.resetGame();
    });
    
    document.getElementById('share-score').addEventListener('click', function() {
        shareScore();
    });
    
    // 胜利弹窗
    document.getElementById('continue-playing').addEventListener('click', function() {
        document.getElementById('win-modal').style.display = 'none';
        game.gameWon = false;
    });
    
    document.getElementById('new-game-win').addEventListener('click', function() {
        document.getElementById('win-modal').style.display = 'none';
        game.resetGame();
    });
    
    // 点击弹窗外部关闭
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        modal.addEventListener('click', function(event) {
            if (event.target === this) {
                this.style.display = 'none';
            }
        });
    });
}

function setupShareButtons() {
    const shareButtons = document.querySelectorAll('.share-btn');
    
    shareButtons.forEach(button => {
        button.addEventListener('click', function() {
            const platform = this.classList[1]; // wechat, qq, weibo
            
            const shareData = {
                title: '数字消除2048+',
                text: `我在数字消除2048+游戏中获得了${game.score}分！快来挑战吧！`,
                url: window.location.href
            };
            
            switch(platform) {
                case 'wechat':
                    showMessage('微信分享功能需要微信客户端支持');
                    break;
                case 'qq':
                    showMessage('QQ分享功能需要QQ客户端支持');
                    break;
                case 'weibo':
                    showMessage('微博分享功能需要微博客户端支持');
                    break;
            }
            
            // 模拟分享成功
            setTimeout(() => {
                showMessage('分享成功！感谢你的支持！');
            }, 1000);
        });
    });
}

function showHint() {
    // 简单的提示逻辑：建议一个移动方向
    const directions = ['上', '下', '左', '右'];
    const randomDirection = directions[Math.floor(Math.random() * directions.length)];
    
    showMessage(`试试向${randomDirection}移动！`);
    
    // 添加视觉提示效果
    const hintBtn = document.getElementById('hint');
    hintBtn.style.backgroundColor = '#ffc107';
    hintBtn.style.color = '#000';
    
    setTimeout(() => {
        hintBtn.style.backgroundColor = '';
        hintBtn.style.color = '';
    }, 1000);
}

function toggleSound() {
    const soundBtn = document.getElementById('sound-toggle');
    const icon = soundBtn.querySelector('i');
    
    if (icon.classList.contains('fa-volume-up')) {
        icon.classList.remove('fa-volume-up');
        icon.classList.add('fa-volume-mute');
        showMessage('音效已关闭');
    } else {
        icon.classList.remove('fa-volume-mute');
        icon.classList.add('fa-volume-up');
        showMessage('音效已开启');
    }
}

function showMessage(message) {
    // 创建一个临时消息提示
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message-toast';
    messageDiv.textContent = message;
    messageDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: rgba(0, 0, 0, 0.8);
        color: white;
        padding: 12px 20px;
        border-radius: 8px;
        z-index: 10000;
        animation: slideIn 0.3s ease;
    `;
    
    document.body.appendChild(messageDiv);
    
    // 3秒后移除
    setTimeout(() => {
        messageDiv.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            document.body.removeChild(messageDiv);
        }, 300);
    }, 3000);
}

function shareScore() {
    const score = game.score;
    const shareText = `我在数字消除2048+游戏中获得了${score.toLocaleString()}分！你能超越我吗？`;
    
    if (navigator.share) {
        navigator.share({
            title: '数字消除2048+',
            text: shareText,
            url: window.location.href
        }).then(() => {
            showMessage('分享成功！');
        }).catch(() => {
            copyToClipboard(shareText + ' ' + window.location.href);
        });
    } else {
        copyToClipboard(shareText + ' ' + window.location.href);
    }
}

function copyToClipboard(text) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
    
    showMessage('分享链接已复制到剪贴板！');
}

// 添加CSS动画
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
    
    .message-toast {
        font-family: 'Noto Sans SC', sans-serif;
        font-size: 14px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    }
`;
document.head.appendChild(style);