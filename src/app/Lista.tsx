import { useState } from "react";
import { Clock, Download, Pencil, Trash2, Trash, Check, X, ChevronDown } from "lucide-react";
import { RegistroAsistencia, useApp } from "../context/AppContext";

// ─── helpers ────────────────────────────────────────────────────────────────

function toOdooDatetime(dt: string): string {
  const match = dt.match(/^(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2})$/);
  if (match) return `${match[1]} ${match[2]}:00`;
  return dt;
}

function registrosToCSV(registros: RegistroAsistencia[]): string {
  const header = "sep=;\nArea;Empleado;Entrada;Salida\n";
  const rows = registros
    .map(
      (r) =>
        `"${r.areaNombre}";"${r.empleadoNombre}";"${toOdooDatetime(r.entrada)}";"${toOdooDatetime(r.salida)}"`
    )
    .join("\n");
  return header + rows;
}

function downloadCSV(registros: RegistroAsistencia[], turnoNombre: string) {
  if (registros.length === 0) return;
  const csv = registrosToCSV(registros);
  const safe = turnoNombre.replace(/[^\w\s-]/g, "").replace(/\s+/g, "_");
  const fecha = new Date().toISOString().slice(0, 10);
  const fileName = `asistencia_${safe}_${fecha}.csv`;
  const BOM = "\uFEFF";
  const blob = new Blob([BOM + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// ─── sub-components ─────────────────────────────────────────────────────────

interface RegistroRowProps {
  item: RegistroAsistencia;
  onDelete: (id: string, nombre: string) => void;
  onUpdate: (id: string, changes: Partial<RegistroAsistencia>) => void;
  onUpdateEmpleadoArea: (empleadoId: string, areaNombre: string) => void;
}

function RegistroRow({ item, onDelete, onUpdate, onUpdateEmpleadoArea }: RegistroRowProps) {
  const [editing, setEditing] = useState(false);
  const [entrada, setEntrada] = useState(item.entrada);
  const [salida, setSalida] = useState(item.salida);
  const [areaNombre, setAreaNombre] = useState(item.areaNombre);

  const handleSave = () => {
    onUpdate(item.id, { entrada, salida, areaNombre });
    if (item.empleadoId && areaNombre.trim()) {
      onUpdateEmpleadoArea(item.empleadoId, areaNombre);
    }
    setEditing(false);
  };

  const handleCancel = () => {
    setEntrada(item.entrada);
    setSalida(item.salida);
    setAreaNombre(item.areaNombre);
    setEditing(false);
  };

  return (
    <div className="lista-row">
      <div className="lista-row-top">
        {editing ? (
          <input
            className="lista-area-input"
            value={areaNombre}
            onChange={(e) => setAreaNombre(e.target.value)}
            autoCapitalize="characters"
            autoFocus
            onFocus={(e) => e.target.select()}
            placeholder="AREA..."
          />
        ) : (
          item.areaNombre && <span className="lista-badge">{item.areaNombre}</span>
        )}
        <span className="lista-nombre">{item.empleadoNombre}</span>
        <div className="lista-row-actions">
          {editing ? (
            <>
              <button
                className="lista-icon-btn lista-icon-btn--success"
                title="Guardar"
                onClick={handleSave}
              >
                <Check size={13} />
              </button>
              <button
                className="lista-icon-btn lista-icon-btn--cancel"
                title="Cancelar"
                onClick={handleCancel}
              >
                <X size={13} />
              </button>
            </>
          ) : (
            <>
              <button
                className="lista-icon-btn"
                title="Editar"
                onClick={() => setEditing(true)}
              >
                <Pencil size={13} />
              </button>
              <button
                className="lista-icon-btn lista-icon-btn--danger"
                title="Eliminar"
                onClick={() => onDelete(item.id, item.empleadoNombre)}
              >
                <Trash2 size={13} />
              </button>
            </>
          )}
        </div>
      </div>

      <div className="lista-horario">
        <div className="lista-horario-item">
          <span className="lista-horario-label">ENTRADA</span>
          {editing ? (
            <input
              className="lista-time-input"
              type="datetime-local"
              value={entrada.replace(" ", "T")}
              onChange={(e) => setEntrada(e.target.value.replace("T", " "))}
            />
          ) : (
            <span className="lista-horario-value">{item.entrada}</span>
          )}
        </div>
        <div className="lista-horario-item">
          <span className="lista-horario-label">SALIDA</span>
          {editing ? (
            <input
              className="lista-time-input"
              type="datetime-local"
              value={salida.replace(" ", "T")}
              onChange={(e) => setSalida(e.target.value.replace("T", " "))}
            />
          ) : (
            <span className="lista-horario-value">{item.salida}</span>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── main component ─────────────────────────────────────────────────────────

export default function ListaScreen() {
  const { registros, deleteRegistro, clearRegistros, updateRegistro, assignAreaToEmpleado, showAlert } = useApp();

  // Group by turno
  const turnosMap = new Map<string, RegistroAsistencia[]>();
  registros.forEach((r) => {
    if (!turnosMap.has(r.turno)) turnosMap.set(r.turno, []);
    turnosMap.get(r.turno)!.push(r);
  });
  const turnosEntries = Array.from(turnosMap.entries());

  // Collapsible state per turno (expanded by default)
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const toggleTurno = (turno: string) =>
    setCollapsed((prev) => ({ ...prev, [turno]: !prev[turno] }));

  const handleDelete = (id: string, nombre: string) => {
    showAlert({
      title: "Eliminar Registro",
      message: `¿Eliminar el registro de ${nombre}?`,
      type: "confirm",
      onConfirm: () => deleteRegistro(id)
    });
  };

  const handleClear = () => {
    showAlert({
      title: "Limpiar Lista",
      message: "¿Estás seguro de limpiar toda la lista? Esta acción no se puede deshacer.",
      type: "confirm",
      onConfirm: () => clearRegistros()
    });
  };

  return (
    <div className="lista-container">
      {/* ── Header ── */}
      <div className="lista-header">
        <div className="lista-header-info">
          <span className="lista-header-title">Gestión de Turnos</span>
          <span className="lista-header-count">
            {registros.length} registro{registros.length !== 1 ? "s" : ""} totales
          </span>
        </div>
        {registros.length > 0 && (
          <button
            className="lista-header-trash"
            title="Limpiar lista"
            onClick={handleClear}
          >
            <Trash size={16} />
          </button>
        )}
      </div>

      {/* ── Body ── */}
      <div className="lista-body">
        {registros.length === 0 ? (
          <div className="lista-empty">
            <div className="lista-empty-icon">
              <Clock size={28} />
            </div>
            <p className="lista-empty-title">Sin registros</p>
            <p className="lista-empty-sub">
              Agrega empleados desde la pantalla de Registro
            </p>
          </div>
        ) : (
          turnosEntries.map(([turno, items]) => {
            const isCollapsed = !!collapsed[turno];
            return (
              <div key={turno} className="lista-grupo">
                {/* Turno header */}
                <div className="lista-grupo-header">
                  <div className="lista-grupo-header-left">
                    <Clock size={16} className="lista-grupo-clock" />
                    <span className="lista-grupo-nombre">{turno}</span>
                  </div>
                  <div className="lista-grupo-header-right">
                    <span className="lista-grupo-count">{items.length} pers.</span>
                    <button
                      className={`lista-toggle-btn${isCollapsed ? " lista-toggle-btn--collapsed" : ""}`}
                      onClick={() => toggleTurno(turno)}
                      title={isCollapsed ? "Desplegar" : "Plegar"}
                    >
                      <ChevronDown size={16} />
                    </button>
                  </div>
                </div>

                {/* Collapsible content */}
                <div className={`lista-grupo-content${isCollapsed ? " lista-grupo-content--hidden" : ""}`}>
                  {/* Rows */}
                  <div className="lista-rows">
                    {items.map((item, index) => (
                      <div key={item.id}>
                        {index > 0 && <div className="lista-divider" />}
                        <RegistroRow
                          item={item}
                          onDelete={handleDelete}
                          onUpdate={updateRegistro}
                          onUpdateEmpleadoArea={assignAreaToEmpleado}
                        />
                      </div>
                    ))}
                  </div>

                  {/* Export button */}
                  <button
                    className="lista-export-btn"
                    onClick={() => downloadCSV(items, turno)}
                  >
                    <Download size={15} />
                    Exportar {turno}
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      <style>{`
        /* ── Layout ── */
        .lista-container {
          display: flex;
          flex-direction: column;
          height: 100%;
          min-height: 0;
          background: #F1E6D2;
          font-family: 'Inter', system-ui, sans-serif;
          overflow: hidden;
        }

        /* ── Header ── */
        .lista-header {
          background: #210706;
          padding: 14px 20px 18px;
          display: flex;
          align-items: center;
          gap: 12px;
          flex-shrink: 0;
        }
        .lista-header-info {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 2px;
        }
        .lista-header-title {
          font-size: 18px;
          font-weight: 700;
          color: #F1E6D2;
          letter-spacing: -0.3px;
        }
        .lista-header-count {
          font-size: 11px;
          color: rgba(241,230,210,0.6);
        }
        .lista-header-trash {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: rgba(241,230,210,0.15);
          border: none;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #F1E6D2;
          transition: background 0.2s;
          flex-shrink: 0;
        }
        .lista-header-trash:hover { background: rgba(241,230,210,0.28); }

        /* ── Body scroll ── */
        .lista-body {
          flex: 1;
          overflow-y: auto;
          padding: 16px 14px 24px;
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        /* ── Empty ── */
        .lista-empty {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 10px;
          padding-top: 60px;
          color: #5E657B;
        }
        .lista-empty-icon {
          width: 60px;
          height: 60px;
          border-radius: 50%;
          background: #fff;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #5E657B;
        }
        .lista-empty-title {
          font-size: 16px;
          font-weight: 700;
          color: #210706;
          margin: 0;
        }
        .lista-empty-sub {
          font-size: 13px;
          color: #5E657B;
          text-align: center;
          margin: 0;
          padding: 0 30px;
        }

        /* ── Grupo (turno) card ── */
        .lista-grupo {
          background: #FBF6EE;
          border-radius: 16px;
          overflow: hidden;
          box-shadow: 0 2px 8px rgba(33,7,6,0.08);
        }
        .lista-grupo-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 14px 16px 12px;
          border-bottom: 1px solid #DDD0BC;
          cursor: default;
        }
        .lista-grupo-header-left {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .lista-grupo-header-right {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .lista-grupo-clock { color: #891D1A; }
        .lista-grupo-nombre {
          font-size: 15px;
          font-weight: 700;
          color: #210706;
        }
        .lista-grupo-count {
          font-size: 12px;
          color: #5E657B;
          font-weight: 600;
        }
        .lista-toggle-btn {
          width: 28px;
          height: 28px;
          border-radius: 8px;
          border: none;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(94,101,123,0.12);
          color: #5E657B;
          transition: background 0.15s, transform 0.25s;
          flex-shrink: 0;
        }
        .lista-toggle-btn:hover { background: #DDD0BC; color: #210706; }
        .lista-toggle-btn svg {
          transition: transform 0.25s ease;
        }
        .lista-toggle-btn--collapsed svg {
          transform: rotate(-90deg);
        }

        /* ── Collapsible content ── */
        .lista-grupo-content {
          overflow: hidden;
          max-height: 2000px;
          transition: max-height 0.35s ease, opacity 0.25s ease;
          opacity: 1;
        }
        .lista-grupo-content--hidden {
          max-height: 0;
          opacity: 0;
        }

        /* ── Rows wrapper ── */
        .lista-rows {
          padding: 0 16px;
        }
        .lista-divider {
          height: 1px;
          background: #DDD0BC;
          margin: 0;
        }

        /* ── Individual row ── */
        .lista-row {
          padding: 12px 0;
        }
        .lista-row-top {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 10px;
        }
        .lista-badge {
          background: #891D1A;
          color: #fff;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.5px;
          border-radius: 5px;
          padding: 3px 7px;
          text-transform: uppercase;
          white-space: nowrap;
          flex-shrink: 0;
        }
        .lista-nombre {
          flex: 1;
          font-size: 14px;
          font-weight: 700;
          color: #210706;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .lista-row-actions {
          display: flex;
          gap: 4px;
          flex-shrink: 0;
        }
        .lista-icon-btn {
          width: 28px;
          height: 28px;
          border-radius: 8px;
          border: none;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          background: transparent;
          color: #5E657B;
          transition: background 0.15s, color 0.15s;
        }
        .lista-icon-btn:hover { background: #EDE0CC; color: #891D1A; }
        .lista-icon-btn--danger { color: #C0392B; }
        .lista-icon-btn--danger:hover { background: #fde8e6; color: #C0392B; }
        .lista-icon-btn--success { color: #2e7d32; }
        .lista-icon-btn--success:hover { background: #e8f5e9; }
        .lista-icon-btn--cancel:hover { background: #EDE0CC; }

        .lista-area-input {
          background: #891D1A;
          color: #fff;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.5px;
          border-radius: 5px;
          padding: 3px 7px;
          text-transform: uppercase;
          border: 1px solid #fff;
          width: 80px;
          margin-right: 4px;
        }
        .lista-area-input:focus {
          outline: none;
          background: #6d1715;
        }

        /* ── Horario row ── */
        .lista-horario {
          display: flex;
          gap: 8px;
        }
        .lista-horario-item {
          flex: 1;
          background: #F1E6D2;
          border-radius: 8px;
          padding: 8px 10px;
          display: flex;
          flex-direction: column;
          gap: 3px;
        }
        .lista-horario-label {
          font-size: 9px;
          font-weight: 700;
          color: #5E657B;
          letter-spacing: 0.8px;
          text-transform: uppercase;
        }
        .lista-horario-value {
          font-size: 12px;
          font-weight: 600;
          color: #210706;
        }
        .lista-time-input {
          font-size: 11px;
          font-weight: 600;
          color: #210706;
          border: 1px solid #DDD0BC;
          border-radius: 6px;
          padding: 3px 6px;
          background: #fff;
          width: 100%;
          box-sizing: border-box;
        }

        /* ── Export button ── */
        .lista-export-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          width: calc(100% - 32px);
          margin: 0 16px 14px;
          padding: 13px 0;
          background: #5E657B;
          color: #fff;
          border: none;
          border-radius: 12px;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          transition: background 0.2s, transform 0.1s;
        }
        .lista-export-btn:hover { background: #4a5066; }
        .lista-export-btn:active { transform: scale(0.98); }
      `}</style>
    </div>
  );
}
