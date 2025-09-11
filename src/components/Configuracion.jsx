// src/components/Configuracion.jsx
import { useState, useEffect } from "react";
import { Save, Plus, Trash2 } from "lucide-react";
import { getUserData, saveUserData } from "../data/firebaseUtils";

export default function Configuracion({ onSave }) {
  const [unidades, setUnidades] = useState(["Depto 1", "Depto 2", "Depto 3"]);

  useEffect(() => {
    // Cargar configuración al montar
    getUserData("config").then((data) => {
      if (data && data.unidades) {
        setUnidades(data.unidades);
      }
    });
  }, []);

  const handleAgregar = () => {
    setUnidades([...unidades, `Unidad ${unidades.length + 1}`]);
  };

  const handleCambiar = (index, valor) => {
    const nuevas = [...unidades];
    nuevas[index] = valor;
    setUnidades(nuevas);
  };

  const handleEliminar = (index) => {
    if (unidades.length === 1) return;
    setUnidades(unidades.filter((_, i) => i !== index));
  };

  const handleGuardar = async () => {
    await saveUserData("config", { unidades });
    onSave(unidades);
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 space-y-4">
      <h2 className="text-xl font-bold text-gray-900">Configurar Unidades</h2>
      <p className="text-sm text-gray-600">Definí cuántas unidades tenés y cómo se llaman.</p>

      <div className="space-y-3">
        {unidades.map((nombre, index) => (
          <div key={index} className="flex gap-2 items-center">
            <input
              type="text"
              value={nombre}
              onChange={(e) => handleCambiar(index, e.target.value)}
              className="flex-1 px-3 py-2 border rounded-lg"
            />
            <button
              onClick={() => handleEliminar(index)}
              className="p-2 text-red-600 hover:bg-red-100 rounded-lg"
              disabled={unidades.length === 1}
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      <button
        onClick={handleAgregar}
        className="w-full bg-gray-100 hover:bg-gray-200 text-gray-800 py-2 rounded-lg flex items-center justify-center gap-2"
      >
        <Plus className="w-4 h-4" />
        Agregar unidad
      </button>

      <button
        onClick={handleGuardar}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg flex items-center justify-center gap-2"
      >
        <Save className="w-4 h-4" />
        Guardar configuración
      </button>
    </div>
  );
}