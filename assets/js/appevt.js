(function () {
    function initGame() {
    var GAME_DURATION = 10000;
    var FALL_DURATION = 2800;
    var SPAWN_COUNT = 20;
    var SPAWN_INTERVAL = 400;
    var MIN_GAP_PERCENT = 24;
    var SCALE_MIN = 0.5;
    var SCALE_MAX = 1.35;
    var BUBBLE_LOTTIE_PATH = './assets/images/prj01/bubble.json';
    var IMG_HIDE_DELAY = 300;
    var PRD_SRC = [
        './assets/images/prj01/prd_01.png',
        './assets/images/prj01/prd_02.png',
        './assets/images/prj01/prd_03.png',
        './assets/images/prj01/prd_04.png',
        './assets/images/prj01/prd_05.png',
        './assets/images/prj01/prd_06.png',
        './assets/images/prj01/prd_07.png',
        './assets/images/prj01/prd_08.png',
        './assets/images/prj01/prd_09.png'
    ];
    var LANE_SPREAD = {
        1: { start: 0, end: -40 },
        2: { start: 0, end: 0 },
        3: { start: 0, end: 40 },
    };

    var gameReadyDisplay = document.getElementById('gameReadyDisplay');
    var gameOverDisplay = document.getElementById('gameOverDisplay');
    var gameStartBtn = document.getElementById('gameStartBtn');
    var gameReplayBtn = document.getElementById('gameReplayBtn');
    var timeEl = document.querySelector('.appevt__game__cont .time');
    var totalEl = document.querySelector('.appevt__game__cont .total');
    var prdlistEl = document.getElementById('appevtGamePrdlist');
    var prdEls = prdlistEl ? prdlistEl.querySelectorAll('.prd') : [];

    var gameRunning = false;
    var catchCount = 0;
    var gameStartTime = 0;
    var rafId = null;
    var spawnTimers = [];
    var activeItems = [];

    function formatTime(ms) {
        var sec = Math.floor(ms / 1000);
        var cs = Math.floor((ms % 1000) / 10);
        return sec + ':' + String(cs).padStart(2, '0');
    }

    function toVw(px) {
        return (px / 750) * 100 + 'vw';
    }

    function getLaneTranslateX(lane, progress) {
        var spread = LANE_SPREAD[lane];
        var offsetPx = spread.start + (spread.end - spread.start) * progress;
        return toVw(offsetPx);
    }

    function clearImgHideTimer(prd) {
        if (prd._imgHideTimer) {
            clearTimeout(prd._imgHideTimer);
            prd._imgHideTimer = null;
        }
    }

    function resetBubble(prd) {
        var bubble = prd.querySelector('.bubble');
        var img = prd.querySelector('img');

        clearImgHideTimer(prd);

        if (bubble) {
            if (bubble._bubbleAnim) {
                bubble._bubbleAnim.destroy();
                bubble._bubbleAnim = null;
            }
            bubble.innerHTML = '';
            bubble.style.display = 'none';
        }

        if (img) img.style.opacity = '1';
        prd.classList.remove('is-catching');
    }

    function resetProducts() {
        activeItems = [];

        prdEls.forEach(function (prd) {
            resetBubble(prd);
            prd.classList.remove('is-active', 'is-caught', 'line1', 'line2', 'line3');
            prd.style.top = '0%';
            prd.style.transform = 'translateX(0vw) scale(' + SCALE_MIN + ')';
            prd.style.zIndex = '1';
        });
    }

    function getItemTopPercent(startTime, now) {
        var elapsed = now - startTime;
        return Math.min(100, (elapsed / FALL_DURATION) * 100);
    }

    function canSpawnOnLane(lane, now) {
        for (var i = 0; i < activeItems.length; i++) {
            var item = activeItems[i];
            if (item.lane !== lane || item.caught) continue;

            var topPercent = getItemTopPercent(item.startTime, now);
            if (topPercent < MIN_GAP_PERCENT) return false;
        }
        return true;
    }

    function pickLane(now) {
        var lanes = [1, 2, 3].sort(function () {
            return Math.random() - 0.5;
        });

        for (var i = 0; i < lanes.length; i++) {
            if (canSpawnOnLane(lanes[i], now)) return lanes[i];
        }

        var bestLane = 1;
        var bestTop = -1;

        lanes.forEach(function (lane) {
            var laneTop = 100;

            activeItems.forEach(function (item) {
                if (item.lane !== lane || item.caught) return;
                var topPercent = getItemTopPercent(item.startTime, now);
                laneTop = Math.min(laneTop, topPercent);
            });

            if (laneTop > bestTop) {
                bestTop = laneTop;
                bestLane = lane;
            }
        });

        return bestLane;
    }

    function updateProductView(item, now) {
        var topPercent = getItemTopPercent(item.startTime, now);
        var progress = topPercent / 100;
        var scale = SCALE_MIN + progress * (SCALE_MAX - SCALE_MIN);
        var translateX = getLaneTranslateX(item.lane, progress);

        item.el.style.top = topPercent + '%';
        item.el.style.transform = 'translateX(' + translateX + ') scale(' + scale + ')';
        item.el.style.zIndex = String(Math.floor(topPercent) + 1);

        if (topPercent >= 100 && !item.caught) {
            item.el.classList.remove('is-active');
            item.finished = true;
        }
    }

    function getAvailablePrdEl() {
        for (var i = 0; i < prdEls.length; i++) {
            if (prdEls[i].classList.contains('is-catching')) continue;

            var isBusy = false;

            for (var j = 0; j < activeItems.length; j++) {
                var item = activeItems[j];
                if (item.el === prdEls[i] && !item.caught && !item.finished) {
                    isBusy = true;
                    break;
                }
            }

            if (!isBusy) return prdEls[i];
        }

        return null;
    }

    function spawnProduct() {
        if (!gameRunning) return;

        var prd = getAvailablePrdEl();
        if (!prd) return;

        var now = performance.now();
        var lane = pickLane(now);
        var img = prd.querySelector('img');
        var randomIndex = Math.floor(Math.random() * PRD_SRC.length);

        if (img) img.src = PRD_SRC[randomIndex];

        var item = {
            el: prd,
            lane: lane,
            startTime: now,
            caught: false,
            finished: false,
        };

        prd.classList.remove('line1', 'line2', 'line3', 'is-caught', 'is-catching');
        prd.classList.add('line' + lane, 'is-active');
        resetBubble(prd);
        prd.style.top = '0%';
        prd.style.transform = 'translateX(0vw) scale(' + SCALE_MIN + ')';

        activeItems.push(item);
    }

    function clearGameTimers() {
        spawnTimers.forEach(function (timerId) {
            clearTimeout(timerId);
        });
        spawnTimers = [];

        if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = null;
        }
    }

    function gameLoop(now) {
        if (!gameRunning) return;

        var elapsed = now - gameStartTime;
        var remain = Math.max(0, GAME_DURATION - elapsed);

        if (timeEl) timeEl.textContent = formatTime(remain);

        activeItems.forEach(function (item) {
            if (!item.caught && !item.finished && !item.el.classList.contains('is-catching')) {
                updateProductView(item, now);
            }
        });

        if (remain <= 0) {
            endGame();
            return;
        }

        rafId = requestAnimationFrame(gameLoop);
    }

    function endGame() {
        gameRunning = false;
        clearGameTimers();
        if (timeEl) timeEl.textContent = '0:00';

        activeItems.forEach(function (item) {
            if (!item.caught) {
                item.el.classList.remove('is-active');
            }
        });

        if (gameOverDisplay) gameOverDisplay.style.display = '';
    }

    function gameStart() {
        clearGameTimers();
        resetProducts();

        gameRunning = true;
        catchCount = 0;
        if (totalEl) totalEl.textContent = '0';
        if (timeEl) timeEl.textContent = '10:00';
        if (gameReadyDisplay) gameReadyDisplay.style.display = 'none';
        if (gameOverDisplay) gameOverDisplay.style.display = 'none';

        gameStartTime = performance.now();

        for (var i = 0; i < SPAWN_COUNT; i++) {
            spawnTimers.push(
                setTimeout(function () {
                    spawnProduct();
                }, i * SPAWN_INTERVAL)
            );
        }

        rafId = requestAnimationFrame(gameLoop);
    }

    function gameReset() {
        gameRunning = false;
        clearGameTimers();
        resetProducts();

        catchCount = 0;
        if (totalEl) totalEl.textContent = '0';
        if (timeEl) timeEl.textContent = '10:00';
        if (gameOverDisplay) gameOverDisplay.style.display = 'none';
        if (gameReadyDisplay) gameReadyDisplay.style.display = '';
    }

    function catchProduct(prd) {
        if (!gameRunning || !prd || prd.classList.contains('is-caught') || prd.classList.contains('is-catching') || !prd.classList.contains('is-active')) return;

        var img = prd.querySelector('img');
        var bubbleEl = prd.querySelector('.bubble');
        if (!bubbleEl) return;

        prd.classList.add('is-catching');

        clearImgHideTimer(prd);
        if (img) {
            img.style.opacity = '1';
            prd._imgHideTimer = setTimeout(function () {
                prd._imgHideTimer = null;
                img.style.opacity = '0';
            }, IMG_HIDE_DELAY);
        }

        bubbleEl.style.display = 'block';
        bubbleEl.innerHTML = '';

        if (bubbleEl._bubbleAnim) {
            bubbleEl._bubbleAnim.destroy();
            bubbleEl._bubbleAnim = null;
        }

        var anim = lottie.loadAnimation({
            container: bubbleEl,
            renderer: 'svg',
            loop: false,
            autoplay: true,
            path: BUBBLE_LOTTIE_PATH,
            rendererSettings: {
                clearCanvas: true,
            },
        });

        bubbleEl._bubbleAnim = anim;

        anim.addEventListener('complete', function () {
            anim.destroy();
            bubbleEl._bubbleAnim = null;
            bubbleEl.innerHTML = '';
            bubbleEl.style.display = 'none';

            if (img) img.style.opacity = '1';
            prd.classList.remove('is-catching', 'is-active');
            prd.classList.add('is-caught');

            catchCount += 1;
            if (totalEl) totalEl.textContent = String(catchCount);

            activeItems.forEach(function (item) {
                if (item.el === prd) {
                    item.caught = true;
                }
            });
        });
    }

    if (prdlistEl) {
        var touchHandled = false;

        prdlistEl.addEventListener(
            'touchstart',
            function (e) {
                if (!gameRunning) return;

                var prd = e.target.closest('.prd.is-active');
                if (!prd || prd.classList.contains('is-caught') || prd.classList.contains('is-catching')) return;

                touchHandled = true;
                catchProduct(prd);
            },
            { passive: true }
        );

        prdlistEl.addEventListener('click', function (e) {
            if (touchHandled) {
                touchHandled = false;
                return;
            }

            var prd = e.target.closest('.prd.is-active');
            if (prd) catchProduct(prd);
        });
    }

    if (gameStartBtn) {
        gameStartBtn.addEventListener('click', gameStart);
    }
    
    if (gameReplayBtn) {
        gameReplayBtn.addEventListener('click', gameReset);
    }

    window.gameStart = gameStart;
    window.gameReset = gameReset;
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initGame);
    } else {
        initGame();
    }
})();