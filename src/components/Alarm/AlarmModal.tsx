import { useState, useEffect } from "react";
import type { Alarm } from "../../services/Models";
import Select from "react-select";
import Picker from "react-mobile-picker";


import "./AlarmModal.css";

interface AlarmModalProps {
    open: boolean;
    alarm?: Alarm | null;
    onClose: () => void;
    onSave: (alarm: Alarm) => void;
}

const DAYS = [
    { id: "Mon", label: "L" },
    { id: "Tue", label: "M" },
    { id: "Wed", label: "X" },
    { id: "Thu", label: "J" },
    { id: "Fri", label: "V" },
    { id: "Sat", label: "S" },
    { id: "Sun", label: "D" },
];

const ringtoneOptions = [
    { value: "digital", label: "Digital Bell" },
    { value: "morning", label: "Morning Sun" },
    { value: "classic", label: "Classic Alarm" },
];

const hours = Array.from({ length: 12 }, (_, i) =>
    String(i + 1).padStart(2, "0")
);

const minutes = Array.from({ length: 60 }, (_, i) =>
    String(i).padStart(2, "0")
);

const periods = ["AM", "PM"];

export default function AlarmModal({
    open,
    alarm,
    onClose,
    onSave,
}: AlarmModalProps) {
    const [name, setName] = useState("");

    const [pickerValue, setPickerValue] = useState({
        hour: "07",
        minute: "30",
        period: "AM",
    });

    const [date, setDate] = useState<Date>(new Date());

    const [ringtone, setRingtone] = useState(ringtoneOptions[0]);

    const [repeatDays, setRepeatDays] = useState<string[]>([]);

    

    useEffect(() => {
        if (!open) return;

        if (alarm) {
            setName(alarm.name);
            setDate(new Date(alarm.date));
            setRepeatDays(alarm.repeatsOn);

            const option =
                ringtoneOptions.find(r => r.label === alarm.ringtone) ??
                ringtoneOptions[0];

            setRingtone(option);

            let [time, period] = alarm.time.split(" ");
            let [hour, minute] = time.split(":");

            setPickerValue({
                hour,
                minute,
                period,
            });
        } else {
            // Crear una nueva alarma

            setName("");
            setDate(new Date());
            setRepeatDays([]);
            setRingtone(ringtoneOptions[0]);

            setPickerValue({
                hour: "07",
                minute: "30",
                period: "AM",
            });
        }
    }, [alarm, open]);



    const toggleDay = (day: string) => {
        if (repeatDays.includes(day))
            setRepeatDays((prev) => prev.filter((d) => d !== day));
        else
            setRepeatDays((prev) => [...prev, day]);
    };

    const saveAlarm = () => {
        
        
        onSave({
            id: alarm?.id ?? 0,
            name,
            time: `${pickerValue.hour}:${pickerValue.minute} ${pickerValue.period}`,
            date,
            repeatsOn: repeatDays,
            ringtone: ringtone.label,
            enabled: alarm?.enabled ?? true,
        });

        onClose();
    };

    
    
    if (!open) return null;
    return (
        <div className="alarm-modal-overlay">

            <div className="alarm-modal">

                <h2>{alarm ? "Editar alarma" : "Nueva alarma"}</h2>

                <div className="form-group">
                    <label>Nombre</label>

                    <input
                        type="text"
                        value={name}
                        placeholder="Morning Alarm"
                        onChange={(e) => setName(e.target.value)}
                    />
                </div>

                <div className="form-group">

                    <label>Hora</label>

                    {/* Escritura manual */}

                    <div className="manual-time">

                        <input
                            maxLength={2}
                            value={pickerValue.hour}
                            onChange={(e) =>
                                setPickerValue({
                                    ...pickerValue,
                                    hour: e.target.value.padStart(2, "0"),
                                })
                            }
                        />

                        :

                        <input
                            maxLength={2}
                            value={pickerValue.minute}
                            onChange={(e) =>
                                setPickerValue({
                                    ...pickerValue,
                                    minute: e.target.value.padStart(2, "0"),
                                })
                            }
                        />

                        <select
                            value={pickerValue.period}
                            onChange={(e) =>
                                setPickerValue({
                                    ...pickerValue,
                                    period: e.target.value,
                                })
                            }
                        >
                            <option>AM</option>
                            <option>PM</option>
                        </select>

                    </div>

                    {/* Wheel Picker */}

                    <div className="picker-container">

                        <Picker
                            value={pickerValue}
                            onChange={setPickerValue}
                        >

                            <Picker.Column name="hour">
                                {hours.map((hour) => (
                                    <Picker.Item key={hour} value={hour}>
                                        {hour}
                                    </Picker.Item>
                                ))}
                            </Picker.Column>

                            <Picker.Column name="minute">
                                {minutes.map((minute) => (
                                    <Picker.Item key={minute} value={minute}>
                                        {minute}
                                    </Picker.Item>
                                ))}
                            </Picker.Column>

                            <Picker.Column name="period">
                                {periods.map((period) => (
                                    <Picker.Item
                                        key={period}
                                        value={period}
                                    >
                                        {period}
                                    </Picker.Item>
                                ))}
                            </Picker.Column>

                        </Picker>

                    </div>

                </div>

                <div className="form-group">

                    <label>Fecha</label>

                    <input
                    onChange={(e) => setDate(new Date(e.target.value))}
                    type="date"
                    value={date.toISOString().split("T")[0]}
                    />

                </div>

                <div className="form-group">

                    <label>Repetir</label>

                    <div className="days-container">

                        {DAYS.map((day) => (

                            <button
                                type="button"
                                key={day.id}
                                className={
                                    repeatDays.includes(day.id)
                                        ? "day active"
                                        : "day"
                                }
                                onClick={() => toggleDay(day.id)}
                            >
                                {day.label}
                            </button>

                        ))}

                    </div>

                </div>

                <div className="form-group">

                    <label>Ringtone</label>

                    <Select
                        options={ringtoneOptions}
                        value={ringtone}
                        onChange={(value) =>
                            value && setRingtone(value)
                        }
                        isSearchable={false}
                    />

                </div>

                <div className="buttons">

                    <button
                        className="cancel"
                        onClick={onClose}
                    >
                        Cancelar
                    </button>

                    <button
                        className="save"
                        onClick={saveAlarm}
                    >
                        {alarm ? "Actualizar" : "Guardar"}
                    </button>

                </div>

            </div>

        </div>
    );
}
