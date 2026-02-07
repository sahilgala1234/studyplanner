/**
 * StudyFlow AI - Smart Adaptive Study Planner
 * Core Application JavaScript
 * 
 * Features:
 * - Intelligent schedule generation based on difficulty, deadlines, pace
 * - Cognitive load management and optimization
 * - Spaced repetition integration
 * - Adaptive learning algorithms
 */

class StudyPlannerApp {
    constructor() {
        this.subjects = [];
        this.schedule = [];
        this.settings = this.loadSettings();
        this.currentWeekOffset = 0;
        this.studyHistory = [];

        this.init();
    }

    // =====================
    // INITIALIZATION
    // =====================

    init() {
        this.loadData();
        this.bindEvents();
        this.updateUI();
        this.initCharts();
        this.setTodayDate();
        this.renderCalendar();
        this.updateDashboard();
    }

    loadData() {
        const savedSubjects = localStorage.getItem('studyflow_subjects');
        const savedSchedule = localStorage.getItem('studyflow_schedule');
        const savedHistory = localStorage.getItem('studyflow_history');

        if (savedSubjects) this.subjects = JSON.parse(savedSubjects);
        if (savedSchedule) this.schedule = JSON.parse(savedSchedule);
        if (savedHistory) this.studyHistory = JSON.parse(savedHistory);
    }

    saveData() {
        localStorage.setItem('studyflow_subjects', JSON.stringify(this.subjects));
        localStorage.setItem('studyflow_schedule', JSON.stringify(this.schedule));
        localStorage.setItem('studyflow_history', JSON.stringify(this.studyHistory));
    }

    loadSettings() {
        const saved = localStorage.getItem('studyflow_settings');
        return saved ? JSON.parse(saved) : {
            name: 'Student',
            learningPace: 'moderate',
            sessionLength: 45,
            breakDuration: 10,
            dailyGoal: 4,
            startTime: '09:00',
            endTime: '21:00',
            smartSchedule: true,
            fatigueDetection: true,
            spacedRepetition: true,
            maxLoad: 7,
            reminders: true,
            deadlineAlerts: true
        };
    }

    // =====================
    // EVENT BINDINGS
    // =====================

