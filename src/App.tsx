import { useState,useEffect } from 'react'
import Sidebar from './components/Sidebar/Sidebar'
import AlarmPage from './components/Alarm/Alarm'
import TaskPage from './components/Task/Task'
import Timer from './components/Timer/Timer'
import { initDatabase } from './services/Databases/Database'
import './App.css'

function App() {
  const [page, setPage] = useState("alarm");

  const setSelectedPage = () => {
    switch (page) {
      case "alarm":
        return <AlarmPage/>;
      case "tasks":
        return <TaskPage/>;
      case "temp":
        return <Timer />;
      case "calendar":
        return <h1>Calendario Page</h1>;
      default:
        return <h1>Alarma Page</h1>;
    }
  };


  const [dbReady, setDbReady] = useState(false);

  useEffect(() => {
    async function init() {
      try {
        await initDatabase();
        setDbReady(true);
      } catch (error) {
        console.error(error);
      }
    }

    init();
  }, []);

  /**
   * if (!dbReady) {
   *   return <div>Loading...</div>;
    }
   */



  return (
    <>
      <div className="app">
      <Sidebar selected={page} onSelect={setPage} />

      <main className="content">
        {setSelectedPage()}
      </main>
    </div>
    </>
  )
}

export default App
