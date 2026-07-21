// NxtQR – Charts & Visualization Engine

// Globals to store chart instances
let scansChartInstance = null;
let sourcesChartInstance = null;
let referralsChartInstance = null;

// Design Colors
const colors = {
    primary: '#6366F1',
    secondary: '#8B5CF6',
    accent: '#06B6D4',
    success: '#22C55E',
    warning: '#F59E0B',
    danger: '#EF4444',
    textWhite: '#ffffff',
    textGray: '#9CA3AF',
    border: 'rgba(255, 255, 255, 0.08)'
};

// Chart.js global defaults configuration
function configureChartDefaults() {
    Chart.defaults.color = colors.textGray;
    Chart.defaults.font.family = "'Inter', sans-serif";
    Chart.defaults.font.size = 11;
    Chart.defaults.plugins.tooltip.backgroundColor = 'rgba(17, 24, 39, 0.95)';
    Chart.defaults.plugins.tooltip.borderColor = 'rgba(255, 255, 255, 0.08)';
    Chart.defaults.plugins.tooltip.borderWidth = 1;
    Chart.defaults.plugins.tooltip.padding = 12;
    Chart.defaults.plugins.tooltip.cornerRadius = 8;
    Chart.defaults.plugins.tooltip.titleFont = {
        family: "'Plus Jakarta Sans', sans-serif",
        weight: '600',
        size: 12
    };
    Chart.defaults.plugins.tooltip.bodyFont = {
        family: "'Inter', sans-serif",
        size: 12
    };
    Chart.defaults.responsive = true;
    Chart.defaults.maintainAspectRatio = false;
}

// Data sets for range selection
const scansDataSets = {
    '7days': {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Mon'],
        scans: [1200, 1850, 1420, 2100, 1980, 2450, 2840],
        visitors: [850, 1200, 940, 1500, 1320, 1750, 1980]
    },
    '30days': {
        labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
        scans: [6400, 8900, 11200, 16410],
        visitors: [4200, 6100, 7800, 11400]
    },
    '12months': {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
        scans: [14200, 18600, 21400, 25800, 22400, 29800, 34200, 32100, 36400, 39100, 41200, 42910],
        visitors: [9800, 12400, 15300, 18400, 16200, 20400, 24100, 22100, 25800, 27400, 28900, 30120]
    }
};

// Initialize Large Area Chart
function initScansChart(range = '7days') {
    const ctx = document.getElementById('scansLineChart');
    if (!ctx) return;

    const dataSet = scansDataSets[range];
    
    // Create Indigo & Cyan gradient
    const fillGradient = ctx.getContext('2d').createLinearGradient(0, 0, 0, 300);
    fillGradient.addColorStop(0, 'rgba(99, 102, 241, 0.25)');
    fillGradient.addColorStop(1, 'rgba(99, 102, 241, 0.0)');
    
    const fillGradient2 = ctx.getContext('2d').createLinearGradient(0, 0, 0, 300);
    fillGradient2.addColorStop(0, 'rgba(6, 182, 212, 0.2)');
    fillGradient2.addColorStop(1, 'rgba(6, 182, 212, 0.0)');

    if (scansChartInstance) {
        scansChartInstance.destroy();
    }

    scansChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: dataSet.labels,
            datasets: [
                {
                    label: 'Total Scans',
                    data: dataSet.scans,
                    borderColor: colors.primary,
                    borderWidth: 3,
                    pointBackgroundColor: colors.primary,
                    pointBorderColor: 'rgba(255,255,255,0.15)',
                    pointBorderWidth: 1,
                    pointRadius: 4,
                    pointHoverRadius: 6,
                    backgroundColor: fillGradient,
                    fill: true,
                    tension: 0.4
                },
                {
                    label: 'Unique Visitors',
                    data: dataSet.visitors,
                    borderColor: colors.accent,
                    borderWidth: 2,
                    pointBackgroundColor: colors.accent,
                    pointBorderColor: 'rgba(255,255,255,0.15)',
                    pointBorderWidth: 1,
                    pointRadius: 4,
                    pointHoverRadius: 6,
                    backgroundColor: fillGradient2,
                    fill: true,
                    tension: 0.4
                }
            ]
        },
        options: {
            plugins: {
                legend: {
                    position: 'top',
                    labels: {
                        color: colors.textWhite,
                        font: {
                            weight: '600',
                            size: 12
                        },
                        boxWidth: 12,
                        usePointStyle: true,
                        pointStyle: 'circle',
                        padding: 20
                    }
                }
            },
            scales: {
                x: {
                    grid: {
                        color: 'rgba(255, 255, 255, 0.04)',
                        drawBorder: false
                    },
                    ticks: {
                        color: colors.textGray,
                        font: {
                            size: 11
                        }
                    }
                },
                y: {
                    grid: {
                        color: 'rgba(255, 255, 255, 0.04)',
                        drawBorder: false
                    },
                    ticks: {
                        color: colors.textGray,
                        font: {
                            size: 11
                        }
                    }
                }
            }
        }
    });
}

