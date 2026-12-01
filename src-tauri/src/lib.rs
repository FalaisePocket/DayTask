use std::time::Duration;

use tauri::{
    menu::{Menu, MenuItem},
    tray::TrayIconBuilder,
    Manager,
};
use serde::{Deserialize, Serialize};
use chrono::{Datelike, Local, Timelike};

//Alarm Model

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Alarm {
    pub id: i64,
    pub name: String,
    pub time: String,
    pub date: Option<String>,
    pub repeats_on: Vec<String>,
    pub ringtone: String,
    pub enabled: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct NewAlarm {
    pub name: String,
    pub time: String,
    pub date: Option<String>,
    pub repeats_on: Vec<String>,
    pub ringtone: String,
    pub enabled: bool,
}



pub fn check_alarms(alarms: &[Alarm]) -> Vec<Alarm> {
    let now = Local::now();

    let current_time = format!("{:02}:{:02}", now.hour(), now.minute());
    let current_date = now.format("%Y-%m-%d").to_string();

    let current_day = match now.weekday() {
        chrono::Weekday::Mon => "monday",
        chrono::Weekday::Tue => "tuesday",
        chrono::Weekday::Wed => "wednesday",
        chrono::Weekday::Thu => "thursday",
        chrono::Weekday::Fri => "friday",
        chrono::Weekday::Sat => "saturday",
        chrono::Weekday::Sun => "sunday",
    };

    alarms
        .iter()
        .filter(|alarm| {
            // La alarma está desactivada
            if !alarm.enabled {
                return false;
            }

            // La hora no coincide
            if alarm.time != current_time {
                return false;
            }

            // Si tiene días de repetición
            if !alarm.repeats_on.is_empty() {
                return alarm
                    .repeats_on
                    .iter()
                    .any(|day| day == current_day);
            }

            // Alarma única
            match &alarm.date {
                Some(date) => date.starts_with(&current_date),
                None => false,
            }
        })
        .cloned()
        .collect()
}



#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let alarms = vec![
        Alarm {
            id: 1,
            name: "Prueba".to_string(),
            time: "00:39".to_string(),
            date: Some("2026-08-31".to_string()),
            repeats_on: vec![],
            ringtone: "default".to_string(),
            enabled: true,
        },
    ];



    tauri::Builder::default()
        .plugin(tauri_plugin_sql::Builder::new().build())
        .setup(|app| {
            if cfg!(debug_assertions) {
                app.handle().plugin(
                    tauri_plugin_log::Builder::default()
                        .level(log::LevelFilter::Info)
                        .build(),
                )?;
            }

            let show = MenuItem::with_id(
                app,
                "show",
                "Mostrar aplicación",
                true,
                None::<&str>,
            )?;

            let quit = MenuItem::with_id(
                app,
                "quit",
                "Salir",
                true,
                None::<&str>,
            )?;

            let menu = Menu::with_items(app, &[&show, &quit])?;

            let _tray = TrayIconBuilder::with_id("main-tray")
                .icon(app.default_window_icon().unwrap().clone())
                .menu(&menu)
                .on_menu_event(|app, event| {
                    match event.id.as_ref() {
                        "show" => {
                            if let Some(window) = app.get_webview_window("main") {
                                let _ = window.show();
                                let _ = window.set_focus();
                            }
                        }
                        "quit" => {
                            app.exit(0);
                        }
                        _ => {}
                    }
                })
                .build(app)?;

            tauri::async_runtime::spawn(async move {
                loop {
                    println!("Verificando alarmas...");
                    let triggered = check_alarms(&alarms);

                    for alarm in triggered {
                        println!("🔔 Alarma activada: {}", alarm.name);
                    }


                    std::thread::sleep(Duration::from_secs(60));
                }
            });

            Ok(())
        })
        .on_window_event(|window, event| {
            if let tauri::WindowEvent::CloseRequested { api, .. } = event {
                api.prevent_close();
                let _ = window.hide();
            }
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}