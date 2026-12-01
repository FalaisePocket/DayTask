import { useState, useEffect } from "react";
import "./Alarm.css";
import AlarmModal from "./AlarmModal";
import type { Alarm }  from "../../services/Models";
import { createAlarm, getAlarms, updateAlarm, deleteAlarm } from "../../services/Databases/Alarm";
export default function Alarm() {

  const [openModal, setOpenModal] = useState(false);

  const [editingAlarm, setEditingAlarm] = useState<Alarm | null>(null);


  const [alarms, setAlarms] = useState<Alarm[]>([
    {
      id: 1,
      name: "Morning Alarm",
      time: "07:30",
      date: new Date("07/31/2026"),
      repeatsOn: ["Mon", "Wed", "Fri"],
      ringtone: "Default",
      enabled: true,
    },
    {
      id: 2,
      name: "Evening Alarm",
      time: "14:00",
      date: new Date("07/31/2026"),
      repeatsOn: ["Tue", "Thu"],
      ringtone: "Chime",
      enabled: false,
    },
    {
      id: 3,
      name: "Weekend Alarm",
      time: "18:45",
      date: new Date("08/01/2026"),
      repeatsOn: ["Sat", "Sun"],
      ringtone: "Melody",
      enabled: true,
    },
  ]);



  const toggleAlarm = async (id: number) => {
  const previousAlarm = alarms.find((alarm) => alarm.id === id);

  if (!previousAlarm) return;

  const updatedAlarm = {
    ...previousAlarm,
    enabled: !previousAlarm.enabled,
  };

  // Actualización optimista
  setAlarms((prev) =>
    prev.map((alarm) =>
      alarm.id === id ? updatedAlarm : alarm
    )
  );

  try {
    await updateAlarm(updatedAlarm);
  } catch (error) {
    console.error("Error updating alarm:", error);

    // Revertir
    setAlarms((prev) =>
      prev.map((alarm) =>
        alarm.id === id ? previousAlarm : alarm
      )
    );
  }
};

  const saveAlarm = async (alarm: Alarm) => {
    try {
      if (editingAlarm) {
        // UPDATE
        await updateAlarm(alarm);

        setAlarms((prev) =>
          prev.map((a) => (a.id === alarm.id ? alarm : a))
        );
      } else {
        // CREATE
        const newId = await createAlarm(alarm);

        setAlarms((prev) => [
          ...prev,
          {
            ...alarm,
            id: newId,
          },
        ]);
      }

      setEditingAlarm(null);
      setOpenModal(false);
    } catch (error) {
      console.error(error);
    }
  };

  const openAlarmModal = () => {
    setEditingAlarm(null);
    setOpenModal(true);
  };

  const editAlarm = (alarm: Alarm) => {
    setEditingAlarm(alarm);
    setOpenModal(true);
  };

  useEffect(() => {
    const loadAlarms = async () => {
      try {
        const alarms = await getAlarms();
        setAlarms(alarms);
      } catch (error) {
        console.error("Error loading alarms:", error);
      }
    };

    loadAlarms();
  }, []);

  return (
    
    <div className="alarm-page">
      <h1>Alarmas</h1>

      <div className="alarm-list">
        {alarms.map((alarm) => (
          <div className="alarm-card" key={alarm.id}
          onClick={() => editAlarm(alarm)}
          >
            <div>
              <h2>{alarm.time}</h2>
              <p>{alarm.date.toLocaleDateString("es-CO")}</p>
              <span
                className={
                  alarm.enabled ? "status enabled" : "status disabled"
                }
              >
                {alarm.enabled ? "Activada" : "Desactivada"}
              </span>
            </div>

            <label className="switch"
            onClick={(e) => e.stopPropagation()}>
              <input
                type="checkbox"
                checked={alarm.enabled}
                
                onChange={() => toggleAlarm(alarm.id)}
              />
              <span className="slider"></span>
            </label>
          </div>
        ))}
      </div>

      <button className="fab" onClick={openAlarmModal}>
        +
      </button>
      <AlarmModal
      open={openModal}
      alarm={editingAlarm}
      onClose={()=> {
        setEditingAlarm(null);
        setOpenModal(false)
      }}
      onSave={saveAlarm}        
      />

      
    </div>
    
    
  );
}