// Initialize Sources Pie Chart
function initSourcesChart() {
    const ctx = document.getElementById('sourcesPieChart');
    if (!ctx) return;

    if (sourcesChartInstance) {
        sourcesChartInstance.destroy();
    }

    // Get live data from qrInventory
    let scansData = {
        'website': 0,
        'wifi': 0,
        'whatsapp': 0,
        'upi': 0,
        'vcard': 0
    };

    if (typeof qrInventory !== 'undefined' && Array.isArray(qrInventory)) {
        qrInventory.forEach(qr => {
            const type = (qr.type || '').toLowerCase();
            const scans = qr.scans || 0;
            if (type === 'website' || type === 'pdf') {
                scansData['website'] += scans;
            } else if (type === 'wifi') {
                scansData['wifi'] += scans;
            } else if (type === 'whatsapp') {
                scansData['whatsapp'] += scans;
            } else if (type === 'upi') {
                scansData['upi'] += scans;
            } else if (type === 'vcard') {
                scansData['vcard'] += scans;
            }
        });
    }

    const dataValues = [
        scansData['website'],
        scansData['wifi'],
        scansData['whatsapp'],
        scansData['upi'],
        scansData['vcard']
    ];

    const allZero = dataValues.every(val => val === 0);
    const displayData = allZero ? [1, 1, 1, 1, 1] : dataValues;
    const backgroundColors = allZero ? [
        'rgba(255, 255, 255, 0.05)',
        'rgba(255, 255, 255, 0.05)',
        'rgba(255, 255, 255, 0.05)',
        'rgba(255, 255, 255, 0.05)',
        'rgba(255, 255, 255, 0.05)'
    ] : [
        colors.primary,
        colors.secondary,
        colors.accent,
        colors.success,
        colors.warning
    ];

    sourcesChartInstance = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Website Link', 'WiFi', 'WhatsApp', 'UPI', 'Vcard'],
            datasets: [{
                data: displayData,
                backgroundColor: backgroundColors,
                borderColor: 'rgba(17, 24, 23, 0.8)',
                borderWidth: 3,
                hoverOffset: 4
            }]
        },
        options: {
            plugins: {
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const value = allZero ? 0 : context.raw;
                            return `${context.label}: ${value} scans`;
                        }
                    }
                },
                legend: {
                    position: 'right',
                    labels: {
                        color: colors.textWhite,
                        font: {
                            weight: '500'
                        },
                        boxWidth: 10,
                        usePointStyle: true,
                        pointStyle: 'circle',
                        padding: 12
                    }
                }
            },
            cutout: '72%'
        }
    });
}

// Initialize Referrals Bar Chart
function initReferralsChart() {
    const ctx = document.getElementById('referralsBarChart');
    if (!ctx) return;

    if (referralsChartInstance) {
        referralsChartInstance.destroy();
    }

    referralsChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Safari (iOS)', 'Chrome (Android)', 'QR Reader App', 'Direct/WeChat', 'Firefox (Mobile)'],
            datasets: [{
                label: 'Scans',
                data: [15420, 13100, 8420, 4820, 1150],
                backgroundColor: [
                    'rgba(99, 102, 241, 0.85)',
                    'rgba(139, 92, 246, 0.85)',
                    'rgba(6, 182, 212, 0.85)',
                    'rgba(34, 197, 94, 0.85)',
                    'rgba(255, 255, 255, 0.08)'
                ],
                borderRadius: 6,
                borderWidth: 0,
                barThickness: 28
            }]
        },
        options: {
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                x: {
                    grid: {
                        display: false
                    },
                    ticks: {
                        color: colors.textWhite,
                        font: {
                            weight: '500'
                        }
                    }
                },
                y: {
                    grid: {
                        color: 'rgba(255, 255, 255, 0.04)',
                        drawBorder: false
                    },
                    ticks: {
                        color: colors.textGray
                    }
                }
            }
        }
    });
}

// Setup Event Listeners for controls
function setupChartControls() {
    const filterButtons = document.querySelectorAll('.chart-filter-btn');
    filterButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            // Remove active class
            filterButtons.forEach(b => b.classList.remove('active'));
            
            // Add active class
            e.currentTarget.classList.add('active');
            
            // Re-initialize chart
            const range = e.currentTarget.getAttribute('data-range');
            initScansChart(range);
        });
    });
}

// Initialize all charts on load
document.addEventListener('DOMContentLoaded', () => {
    configureChartDefaults();
    initScansChart('7days');
    initSourcesChart();
    initReferralsChart();
    setupChartControls();
});

// Window resize optimization
let resizeTimeout;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
        if (scansChartInstance) scansChartInstance.resize();
        if (sourcesChartInstance) sourcesChartInstance.resize();
        if (referralsChartInstance) referralsChartInstance.resize();
    }, 150);
});
