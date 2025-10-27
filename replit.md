# Overview

This is a cryptocurrency trading bot application that implements an automated trading strategy with a market simulator. The system uses SAR (Parabolic SAR) indicators across multiple timeframes (1m, 5m, 15m) to generate trading signals for BTC/USDT. The application features a Flask-based web dashboard for monitoring and controlling the bot, along with Telegram notifications for trade alerts.

# Recent Changes

## October 27, 2025 - Chart optimizations: Y-axis auto-scaling and wider candlesticks
- **Y-axis auto-scaling**: Implemented automatic vertical scale adjustment (grace: 2%) to fit candle min/max prices
- **Wider candlesticks**: Increased barPercentage (1.0) and categoryPercentage (0.95) for better visibility
- **LSP fixes**: Added pandas import to app.py, fixed datetime.strftime() errors
- **Visual improvement**: Candlesticks now clearly visible as separate entities, not compressed into flat line

## October 27, 2025 - Dashboard improvements and password protection
- **Project renamed**: goldantilopabtc500 → goldantelopebtcx500
- **Dashboard subtitle**: Removed "SAR Strategy", now just "MEXC BTC/USDT x500"
- **Password protection**: All control buttons (Start Bot, Stop Bot, Close Position, Delete Last Trade, Reset Balance) now require DASHBOARD_PASSWORD
- **UI cleanup**: Removed "Paper trading mode active" text from dashboard
- **Telegram notifications**: Removed "Reason" field from position closed messages
- **Professional chart**: Interactive 1-minute BTC/USDT **Japanese candlestick** chart with MEXC-style design
  - **True candlestick chart** using chartjs-chart-financial library (v0.2.1 - Chart.js 4.4.1 compatible)
  - **Intelligent fallback**: Automatically switches to bar chart if candlestick library fails to load
  - **Chart.js 4.4.1 compatibility**: Uses luxon adapter (v3.4.4) and chartjs-adapter-luxon (v1.3.1)
  - Chart updates every 3 seconds (real-time updates)
  - 50 large candles (50 minutes of data) for better visibility
  - MEXC/Binance-style colors: bright green (#0ecb81) for bullish candles, red (#f6465d) for bearish candles
  - Professional exchange layout: Y-axis on right side, subtle grid lines (0.03-0.05 opacity), dark/black background
  - Enhanced tooltip with OHLC data formatted with thousand separators (no decimals on Y-axis)
  - Entry/exit trade markers displayed as small triangles (5-7px entry) and circles (10px exit)
  - Optimal readable format: height 200px, font size 14px on axes, full-width layout
  - No animations for performance and smooth real-time updates
  - Full candlestick anatomy: body (open-close), upper shadow (wick to high), lower shadow (wick to low)
  - Time scale: X-axis uses proper time series with automatic time formatting (HH:mm)
  - Data conversion: Time strings converted to timestamps for accurate temporal rendering
  - Console logging for library detection: shows "Candlestick library loaded successfully" or "Candlestick library not loaded, using bar chart fallback"
- **Trade Entry Signal**: Renamed from "SAR Directions" with Level 1/2/3 labels (instead of 1m/5m/15m)
- **Delete Last Trade**: Replaced DEBUG SAR button with delete functionality
- **Reset Balance**: Changed from Paper Trading badge to interactive button (resets to $100)
- **Full English translation**: Entire dashboard interface now in English

## October 24, 2025 - Обновление формата сигналов MEXC
- **Формат сигналов обновлен**: Изменен формат на капитализированные значения и полный URL MEXC
  - LONG OPEN: `{"settings": {"targetUrl": "https://www.mexc.com/ru-RU/futures/BTC_USDT", "openType": "Long", "openPercent": 10, "closeType": "Long", "closePercent": 100, "mode": "Open"}}`
  - LONG CLOSE: `{"settings": {"targetUrl": "https://www.mexc.com/ru-RU/futures/BTC_USDT", "openType": "Long", "openPercent": 10, "closeType": "Long", "closePercent": 100, "mode": "Close"}}`
  - SHORT OPEN: `{"settings": {"targetUrl": "https://www.mexc.com/ru-RU/futures/BTC_USDT", "openType": "Short", "openPercent": 10, "closeType": "Short", "closePercent": 100, "mode": "Open"}}`
  - SHORT CLOSE: `{"settings": {"targetUrl": "https://www.mexc.com/ru-RU/futures/BTC_USDT", "openType": "Long", "openPercent": 10, "closeType": "Long", "closePercent": 100, "mode": "Close"}}`
- **Торговый инструмент**: Полная миграция с ETH/USDT на BTC/USDT для MEXC
- **Изменения во всех компонентах**:
  - SYMBOL в trading_bot.py: "BTC/USDT"
  - Начальная цена симулятора: 60000 (вместо 3000)
  - Все Telegram уведомления: BTC/USDT вместо ETH/USDT
  - Dashboard UI: "Цена BTC", "OKX BTC/USDT x500"
  - Размер позиций в BTC вместо ETH

## October 21, 2025 - Интеграция внешних сигналов и Telegram + изменение баланса
- **Система сигналов**: Добавлена автоматическая отправка JSON сигналов на внешний webhook при открытии/закрытии позиций
- **Новые переменные окружения**:
  - SIGNAL_WEBHOOK_URL - URL для отправки сигналов (https://traci-unflashy-questingly.ngrok-free.dev/trade/start)
  - SIGNAL_AUTH_TOKEN - токен авторизации
  - TELEGRAM_BOT_TOKEN - токен Telegram бота
  - TELEGRAM_CHAT_ID - ID чата для уведомлений
  - TELEGRAM_OWNER_ID - ID владельца бота
  - DASHBOARD_PASSWORD - пароль для доступа к кнопкам управления (добавлено позже в October 27, 2025)
  - SESSION_SECRET - ключ для Flask сессий
- **Telegram уведомления**: Активированы уведомления о сделках в Telegram
- **Файл конфигурации**: Добавлен .env для локального хранения секретов (в .gitignore)
- **Изменение баланса**: Стартовый банк изменен с $1000 на $10
- **Размер сделок**: 10% от банка ($1 при балансе $10, с плечом 500x = $500 позиция)

## October 09, 2025 - Удаление системы аутентификации
- **Упрощение доступа**: Полностью удалена система логина/пароля по запросу пользователя
- **Открытый дашборд**: Веб-интерфейс теперь доступен всем без авторизации
- **Удалены компоненты**: 
  - Маршруты /login, /logout
  - Файл templates/login.html
  - Проверки session.get('authenticated') из всех API endpoints
  - Переменная DASHBOARD_PASSWORD из app.py
  - Кнопка "Выход" из интерфейса
- **Безопасность**: SESSION_SECRET по-прежнему используется для Flask сессий

## October 23, 2025 - Изменение времени закрытия позиций на 8-13 минут
- **Логика времени сделок**: Изменено с 10-15 минут на случайное время от 8 до 13 минут для каждой позиции
- **Реализация**: Генерируется случайное значение от 480 до 780 секунд при открытии каждой позиции
- **Приоритет закрытия**: 1) Случайное время → 2) Тейк профит 150% → 3) Смена 1m SAR
- **Логирование**: Добавлено отображение выбранного времени закрытия при открытии позиции

