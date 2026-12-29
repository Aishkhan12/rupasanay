import moment from 'moment-timezone'

const IST_TZ = 'Asia/Kolkata'

/**
 * Formats a date/time string (ISO or time string) to readable time format (e.g., "10:25 AM")
 * Handles both ISO date strings and time strings
 * Enforces IST timezone without breaking existing logic
 */
export const formatTime = (dateString: string | undefined | null): string => {
  if (!dateString) return 'N/A'

  try {
    const isISODate =
      dateString.includes('T') || /^\d{4}-\d{2}-\d{2}/.test(dateString)

    if (isISODate) {
      const isUTC =
        dateString.endsWith('Z') ||
        dateString.includes('+') ||
        dateString.includes('-', 10)

      if (isUTC) {
        const utcMoment = moment.utc(dateString)
        if (utcMoment.isValid()) {
          // ✅ Convert UTC → IST
          return utcMoment.tz(IST_TZ).format('hh:mm A')
        }
      } else {
        const isoMoment = moment.tz(dateString, IST_TZ)
        if (isoMoment.isValid()) {
          return isoMoment.format('hh:mm A')
        }
      }
    }

    // Parse time-only strings (IST assumed)
    const timeMoment = moment.tz(
      dateString,
      ['hh:mm A', 'HH:mm', 'h:mm A', 'H:mm'],
      true,
      IST_TZ
    )

    if (timeMoment.isValid()) {
      return timeMoment.format('hh:mm A')
    }

    // Fallback
    const fallbackMoment = moment.tz(dateString, IST_TZ)
    if (fallbackMoment.isValid()) {
      return fallbackMoment.format('hh:mm A')
    }

    return 'N/A'
  } catch (error) {
    console.error('Error formatting time:', error, dateString)
    return 'N/A'
  }
}

/**
 * Formats remaining time until closing (HH:mm:ss)
 * Fully IST-based countdown
 */
/**
 * Checks if a given time has already passed (IST-based)
 */
export const isTimePassed = (timeString: string | undefined | null): boolean => {
  if (!timeString) return false

  try {
    const now = moment.tz(IST_TZ)
    let timeToCheck: moment.Moment

    const isISODate =
      timeString.includes('T') || /^\d{4}-\d{2}-\d{2}/.test(timeString)

    if (isISODate) {
      const isUTC =
        timeString.endsWith('Z') ||
        timeString.includes('+') ||
        timeString.includes('-', 10)

      if (isUTC) {
        const utcMoment = moment.utc(timeString)
        if (!utcMoment.isValid()) return false

        timeToCheck = moment.tz(IST_TZ).set({
          hour: utcMoment.tz(IST_TZ).hours(),
          minute: utcMoment.tz(IST_TZ).minutes(),
          second: 0,
          millisecond: 0,
        })
      } else {
        const isoMoment = moment.tz(timeString, IST_TZ)
        if (!isoMoment.isValid()) return false

        timeToCheck = moment.tz(IST_TZ).set({
          hour: isoMoment.hours(),
          minute: isoMoment.minutes(),
          second: 0,
          millisecond: 0,
        })
      }
    } else {
      const parsedTime = moment.tz(
        timeString,
        ['hh:mm A', 'HH:mm', 'h:mm A', 'H:mm'],
        true,
        IST_TZ
      )

      if (!parsedTime.isValid()) return false

      timeToCheck = moment.tz(IST_TZ).set({
        hour: parsedTime.hours(),
        minute: parsedTime.minutes(),
        second: 0,
        millisecond: 0,
      })
    }

    // Check if time has passed (now is after the specified time)
    return now.isAfter(timeToCheck)
  } catch (error) {
    console.error('Error checking if time passed:', error, timeString)
    return false
  }
}

export const formatTimeLeft = (closingTime: string | undefined | null): string => {
  if (!closingTime) return '00:00:00'

  try {
    const now = moment.tz(IST_TZ)
    let closeTime: moment.Moment

    const isISODate =
      closingTime.includes('T') || /^\d{4}-\d{2}-\d{2}/.test(closingTime)

    if (isISODate) {
      const isUTC =
        closingTime.endsWith('Z') ||
        closingTime.includes('+') ||
        closingTime.includes('-', 10)

      if (isUTC) {
        const utcMoment = moment.utc(closingTime)
        if (!utcMoment.isValid()) return '00:00:00'

        closeTime = moment.tz(IST_TZ).set({
          hour: utcMoment.tz(IST_TZ).hours(),
          minute: utcMoment.tz(IST_TZ).minutes(),
          second: 0,
          millisecond: 0,
        })
      } else {
        const isoMoment = moment.tz(closingTime, IST_TZ)
        if (!isoMoment.isValid()) return '00:00:00'

        closeTime = moment.tz(IST_TZ).set({
          hour: isoMoment.hours(),
          minute: isoMoment.minutes(),
          second: 0,
          millisecond: 0,
        })
      }
    } else {
      const parsedCloseTime = moment.tz(
        closingTime,
        ['hh:mm A', 'HH:mm', 'h:mm A', 'H:mm'],
        true,
        IST_TZ
      )

      if (!parsedCloseTime.isValid()) return '00:00:00'

      closeTime = moment.tz(IST_TZ).set({
        hour: parsedCloseTime.hours(),
        minute: parsedCloseTime.minutes(),
        second: 0,
        millisecond: 0,
      })
    }

    // If close time already passed → next day
    if (now.isAfter(closeTime)) {
      closeTime = closeTime.add(1, 'day')
    }

    const diff = closeTime.diff(now)
    if (diff <= 0) return '00:00:00'

    const duration = moment.duration(diff)

    return `${String(Math.floor(duration.asHours())).padStart(2, '0')}:${String(
      duration.minutes()
    ).padStart(2, '0')}:${String(duration.seconds()).padStart(2, '0')}`
  } catch (error) {
    console.error('Error calculating time left:', error, closingTime)
    return '00:00:00'
  }
}
