const checkAlarms = () => {
  const now = new Date();

  for (const alarm of alarms) {
    if (!alarm.enabled) continue;

    if (shouldAlarmRing(alarm, now)) {
      setRingingAlarm(alarm);
      break;
    }
  }
};
