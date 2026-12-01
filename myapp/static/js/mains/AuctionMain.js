// DONT EDIT  
document.addEventListener('DOMContentLoaded', function () {

    const mainPhoto = document.getElementById('main-photo');
    const thumbnails = document.querySelectorAll('.thumb');

    if (!sessionStorage.getItem("noScroll")) {
        window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
        sessionStorage.removeItem("noScroll");
    }

    thumbnails.forEach(thumb => {
        thumb.addEventListener('click', function () {
            thumbnails.forEach(t => t.classList.remove('active'));
            this.classList.add('active');
            mainPhoto.src = this.getAttribute('src');
        });
    });

    const bidButton = document.querySelector('.submit-bid-btn');
    const bidInput = document.getElementById('bid-amount');
    const currentPriceDisplay = document.getElementById('current-price');
    const timeLeftDisplay = document.getElementById('time-left');

    bidButton.addEventListener('click', function () {
        if (!window.user.logged) {
            document.getElementById("loginModal").style.display = "flex";
            setTimeout(() => document.getElementById("loginModal").classList.add("show"), 10);
            return;
        }
        const newBid = parseFloat(bidInput.value.replace(',', '.'));
        const currentPrice = parseFloat(currentPriceDisplay.textContent.replace('R$ ', '').replace(',', '.'));
        if (isNaN(newBid) || newBid < currentPrice) {
            showNotification('error', `Invalid bid. It must be at least R$ ${(currentPrice).toFixed(2).replace('.', ',')}.`);
            return;
        }

        if (window.user.wallet < newBid)
            showNotification('error', "Invalid bid. Insufficient balance")

        bidInput.value = '';

        socket.emit('emit_bid', {
            value: newBid
        });

    });

    function formatTime(ms) {
        const totalSeconds = Math.floor(ms / 1000);
        const days = Math.floor(totalSeconds / (3600 * 24));
        const hours = Math.floor((totalSeconds % (3600 * 24)) / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;

        let parts = [];
        if (days > 0) parts.push(`${days}d`);
        if (hours > 0) parts.push(`${hours}h`);
        if (minutes > 0) parts.push(`${minutes}m`);
        parts.push(`${seconds}s`);
        return parts.join(" ");
    }

    function setupTimer(element, relatedButton) {
        const startTime = new Date(element.dataset.start).getTime();
        const durationMinutes = parseFloat(element.dataset.duration);
        const durationMs = durationMinutes * 60 * 1000;

        let endTime = startTime + durationMs;
        if (element.dataset.dynamicEndTime) {
            endTime = parseInt(element.dataset.dynamicEndTime);
        }

        const timerText = element.querySelector('.timer-text') || element;

        function updateTimer() {
            const now = new Date().getTime();

            if (element.dataset.dynamicEndTime) {
                endTime = parseInt(element.dataset.dynamicEndTime);
            }

            if (now < startTime) {
                const diff = startTime - now;
                timerText.textContent = `Starts in ${formatTime(diff)}`;
                timerText.style.color = "#007bff";
                if (relatedButton) {
                    relatedButton.disabled = true;
                    relatedButton.textContent = "WAITING";
                }
            } else if (now >= startTime && now <= endTime) {
                const diff = endTime - now;
                timerText.textContent = `Time left: ${formatTime(diff)}`;
                timerText.style.color = "#28a745";
                if (relatedButton) {
                    relatedButton.disabled = false;
                    relatedButton.textContent = "PLACE BID";
                }
            } else {
                timerText.textContent = "ENDED";
                timerText.style.color = "#dc3545";
                if (relatedButton) {
                    relatedButton.disabled = true;
                    relatedButton.textContent = "ENDED";
                }
                clearInterval(interval);
            }
        }

        updateTimer();
        const interval = setInterval(updateTimer, 1000);
    }

    if (timeLeftDisplay) setupTimer(timeLeftDisplay, bidButton);

    const recommendedTimers = document.querySelectorAll('.recommended-timer');
    recommendedTimers.forEach(timer => {
        const button = timer.closest('.product-card').querySelector('.btn-bid');
        setupTimer(timer, button);
    });

    function showNotification(type, message) {
        const container = document.getElementById('notification-container');
        if (!container) return;

        const notif = document.createElement('div');
        notif.className = `notification ${type}`;
        notif.textContent = message;

        container.appendChild(notif);

        const notifs = container.querySelectorAll('.notification');
        if (notifs.length > 6) {
            notifs[0].classList.add("fade-out");
            setTimeout(() => notifs[0].remove(), 300);
        }

        setTimeout(() => {
            notif.classList.add("fade-out");
            setTimeout(() => notif.remove(), 300);
        }, 5000);
    }

    function formatDateTime(dateString) {
        const date = new Date(dateString);
        const day = String(date.getDate()).padStart(2, '0');

        const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        const month = monthNames[date.getMonth()];

        const year = date.getFullYear();
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');

        return `${day} ${month} ${year}, ${hours}:${minutes}`;
    }

    if (window.user.logged) {
        console.log(window.user.logged)
        const socket = io();
        window.socket = socket;

        socket.emit('join_room', { room_id: window.roomId });

        socket.on('server_content', (data) => {
            const response = data.response;
            if (!response) return;

            switch (response.type) {
                case 'entry':
                    showNotification('join', `${response.username} joined the room!`);
                    break;

                case 'error':
                    const errors = {
                        101: "Missing information",
                        102: "Invalid product",
                        103: "You don't have enough money",
                        104: "Bid lower than the minimum value",
                        105: "The sum of all your bids exceeds your balance",
                        106: "Processing error. Please try again",
                        107: "The winning bid is already yours",
                        108: "You can't place more bids on this product"
                    }
                    showNotification('error', `Error: ${errors[response.error]}`);
                    break;

                case 'bid':
                    showNotification('bid', `${response.username} placed a bid of R$ ${(parseFloat(response.value)).toFixed(2).replace('.', ',')}`);

                    document.getElementById("p2").innerHTML = `Your Bid (Minimum R$ ${(parseFloat(response.value) + 1).toFixed(2).replace('.', ',')})`;
                    bidInput.placeholder = `R$ ${(parseFloat(response.value) + 1).toFixed(2).replace('.', ',')}`;
                    currentPriceDisplay.textContent = `R$ ${parseFloat(response.value).toFixed(2).replace('.', ',')}`;

                    document.getElementById("p3").innerHTML = `Current Bid: (
                        <a id="winner-user" style="margin-left:1px;margin-right:1px;" target="_blank" href="/profile/${response.username}">${response.username}</a>
                        )`

                    document.getElementById("p4").innerHTML = `
                    <li class="bid-entry">
                        <span class="bidder"><a href="/profile/${response.username}" style="text-decoration: underline;">
                            ${response.username}
                        </a></span>
                        <span class="bid-value">R$ ${response.value.toFixed(2).replace('.', ',')}</span>
                        <span class="bid-time"> ${formatDateTime(response.datetime)}</span>
                    </li>
                    ` + document.getElementById("p4").innerHTML;
                    document.getElementById("p5").innerHTML = "";



                    document.getElementById("p2").innerHTML = `Your Bid (Minimum R$ ${(parseFloat(response.value) + 1).toFixed(2).replace('.', ',')})`;
                    bidInput.placeholder = `R$ ${(parseFloat(response.value) + 1).toFixed(2).replace('.', ',')}`;
                    currentPriceDisplay.textContent = `R$ ${parseFloat(response.value).toFixed(2).replace('.', ',')}`;


                    if (timeLeftDisplay) {
                        const now = Date.now();
                        let currentEnd = parseInt(timeLeftDisplay.dataset.dynamicEndTime || 0);

                        if (!currentEnd) {
                            const start = new Date(timeLeftDisplay.dataset.start).getTime();
                            const duration = parseFloat(timeLeftDisplay.dataset.duration) * 60000;
                            currentEnd = start + duration;
                        }

                        const remaining = currentEnd - now;

                        if (remaining < 120000) {
                            const newEndTime = now + 120000;
                            timeLeftDisplay.dataset.dynamicEndTime = newEndTime;
                        }
                    }

                    break;

                case 'delete':
                    sessionStorage.setItem("noScroll", "true");
                    break;

            }
        });
    }

});
