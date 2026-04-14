import { Button } from "react-ui";

export default function Home() {
  return (
    <main className="flex h-screen w-full flex-col bg-background">
      {/* Header / Breadcrumb */}
      <header className="flex h-15 w-full items-center px-8 border-b border-surface-variant">
        <p className="t-title-medium text-on-surface">Inicio</p>
      </header>

      {/* Contenido centrado */}
      <div className="flex flex-1 flex-col items-center justify-center p-8">
        <div className="flex max-w-lg flex-col items-center text-center space-y-4">
          
          <h1 className="t-headline-large text-on-surface">
            Controla tu producción
          </h1>
          
          <p className="t-body-large text-on-surface-variant">
            Centraliza proveedores, productos y movimientos. Automatiza registros y personaliza cada detalle para mantener tu operación bajo control.
          </p>

          <div className="flex gap-4 mt-6">
            <Button variant="default" >Ver inventario</Button>
            <Button variant="ghost" className="border border-outline">Nuevo producto</Button>
          </div>
          
        </div>
      </div>
    </main>
  );
}