## September 12, 2025 - Упрощенная SAR стратегия и исправления  
- **Новая стратегия**: Открытие позиций только при совпадении 15m и 1m SAR (убрали 5m)
- **Закрытие**: По смене 1m SAR направления (без изменений)
- **Исправлено дублирование**: Убрано повторное уведомление о балансе в Telegram
- **Дашборд**: Обновление каждые 3 секунды для мониторинга в реальном времени
- **Критическая ошибка**: Исправлен баг с зависанием торгового цикла, приводивший к большим убыткам
- **Бумажная торговля**: Сброс баланса на $1000 с очисткой истории сделок

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: Vanilla JavaScript with Bootstrap 5 and Chart.js
- **Design Pattern**: Single Page Application (SPA) with real-time updates
- **UI Components**: Dark theme trading dashboard with responsive cards, status indicators, and interactive charts
- **Data Updates**: Polling-based architecture that fetches data from Flask API endpoints every few seconds

## Backend Architecture
- **Framework**: Flask with Python
- **Design Pattern**: Modular architecture with separate components for trading logic, notifications, and web interface
- **Core Components**:
  - `TradingBot` class: Handles exchange integration/simulation, SAR calculations, and position management
  - `MarketSimulator` class: Generates realistic market data for demonstration
  - `TelegramNotifier` class: Manages notification delivery
  - Flask app: Provides REST API endpoints and serves the dashboard
- **Threading Model**: Main Flask thread + background trading thread for continuous market monitoring

## Trading Strategy
- **Algorithm**: Simplified SAR (Parabolic SAR) strategy using 15m and 1m timeframes
- **Entry Condition**: Open position when 15m SAR = 1m SAR direction
- **Exit Condition**: Close position when 1m SAR changes direction
- **Risk Management**: 10% position sizing (динамический расчет от текущего баланса), 2-minute minimum trade duration, no pause between trades
- **Operating Modes**: Paper trading mode with $10 starting balance
- **Position Management**: Long/short positions with x500 leverage, automatic entry/exit based on SAR signal alignment
- **Trade Duration**: Random position close time between 8-13 minutes (480-780 seconds) generated for each trade
- **Position Sizing**: 10% от текущего баланса × leverage 500x (при $10 баланса = $1 × 500 = $500 позиция)

## Data Storage
- **State Persistence**: JSON file-based storage for bot state, trading history, and configuration
- **In-Memory Storage**: Global state dictionary for real-time data sharing between components
- **No Database**: Simple file-based approach for lightweight deployment

## Authentication & Security
- **API Security**: Environment variable-based API key management for OKX exchange
- **Session Management**: Flask secret key for basic session security
- **Button Protection**: DASHBOARD_PASSWORD required for all control buttons (Start Bot, Stop Bot, Close Position, Delete Last Trade, Reset Balance)
- **Password Verification**: Client-side prompts with server-side verification via /api/verify_password endpoint

# External Dependencies

## Trading Exchange
- **OKX API**: Cryptocurrency exchange integration via ccxt library
- **Authentication**: API key, secret, and passphrase stored in environment variables
- **Market Data**: Real-time price feeds and order book data
- **Order Execution**: Futures contract trading with leverage support

## Notification Services
- **Telegram Bot API**: Real-time trade notifications and alerts
- **Configuration**: Bot token and chat ID via environment variables
- **Message Format**: HTML-formatted messages with trade details and emojis

## Technical Analysis
- **TA Library**: Python technical analysis library for SAR indicator calculations
- **Pandas**: Data manipulation for OHLCV processing
- **Multiple Timeframes**: 1-minute, 3-minute, and 15-minute chart analysis
- **Market Simulation**: Custom simulator for generating realistic price movements

## Frontend Libraries
- **Bootstrap 5**: CSS framework for responsive UI design
- **Chart.js**: Real-time price charting and visualization
- **Font Awesome**: Icon library for UI elements
- **No Authentication Library**: Simple session-based approach

## Python Libraries
- **ccxt**: Unified cryptocurrency exchange API
- **Flask**: Web framework for dashboard and API
- **Requests**: HTTP client for Telegram API calls
- **Threading**: Built-in Python threading for background processes