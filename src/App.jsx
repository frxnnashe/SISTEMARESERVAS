// src/App.jsx
import React, { useEffect, useState } from "react";
import Calendar from "./components/Calendar";
import ListaClientes from "./components/ListaClientes";
import ResumenMensual from "./components/ResumenMensual";
import VistaMensual from "./components/VistaMensual";
import Login from "./components/Login";
import Configuracion from "./components/Configuracion";
import { auth } from "./firebase";
import { signOut } from "firebase/auth";
import {
  getUserData,
  saveUserData,
  listenUserData,
} from "./data/firebaseUtils";
import { onAuthStateChanged } from "firebase/auth";

const MESES = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
];

function App() {
  const [planillasData, setPlanillasData] = useState({});
  const [gastosMensuales, setGastosMensuales] = useState({});
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const currentDate = new Date();
  const [selectedMonth, setSelectedMonth] = useState(
    MESES[currentDate.getMonth()]
  );
  const [selectedYear, setSelectedYear] = useState(currentDate.getFullYear());

  const [unidades, setUnidades] = useState([
    "Depto 1",
    "Depto 2",
    "Depto 3",
    "Casa",
  ]);
  const [mostrarConfig, setMostrarConfig] = useState(false);

  // Escuchar autenticación
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Cargar datos cuando el usuario cambia
  useEffect(() => {
    if (!user) return;

    // Cargar configuración de unidades
    getUserData("config").then((data) => {
      if (data && data.unidades) {
        setUnidades(data.unidades);
      }
    });

    const unsubscribePlanillas = listenUserData("calendarData", (data) => {
      setPlanillasData(data);
    });

    const unsubscribeGastos = listenUserData("gastosMensuales", (data) => {
      setGastosMensuales(data);
    });

    return () => {
      unsubscribePlanillas();
      unsubscribeGastos();
    };
  }, [user]);

  const updatePlanillasData = async (newData) => {
    await saveUserData("calendarData", newData);
  };

  const updateGastosMensuales = async (newData) => {
    await saveUserData("gastosMensuales", newData);
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      // Opcional: mostrar mensaje o limpiar estados locales si querés
    } catch (error) {
      console.error("Error al cerrar sesión:", error);
    }
  };

  const displayYear = selectedYear;

  const availableYears = [];
  for (let i = currentDate.getFullYear() - 2; i <= 2035; i++) {
    availableYears.push(i);
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <p className="text-lg font-medium text-gray-600">Cargando...</p>
      </div>
    );
  }

  if (!user) {
    return <Login onLogin={() => {}} />;
  }

  return (
    <div className="min-h-screen bg-gray-100 p-4 space-y-8">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Gestor de Reservas RC</h1>
        {user && (
          <button
            onClick={handleLogout}
            className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg font-medium transition-colors"
          >
            Cerrar sesión
          </button>
        )}
      </div>

      {/* Selector de mes y año */}
      <div className="max-w-3xl mx-auto mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <label className="block text-lg font-medium text-gray-700 mb-2">
              Mes:
            </label>
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="border p-2 rounded w-full"
            >
              {MESES.map((mes) => (
                <option key={mes} value={mes}>
                  {mes}
                </option>
              ))}
            </select>
          </div>
          <div className="flex-1">
            <label className="block text-lg font-medium text-gray-700 mb-2">
              Año:
            </label>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(parseInt(e.target.value))}
              className="border p-2 rounded w-full"
            >
              {availableYears.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="mt-3 p-3 bg-blue-50 rounded-lg">
          <p className="text-sm text-blue-800 font-medium">
            Viendo: {selectedMonth} {displayYear}
          </p>
        </div>
      </div>

      {/* Botón para configurar unidades */}
      <div className="max-w-3xl mx-auto">
        <button
          onClick={() => setMostrarConfig(!mostrarConfig)}
          className="w-full sm:w-auto bg-gray-200 hover:bg-gray-300 text-gray-800 px-4 py-2 rounded-lg font-medium transition-colors"
        >
          {mostrarConfig ? "Ocultar configuración" : "Configurar unidades"}
        </button>
      </div>

      {mostrarConfig && (
        <div className="max-w-3xl mx-auto">
          <Configuracion
            onSave={async (nuevasUnidades) => {
              setUnidades(nuevasUnidades);
              setMostrarConfig(false);
            }}
          />
        </div>
      )}

      {/* Componentes con unidades dinámicas */}
      <Calendar
        planillasData={planillasData}
        updatePlanillasData={updatePlanillasData}
        selectedMonth={selectedMonth}
        displayYear={displayYear}
        MESES={MESES}
        unidades={unidades}
      />

      <hr className="my-6" />

      <VistaMensual
        planillasData={planillasData}
        selectedMonth={selectedMonth}
        displayYear={displayYear}
        MESES={MESES}
        unidades={unidades}
      />

      <ListaClientes
        planillasData={planillasData}
        updatePlanillasData={updatePlanillasData}
        selectedMonth={selectedMonth}
        displayYear={displayYear}
        MESES={MESES}
        unidades={unidades}
      />

      <ResumenMensual
        planillasData={planillasData}
        gastosMensuales={gastosMensuales}
        updateGastosMensuales={updateGastosMensuales}
        selectedMonth={selectedMonth}
        displayYear={displayYear}
        MESES={MESES}
        unidades={unidades}
      />
    </div>
  );
}

export default App;
