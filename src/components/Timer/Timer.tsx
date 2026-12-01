import { useEffect, useState } from "react";
import "./Timer.css";

type TimerStatus =
    | "idle"
    | "running"
    | "paused"
    | "resting";

interface Rest {
    id: number;
    duration: number;
}

export default function Timer() {
    const [time, setTime] = useState(0);
    const [restTime, setRestTime] = useState(0);

    const [status, setStatus] = useState<TimerStatus>("idle");

    const [rests, setRests] = useState<Rest[]>([]);

    // Contador principal
    useEffect(() => {
        if (status !== "running") return;

        const interval = setInterval(() => {
            setTime((prev) => prev + 1);
        }, 1000);

        return () => clearInterval(interval);
    }, [status]);

    // Contador de descanso
    useEffect(() => {
        if (status !== "resting") return;

        const interval = setInterval(() => {
            setRestTime((prev) => prev + 1);
        }, 1000);

        return () => clearInterval(interval);
    }, [status]);

    const formatTime = (seconds: number) => {
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        const secs = seconds % 60;

        return [
            hours.toString().padStart(2, "0"),
            minutes.toString().padStart(2, "0"),
            secs.toString().padStart(2, "0"),
        ].join(":");
    };

    const iniciar = () => {
        setStatus("running");
    };

    const pausar = () => {
        setStatus("paused");
    };

    const iniciarDescanso = () => {
        setRestTime(0);
        setStatus("resting");
    };

    const terminarDescanso = () => {
        if (restTime > 0) {
            setRests((prev) => [
                ...prev,
                {
                    id: Date.now(),
                    duration: restTime,
                },
            ]);
        }

        setRestTime(0);
        setStatus("running");
    };

    const reanudar = () => {
        setStatus("running");
    };

    const cancelar = () => {
        setTime(0);
        setRestTime(0);
        setRests([]);
        setStatus("idle");
    };

    return (
        <div className="timer-page">

            <div className="timer-container">

                <h1>Cronómetro</h1>

                <div className="timers">

                    {/* Cronómetro principal */}
                    <div className="main-timer">
                        <h2>Tiempo de trabajo</h2>

                        <div className="time">
                            {formatTime(time)}
                        </div>

                        <p className="status">
                            {status === "idle" && "Listo para comenzar"}
                            {status === "running" && "En curso"}
                            {status === "paused" && "Pausado"}
                            {status === "resting" && "En descanso"}
                        </p>
                    </div>

                    {/* Descanso */}
                    {status === "resting" && (
                        <div className="rest-timer">
                            <h2>Descanso actual</h2>

                            <div className="time">
                                {formatTime(restTime)}
                            </div>

                            <button
                                className="finish-rest"
                                onClick={terminarDescanso}
                            >
                                Terminar descanso
                            </button>
                        </div>
                    )}

                    {/* Historial de descansos */}
                    {rests.length > 0 && (
                        <div className="rests-history">
                            <h2>Descansos</h2>

                            {rests.map((rest, index) => (
                                <div
                                    className="rest-item"
                                    key={rest.id}
                                >
                                    <span>
                                        Descanso {index + 1}
                                    </span>

                                    <strong>
                                        {formatTime(rest.duration)}
                                    </strong>
                                </div>
                            ))}
                        </div>
                    )}

                </div>

                {/* Botones */}
                <div className="controls">

                    {status === "idle" && (
                        <button
                            className="start"
                            onClick={iniciar}
                        >
                            Iniciar
                        </button>
                    )}

                    {status === "running" && (
                        <>
                            <button
                                className="pause"
                                onClick={pausar}
                            >
                                Pausar
                            </button>

                            <button
                                className="rest"
                                onClick={iniciarDescanso}
                            >
                                Iniciar descanso
                            </button>

                            <button
                                className="cancel"
                                onClick={cancelar}
                            >
                                Cancelar
                            </button>
                        </>
                    )}

                    {status === "paused" && (
                        <>
                            <button
                                className="resume"
                                onClick={reanudar}
                            >
                                Reanudar conteo
                            </button>

                            <button
                                className="rest"
                                onClick={iniciarDescanso}
                            >
                                Iniciar descanso
                            </button>

                            <button
                                className="cancel"
                                onClick={cancelar}
                            >
                                Cancelar
                            </button>
                        </>
                    )}

                    {status === "resting" && (
                        <button
                            className="cancel"
                            onClick={cancelar}
                        >
                            Cancelar
                        </button>
                    )}

                </div>

            </div>

        </div>
    );
}