    bindEvents() {
        // Navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                this.switchView(item.dataset.view);
            });
        });

        // Mobile menu toggle
        document.getElementById('menuToggle')?.addEventListener('click', () => {
            document.getElementById('sidebar').classList.toggle('open');
        });

        // Generate schedule button
        document.getElementById('generateScheduleBtn')?.addEventListener('click', () => {
            this.generateSchedule();
        });

        // Subject form
        document.getElementById('subjectForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveSubject();
        });

        // Color picker
        document.getElementById('colorPicker')?.addEventListener('click', (e) => {
            if (e.target.classList.contains('color-option')) {
                document.querySelectorAll('.color-option').forEach(c => c.classList.remove('selected'));
                e.target.classList.add('selected');
            }
        });

        // Calendar navigation
        document.getElementById('prevWeek')?.addEventListener('click', () => {
            this.currentWeekOffset--;
            this.renderCalendar();
        });

        document.getElementById('nextWeek')?.addEventListener('click', () => {
            this.currentWeekOffset++;
            this.renderCalendar();
        });

        document.getElementById('todayBtn')?.addEventListener('click', () => {
            this.currentWeekOffset = 0;
            this.renderCalendar();
        });

        document.getElementById('autoScheduleBtn')?.addEventListener('click', () => {
            this.generateSchedule();
        });

        // Settings slider
        document.getElementById('settingsMaxLoad')?.addEventListener('input', (e) => {
            document.getElementById('maxLoadValue').textContent = e.target.value;
        });

        // Search
        document.getElementById('searchInput')?.addEventListener('input', (e) => {
            this.handleSearch(e.target.value);
        });

        // Load settings into form
        this.loadSettingsForm();
    }

    // =====================
    // VIEW MANAGEMENT
    // =====================

    switchView(viewName) {
        document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
        document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));

        document.getElementById(`${viewName}View`)?.classList.add('active');
        document.querySelector(`[data-view="${viewName}"]`)?.classList.add('active');

        const titles = {
            dashboard: { title: 'Dashboard', subtitle: "Welcome back! Here's your study overview" },
            subjects: { title: 'Subjects', subtitle: 'Manage your study subjects and topics' },
            schedule: { title: 'Schedule', subtitle: 'View and manage your study calendar' },
            analytics: { title: 'Analytics', subtitle: 'Track your learning progress and patterns' },
            settings: { title: 'Settings', subtitle: 'Customize your study preferences' }
        };

        document.getElementById('pageTitle').textContent = titles[viewName]?.title || viewName;
        document.getElementById('pageSubtitle').textContent = titles[viewName]?.subtitle || '';

        if (viewName === 'analytics') this.updateAnalytics();
        if (viewName === 'schedule') this.renderCalendar();
        if (viewName === 'subjects') this.renderSubjects();
    }

    // =====================
    // SUBJECT MANAGEMENT
    // =====================

    showAddSubjectModal(subjectId = null) {
        const modal = document.getElementById('subjectModal');
        const title = document.getElementById('modalTitle');
        const form = document.getElementById('subjectForm');

        form.reset();
        document.querySelectorAll('.color-option').forEach((c, i) => {
            c.classList.toggle('selected', i === 0);
        });

        // Reset topics
        const topicsContainer = document.getElementById('topicsContainer');
        topicsContainer.innerHTML = `
            <div class="topic-input-row">
                <input type="text" class="topic-input" placeholder="Add a topic...">
                <button type="button" class="btn-icon add-topic" onclick="app.addTopicField()">
                    <svg viewBox="0 0 24 24" fill="none"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
                </button>
            </div>
        `;

        if (subjectId) {
            title.textContent = 'Edit Subject';
            const subject = this.subjects.find(s => s.id === subjectId);
            if (subject) {
                document.getElementById('subjectId').value = subject.id;
                document.getElementById('subjectName').value = subject.name;
                document.getElementById('subjectDifficulty').value = subject.difficulty;
                document.getElementById('subjectPriority').value = subject.priority;
                document.getElementById('subjectDeadline').value = subject.deadline;
                document.getElementById('subjectEstimatedHours').value = subject.estimatedHours;
                document.getElementById('subjectNotes').value = subject.notes || '';

                document.querySelectorAll('.color-option').forEach(c => {
                    c.classList.toggle('selected', c.dataset.color === subject.color);
                });

                // Load topics
                if (subject.topics?.length) {
                    topicsContainer.innerHTML = '';
                    subject.topics.forEach(topic => {
                        this.addTopicField(topic);
                    });
                    this.addTopicField(); // Add empty one at end
                }
            }
        } else {
            title.textContent = 'Add New Subject';
            document.getElementById('subjectId').value = '';
            // Set default deadline to 2 weeks from now
            const defaultDeadline = new Date();
            defaultDeadline.setDate(defaultDeadline.getDate() + 14);
            document.getElementById('subjectDeadline').value = defaultDeadline.toISOString().split('T')[0];
        }

        modal.classList.add('active');
    }

    addTopicField(value = '') {
        const container = document.getElementById('topicsContainer');
        const row = document.createElement('div');
        row.className = 'topic-input-row';
        row.innerHTML = `
            <input type="text" class="topic-input" placeholder="Add a topic..." value="${value}">
            <button type="button" class="btn-icon remove-topic" onclick="this.parentElement.remove()">
                <svg viewBox="0 0 24 24" fill="none"><path d="M18 6L6 18M6 6l12 12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
            </button>
        `;
        container.appendChild(row);
    }

    saveSubject() {
        const id = document.getElementById('subjectId').value;
        const name = document.getElementById('subjectName').value.trim();
        const difficulty = parseInt(document.getElementById('subjectDifficulty').value);
        const priority = document.getElementById('subjectPriority').value;
        const deadline = document.getElementById('subjectDeadline').value;
        const estimatedHours = parseInt(document.getElementById('subjectEstimatedHours').value);
        const notes = document.getElementById('subjectNotes').value.trim();
        const color = document.querySelector('.color-option.selected')?.dataset.color || '#6366f1';

        const topics = Array.from(document.querySelectorAll('.topic-input'))
            .map(input => input.value.trim())
            .filter(Boolean);

        if (!name || !difficulty || !priority || !deadline || !estimatedHours) {
            this.showToast('Please fill in all required fields', 'error');
            return;
        }

        const subject = {
            id: id || this.generateId(),
            name,
            difficulty,
            priority,
            deadline,
            estimatedHours,
            completedHours: id ? (this.subjects.find(s => s.id === id)?.completedHours || 0) : 0,
            notes,
            color,
            topics,
            createdAt: id ? (this.subjects.find(s => s.id === id)?.createdAt || new Date().toISOString()) : new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        if (id) {
            const index = this.subjects.findIndex(s => s.id === id);
            if (index !== -1) this.subjects[index] = subject;
        } else {
            this.subjects.push(subject);
        }

        this.saveData();
        this.closeModal('subjectModal');
        this.updateUI();
        this.showToast(id ? 'Subject updated successfully!' : 'Subject added successfully!', 'success');
    }

    deleteSubject(id) {
        if (confirm('Are you sure you want to delete this subject? This action cannot be undone.')) {
            this.subjects = this.subjects.filter(s => s.id !== id);
            this.schedule = this.schedule.filter(s => s.subjectId !== id);
            this.saveData();
            this.updateUI();
            this.showToast('Subject deleted', 'info');
        }
    }

    renderSubjects() {
        const grid = document.getElementById('subjectsGrid');

        if (!this.subjects.length) {
            grid.innerHTML = `
                <div class="empty-state large">
                    <div class="empty-icon">
                        <svg viewBox="0 0 24 24" fill="none">
                            <path d="M4 19.5A2.5 2.5 0 016.5 17H20" stroke="currentColor" stroke-width="2"/>
                            <path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z" stroke="currentColor" stroke-width="2"/>
                        </svg>
                    </div>
                    <h3>No Subjects Added Yet</h3>
                    <p>Start by adding your first subject to create a personalized study plan</p>
                    <button class="btn-primary" onclick="app.showAddSubjectModal()">Add Your First Subject</button>
                </div>
            `;
            return;
        }

        grid.innerHTML = this.subjects.map(subject => {
            const progress = Math.round((subject.completedHours / subject.estimatedHours) * 100);
            const daysUntil = this.getDaysUntilDeadline(subject.deadline);
            const priorityColors = { low: '#22c55e', medium: '#f59e0b', high: '#f97316', critical: '#ef4444' };

            return `
                <div class="subject-card" data-id="${subject.id}">
                    <div class="subject-header" style="background: ${subject.color}"></div>
                    <div class="subject-content">
                        <h3 class="subject-title">${subject.name}</h3>
                        <div class="subject-meta">
                            <span class="subject-badge">
                                <svg viewBox="0 0 24 24" fill="none" width="12" height="12"><circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2"/><path d="M12 6v6l4 2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
                                ${subject.estimatedHours}h total
                            </span>
                            <span class="subject-badge" style="color: ${priorityColors[subject.priority]}">
                                ${subject.priority.charAt(0).toUpperCase() + subject.priority.slice(1)} priority
                            </span>
                            <span class="subject-badge ${daysUntil <= 3 ? 'urgent' : daysUntil <= 7 ? 'warning' : ''}">
                                ${daysUntil} days left
                            </span>
                        </div>
                        <div class="subject-difficulty">
                            ${[1, 2, 3, 4, 5].map(i => `<span class="difficulty-dot ${i <= subject.difficulty ? 'active' : ''}"></span>`).join('')}
                        </div>
                        <div class="subject-progress">
                            <div class="subject-progress-label">
                                <span>${subject.completedHours}h / ${subject.estimatedHours}h completed</span>
                                <span>${progress}%</span>
                            </div>
                            <div class="progress-bar">
                                <div class="progress-fill" style="width: ${progress}%; background: ${subject.color}"></div>
                            </div>
                        </div>
                        <div class="subject-actions">
                            <button class="btn-secondary" onclick="app.showAddSubjectModal('${subject.id}')">Edit</button>
                            <button class="btn-secondary" onclick="app.deleteSubject('${subject.id}')" style="color: var(--error)">Delete</button>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }

    // =====================
    // SCHEDULE GENERATION ENGINE
    // =====================

    generateSchedule() {
        if (!this.subjects.length) {
            this.showToast('Please add at least one subject first', 'warning');
            return;
        }

        const schedule = this.createOptimizedSchedule();
        this.showSchedulePreview(schedule);
    }

    createOptimizedSchedule() {
        const schedule = [];
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const scheduleDays = 14; // Generate 2 weeks
        const sessionLength = this.settings.sessionLength;
        const breakDuration = this.settings.breakDuration;
        const dailyGoalMinutes = this.settings.dailyGoal * 60;

        // Calculate priority scores for subjects
        const scoredSubjects = this.subjects.map(subject => {
            const daysUntilDeadline = this.getDaysUntilDeadline(subject.deadline);
            const hoursRemaining = subject.estimatedHours - subject.completedHours;
            const urgencyScore = this.calculateUrgencyScore(daysUntilDeadline, hoursRemaining);
            const priorityMultiplier = { critical: 2, high: 1.5, medium: 1, low: 0.7 }[subject.priority];
            const difficultyWeight = subject.difficulty * 0.2;

            return {
                ...subject,
                score: urgencyScore * priorityMultiplier + difficultyWeight,
                hoursRemaining,
                daysUntilDeadline
            };
        }).filter(s => s.hoursRemaining > 0 && s.daysUntilDeadline > 0)
            .sort((a, b) => b.score - a.score);

        // Generate schedule for each day
        for (let day = 0; day < scheduleDays; day++) {
            const date = new Date(today);
            date.setDate(date.getDate() + day);

            const dailySessions = this.generateDaySessions(
                date,
                scoredSubjects,
                sessionLength,
                breakDuration,
                dailyGoalMinutes
            );

            schedule.push(...dailySessions);
        }

        return schedule;
    }

    generateDaySessions(date, subjects, sessionLength, breakDuration, dailyGoalMinutes) {
        const sessions = [];
        let currentMinutes = 0;
        let cognitiveLoad = 0;
        const maxDailyCognitiveLoad = this.settings.maxLoad * 10;

        const startTime = this.parseTime(this.settings.startTime);
        let currentTime = new Date(date);
        currentTime.setHours(startTime.hours, startTime.minutes, 0, 0);

        const endTime = this.parseTime(this.settings.endTime);
        const endDateTime = new Date(date);
        endDateTime.setHours(endTime.hours, endTime.minutes, 0, 0);

        // Smart scheduling: alternate between difficult and easy subjects
        const difficultSubjects = subjects.filter(s => s.difficulty >= 4);
        const easySubjects = subjects.filter(s => s.difficulty <= 2);
        const mediumSubjects = subjects.filter(s => s.difficulty === 3);

        let useDifficult = true; // Start with difficult subjects when fresh

        while (currentMinutes < dailyGoalMinutes && currentTime < endDateTime) {
            // Check cognitive load limit
            if (cognitiveLoad >= maxDailyCognitiveLoad) break;

            // Select subject based on smart scheduling
            let selectedSubject;
            if (this.settings.smartSchedule) {
                if (useDifficult && difficultSubjects.length) {
                    selectedSubject = this.selectSubjectByScore(difficultSubjects);
                } else if (!useDifficult && easySubjects.length) {
                    selectedSubject = this.selectSubjectByScore(easySubjects);
                } else if (mediumSubjects.length) {
                    selectedSubject = this.selectSubjectByScore(mediumSubjects);
                } else {
                    selectedSubject = this.selectSubjectByScore(subjects);
                }
                useDifficult = !useDifficult; // Alternate
            } else {
                selectedSubject = this.selectSubjectByScore(subjects);
            }

            if (!selectedSubject) break;

            // Create session
            const sessionEnd = new Date(currentTime);
            sessionEnd.setMinutes(sessionEnd.getMinutes() + sessionLength);

            const session = {
                id: this.generateId(),
                subjectId: selectedSubject.id,
                subjectName: selectedSubject.name,
                date: date.toISOString().split('T')[0],
                startTime: this.formatTime(currentTime),
                endTime: this.formatTime(sessionEnd),
                duration: sessionLength,
                difficulty: selectedSubject.difficulty,
                color: selectedSubject.color,
                topic: selectedSubject.topics?.[Math.floor(Math.random() * (selectedSubject.topics?.length || 1))] || null,
                completed: false
            };

            sessions.push(session);

            // Update tracking
            currentMinutes += sessionLength;
            cognitiveLoad += selectedSubject.difficulty * 2;

            // Move to next time slot (session + break)
            currentTime = new Date(sessionEnd);
            currentTime.setMinutes(currentTime.getMinutes() + breakDuration);

            // Reduce remaining hours for subject
            selectedSubject.hoursRemaining -= sessionLength / 60;
        }

        return sessions;
    }

    calculateUrgencyScore(daysUntilDeadline, hoursRemaining) {
        if (daysUntilDeadline <= 0) return 100;

        const hoursPerDay = hoursRemaining / daysUntilDeadline;
        const baseScore = Math.min(100, (hoursPerDay / this.settings.dailyGoal) * 50);

        // Add urgency bonus for close deadlines
        if (daysUntilDeadline <= 3) return baseScore + 50;
        if (daysUntilDeadline <= 7) return baseScore + 30;
        if (daysUntilDeadline <= 14) return baseScore + 15;

        return baseScore;
    }

    selectSubjectByScore(subjects) {
        if (!subjects.length) return null;

        // Weighted random selection based on score
        const totalScore = subjects.reduce((sum, s) => sum + s.score, 0);
        let random = Math.random() * totalScore;

        for (const subject of subjects) {
            random -= subject.score;
            if (random <= 0) return subject;
        }

        return subjects[0];
    }

    showSchedulePreview(schedule) {
        const preview = document.getElementById('schedulePreview');

        // Group by date
        const byDate = schedule.reduce((acc, session) => {
            if (!acc[session.date]) acc[session.date] = [];
            acc[session.date].push(session);
            return acc;
        }, {});

        preview.innerHTML = Object.entries(byDate).slice(0, 7).map(([date, sessions]) => `
            <div class="schedule-day">
                <div class="schedule-day-header">${this.formatDateFull(new Date(date))}</div>
                <div class="schedule-sessions">
                    ${sessions.map(session => `
                        <div class="schedule-session">
                            <span class="session-time">${session.startTime} - ${session.endTime}</span>
                            <div class="session-color" style="background: ${session.color}"></div>
                            <div class="session-info">
                                <div class="session-subject">${session.subjectName}</div>
                                ${session.topic ? `<div class="session-topic">${session.topic}</div>` : ''}
                            </div>
                            <span class="session-difficulty ${session.difficulty <= 2 ? 'easy' : session.difficulty >= 4 ? 'hard' : 'medium'}">
                                ${session.difficulty <= 2 ? 'Easy' : session.difficulty >= 4 ? 'Hard' : 'Medium'}
                            </span>
                        </div>
                    `).join('')}
                </div>
            </div>
        `).join('');

        this.pendingSchedule = schedule;
        document.getElementById('scheduleModal').classList.add('active');
    }

    regenerateSchedule() {
        this.generateSchedule();
    }

    acceptSchedule() {
        if (this.pendingSchedule) {
            this.schedule = [...this.schedule, ...this.pendingSchedule];
            this.saveData();
            this.closeModal('scheduleModal');
            this.renderCalendar();
            this.updateDashboard();
            this.showToast('Schedule saved successfully!', 'success');
        }
    }

    // =====================
    // CALENDAR RENDERING
    // =====================

    renderCalendar() {
        const grid = document.getElementById('calendarGrid');
        const weekLabel = document.getElementById('currentWeekLabel');

        const today = new Date();
        const startOfWeek = new Date(today);
        startOfWeek.setDate(today.getDate() - today.getDay() + (this.currentWeekOffset * 7));

        weekLabel.textContent = `Week of ${this.formatDateShort(startOfWeek)}`;

        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const hours = [];
        const startHour = parseInt(this.settings.startTime.split(':')[0]);
        const endHour = parseInt(this.settings.endTime.split(':')[0]);

        for (let h = startHour; h <= endHour; h++) {
            hours.push(`${h.toString().padStart(2, '0')}:00`);
        }

        let html = '<div class="calendar-header"></div>';

        // Render day headers
        for (let d = 0; d < 7; d++) {
            const date = new Date(startOfWeek);
            date.setDate(startOfWeek.getDate() + d);
            const isToday = date.toDateString() === today.toDateString();
            html += `<div class="calendar-header ${isToday ? 'today' : ''}">${days[d]}<br>${date.getDate()}</div>`;
        }

        // Render time rows
        hours.forEach(hour => {
            html += `<div class="calendar-time">${hour}</div>`;

            for (let d = 0; d < 7; d++) {
                const date = new Date(startOfWeek);
                date.setDate(startOfWeek.getDate() + d);
                const dateStr = date.toISOString().split('T')[0];

                // Find sessions for this hour
                const hourInt = parseInt(hour.split(':')[0]);
                const sessionsInHour = this.schedule.filter(s => {
                    if (s.date !== dateStr) return false;
                    const sessionHour = parseInt(s.startTime.split(':')[0]);
                    return sessionHour === hourInt;
                });

                html += `<div class="calendar-cell" data-date="${dateStr}" data-hour="${hour}">`;
                sessionsInHour.forEach(session => {
                    html += `
                        <div class="calendar-event" 
                             style="background: ${session.color}; top: 2px; height: calc(100% - 4px);" 
                             title="${session.subjectName}: ${session.startTime} - ${session.endTime}"
                             onclick="app.toggleSessionComplete('${session.id}')">
                            ${session.subjectName}
                        </div>
                    `;
                });
                html += '</div>';
            }
        });

        grid.innerHTML = html;
    }

    toggleSessionComplete(sessionId) {
        const session = this.schedule.find(s => s.id === sessionId);
        if (session) {
            session.completed = !session.completed;

            if (session.completed) {
                // Update subject completed hours
                const subject = this.subjects.find(s => s.id === session.subjectId);
                if (subject) {
                    subject.completedHours += session.duration / 60;
                }

                // Add to study history
                this.studyHistory.push({
                    date: new Date().toISOString(),
                    subjectId: session.subjectId,
                    duration: session.duration
                });
            }

            this.saveData();
            this.updateUI();
            this.showToast(session.completed ? 'Session completed!' : 'Session marked incomplete', 'info');
        }
    }

    // =====================
    // DASHBOARD UPDATES
    // =====================

    updateDashboard() {
        // Total subjects
        document.getElementById('totalSubjects').textContent = this.subjects.length;

        // Today's study hours
        const today = new Date().toISOString().split('T')[0];
        const todaySessions = this.schedule.filter(s => s.date === today && s.completed);
        const todayHours = todaySessions.reduce((sum, s) => sum + s.duration, 0) / 60;
        document.getElementById('totalHours').textContent = `${todayHours.toFixed(1)}h`;

        // Tasks completed
        const completedCount = this.schedule.filter(s => s.completed).length;
        document.getElementById('tasksCompleted').textContent = completedCount;

        // Cognitive load
        const todayAllSessions = this.schedule.filter(s => s.date === today);
        const load = todayAllSessions.reduce((sum, s) => sum + s.difficulty, 0);
        const loadLevel = load <= 5 ? 'Low' : load <= 10 ? 'Medium' : 'High';
        document.getElementById('cognitiveLoad').textContent = loadLevel;

        // Update deadlines list
        this.updateDeadlinesList();

        // Update today's timeline
        this.updateTodayTimeline();

        // Update progress list
        this.updateProgressList();

        // Update notification badge
        const upcomingDeadlines = this.subjects.filter(s => this.getDaysUntilDeadline(s.deadline) <= 3).length;
        document.getElementById('notificationBadge').textContent = upcomingDeadlines;
    }

    updateDeadlinesList() {
        const list = document.getElementById('deadlinesList');

        const upcoming = this.subjects
            .filter(s => this.getDaysUntilDeadline(s.deadline) > 0)
            .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
            .slice(0, 5);

        if (!upcoming.length) {
            list.innerHTML = `<div class="empty-state"><svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2"/><path d="M12 6v6l4 2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><p>No upcoming deadlines</p></div>`;
            return;
        }

        list.innerHTML = upcoming.map(subject => {
            const days = this.getDaysUntilDeadline(subject.deadline);
            const urgencyClass = days <= 3 ? 'urgent' : days <= 7 ? 'warning' : 'normal';

            return `
                <div class="deadline-item">
                    <div class="deadline-color" style="background: ${subject.color}"></div>
                    <div class="deadline-info">
                        <div class="deadline-name">${subject.name}</div>
                        <div class="deadline-date">${this.formatDateFull(new Date(subject.deadline))}</div>
                    </div>
                    <span class="deadline-days ${urgencyClass}">${days} days</span>
                </div>
            `;
        }).join('');
    }

    updateTodayTimeline() {
        const timeline = document.getElementById('todayTimeline');
        const today = new Date().toISOString().split('T')[0];
        const todaySessions = this.schedule.filter(s => s.date === today);

        if (!todaySessions.length) {
            timeline.innerHTML = `
                <div class="empty-state">
                    <svg viewBox="0 0 24 24" fill="none"><rect x="3" y="4" width="18" height="18" rx="2" stroke="currentColor" stroke-width="2"/><path d="M16 2v4M8 2v4M3 10h18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
                    <p>No study sessions scheduled for today</p>
                    <button class="btn-secondary" onclick="app.showAddSubjectModal()">Add Your First Subject</button>
                </div>
            `;
            return;
        }

        timeline.innerHTML = todaySessions.map(session => `
            <div class="timeline-item ${session.completed ? 'completed' : ''}">
                <div class="timeline-dot" style="background: ${session.color}"></div>
                <div class="timeline-content" onclick="app.toggleSessionComplete('${session.id}')">
                    <div class="timeline-time">${session.startTime} - ${session.endTime}</div>
                    <div class="timeline-title">${session.subjectName}</div>
                    <div class="timeline-subject">
                        <span class="dot" style="background: ${session.color}"></span>
                        ${session.duration} min session
                    </div>
                </div>
            </div>
        `).join('');
    }

    updateProgressList() {
        const list = document.getElementById('progressList');

        if (!this.subjects.length) {
            list.innerHTML = `<div class="empty-state"><svg viewBox="0 0 24 24" fill="none"><path d="M18 20V10M12 20V4M6 20v-6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><p>Add subjects to track progress</p></div>`;
            return;
        }

        list.innerHTML = this.subjects.map(subject => {
            const progress = Math.round((subject.completedHours / subject.estimatedHours) * 100);
            return `
                <div class="progress-item">
                    <div class="progress-header">
                        <span class="progress-name"><span class="dot" style="background: ${subject.color}"></span>${subject.name}</span>
                        <span class="progress-percentage">${progress}%</span>
                    </div>
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${progress}%; background: ${subject.color}"></div>
                    </div>
                </div>
            `;
        }).join('');
    }

    // =====================
    // ANALYTICS
    // =====================

    updateAnalytics() {
        // Total study hours
        const totalMinutes = this.studyHistory.reduce((sum, h) => sum + h.duration, 0);
        document.getElementById('totalStudyHours').textContent = Math.round(totalMinutes / 60);

        // Average session length
        const avgSession = this.studyHistory.length ? Math.round(totalMinutes / this.studyHistory.length) : 0;
        document.getElementById('avgSessionLength').textContent = `${avgSession}m`;

        // Completion rate
        const totalScheduled = this.schedule.length;
        const totalCompleted = this.schedule.filter(s => s.completed).length;
        const completionRate = totalScheduled ? Math.round((totalCompleted / totalScheduled) * 100) : 0;
        document.getElementById('completionRate').textContent = `${completionRate}%`;

        // Calculate streak
        document.getElementById('streakDays').textContent = this.calculateStreak();

        // Render heatmap
        this.renderHeatmap();

        // Render difficulty analysis
        this.renderDifficultyAnalysis();

        // Update charts
        this.updateCharts();
    }

    calculateStreak() {
        if (!this.studyHistory.length) return 0;

        let streak = 0;
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        for (let i = 0; i < 365; i++) {
            const checkDate = new Date(today);
            checkDate.setDate(checkDate.getDate() - i);
            const dateStr = checkDate.toISOString().split('T')[0];

            const hasStudy = this.studyHistory.some(h => h.date.split('T')[0] === dateStr);
            if (hasStudy) streak++;
            else if (i > 0) break; // Break if not today and no study
        }

        return streak;
    }

    renderHeatmap() {
        const container = document.getElementById('heatmapContainer');
        const days = [];
        const today = new Date();

        for (let i = 27; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];

            const studyMinutes = this.studyHistory
                .filter(h => h.date.split('T')[0] === dateStr)
                .reduce((sum, h) => sum + h.duration, 0);

            const level = studyMinutes === 0 ? 0 :
                studyMinutes < 60 ? 1 :
                    studyMinutes < 120 ? 2 :
                        studyMinutes < 180 ? 3 :
                            studyMinutes < 240 ? 4 : 5;

            days.push(`<div class="heatmap-day level-${level}" title="${dateStr}: ${Math.round(studyMinutes / 60)}h"></div>`);
        }

        container.innerHTML = days.join('');
    }

    renderDifficultyAnalysis() {
        const container = document.getElementById('difficultyBars');

        if (!this.subjects.length) {
            container.innerHTML = '<div class="empty-state"><p>Add subjects to see difficulty analysis</p></div>';
            return;
        }

        container.innerHTML = this.subjects.map(subject => {
            const widthPercent = (subject.difficulty / 5) * 100;
            return `
                <div class="difficulty-bar-item">
                    <div class="difficulty-bar-header">
                        <span class="difficulty-bar-name">${subject.name}</span>
                        <span class="difficulty-bar-value">${subject.difficulty}/5</span>
                    </div>
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${widthPercent}%; background: ${subject.color}"></div>
                    </div>
                </div>
            `;
        }).join('');
    }

    // =====================
    // CHARTS
    // =====================

    initCharts() {
        this.cognitiveChartCtx = document.getElementById('cognitiveChart')?.getContext('2d');
        this.distributionChartCtx = document.getElementById('distributionChart')?.getContext('2d');
        this.drawPlaceholderCharts();
    }

    drawPlaceholderCharts() {
        if (this.cognitiveChartCtx) {
            this.drawCognitiveChart();
        }
        if (this.distributionChartCtx) {
            this.drawDistributionChart();
        }
    }

    drawCognitiveChart() {
        const ctx = this.cognitiveChartCtx;
        if (!ctx) return;

        const canvas = ctx.canvas;
        canvas.width = canvas.offsetWidth;
        canvas.height = canvas.offsetHeight;

        const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
        const data = this.getWeeklyCognitiveLoad();

        const padding = 40;
        const chartWidth = canvas.width - padding * 2;
        const chartHeight = canvas.height - padding * 2;
        const barWidth = chartWidth / days.length - 10;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Draw bars
        data.forEach((value, index) => {
            const x = padding + (chartWidth / days.length) * index + 5;
            const barHeight = (value / 10) * chartHeight;
            const y = canvas.height - padding - barHeight;

            // Gradient
            const gradient = ctx.createLinearGradient(x, y, x, canvas.height - padding);
            if (value <= 3) {
                gradient.addColorStop(0, '#22c55e');
                gradient.addColorStop(1, '#166534');
            } else if (value <= 6) {
                gradient.addColorStop(0, '#f59e0b');
                gradient.addColorStop(1, '#b45309');
            } else {
                gradient.addColorStop(0, '#ef4444');
                gradient.addColorStop(1, '#b91c1c');
            }

            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.roundRect(x, y, barWidth, barHeight, 4);
            ctx.fill();

            // Labels
            ctx.fillStyle = '#64748b';
            ctx.font = '12px Inter';
            ctx.textAlign = 'center';
            ctx.fillText(days[index], x + barWidth / 2, canvas.height - 15);
        });
    }

    drawDistributionChart() {
        const ctx = this.distributionChartCtx;
        if (!ctx) return;

        const canvas = ctx.canvas;
        canvas.width = canvas.offsetWidth;
        canvas.height = canvas.offsetHeight;

        if (!this.subjects.length) {
            ctx.fillStyle = '#64748b';
            ctx.font = '14px Inter';
            ctx.textAlign = 'center';
            ctx.fillText('Add subjects to see distribution', canvas.width / 2, canvas.height / 2);
            return;
        }

        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        const radius = Math.min(centerX, centerY) - 30;

        const total = this.subjects.reduce((sum, s) => sum + s.estimatedHours, 0);
        let currentAngle = -Math.PI / 2;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        this.subjects.forEach(subject => {
            const sliceAngle = (subject.estimatedHours / total) * 2 * Math.PI;

            ctx.beginPath();
            ctx.moveTo(centerX, centerY);
            ctx.arc(centerX, centerY, radius, currentAngle, currentAngle + sliceAngle);
            ctx.closePath();
            ctx.fillStyle = subject.color;
            ctx.fill();

            // Label
            const labelAngle = currentAngle + sliceAngle / 2;
            const labelX = centerX + (radius * 0.7) * Math.cos(labelAngle);
            const labelY = centerY + (radius * 0.7) * Math.sin(labelAngle);

            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 12px Inter';
            ctx.textAlign = 'center';
            ctx.fillText(Math.round((subject.estimatedHours / total) * 100) + '%', labelX, labelY);

            currentAngle += sliceAngle;
        });

        // Center circle
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius * 0.4, 0, 2 * Math.PI);
        ctx.fillStyle = '#111118';
        ctx.fill();
    }

    getWeeklyCognitiveLoad() {
        const loads = [0, 0, 0, 0, 0, 0, 0];
        const today = new Date();
        const startOfWeek = new Date(today);
        startOfWeek.setDate(today.getDate() - today.getDay());

        for (let i = 0; i < 7; i++) {
            const date = new Date(startOfWeek);
            date.setDate(startOfWeek.getDate() + i);
            const dateStr = date.toISOString().split('T')[0];

            const daySessions = this.schedule.filter(s => s.date === dateStr);
            loads[i] = Math.min(10, daySessions.reduce((sum, s) => sum + s.difficulty, 0));
        }

        return loads;
    }

    updateCharts() {
        this.drawCognitiveChart();
        this.drawDistributionChart();
    }

    // =====================
    // SETTINGS
    // =====================

    loadSettingsForm() {
        document.getElementById('settingsName').value = this.settings.name;
        document.getElementById('settingsLearningPace').value = this.settings.learningPace;
        document.getElementById('settingsSessionLength').value = this.settings.sessionLength;
        document.getElementById('settingsBreakDuration').value = this.settings.breakDuration;
        document.getElementById('settingsDailyGoal').value = this.settings.dailyGoal;
        document.getElementById('settingsStartTime').value = this.settings.startTime;
        document.getElementById('settingsEndTime').value = this.settings.endTime;
        document.getElementById('settingsSmartSchedule').checked = this.settings.smartSchedule;
        document.getElementById('settingsFatigueDetection').checked = this.settings.fatigueDetection;
        document.getElementById('settingsSpacedRepetition').checked = this.settings.spacedRepetition;
        document.getElementById('settingsMaxLoad').value = this.settings.maxLoad;
        document.getElementById('maxLoadValue').textContent = this.settings.maxLoad;
        document.getElementById('settingsReminders').checked = this.settings.reminders;
        document.getElementById('settingsDeadlineAlerts').checked = this.settings.deadlineAlerts;

        // Update user display
        document.getElementById('userName').textContent = this.settings.name;
        document.getElementById('userAvatar').textContent = this.settings.name.charAt(0).toUpperCase();
    }

    saveSettings() {
        this.settings = {
            name: document.getElementById('settingsName').value || 'Student',
            learningPace: document.getElementById('settingsLearningPace').value,
            sessionLength: parseInt(document.getElementById('settingsSessionLength').value),
            breakDuration: parseInt(document.getElementById('settingsBreakDuration').value),
            dailyGoal: parseInt(document.getElementById('settingsDailyGoal').value),
            startTime: document.getElementById('settingsStartTime').value,
            endTime: document.getElementById('settingsEndTime').value,
            smartSchedule: document.getElementById('settingsSmartSchedule').checked,
            fatigueDetection: document.getElementById('settingsFatigueDetection').checked,
            spacedRepetition: document.getElementById('settingsSpacedRepetition').checked,
            maxLoad: parseInt(document.getElementById('settingsMaxLoad').value),
            reminders: document.getElementById('settingsReminders').checked,
            deadlineAlerts: document.getElementById('settingsDeadlineAlerts').checked
        };

        localStorage.setItem('studyflow_settings', JSON.stringify(this.settings));

        // Update user display
        document.getElementById('userName').textContent = this.settings.name;
        document.getElementById('userAvatar').textContent = this.settings.name.charAt(0).toUpperCase();

        this.showToast('Settings saved successfully!', 'success');
    }

    resetSettings() {
        if (confirm('Are you sure you want to reset all settings to defaults?')) {
            localStorage.removeItem('studyflow_settings');
            this.settings = this.loadSettings();
            this.loadSettingsForm();
            this.showToast('Settings reset to defaults', 'info');
        }
    }

    // =====================
    // UTILITIES
    // =====================

    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    getDaysUntilDeadline(deadline) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const deadlineDate = new Date(deadline);
        deadlineDate.setHours(0, 0, 0, 0);
        return Math.ceil((deadlineDate - today) / (1000 * 60 * 60 * 24));
    }

    parseTime(timeStr) {
        const [hours, minutes] = timeStr.split(':').map(Number);
        return { hours, minutes };
    }

    formatTime(date) {
        return date.toTimeString().slice(0, 5);
    }

    formatDateShort(date) {
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    }

    formatDateFull(date) {
        return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
    }

    setTodayDate() {
        const today = new Date();
        document.getElementById('todayDate').textContent = today.toLocaleDateString('en-US', {
            weekday: 'short', month: 'short', day: 'numeric'
        });
    }

    closeModal(modalId) {
        document.getElementById(modalId)?.classList.remove('active');
    }

    handleSearch(query) {
        // Implement search functionality
        console.log('Searching:', query);
    }

    updateUI() {
        this.renderSubjects();
        this.renderCalendar();
        this.updateDashboard();
    }

    showToast(message, type = 'info') {
        const container = document.getElementById('toastContainer');
        const icons = {
            success: '<svg viewBox="0 0 24 24" fill="none"><path d="M22 11.08V12a10 10 0 11-5.93-9.14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M22 4L12 14.01l-3-3" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
            error: '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2"/><path d="M15 9l-6 6M9 9l6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
            warning: '<svg viewBox="0 0 24 24" fill="none"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" stroke="currentColor" stroke-width="2"/><path d="M12 9v4M12 17h.01" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
            info: '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2"/><path d="M12 16v-4M12 8h.01" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
        };

        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `
            <span class="toast-icon">${icons[type]}</span>
            <div class="toast-content">
                <div class="toast-message">${message}</div>
            </div>
            <button class="toast-close" onclick="this.parentElement.remove()">
                <svg viewBox="0 0 24 24" fill="none" width="18" height="18"><path d="M18 6L6 18M6 6l12 12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
            </button>
        `;

        container.appendChild(toast);

        setTimeout(() => {
            toast.style.animation = 'slideIn 0.3s ease reverse';
            setTimeout(() => toast.remove(), 300);
        }, 4000);
    }
}

// Initialize app
const app = new StudyPlannerApp();

// Handle window resize for charts
window.addEventListener('resize', () => {
    app.updateCharts();
});
