// Day 8 Call Analytics Dashboard JavaScript Application (Real Telemetry Enabled)

document.addEventListener('DOMContentLoaded', () => {
    // API Endpoints
    const API_SUMMARY = '/api/analytics/summary';
    const API_CALLS = '/api/calls';
    const API_RESET = '/api/calls/reset';

    // UI Elements - Metric Cards
    const totalCallsVal = document.getElementById('totalCallsVal');
    const completedCallsVal = document.getElementById('completedCallsVal');
    const failedCallsVal = document.getElementById('failedCallsVal');
    const missedCallsVal = document.getElementById('missedCallsVal');
    const avgDurationVal = document.getElementById('avgDurationVal');

    // UI Elements - Table & Controls
    const tableBody = document.getElementById('tableBody');
    const callsTable = document.getElementById('callsTable');
    const emptyState = document.getElementById('emptyState');
    const searchInput = document.getElementById('searchInput');
    const filterTabs = document.querySelectorAll('.tab-btn');
    const autoRefreshToggle = document.getElementById('autoRefreshToggle');
    const refreshBtn = document.getElementById('refreshBtn');
    const dbStatusText = document.getElementById('dbStatusText');

    // UI Elements - Buttons & Modal
    const openModalBtn = document.getElementById('openModalBtn');
    const closeModalBtn = document.getElementById('closeModalBtn');
    const cancelModalBtn = document.getElementById('cancelModalBtn');
    const addCallModal = document.getElementById('addCallModal');
    const addCallForm = document.getElementById('addCallForm');
    const loadSampleBtn = document.getElementById('loadSampleBtn');
    const clearDataBtn = document.getElementById('clearDataBtn');
    const emptyStateDemoBtn = document.getElementById('emptyStateDemoBtn');

    // State Variables
    let currentStatusFilter = 'all';
    let currentSearchQuery = '';
    let autoRefreshInterval = null;

    // Initialize Dashboard
    init();

    function init() {
        fetchDashboardData();
        setupEventListeners();
        startAutoRefresh();
    }

    // Fetch Summary Cards & Calls List
    async function fetchDashboardData() {
        await Promise.all([
            fetchSummaryStats(),
            fetchCallsList()
        ]);
    }

    // Fetch Summary Metrics
    async function fetchSummaryStats() {
        try {
            const res = await fetch(API_SUMMARY);
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const data = await res.json();

            totalCallsVal.textContent = data.total_calls ?? 0;
            completedCallsVal.textContent = data.completed_calls ?? 0;
            failedCallsVal.textContent = data.failed_calls ?? 0;
            missedCallsVal.textContent = data.missed_calls ?? 0;
            avgDurationVal.textContent = data.avg_duration_formatted ?? '0s';

            if (data.real_database_found) {
                dbStatusText.textContent = 'SQLite Real DB Active';
            } else {
                dbStatusText.textContent = 'Standalone JSON Active';
            }
        } catch (err) {
            console.error('[Analytics] Error fetching summary stats:', err);
        }
    }

    // Fetch Calls Table Data
    async function fetchCallsList() {
        try {
            const params = new URLSearchParams();
            if (currentStatusFilter && currentStatusFilter !== 'all') {
                params.append('status', currentStatusFilter);
            }
            if (currentSearchQuery.trim()) {
                params.append('search', currentSearchQuery.trim());
            }

            const url = `${API_CALLS}?${params.toString()}`;
            const res = await fetch(url);
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const calls = await res.json();

            renderTable(calls);
        } catch (err) {
            console.error('[Analytics] Error fetching calls list:', err);
        }
    }

    // Render Table Rows or Mandatory Empty State
    function renderTable(calls) {
        tableBody.innerHTML = '';

        if (!calls || calls.length === 0) {
            // Display exact empty state message when no analytics data exists
            callsTable.style.display = 'none';
            emptyState.classList.remove('hidden');
            return;
        }

        callsTable.style.display = 'table';
        emptyState.classList.add('hidden');

        calls.forEach(call => {
            const tr = document.createElement('tr');

            // Format Duration
            const durFormatted = formatDuration(call.duration || 0);

            // Format Date/Time
            const dateTimeFormatted = formatDateTime(call.start_time);

            // Status Badge
            const statusClass = `badge-${(call.status || 'completed').toLowerCase()}`;
            const statusText = (call.status || 'completed').toUpperCase();

            // Direction & Real Data Badge
            const dirClass = `badge-${(call.direction || 'incoming').toLowerCase()}`;
            const dirText = (call.direction || 'incoming').toUpperCase();
            
            const realBadgeHtml = call.is_real_data ? 
                ` <span class="badge badge-incoming" style="background: rgba(16, 185, 129, 0.15); color: #34d399; font-size: 0.7rem;">REAL DB</span>` : '';

            tr.innerHTML = `
                <td class="font-mono">${escapeHtml(call.call_id)}</td>
                <td class="caller-cell">${escapeHtml(call.caller)}</td>
                <td>${dateTimeFormatted}</td>
                <td>${durFormatted}</td>
                <td><span class="badge ${statusClass}">${statusText}</span></td>
                <td><span class="badge ${dirClass}">${dirText}</span>${realBadgeHtml}</td>
            `;

            tableBody.appendChild(tr);
        });
    }

    // Format Duration in mm:ss or hh:mm:ss
    function formatDuration(seconds) {
        if (!seconds || seconds <= 0) return '00:00';
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        const paddedMins = String(mins).padStart(2, '0');
        const paddedSecs = String(secs).padStart(2, '0');
        return `${paddedMins}:${paddedSecs}`;
    }

    // Format ISO Date String
    function formatDateTime(isoString) {
        if (!isoString) return 'N/A';
        try {
            const dt = new Date(isoString);
            if (isNaN(dt.getTime())) return isoString;
            return dt.toLocaleString('en-IN', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
                hour12: true
            });
        } catch (e) {
            return isoString;
        }
    }

    // Helper: Escape HTML
    function escapeHtml(str) {
        if (!str) return '';
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    // Event Listeners
    function setupEventListeners() {
        // Search Input with Debounce
        let searchTimeout;
        searchInput.addEventListener('input', (e) => {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(() => {
                currentSearchQuery = e.target.value;
                fetchCallsList();
            }, 250);
        });

        // Status Filter Tabs
        filterTabs.forEach(tab => {
            tab.addEventListener('click', () => {
                filterTabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                currentStatusFilter = tab.dataset.status;
                fetchCallsList();
            });
        });

        // Refresh Button
        refreshBtn.addEventListener('click', () => {
            fetchDashboardData();
        });

        // Auto Refresh Toggle
        autoRefreshToggle.addEventListener('change', () => {
            if (autoRefreshToggle.checked) {
                startAutoRefresh();
            } else {
                stopAutoRefresh();
            }
        });

        // Modal Controls
        openModalBtn.addEventListener('click', () => addCallModal.classList.remove('hidden'));
        closeModalBtn.addEventListener('click', () => addCallModal.classList.add('hidden'));
        cancelModalBtn.addEventListener('click', () => addCallModal.classList.add('hidden'));

        // Close modal on background click
        addCallModal.addEventListener('click', (e) => {
            if (e.target === addCallModal) addCallModal.classList.add('hidden');
        });

        // Form Submit: Add Call Record
        addCallForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const caller = document.getElementById('callerInput').value;
            const status = document.getElementById('statusInput').value;
            const direction = document.getElementById('directionInput').value;
            const duration = parseInt(document.getElementById('durationInput').value, 10) || 0;

            try {
                const res = await fetch(API_CALLS, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ caller, status, direction, duration, is_real_data: true })
                });

                if (res.ok) {
                    addCallForm.reset();
                    addCallModal.classList.add('hidden');
                    await fetchDashboardData();
                } else {
                    alert('Failed to save call record.');
                }
            } catch (err) {
                console.error('[Analytics] Error adding call:', err);
                alert('Error connecting to analytics backend server.');
            }
        });

        // Load Sample Data Button
        loadSampleBtn.addEventListener('click', () => resetData('sample'));
        emptyStateDemoBtn.addEventListener('click', () => resetData('sample'));

        // Clear Data Button
        clearDataBtn.addEventListener('click', () => {
            if (confirm('Are you sure you want to clear custom call records?')) {
                resetData('empty');
            }
        });
    }

    // Reset Data (Empty or Sample)
    async function resetData(mode) {
        try {
            const res = await fetch(API_RESET, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ mode })
            });

            if (res.ok) {
                await fetchDashboardData();
            } else {
                alert('Failed to reset data.');
            }
        } catch (err) {
            console.error('[Analytics] Error resetting data:', err);
        }
    }

    // Auto Refresh Interval
    function startAutoRefresh() {
        stopAutoRefresh();
        autoRefreshInterval = setInterval(() => {
            fetchDashboardData();
        }, 1500);
    }

    function stopAutoRefresh() {
        if (autoRefreshInterval) {
            clearInterval(autoRefreshInterval);
            autoRefreshInterval = null;
        }
    }
});
