import { DAYS, formatHour, HOURS } from "../../utils/hours";

export default function HoursPicker({ hours, onChange }) {
  const isFree = (day, hour) => hours.some((item) => item.day === day && item.hour === hour);

  const toggle = (day, hour) =>
    onChange(
      isFree(day, hour)
        ? hours.filter((item) => item.day !== day || item.hour !== hour)
        : [...hours, { day, hour }]
    );

  return (
    <fieldset>
      <legend>
        When are you free each week? Light up the hours you can take a session. India time.
      </legend>
      <table className="hours-picker">
        <thead>
          <tr>
            <td />
            {DAYS.map((day) => (
              <th key={day.id} scope="col">
                {day.short}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {HOURS.map((hour) => (
            <tr key={hour}>
              <th scope="row">{formatHour(hour)}</th>
              {DAYS.map((day) => (
                <td key={day.id}>
                  <input
                    type="checkbox"
                    aria-label={`${day.name}, ${formatHour(hour)}`}
                    checked={isFree(day.id, hour)}
                    onChange={() => toggle(day.id, hour)}
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="hours-count">
        {hours.length === 0
          ? "No hours yet, so nobody can book you."
          : `${hours.length} ${hours.length === 1 ? "hour" : "hours"} a week`}
      </p>
    </fieldset>
  );
}
