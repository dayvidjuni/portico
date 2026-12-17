import { useLayoutEffect, useRef, useState } from 'react';
import axios from 'axios';
import { AlertTriangle, X } from 'lucide-react';
import { studentFields, validateStudent } from '../../shared/student.js';

const emptyForm = { nombre: '', edad: '', carrera: '' };

export default function StudentDialog({ action, student, onClose, onSuccess }) {
  const dialog = useRef(null);
  const form = useRef(null);
  const submitting = useRef(false);
  const [values, setValues] = useState(student ? { ...student, edad: String(student.edad) } : emptyForm);
  const [errors, setErrors] = useState({});
  const [failure, setFailure] = useState('');
  const [busy, setBusy] = useState(false);
  const removing = action === 'delete';
  const editing = action === 'edit';
  const title = removing ? 'Eliminar estudiante' : editing ? 'Editar estudiante' : 'Registrar estudiante';

  useLayoutEffect(() => {
    const node = dialog.current;
    node.showModal();
    node.querySelector('[data-initial-focus]')?.focus();
    return () => { if (node.open) node.close(); };
  }, []);

  function showFieldErrors(fieldErrors) {
    setErrors(fieldErrors);
    form.current?.elements.namedItem(Object.keys(fieldErrors)[0])?.focus();
  }

  async function submit(event) {
    event.preventDefault();
    if (submitting.current) return;
    let data;
    if (!removing) {
      const validAge = /^\d+$/.test(values.edad) ? Number(values.edad) : NaN;
      const validation = validateStudent({ ...values, edad: validAge });
      if (Object.keys(validation.errors).length) return showFieldErrors(validation.errors);
      data = validation.data;
    }

    submitting.current = true;
    setBusy(true);
    setFailure('');
    try {
      if (removing) await axios.delete(`/api/estudiantes/${student._id}`);
      else if (editing) await axios.put(`/api/estudiantes/${student._id}`, data);
      else await axios.post('/api/estudiantes', data);
      onSuccess(action, data);
    } catch (error) {
      const response = error.response?.data;
      if (response?.errors) showFieldErrors(response.errors);
      setFailure(response?.message || 'No se pudo guardar el cambio. Inténtalo nuevamente.');
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  return (
    <dialog ref={dialog} className="dialog" aria-labelledby="dialog-title" aria-describedby="dialog-description"
      onCancel={(event) => { event.preventDefault(); if (!submitting.current) onClose(); }}>
      <button type="button" className="icon-button dialog-close" aria-label="Cerrar" disabled={busy} onClick={onClose}><X size={20} /></button>
      {removing && <span className="warning-icon" aria-hidden="true"><AlertTriangle size={23} /></span>}
      <h2 id="dialog-title">{title}</h2>
      <p id="dialog-description">
        {removing ? <>Se eliminará el registro de <strong>{student.nombre}</strong>. Esta acción es permanente.</> : 'Completa los tres campos del registro académico.'}
      </p>
      <form ref={form} noValidate onSubmit={submit}>
        {!removing && Object.entries(studentFields).map(([field, { label, min, max }]) => (
          <div className="field" key={field}>
            <label htmlFor={`student-${field}`}>{label}</label>
            <input id={`student-${field}`} name={field} type={field === 'edad' ? 'number' : 'text'}
              min={min} max={field === 'edad' ? max : undefined} maxLength={field === 'edad' ? undefined : max}
              required disabled={busy} value={values[field]} data-initial-focus={field === 'nombre' ? '' : undefined}
              aria-invalid={errors[field] ? true : undefined} aria-describedby={errors[field] ? `error-${field}` : undefined}
              onChange={(event) => {
                setValues({ ...values, [field]: event.target.value });
                if (errors[field]) setErrors({ ...errors, [field]: undefined });
              }} />
            {errors[field] && <p className="field-error" id={`error-${field}`}>{errors[field]}</p>}
          </div>
        ))}
        {failure && <p className="field-error" role="alert">{failure}</p>}
        <div className="dialog-actions">
          <button type="button" className="button secondary" data-initial-focus={removing ? '' : undefined} disabled={busy} onClick={onClose}>Cancelar</button>
          <button type="submit" className="button primary" disabled={busy}>
            {busy ? 'Procesando…' : removing ? 'Eliminar registro' : editing ? 'Guardar cambios' : 'Registrar estudiante'}
          </button>
        </div>
      </form>
    </dialog>
  );
}
