class TradingDashboard {
    constructor() {
        this.lastUpdateTime = null;
        this.isUpdating = false;
        this.priceChart = null;
        
        this.bindEvents();
        this.initChart();
        this.startDataUpdates();
        
        // Initial load
        this.updateDashboard();
        this.updateChart();
    }

    initChart() {
        const ctx = document.getElementById('price-chart').getContext('2d');
        
        this.priceChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: [],
                datasets: [{
                    label: 'BTC/USDT',
                    data: [],
                    backgroundColor: [],
                    borderColor: [],
                    borderWidth: 1.5,
                    barPercentage: 0.9,
                    categoryPercentage: 1.0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                animation: false,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        mode: 'index',
                        intersect: false,
                        backgroundColor: 'rgba(0, 0, 0, 0.95)',
                        titleColor: '#fff',
                        bodyColor: '#fff',
                        borderColor: 'rgba(255, 255, 255, 0.1)',
                        borderWidth: 1,
                        padding: 12,
                        displayColors: false,
                        titleFont: {
                            size: 12,
                            weight: 'bold'
                        },
                        bodyFont: {
                            size: 11
                        },
                        callbacks: {
                            title: function(context) {
                                return context[0].label;
                            },
                            label: function(context) {
                                const candle = context.raw;
                                if (candle && typeof candle === 'object') {
                                    return [
                                        `Open:   $${candle.o?.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2}) || 'N/A'}`,
                                        `High:   $${candle.h?.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2}) || 'N/A'}`,
                                        `Low:    $${candle.l?.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2}) || 'N/A'}`,
                                        `Close:  $${candle.c?.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2}) || 'N/A'}`
                                    ];
                                }
                                return `Price: $${candle}`;
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        offset: true,
                        ticks: {
                            color: '#8d8d8d',
                            maxRotation: 0,
                            autoSkip: true,
                            maxTicksLimit: 15,
                            font: {
                                size: 10
                            }
                        },
                        grid: {
                            display: true,
                            color: 'rgba(255, 255, 255, 0.03)',
                            drawBorder: false
                        }
                    },
                    y: {
                        position: 'right',
                        ticks: {
                            color: '#8d8d8d',
                            font: {
                                size: 10
                            },
                            callback: function(value) {
                                return '$' + value.toLocaleString(undefined, {minimumFractionDigits: 0, maximumFractionDigits: 0});
                            }
                        },
                        grid: {
                            display: true,
                            color: 'rgba(255, 255, 255, 0.05)',
                            drawBorder: false
                        }
                    }
                },
                interaction: {
                    mode: 'index',
                    intersect: false
                }
            }
        });
    }

    async updateChart() {
        try {
            const response = await fetch('/api/chart_data');
            if (!response.ok) {
                console.error('Chart data fetch failed');
                return;
            }
            
            const data = await response.json();
            
            if (data.candles && data.candles.length > 0) {
                const labels = data.candles.map(c => c.time);
                const candleData = [];
                const colors = [];
                const borderColors = [];
                
                // Create bar chart data with Binance-style colors
                data.candles.forEach(c => {
                    const isUp = c.close >= c.open;
                    candleData.push({
                        o: c.open,
                        h: c.high,
                        l: c.low,
                        c: c.close,
                        y: [c.low, c.high]  // Bar from low to high
                    });
                    // Binance/MEXC-style colors
                    colors.push(isUp ? 'rgba(14, 203, 129, 0.85)' : 'rgba(246, 70, 93, 0.85)');
                    borderColors.push(isUp ? '#0ecb81' : '#f6465d');
                });
                
                this.priceChart.data.labels = labels;
                this.priceChart.data.datasets[0].data = data.candles.map(c => c.close);
                this.priceChart.data.datasets[0].backgroundColor = colors;
                this.priceChart.data.datasets[0].borderColor = borderColors;
                
                // Add entry/exit markers
                const entryPoints = [];
                const exitPoints = [];
                
                data.markers.forEach(marker => {
                    if (marker.type === 'entry') {
                        entryPoints.push({
                            x: marker.time,
                            y: marker.price,
                            side: marker.side,
                            current: marker.current || false
                        });
                    } else if (marker.type === 'exit') {
                        exitPoints.push({
                            x: marker.time,
                            y: marker.price,
                            side: marker.side
                        });
                    }
                });
                
                // Add entry markers dataset - green for long, red for short
                this.priceChart.data.datasets[1] = {
                    type: 'scatter',
                    label: 'Entry',
                    data: entryPoints.map(p => ({x: p.x, y: p.y})),
                    pointRadius: entryPoints.map(p => p.current ? 8 : 6),
                    pointBackgroundColor: entryPoints.map(p => p.side === 'long' ? '#28a745' : '#dc3545'),
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    showLine: false,
                    pointStyle: 'triangle'
                };
                
                // Add exit markers dataset - green for long, red for short
                this.priceChart.data.datasets[2] = {
                    type: 'scatter',
                    label: 'Exit',
                    data: exitPoints.map(p => ({x: p.x, y: p.y})),
                    pointRadius: 6,
                    pointBackgroundColor: exitPoints.map(p => p.side === 'long' ? '#28a745' : '#dc3545'),
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    showLine: false,
                    pointStyle: 'circle'
                };
                
                this.priceChart.update('none');
            } else {
                // Clear chart if no data
                this.priceChart.data.labels = [];
                this.priceChart.data.datasets[0].data = [];
                this.priceChart.data.datasets[0].backgroundColor = [];
                this.priceChart.data.datasets[0].borderColor = [];
                // Remove marker datasets by resizing array
                this.priceChart.data.datasets.length = 1;
                this.priceChart.update('none');
            }
        } catch (error) {
            console.error('Update chart error:', error);
        }
    }

    bindEvents() {
        // Bot control buttons with password protection
        document.getElementById('start-bot').addEventListener('click', () => {
            this.withPasswordCheck(() => this.startBot());
        });

        document.getElementById('stop-bot').addEventListener('click', () => {
            this.withPasswordCheck(() => this.stopBot());
        });

        document.getElementById('close-position').addEventListener('click', () => {
            this.withPasswordCheck(() => this.closePosition());
        });

        document.getElementById('delete-trade').addEventListener('click', () => {
            this.withPasswordCheck(() => this.deleteLastTrade());
        });

        document.getElementById('reset-balance').addEventListener('click', () => {
            this.withPasswordCheck(() => this.resetBalance());
        });
    }

    withPasswordCheck(callback) {
        const password = prompt('Enter dashboard password:');
        if (password === null) {
            return; // User cancelled
        }
        
        // Verify password with server
        fetch('/api/verify_password', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ password: password })
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                callback();
            } else {
                this.showNotification('error', 'Incorrect password');
            }
        })
        .catch(error => {
            this.showNotification('error', 'Password verification failed');
            console.error('Password verification error:', error);
        });
    }

    async startBot() {
        try {
            const response = await fetch('/api/start_bot', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            const data = await response.json();
            
            if (response.ok) {
                this.showNotification('success', data.message || 'Bot started successfully');
            } else {
                this.showNotification('error', data.error || 'Failed to start bot');
            }
        } catch (error) {
            this.showNotification('error', 'Server connection error');
            console.error('Start bot error:', error);
        }
    }

    async stopBot() {
        try {
            const response = await fetch('/api/stop_bot', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            const data = await response.json();
            
            if (response.ok) {
                this.showNotification('success', data.message || 'Bot stopped successfully');
            } else {
                this.showNotification('error', data.error || 'Failed to stop bot');
            }
        } catch (error) {
            this.showNotification('error', 'Server connection error');
            console.error('Stop bot error:', error);
        }
    }

    async closePosition() {
        if (!confirm('Are you sure you want to close the current position?')) {
            return;
        }

        try {
            const response = await fetch('/api/close_position', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            const data = await response.json();
            
            if (response.ok) {
                this.showNotification('success', data.message || 'Position closed successfully');
            } else {
                this.showNotification('error', data.error || 'Failed to close position');
            }
        } catch (error) {
            this.showNotification('error', 'Server connection error');
            console.error('Close position error:', error);
        }
    }

    async deleteLastTrade() {
        if (!confirm('Are you sure you want to delete the last trade from history?')) {
            return;
        }

        try {
            const response = await fetch('/api/delete_last_trade', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            const data = await response.json();
            
            if (response.ok) {
                this.showNotification('success', 'Last trade deleted successfully');
                this.updateDashboard();
                this.updateChart();
            } else {
                this.showNotification('error', data.error || 'Failed to delete trade');
            }
        } catch (error) {
            this.showNotification('error', 'Server connection error');
            console.error('Delete trade error:', error);
        }
    }

    async resetBalance() {
        if (!confirm('Are you sure you want to reset balance to $100? This will clear all trades and positions.')) {
            return;
        }

        try {
            const response = await fetch('/api/reset_balance', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            const data = await response.json();
            
            if (response.ok) {
                this.showNotification('success', 'Balance reset to $100 successfully');
                this.updateDashboard();
                this.updateChart();
            } else {
                this.showNotification('error', data.error || 'Failed to reset balance');
            }
        } catch (error) {
            this.showNotification('error', 'Server connection error');
            console.error('Reset balance error:', error);
        }
    }

    async updateDashboard() {
        if (this.isUpdating) return;
        
        this.isUpdating = true;
        
        try {
            const response = await fetch('/api/status');
            
            if (!response.ok) {
                throw new Error('Failed to fetch status');
            }
            
            const data = await response.json();
            
            // Update basic info
            this.updateBasicInfo(data);
            
            // Update SAR directions
            this.updateSARDirections(data.directions);
            
            // Update position info
            this.updatePositionInfo(data);
            
            // Update trade history
            this.updateTradeHistory(data.trades);
            
            
            this.lastUpdateTime = new Date();
            
        } catch (error) {
            console.error('Update dashboard error:', error);
            this.showNotification('error', 'Failed to update data');
        } finally {
            this.isUpdating = false;
        }
    }

    updateBasicInfo(data) {
        // Bot status
        const botStatus = document.getElementById('bot-status');
        
        if (data.bot_running) {
            botStatus.textContent = 'RUNNING';
            botStatus.className = 'badge bg-success pulse';
        } else {
            botStatus.textContent = 'STOPPED';
            botStatus.className = 'badge bg-danger';
        }
        
        // Balance and price
        document.getElementById('balance').textContent = `$${data.balance.toFixed(2)}`;
        document.getElementById('available').textContent = `$${data.available.toFixed(2)}`;
        document.getElementById('current-price').textContent = `$${data.current_price.toFixed(2)}`;
        
        // Position status
        const positionStatus = document.getElementById('position-status');
        if (data.in_position) {
            positionStatus.textContent = `${data.position.side.toUpperCase()}`;
            positionStatus.className = data.position.side === 'long' ? 'text-profit' : 'text-loss';
        } else {
            positionStatus.textContent = 'No Position';
            positionStatus.className = 'text-muted';
        }
    }

    updateSARDirections(directions) {
        console.log('updateSARDirections called with:', directions);
        const timeframes = ['1m', '5m', '15m'];
        let allSame = true;
        let commonDirection = null;
        
        timeframes.forEach(tf => {
            const element = document.getElementById(`sar-${tf}`);
            const container = document.getElementById(`sar-${tf}-container`);
            const direction = directions[tf];
            
            console.log(`Processing ${tf}: element=${element}, container=${container}, direction=${direction}`);
            
            if (direction) {
                // Update badge text and styling
                if (element) {
                    element.textContent = direction === 'long' ? '🟢 LONG' : '🔴 SHORT';
                    element.className = direction === 'long' ? 'badge sar-badge bg-success' : 'badge sar-badge bg-danger';
                }
                
                // Update container styling
                if (container) {
                    container.className = direction === 'long' ? 'sar-indicator mb-3 signal-long' : 'sar-indicator mb-3 signal-short';
                }
                
                if (commonDirection === null) {
                    commonDirection = direction;
                } else if (commonDirection !== direction) {
                    allSame = false;
                }
            } else {
                if (element) {
                    element.textContent = '⚪ N/A';
                    element.className = 'badge sar-badge bg-secondary';
                }
                
                // Reset container styling
                if (container) {
                    container.className = 'sar-indicator mb-3';
                }
                allSame = false;
            }
        });
        
        // Update signal status
        const signalStatus = document.getElementById('signal-status');
        if (allSame && commonDirection) {
            const signalText = commonDirection === 'long' ? '🚀 SIGNAL: LONG' : '📉 SIGNAL: SHORT';
            signalStatus.textContent = signalText;
            signalStatus.className = commonDirection === 'long' ? 
                'badge signal-badge bg-success glow-success' : 
                'badge signal-badge bg-danger glow-danger';
        } else {
            signalStatus.textContent = '⏸️ NO SIGNAL';
            signalStatus.className = 'badge signal-badge bg-secondary';
        }
    }

    updatePositionInfo(data) {
        const noPosition = document.getElementById('no-position');
        const currentPosition = document.getElementById('current-position');
        
        if (data.in_position && data.position) {
            noPosition.classList.add('d-none');
            currentPosition.classList.remove('d-none');
            
            const position = data.position;
            
            // Update position details
            const positionSide = document.getElementById('pos-side');
            positionSide.textContent = position.side.toUpperCase();
            positionSide.className = position.side === 'long' ? 'badge bg-success' : 'badge bg-danger';
            
            document.getElementById('pos-entry').textContent = `$${position.entry_price.toFixed(2)}`;
            document.getElementById('pos-size').textContent = `${position.size_base.toFixed(6)} BTC`;
            document.getElementById('pos-notional').textContent = `$${position.notional.toFixed(2)}`;
            
            const entryTime = new Date(position.entry_time);
            document.getElementById('pos-time').textContent = entryTime.toLocaleTimeString();
            
            // Calculate unrealized P&L
            const currentPrice = data.current_price;
            let unrealizedPnL = 0;
            
            if (position.side === 'long') {
                unrealizedPnL = (currentPrice - position.entry_price) * position.size_base;
            } else {
                unrealizedPnL = (position.entry_price - currentPrice) * position.size_base;
            }
            
            const pnlElement = document.getElementById('pos-pnl');
            pnlElement.textContent = `${unrealizedPnL >= 0 ? '+' : ''}${unrealizedPnL.toFixed(2)} USDT`;
            pnlElement.className = unrealizedPnL >= 0 ? 'text-profit' : 'text-loss';
            
        } else {
            noPosition.classList.remove('d-none');
            currentPosition.classList.add('d-none');
        }
    }

    updateTradeHistory(trades) {
        const container = document.getElementById('trades-container');
        
        if (!trades || trades.length === 0) {
            container.innerHTML = `
                <div class="text-center text-muted py-4">
                    <i class="fas fa-clock fa-2x mb-3"></i>
                    <p>No completed trades</p>
                </div>
            `;
            return;
        }
        
        const tradesHtml = trades.map(trade => {
            const isProfit = trade.pnl >= 0;
            const tradeTime = new Date(trade.time);
            const duration = trade.duration || 'N/A';
            
            return `
                <div class="trade-item">
                    <div class="d-flex justify-content-between align-items-center">
                        <div>
                            <span class="badge ${trade.side === 'long' ? 'bg-success' : 'bg-danger'}">${trade.side.toUpperCase()}</span>
                            <small class="text-muted ms-2">${tradeTime.toLocaleTimeString()}</small>
                        </div>
                        <div class="text-end">
                            <div class="${isProfit ? 'trade-profit' : 'trade-loss'}">
                                ${isProfit ? '+' : ''}${trade.pnl.toFixed(2)} USDT
                            </div>
                            <small class="text-muted">${duration}</small>
                        </div>
                    </div>
                    <div class="mt-2">
                        <small class="text-muted">
                            Entry: $${trade.entry_price.toFixed(2)} → Exit: $${trade.exit_price.toFixed(2)}
                        </small>
                    </div>
                </div>
            `;
        }).join('');
        
        container.innerHTML = tradesHtml;
    }


    showNotification(type, message) {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `alert alert-${type === 'error' ? 'danger' : 'success'} alert-dismissible fade show position-fixed`;
        notification.style.top = '20px';
        notification.style.right = '20px';
        notification.style.zIndex = '9999';
        notification.style.minWidth = '300px';
        
        notification.innerHTML = `
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;
        
        document.body.appendChild(notification);
        
        // Auto remove after 5 seconds
        setTimeout(() => {
            notification.remove();
        }, 5000);
    }

    startDataUpdates() {
        // Update dashboard every 3 seconds
        setInterval(() => {
            this.updateDashboard();
        }, 3000);
        
        // Update chart every 3 seconds (same as dashboard)
        setInterval(() => {
            this.updateChart();
        }, 3000);
    }
}

// Initialize dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new TradingDashboard();
});
