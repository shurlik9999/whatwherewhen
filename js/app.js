const { createApp } = Vue;

createApp({
    data() {
        return {
            scores: {
                experts: 0,
                viewers: 0
            },
            isSpinning: false,
            showSpinner: false,
            timeRemaining: 60,
            spinnerInterval: null,
            selectedSector: null,
            roundTimerActive: false,
            roundTime: 60,
            roundTimerInterval: null,
            roundTimerPaused: false,
            history: [],
            audioContext: null,
            gongSound: null,
            meetingAudio: null,
            volchokAudio: null,
            chgkSig1Audio: null,
            chgkSig2Audio: null,
            chgkSig3Audio: null,
            pauseAudios: [],
            currentPauseIndex: 0,
            isPausePlaying: false,
            blackBoxAudio: null,
            isBlackBoxPlaying: false,
            isMeetingPlaying: false
        }
    },
    methods: {
        incrementScore(team) {
            const previousScore = `${this.scores.experts}:${this.scores.viewers}`;
            this.scores[team]++;

            // Добавляем в историю
            this.history.push({
                winner: team,
                score: `${this.scores.experts}:${this.scores.viewers}`
            });

            // Анимация увеличения
            this.animateScoreChange(team);
        },

        animateScoreChange(team) {
            const element = event.target;
            element.classList.add('score-bounce');
            setTimeout(() => {
                element.classList.remove('score-bounce');
            }, 300);
        },

        resetScores() {
            if (confirm('Вы уверены, что хотите сбросить счет?')) {
                this.scores.experts = 0;
                this.scores.viewers = 0;
                this.history = [];
            }
        },

        playGong() {
            // Если аудио еще не создано, создаем его
            if (!this.gongAudio) {
                this.gongAudio = new Audio('audio/gong-1.mp3');
            }

            // Останавливаем предыдущее воспроизведение, если оно было
            this.gongAudio.currentTime = 0;

            // Воспроизводим аудио
            this.gongAudio.play().catch(error => {
                console.error('Ошибка воспроизведения гонга:', error);
            });

            // Визуальный эффект
            const btn = document.querySelector('.btn-gong');
            if (btn) {
                btn.classList.add('gong-active');
                setTimeout(() => {
                    btn.classList.remove('gong-active');
                }, 2000);
            }
        },

        playMeeting() {
            // Если аудио еще не создано, создаем его
            if (!this.meetingAudio) {
                this.meetingAudio = new Audio('audio/meeting.mp3');
            }

            // Если музыка сейчас играет - останавливаем её
            if (this.isMeetingPlaying) {
                this.meetingAudio.pause();
                this.meetingAudio.currentTime = 0;
                this.isMeetingPlaying = false;

                // Убираем визуальный эффект
                const btn = document.querySelector('.btn-meeting');
                if (btn) {
                    btn.classList.remove('meeting-active');
                }
            } else {
                // Если музыка не играет - запускаем её
                this.meetingAudio.currentTime = 0;
                this.meetingAudio.play().catch(error => {
                    console.error('Ошибка воспроизведения аудио:', error);
                });
                this.isMeetingPlaying = true;

                // Визуальный эффект
                const btn = document.querySelector('.btn-meeting');
                if (btn) {
                    btn.classList.add('meeting-active');
                }

                // Автоматически сбрасываем состояние когда трек закончится
                this.meetingAudio.onended = () => {
                    this.isMeetingPlaying = false;
                    const btn = document.querySelector('.btn-meeting');
                    if (btn) {
                        btn.classList.remove('meeting-active');
                    }
                };
            }
        },

        playPause() {
            // Создаем массив аудио файлов при первом вызове
            if (this.pauseAudios.length === 0) {
                for (let i = 1; i <= 4; i++) {
                    this.pauseAudios.push(new Audio(`audio/pause${i}.mp3`));
                }
            }

            // Получаем текущий аудио файл
            const currentAudio = this.pauseAudios[this.currentPauseIndex];

            // Если музыка сейчас играет - останавливаем её
            if (this.isPausePlaying) {
                currentAudio.pause();
                currentAudio.currentTime = 0;
                this.isPausePlaying = false;

                // Убираем визуальный эффект
                const btn = document.querySelector('.btn-pause');
                if (btn) {
                    btn.classList.remove('pause-active');
                }

                // Переходим к следующему файлу для следующего нажатия
                this.currentPauseIndex = (this.currentPauseIndex + 1) % 4;
            } else {
                // Если музыка не играет - запускаем её
                currentAudio.currentTime = 0;
                currentAudio.play().catch(error => {
                    console.error(`Ошибка воспроизведения pause${this.currentPauseIndex + 1}.mp3:`, error);
                });
                this.isPausePlaying = true;

                // Визуальный эффект
                const btn = document.querySelector('.btn-pause');
                if (btn) {
                    btn.classList.add('pause-active');
                }

                // Автоматически сбрасываем состояние когда трек закончится
                currentAudio.onended = () => {
                    this.isPausePlaying = false;
                    const btn = document.querySelector('.btn-pause');
                    if (btn) {
                        btn.classList.remove('pause-active');
                    }
                };
            }
        },

        playBlackBox() {
            // Если аудио еще не создано, создаем его
            if (!this.blackBoxAudio) {
                this.blackBoxAudio = new Audio('audio/yashik.mp3');
            }

            // Если музыка сейчас играет - останавливаем её
            if (this.isBlackBoxPlaying) {
                this.blackBoxAudio.pause();
                this.blackBoxAudio.currentTime = 0;
                this.isBlackBoxPlaying = false;

                // Убираем визуальный эффект
                const btn = document.querySelector('.btn-blackbox');
                if (btn) {
                    btn.classList.remove('blackbox-active');
                }
            } else {
                // Если музыка не играет - запускаем её
                this.blackBoxAudio.currentTime = 0;
                this.blackBoxAudio.play().catch(error => {
                    console.error('Ошибка воспроизведения черного ящика:', error);
                });
                this.isBlackBoxPlaying = true;

                // Визуальный эффект
                const btn = document.querySelector('.btn-blackbox');
                if (btn) {
                    btn.classList.add('blackbox-active');
                }

                // Автоматически сбрасываем состояние когда трек закончится
                this.blackBoxAudio.onended = () => {
                    this.isBlackBoxPlaying = false;
                    const btn = document.querySelector('.btn-blackbox');
                    if (btn) {
                        btn.classList.remove('blackbox-active');
                    }
                };
            }
        },

        createGongSound() {
            if (!this.audioContext) {
                this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            }

            const context = this.audioContext;
            const currentTime = context.currentTime;

            // Основной тон
            const oscillator1 = context.createOscillator();
            const gainNode1 = context.createGain();

            oscillator1.type = 'sine';
            oscillator1.frequency.setValueAtTime(200, currentTime);
            oscillator1.frequency.exponentialRampToValueAtTime(100, currentTime + 2);

            gainNode1.gain.setValueAtTime(0.3, currentTime);
            gainNode1.gain.exponentialRampToValueAtTime(0.01, currentTime + 2);

            oscillator1.connect(gainNode1);
            gainNode1.connect(context.destination);

            oscillator1.start(currentTime);
            oscillator1.stop(currentTime + 2);

            // Гармоники
            const oscillator2 = context.createOscillator();
            const gainNode2 = context.createGain();

            oscillator2.type = 'sine';
            oscillator2.frequency.setValueAtTime(400, currentTime);
            oscillator2.frequency.exponentialRampToValueAtTime(200, currentTime + 1.5);

            gainNode2.gain.setValueAtTime(0.2, currentTime);
            gainNode2.gain.exponentialRampToValueAtTime(0.01, currentTime + 1.5);

            oscillator2.connect(gainNode2);
            gainNode2.connect(context.destination);

            oscillator2.start(currentTime);
            oscillator2.stop(currentTime + 1.5);

            // Визуальный эффект
            document.querySelector('.btn-gong').classList.add('gong-active');
            setTimeout(() => {
                document.querySelector('.btn-gong').classList.remove('gong-active');
            }, 2000);
        },

        toggleSpinner() {
            if (!this.isSpinning) {
                this.showSpinner = true;
                this.startSpinner();
            }
        },

        startSpinner() {
            this.isSpinning = true;
            this.timeRemaining = 40;
            this.selectedSector = null;

            // Воспроизводим звук волчка
            if (!this.volchokAudio) {
                this.volchokAudio = new Audio('audio/volchok.mp3');
            }
            this.volchokAudio.currentTime = 0;
            this.volchokAudio.play().catch(error => {
                console.error('Ошибка воспроизведения звука волчка:', error);
            });

            // Таймер обратного отсчета
            this.spinnerInterval = setInterval(() => {
                this.timeRemaining--;
                if (this.timeRemaining <= 0) {
                    this.stopSpinner();
                }
            }, 1000);
        },

        stopSpinner() {
            this.isSpinning = false;
            clearInterval(this.spinnerInterval);

            // Выбираем случайный сектор
            this.selectedSector = Math.floor(Math.random() * 13) + 1;

            // Играем звук гонга
            this.playGong();
        },

        closeSpinner() {
            this.showSpinner = false;
            this.selectedSector = null;
        },

        toggleRoundTimer() {
            this.roundTimerActive = !this.roundTimerActive;
            if (!this.roundTimerActive) {
                this.stopRoundTimer();
            }
        },

        startRoundTimer() {
            this.stopRoundTimer(); // Останавливаем предыдущий таймер
            this.roundTime = 60;
            this.roundTimerPaused = false;

            // Воспроизводим сигнал начала обсуждения
            this.playChgkSignal(1);

            this.roundTimerInterval = setInterval(() => {
                if (!this.roundTimerPaused) {
                    this.roundTime--;

                    // Сигнал на 45 секунде (осталось 15 секунд)
                    if (this.roundTime === 15) {
                        this.playChgkSignal(2);
                    }

                    // Сигнал окончания времени
                    if (this.roundTime <= 0) {
                        this.playChgkSignal(3);
                        this.stopRoundTimer();
                    }
                }
            }, 1000);
        },

        playChgkSignal(signalNumber) {
            let audio = null;

            switch(signalNumber) {
                case 1:
                    if (!this.chgkSig1Audio) {
                        this.chgkSig1Audio = new Audio('audio/chgk2_sig1.mp3');
                    }
                    audio = this.chgkSig1Audio;
                    break;
                case 2:
                    if (!this.chgkSig2Audio) {
                        this.chgkSig2Audio = new Audio('audio/chgk2_sig2.mp3');
                    }
                    audio = this.chgkSig2Audio;
                    break;
                case 3:
                    if (!this.chgkSig3Audio) {
                        this.chgkSig3Audio = new Audio('audio/chgk2_sig3.mp3');
                    }
                    audio = this.chgkSig3Audio;
                    break;
            }

            if (audio) {
                audio.currentTime = 0;
                audio.play().catch(error => {
                    console.error(`Ошибка воспроизведения сигнала ${signalNumber}:`, error);
                });
            }
        },

        pauseRoundTimer() {
            this.roundTimerPaused = !this.roundTimerPaused;
        },

        stopRoundTimer() {
            if (this.roundTimerInterval) {
                clearInterval(this.roundTimerInterval);
                this.roundTimerInterval = null;
            }
            this.roundTime = 60;
            this.roundTimerPaused = false;
        },

        formatTime(seconds) {
            const mins = Math.floor(seconds / 60);
            const secs = seconds % 60;
            return `${mins}:${secs.toString().padStart(2, '0')}`;
        }
    },
    beforeUnmount() {
        if (this.spinnerInterval) {
            clearInterval(this.spinnerInterval);
        }
        if (this.roundTimerInterval) {
            clearInterval(this.roundTimerInterval);
        }
    }
}).mount('#app');

console.log('Приложение "Что? Где? Когда?" успешно загружено');

