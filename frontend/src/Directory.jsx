import { useEffect, useState } from 'react';
import axios from 'axios';
import {
  AlertCircle, Check, ChevronDown, ChevronFirst, ChevronLast, ChevronLeft, ChevronRight,
  FolderOpen, LoaderCircle, Pencil, Plus, Search, Trash2, X,
} from 'lucide-react';
import StudentDialog from './StudentDialog.jsx';

const salary = new Intl.NumberFormat('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const notices = { create: 'Estudiante registrado.', edit: 'Cambios guardados.', delete: 'Estudiante eliminado.' };

function initialLetters(name) {
  return name.split(/\s+/u).slice(0, 2).map((part) => Array.from(part)[0]).join('').toLocaleUpperCase('es');
}

function Pager({ page, totalPages, disabled, onPage }) {
  return (
    <nav aria-label="Paginación" className="pager">
      <button type="button" className="icon-button" title="Primera página" aria-label="Primera página" disabled={disabled || page === 1} onClick={() => onPage(1)}><ChevronFirst size={19} /></button>
      <button type="button" className="icon-button" title="Anterior" aria-label="Anterior" disabled={disabled || page === 1} onClick={() => onPage(page - 1)}><ChevronLeft size={19} /></button>
      <span className="page-number">Página <strong>{page}</strong> de {totalPages}</span>
      <button type="button" className="icon-button" title="Siguiente" aria-label="Siguiente" disabled={disabled || page === totalPages} onClick={() => onPage(page + 1)}><ChevronRight size={19} /></button>
      <button type="button" className="icon-button" title="Última página" aria-label="Última página" disabled={disabled || page === totalPages} onClick={() => onPage(totalPages)}><ChevronLast size={19} /></button>
    </nav>
  );
}

function Records({ items, students, onAction }) {
  return (
    <table className={`records ${students ? 'student-records' : 'employee-records'}`}>
      <caption className="sr-only">{students ? 'Listado de estudiantes' : 'Listado de empleados'}</caption>
      <thead>
        <tr>
          <th scope="col" className="name-col">{students ? 'Nombre del estudiante' : 'Nombre del empleado'}</th>
          {students && <th scope="col" className="age-col">Edad</th>}
          <th scope="col" className="detail-col">{students ? 'Carrera' : 'Departamento'}</th>
          <th scope="col" className="last-col">{students ? 'Acciones' : 'Sueldo'}</th>
        </tr>
      </thead>
      <tbody>
        {items.map((item) => (
          <tr key={item._id}>
            <th scope="row" className="name-col">
              <div className="person">
                <span className="initials" aria-hidden="true">{initialLetters(item.nombre)}</span>
                <span>{item.nombre}{students && <span className="mobile-age">{item.edad} años</span>}</span>
              </div>
            </th>
            {students && <td className="age-col">{item.edad} años</td>}
            <td className="detail-col">{students ? item.carrera : item.departamento}</td>
            <td className="last-col">
              {students ? (
                <div className="row-actions">
                  <button type="button" className="icon-button" aria-label={`Editar ${item.nombre}`} title="Editar" onClick={() => onAction({ action: 'edit', student: item })}><Pencil size={16} /></button>
                  <button type="button" className="icon-button remove" aria-label={`Eliminar ${item.nombre}`} title="Eliminar" onClick={() => onAction({ action: 'delete', student: item })}><Trash2 size={17} /></button>
                </div>
              ) : salary.format(item.sueldo)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default function Directory({ module }) {
  const { resource, search, pageSize } = module;
  const students = resource === 'estudiantes';
  const [searchInput, setSearchInput] = useState('');
  const [query, setQuery] = useState({ q: '', page: 1, limit: pageSize });
  const [revision, setRevision] = useState(0);
  const [response, setResponse] = useState({ data: null, error: '', loading: true });
  const [dialog, setDialog] = useState(null);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    const pending = setTimeout(() => {
      const q = searchInput.trim();
      setQuery((current) => q === current.q ? current : { ...current, q, page: 1 });
    }, 300);
    return () => clearTimeout(pending);
  }, [searchInput]);

  useEffect(() => {
    const request = new AbortController();
    setResponse((current) => ({ ...current, error: '', loading: true }));
    axios.get(`/api/${resource}`, { params: query, signal: request.signal, timeout: 9000 })
      .then(({ data }) => {
        if (!request.signal.aborted) setResponse({ data, error: '', loading: false });
      })
      .catch((error) => {
        if (request.signal.aborted) return;
        setResponse({ data: null, error: error.response?.data?.message || 'No se pudo cargar el directorio.', loading: false });
      });
    return () => request.abort();
  }, [resource, query, revision]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 5500);
    return () => clearTimeout(timer);
  }, [notice]);

  const { data, error, loading } = response;
  const { page, totalPages, total, limit } = data?.pagination || {};
  const items = data?.items || [];
  const first = (page - 1) * limit + 1;

  function submitSearch(event) {
    event.preventDefault();
    const q = searchInput.trim();
    setQuery((current) => current.q === q && current.page === 1 ? current : { ...current, q, page: 1 });
  }

  function clearSearch() {
    setSearchInput('');
    setQuery((current) => ({ ...current, q: '', page: 1 }));
    document.getElementById('directory-search')?.focus();
  }

  function refreshAfterChange(action) {
    setDialog(null);
    setNotice({ message: notices[action] });
    setRevision((current) => current + 1);
  }

  return (
    <section className="directory" aria-label={`Directorio de ${resource}`}>
      <div className="toolbar">
        <form className="search" role="search" onSubmit={submitSearch}>
          <Search size={18} aria-hidden="true" />
          <label className="sr-only" htmlFor="directory-search">{search}</label>
          <input id="directory-search" type="search" placeholder={search} autoComplete="off" maxLength={100} value={searchInput} onChange={(event) => setSearchInput(event.target.value)} />
          {searchInput && <button type="button" className="icon-button" aria-label="Limpiar búsqueda" onClick={clearSearch}><X size={17} /></button>}
        </form>
        <div className="toolbar-actions">
          <div className="page-size">
            <label htmlFor="page-size">Por página</label>
            <div className="select-wrap">
              <select id="page-size" value={query.limit} onChange={(event) => setQuery({ ...query, page: 1, limit: Number(event.target.value) })}>
                {[pageSize, 10, 20].map((size) => <option key={size} value={size}>{size}</option>)}
              </select>
              <ChevronDown size={15} aria-hidden="true" />
            </div>
          </div>
          {students && <button type="button" className="button primary" onClick={() => setDialog({ action: 'create' })}><Plus size={19} /> Nuevo estudiante</button>}
        </div>
      </div>

      <div className="table-area" aria-busy={loading}>
        {loading && <span className="sr-only" role="status">Cargando {resource}…</span>}
        {items.length > 0 && <Records items={items} students={students} onAction={setDialog} />}
        {loading && !data && <div className="empty"><LoaderCircle className="spinner" size={28} /><p>Cargando {resource}…</p></div>}
        {error && (
          <div className="empty" role="alert"><AlertCircle size={27} /><p>{error}</p>
            <button type="button" className="button secondary" onClick={() => setRevision((value) => value + 1)}>Reintentar</button>
          </div>
        )}
        {!loading && data && total === 0 && (
          <div className="empty"><FolderOpen size={29} /><h2>{query.q ? 'Sin resultados' : `Aún no hay ${resource}`}</h2>
            {query.q && <button type="button" className="button secondary" onClick={clearSearch}>Limpiar búsqueda</button>}
          </div>
        )}
      </div>

      {data && (
        <div className="table-footer">
          <p role="status" className="record-count">
            {total > 0 ? <>Mostrando <strong>{first}–{first + items.length - 1}</strong> de <strong>{total}</strong> {total === 1 ? module.singular : resource}</> : `0 ${resource}`}
          </p>
          <Pager page={page} totalPages={totalPages} disabled={loading} onPage={(value) => setQuery({ ...query, page: value })} />
        </div>
      )}

      {dialog && <StudentDialog {...dialog} onClose={() => setDialog(null)} onSuccess={refreshAfterChange} />}
      <div className="toast-region" role="status">
        {notice && <div className="toast"><Check size={19} aria-hidden="true" /><span>{notice.message}</span><button className="icon-button" type="button" aria-label="Cerrar notificación" onClick={() => setNotice(null)}><X size={17} /></button></div>}
      </div>
    </section>
  );
}
