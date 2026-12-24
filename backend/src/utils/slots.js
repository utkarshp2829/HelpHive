// Turns a senior's weekly hours into real start times.
// India has no daylight saving, so it is always 5 hours 30 minutes ahead of UTC.
const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const INDIA_AHEAD = 5.5 * HOUR;

const DAYS_AHEAD = 14;
const NOTICE = 12 * HOUR; // gives the senior time to answer

// Returns the start times, soonest first
function getOpenTimes(hours, now = Date.now()) {
    // Midnight today in India, written as if it were UTC
    const today = Math.floor((now + INDIA_AHEAD) / DAY) * DAY;
    const times = [];

    for (let i = 0; i < DAYS_AHEAD; i++) {
        const date = today + i * DAY;
        const day = new Date(date).getUTCDay();

        for (const free of hours) {
            const start = date + free.hour * HOUR - INDIA_AHEAD;
            if (free.day === day && start >= now + NOTICE) times.push(start);
        }
    }

    return times.sort((a, b) => a - b).map((time) => new Date(time));
}

module.exports = { getOpenTimes };
