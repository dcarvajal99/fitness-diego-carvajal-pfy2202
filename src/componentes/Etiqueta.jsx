// Etiqueta pequeña de texto (la categoría de un entrenamiento, «En tu plan»). Con `acento` se
// dibuja con el color del sitio, para lo que depende de la persona.
function Etiqueta({ children, acento = false }) {
    const colores = acento ? 'border-acento text-acento' : 'border-borde bg-lienzo text-tinta';
    return <span className={'inline-block rounded-full border px-2 py-0.5 text-xs font-medium ' + colores}>{children}</span>;
}

export default Etiqueta;
