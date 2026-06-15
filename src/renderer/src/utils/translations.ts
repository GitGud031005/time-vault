export const translations = {
  en: {
    // Navigation
    dashboard: 'Dashboard',
    tasks: 'Tasks Vault',
    apps: 'Monitored Apps',
    history: 'Ledger History',
    settings: 'Settings',
    remainingTime: 'REMAINING TIME',
    points: 'pts',

    // Dashboard
    vaultCredits: 'REMAINING VAULT CREDITS',
    earnedToday: 'EARNED TODAY',
    spentToday: 'SPENT TODAY',
    pendingTasks: 'PENDING TASKS',
    pendingQueue: 'Pending Queue',
    noPendingTasks: 'No pending tasks left. Go take a break!',
    xp: 'XP',

    // Tasks Page
    declareTask: 'Declare a new task...',
    commitTask: 'Commit Task',
    categoryWork: '🖥️ Work',
    categoryStudy: '📚 Study',
    categoryHealth: '💪 Health',
    categoryPersonal: '🏠 Personal',
    difficultyEasy: '🟢 Easy',
    difficultyMedium: '🟡 Medium',
    difficultyHard: '🟠 Hard',
    difficultyEpic: '🔴 Epic',
    pointsVal: 'pts',

    // Apps Page
    appNamePlaceholder: 'App Name (e.g. Chrome)',
    processNamePlaceholder: 'Process Name (e.g. chrome.exe)',
    trackApp: 'Track App',
    deductionRate: 'Deduction Rate:',
    pauseTracking: 'Pause Tracking',
    resumeTracking: 'Resume Tracking',
    ptsPerMin: 'pt/min',

    // History Page
    ledgerHistory: 'Ledger Audit History',
    tableReason: 'Reason',
    tableType: 'Type',
    tableValue: 'Value',
    tableDate: 'Logged Date',
    typeEarned: '🏆 Earned',
    typeSpent: '⏳ Spent',
    prev: 'Prev',
    next: 'Next',
    pageOf: 'Page {current} of {total}',

    // Settings Page
    systemSettings: 'System Settings',
    warningLabel: 'Low Points Warning Threshold (minutes):',
    languageLabel: 'Application Language:',
    themeLabel: 'Application Theme:',
    saveBtn: 'Save Configuration',
    themeDark: 'Dark Mode',
    themeLight: 'Light Mode',
    langEn: 'English',
    langVi: 'Tiếng Việt',
    settingsSaved: 'Settings saved successfully!'
  },
  vi: {
    // Navigation
    dashboard: 'Bảng Điều Khiển',
    tasks: 'Kho Nhiệm Vụ',
    apps: 'Ứng Dụng Giám Sát',
    history: 'Lịch Sử Giao Dịch',
    settings: 'Cài Đặt',
    remainingTime: 'THỜI GIAN CÒN LẠI',
    points: 'điểm',

    // Dashboard
    vaultCredits: 'ĐIỂM TÍCH LŨY CÒN LẠI',
    earnedToday: 'ĐIỂM NHẬN HÔM NAY',
    spentToday: 'ĐIỂM TIÊU HÔM NAY',
    pendingTasks: 'NHIỆM VỤ CHƯA XONG',
    pendingQueue: 'Hàng Đợi Nhiệm Vụ',
    noPendingTasks: 'Không còn nhiệm vụ nào. Nghỉ ngơi thôi!',
    xp: 'XP',

    // Tasks Page
    declareTask: 'Khai báo nhiệm vụ mới...',
    commitTask: 'Thêm Nhiệm Vụ',
    categoryWork: '🖥️ Công Việc',
    categoryStudy: '📚 Học Tập',
    categoryHealth: '💪 Sức Khỏe',
    categoryPersonal: '🏠 Cá Nhân',
    difficultyEasy: '🟢 Dễ',
    difficultyMedium: '🟡 Trung Bình',
    difficultyHard: '🟠 Khó',
    difficultyEpic: '🔴 Cực Khó',
    pointsVal: 'điểm',

    // Apps Page
    appNamePlaceholder: 'Tên ứng dụng (Ví dụ: Chrome)',
    processNamePlaceholder: 'Tên tiến trình (Ví dụ: chrome.exe)',
    trackApp: 'Theo Dõi Ứng Dụng',
    deductionRate: 'Tỷ lệ tiêu điểm:',
    pauseTracking: 'Tạm dừng theo dõi',
    resumeTracking: 'Tiếp tục theo dõi',
    ptsPerMin: 'điểm/phút',

    // History Page
    ledgerHistory: 'Lịch Sử Kiểm Toán Điểm Số',
    tableReason: 'Lý do',
    tableType: 'Loại',
    tableValue: 'Giá trị',
    tableDate: 'Thời gian ghi nhận',
    typeEarned: '🏆 Đạt được',
    typeSpent: '⏳ Tiêu hao',
    prev: 'Trước',
    next: 'Sau',
    pageOf: 'Trang {current} trên {total}',

    // Settings Page
    systemSettings: 'Cài Đặt Hệ Thống',
    warningLabel: 'Ngưỡng cảnh báo sắp hết điểm (phút):',
    languageLabel: 'Ngôn ngữ ứng dụng:',
    themeLabel: 'Giao diện ứng dụng:',
    saveBtn: 'Lưu Cấu Hình',
    themeDark: 'Giao Diện Tối',
    themeLight: 'Giao Diện Sáng',
    langEn: 'English',
    langVi: 'Tiếng Việt',
    settingsSaved: 'Lưu cấu hình thành công!'
  }
}

export type TranslationKeys = keyof typeof translations.en
