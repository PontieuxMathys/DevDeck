const DAY_MS = 1000 * 60 * 60 * 24;

function parseDate(date) {
    const [year, month, day] = date.split("-").map(Number);
    return new Date(year, month - 1, day);
}

const today = () => new Date(new Date().setHours(0, 0, 0, 0));

export const daysRemaining = (deadline) => Math.ceil((parseDate(deadline) - today()) / DAY_MS);

export function projectStatus({ start_date, deadline }) {
    const start = parseDate(start_date);
    const end = parseDate(deadline);
    if (today() > end)
        return "black";
    if (end <= start)
        return "blinking";
    const progress = (today() - start) / (end - start);
    if (progress < 0.5)
        return "green";
    if (progress < 0.75)
        return "orange";
    return progress < 0.875 ? "red" : "blinking";
}
