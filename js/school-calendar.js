/* ── MOE 2027 school calendar: holidays, countdowns and term days ── */
(function () {
    'use strict';

    const DAY = 86400000;

    // MOE school terms for 2027 (primary and secondary schools)
    const TERMS = [
        { label: 'Term 1', start: '2027-01-04', end: '2027-03-12' },
        { label: 'Term 2', start: '2027-03-22', end: '2027-05-28' },
        { label: 'Term 3', start: '2027-06-28', end: '2027-09-03' },
        { label: 'Term 4', start: '2027-09-13', end: '2027-11-19' }
    ];

    const SCHOOL_START = {
        date: '2027-01-04',
        note: 'Primary 1 only.'
    };

    // Primary 2 to 6 begin a day later
    const LATER_START = {
        date: '2027-01-05',
        note: 'Primary 2 to 6 only.'
    };

    // School vacations, scheduled school holidays and public holidays, in date order
    const EVENTS = [
        { date: '2027-01-01', title: "New Year's Day", kind: 'Public holiday' },
        {
            date: '2027-02-06', title: 'Chinese New Year', kind: 'Public holiday',
            note: 'Sat 6 and Sun 7 Feb. Mon 8 Feb is a public holiday and Tue 9 Feb is a school day off in lieu.'
        },
        { date: '2027-03-10', title: 'Hari Raya Puasa', kind: 'Public holiday' },
        {
            date: '2027-03-13', title: 'March school holidays', kind: 'School vacation',
            note: 'Sat 13 Mar to Sun 21 Mar. Term 2 starts Mon 22 Mar.'
        },
        { date: '2027-03-26', title: 'Good Friday', kind: 'Public holiday' },
        {
            date: '2027-05-01', title: 'Labour Day', kind: 'Public holiday',
            note: 'Mon 3 May is a school day off in lieu.'
        },
        { date: '2027-05-17', title: 'Hari Raya Haji', kind: 'Public holiday' },
        { date: '2027-05-20', title: 'Vesak Day', kind: 'Public holiday' },
        {
            date: '2027-05-29', title: 'June school holidays', kind: 'School vacation',
            note: 'Sat 29 May to Sun 27 Jun. Term 3 starts Mon 28 Jun.'
        },
        {
            date: '2027-07-04', title: 'Youth Day', kind: 'School holiday',
            note: 'Sun 4 Jul. The following Mon 5 Jul is a school holiday.'
        },
        { date: '2027-08-09', title: 'National Day', kind: 'Public holiday' },
        { date: '2027-08-10', title: 'Day after National Day', kind: 'School holiday' },
        { date: '2027-09-03', title: "Teachers' Day", kind: 'School holiday', note: 'Last day of Term 3.' },
        {
            date: '2027-09-04', title: 'September school holidays', kind: 'School vacation',
            note: 'Sat 4 Sep to Sun 12 Sep. Term 4 starts Mon 13 Sep.'
        },
        {
            date: '2027-10-08', title: "Children's Day", kind: 'School holiday',
            note: 'Primary schools and primary sections of full schools only.'
        },
        { date: '2027-10-28', title: 'Deepavali', kind: 'Public holiday' },
        {
            date: '2027-11-20', title: 'December school holidays', kind: 'School vacation',
            note: 'Sat 20 Nov to Fri 31 Dec. The school year ends Fri 19 Nov.'
        },
        {
            date: '2027-12-25', title: 'Christmas Day', kind: 'Public holiday',
            note: 'Sat 25 Dec. Mon 27 Dec is a school day off in lieu.'
        }
    ];

    const dateFormatter = new Intl.DateTimeFormat('en-SG', {
        timeZone: 'Asia/Singapore',
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric'
    });

    // Midnight at the start of a Singapore calendar date
    function startOfDay(date) {
        return Date.parse(date + 'T00:00:00+08:00');
    }

    function formatDate(date) {
        return dateFormatter.format(startOfDay(date)).replace(',', '');
    }

    function daysBetween(target, now) {
        return Math.max(0, Math.ceil((target - now) / DAY));
    }

    function countdownParts(ms) {
        const total = Math.max(0, ms);
        return {
            days: Math.floor(total / DAY),
            hours: Math.floor((total % DAY) / 3600000),
            minutes: Math.floor((total % 3600000) / 60000),
            seconds: Math.floor((total % 60000) / 1000)
        };
    }

    function upcomingEvents(now) {
        return EVENTS
            .filter(function (event) { return startOfDay(event.date) > now; })
            .sort(function (a, b) { return startOfDay(a.date) - startOfDay(b.date); });
    }

    // Exam periods come from js/exams.js so their dates can be edited on their own
    function upcomingExams(now) {
        const entries = Array.isArray(window.SchoolExams) ? window.SchoolExams : [];
        return entries
            .filter(function (exam) {
                return exam && exam.start && startOfDay(exam.end || exam.start) + DAY > now;
            })
            .sort(function (a, b) { return startOfDay(a.start) - startOfDay(b.start); });
    }

    // Days left in the current term, or days until the next term begins
    function termStatus(now) {
        for (let index = 0; index < TERMS.length; index++) {
            const term = TERMS[index];
            const start = startOfDay(term.start);
            const end = startOfDay(term.end) + DAY - 1000;
            if (now < start) {
                return { phase: 'before', term: term, days: daysBetween(start, now) };
            }
            if (now <= end) {
                return { phase: 'in', term: term, days: daysBetween(end, now) };
            }
        }
        return { phase: 'over' };
    }

    function computeCalendar(now) {
        const events = upcomingEvents(now);
        return {
            nextUp: events[0] || null,
            events: events,
            schoolStart: startOfDay(SCHOOL_START.date) > now ? startOfDay(SCHOOL_START.date) : null,
            laterStart: startOfDay(LATER_START.date) > now ? startOfDay(LATER_START.date) : null,
            term: termStatus(now)
        };
    }

    function pad(value) {
        return String(value).padStart(2, '0');
    }

    function setCountdown(prefix, target, now) {
        const parts = countdownParts(target - now);
        document.getElementById(prefix + 'Days').textContent = String(parts.days);
        document.getElementById(prefix + 'Hours').textContent = pad(parts.hours);
        document.getElementById(prefix + 'Minutes').textContent = pad(parts.minutes);
        document.getElementById(prefix + 'Seconds').textContent = pad(parts.seconds);
    }

    const FS_ICONS = '<svg class="icon-expand" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5"/><path d="M20 9V4h-5"/><path d="M4 15v5h5"/><path d="M20 15v5h-5"/></svg><svg class="icon-exit" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4v5H4"/><path d="M15 4v5h5"/><path d="M9 20v-5H4"/><path d="M15 20v-5h5"/></svg>';

    // Same icon button as the cards, pointed at one holiday row
    function makeFullscreenButton(targetId) {
        const button = document.createElement('button');
        button.className = 'fs-button';
        button.type = 'button';
        button.dataset.fullscreen = targetId;
        button.setAttribute('aria-label', 'Fullscreen');
        button.title = 'Fullscreen';
        button.innerHTML = FS_ICONS;
        return button;
    }

    function init() {
        const section = document.getElementById('schoolSection');
        if (!section) return;

        const nextUpCard = document.getElementById('nextUpCard');
        const nextUpBadge = document.getElementById('nextUpBadge');
        const nextUpTitle = document.getElementById('nextUpTitle');
        const nextUpDate = document.getElementById('nextUpDate');
        const nextUpNote = document.getElementById('nextUpNote');
        const schoolStartCard = document.getElementById('schoolStartCard');
        const schoolStartDate = document.getElementById('schoolStartDate');
        const laterStartCard = document.getElementById('laterStartCard');
        const termCard = document.getElementById('termCard');
        const termCardLabel = document.getElementById('termCardLabel');
        const termValue = document.getElementById('termValue');
        const termDetail = document.getElementById('termDetail');
        const holidayList = document.getElementById('holidayList');
        const examList = document.getElementById('examList');
        const examEmpty = document.getElementById('examEmpty');

        document.getElementById('schoolStartNote').textContent = SCHOOL_START.note;
        schoolStartDate.textContent = formatDate(SCHOOL_START.date) + ' · Term 1 begins';
        document.getElementById('laterStartNote').textContent = LATER_START.note;
        document.getElementById('laterStartDate').textContent = formatDate(LATER_START.date);

        let lastListSignature = '';
        let lastExamSignature = '';

        function renderList(state, now) {
            const signature = state.events.map(function (event) {
                return event.date + ':' + daysBetween(startOfDay(event.date), now);
            }).join(',');
            if (signature === lastListSignature) return;
            lastListSignature = signature;

            holidayList.textContent = '';
            state.events.forEach(function (event, index) {
                const days = daysBetween(startOfDay(event.date), now);

                const item = document.createElement('li');
                item.className = 'holiday-item';
                item.id = 'holidayItem' + index;

                const info = document.createElement('div');
                const name = document.createElement('div');
                name.className = 'holiday-name';
                name.textContent = event.title;
                const meta = document.createElement('div');
                meta.className = 'holiday-meta';
                meta.textContent = event.kind + ' · ' + formatDate(event.date);
                info.appendChild(name);
                info.appendChild(meta);

                const away = document.createElement('div');
                away.className = 'holiday-days';
                away.textContent = days === 1 ? 'in 1 day' : 'in ' + days + ' days';

                const end = document.createElement('div');
                end.className = 'holiday-end';
                end.appendChild(away);
                end.appendChild(makeFullscreenButton(item.id));

                item.appendChild(info);
                item.appendChild(end);
                holidayList.appendChild(item);
            });
            holidayList.hidden = state.events.length === 0;
        }

        function renderExams(now) {
            const exams = upcomingExams(now);
            const signature = exams.map(function (exam) { return exam.start + ':' + (exam.end || ''); }).join(',');
            if (signature !== lastExamSignature) {
                lastExamSignature = signature;
                examList.textContent = '';
                exams.forEach(function (exam) {
                    const start = startOfDay(exam.start);
                    const end = startOfDay(exam.end || exam.start) + DAY - 1000;

                    const item = document.createElement('li');
                    item.className = 'holiday-item';

                    const info = document.createElement('div');
                    const name = document.createElement('div');
                    name.className = 'holiday-name';
                    name.textContent = exam.name || 'Exam';
                    const meta = document.createElement('div');
                    meta.className = 'holiday-meta';
                    const range = exam.end && exam.end !== exam.start
                        ? formatDate(exam.start) + ' to ' + formatDate(exam.end)
                        : formatDate(exam.start);
                    meta.textContent = (exam.level ? exam.level + ' · ' : '') + range;
                    info.appendChild(name);
                    info.appendChild(meta);

                    const away = document.createElement('div');
                    away.className = 'holiday-days';
                    if (now < start) {
                        const days = daysBetween(start, now);
                        away.textContent = days === 1 ? 'tomorrow' : 'in ' + days + ' days';
                    } else if (now > end) {
                        away.textContent = 'last day';
                    } else {
                        away.textContent = 'ongoing';
                    }

                    item.appendChild(info);
                    item.appendChild(away);
                    examList.appendChild(item);
                });
            }
            examList.hidden = exams.length === 0;
            examEmpty.hidden = exams.length > 0;
        }

        function tick() {
            const now = Date.now();
            const state = computeCalendar(now);

            // Nearest holiday still to come
            if (state.nextUp) {
                nextUpCard.hidden = false;
                nextUpBadge.textContent = state.nextUp.kind;
                nextUpTitle.textContent = state.nextUp.title;
                nextUpDate.textContent = formatDate(state.nextUp.date);
                nextUpNote.textContent = state.nextUp.note || '';
                nextUpNote.hidden = !state.nextUp.note;
                setCountdown('nextUp', startOfDay(state.nextUp.date), now);
            } else {
                nextUpCard.hidden = true;
            }

            // School start countdown, gone once the first day arrives
            if (state.schoolStart) {
                schoolStartCard.hidden = false;
                setCountdown('schoolStart', state.schoolStart, now);
            } else {
                schoolStartCard.hidden = true;
            }

            // Primary 2 to 6 start countdown, gone once 5 Jan arrives
            if (state.laterStart) {
                laterStartCard.hidden = false;
                setCountdown('laterStart', state.laterStart, now);
            } else {
                laterStartCard.hidden = true;
            }

            // Days left in the current term, held back while the school start countdown shows
            if (state.schoolStart || state.term.phase === 'over') {
                termCard.hidden = true;
            } else {
                const term = state.term;
                termCard.hidden = false;
                termCardLabel.textContent = term.phase === 'in'
                    ? 'Days left in ' + term.term.label
                    : term.term.label + ' starts in';
                termValue.textContent = term.days === 1 ? '1 day' : term.days + ' days';
                setCountdown('term', term.phase === 'in' ? startOfDay(term.term.end) + DAY - 1000 : startOfDay(term.term.start), now);
                termDetail.textContent = term.phase === 'in'
                    ? 'Last day ' + formatDate(term.term.end)
                    : 'Starts ' + formatDate(term.term.start);
            }

            renderList(state, now);
            renderExams(now);

            // Nothing left to count down to
            section.hidden = !state.nextUp && !state.schoolStart && !state.laterStart && state.term.phase === 'over';
        }

        tick();
        window.setInterval(tick, 1000);
    }

    // Exposed so the calendar maths can be checked without a DOM
    window.SchoolCalendar = {
        computeCalendar: computeCalendar,
        termStatus: termStatus,
        startOfDay: startOfDay,
        formatDate: formatDate,
        events: EVENTS,
        terms: TERMS,
        upcomingExams: upcomingExams,
        laterStart: LATER_START
    };

    if (typeof document !== 'undefined') init();
})();
