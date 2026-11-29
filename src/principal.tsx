import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './estilos.css';

function Aplicativo() {
  return (
    <main>
      <h1>Casa da Platina</h1>
      <p>Todas as conquistas. Nenhuma barreira.</p>
    </main>
  );
}

const elementoAplicativo = document.getElementById('aplicativo');

if (!elementoAplicativo) {
  throw new Error('O elemento principal do aplicativo não foi encontrado.');
}

createRoot(elementoAplicativo).render(
  <StrictMode>
    <Aplicativo />
  </StrictMode>,
);
