import { useEffect, useState } from 'react';
import { BriefcaseBusiness, GraduationCap } from 'lucide-react';
import Directory from './Directory.jsx';

const modules = {
  estudiantes: {
    title: 'Estudiantes', Icon: GraduationCap, description: 'Consulta y administra los registros académicos.',
    resource: 'estudiantes', singular: 'estudiante', search: 'Buscar por nombre o carrera', pageSize: 5,
  },
  empleados: {
    title: 'Empleados', Icon: BriefcaseBusiness, description: 'Consulta el directorio de personal y sus departamentos.',
    resource: 'empleados', singular: 'empleado', search: 'Buscar por nombre o departamento', pageSize: 4,
  },
};

function currentModule() {
  return location.pathname === '/empleados' ? 'empleados' : 'estudiantes';
}

export default function App() {
  const [active, setActive] = useState(currentModule);
  const module = modules[active];

  useEffect(() => {
    const updateModule = () => setActive(currentModule());
    window.addEventListener('popstate', updateModule);
    return () => window.removeEventListener('popstate', updateModule);
  }, []);

  useEffect(() => { document.title = `${module.title} · Pórtico`; }, [module]);

  function navigate(event, next) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (next === active) return;
    history.pushState(null, '', `/${next}`);
    setActive(next);
  }

  return (
    <>
      <a className="skip-link" href="#contenido">Saltar al contenido</a>
      <header className="topbar">
        <div className="topbar-inner frame">
          <a className="brand" href="/estudiantes" onClick={(event) => navigate(event, 'estudiantes')} aria-label="Pórtico, inicio">
            <svg width="35" height="32" viewBox="0 0 36 32" fill="none" aria-hidden="true">
              <path d="M4 28V4h28v24M11 28V11h14v17M1 28h12m10 0h12" stroke="currentColor" strokeWidth="1.8" />
              <path d="M14 28h8" stroke="#d68b70" strokeWidth="1.8" />
            </svg>
            <span>Pórtico</span>
          </a>
          <nav className="main-nav" aria-label="Módulos">
            {Object.entries(modules).map(([key, { title, Icon }]) => (
              <a key={key} href={`/${key}`} aria-current={key === active ? 'page' : undefined} onClick={(event) => navigate(event, key)}>
                <Icon size={17} aria-hidden="true" /> {title}
              </a>
            ))}
          </nav>
        </div>
      </header>

      <main className="frame main" id="contenido" tabIndex={-1}>
        <section className="hero" aria-labelledby="page-title">
          <div className="hero-copy">
            <p className="eyebrow">Directorio universitario</p>
            <h1 id="page-title">{module.title}</h1>
            <p className="hero-description">{module.description}</p>
          </div>
          <img className="hero-photo" src="/campus.webp" alt="" width="1560" height="520" fetchPriority="high" />
        </section>
        <Directory key={active} module={module} />
      </main>
    </>
  );
}
