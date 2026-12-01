

export interface Alarm {
  id: number;
  name: string;
  time: string;
  date: Date;
  repeatsOn: string[];
  ringtone: string;
  enabled: boolean;
}


export interface Task {
  id: number;
  title: string;
  description: string;
  dueDate: Date | null;
  completed: boolean;
  priority: string;
}


export interface scheduleTask {
  
}