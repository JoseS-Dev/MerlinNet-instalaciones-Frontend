import { useState } from 'react';
import { Download } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import type { Installation } from '@/shared/types';
import { formatFullDate } from '@/shared/lib/function';

interface ExcelDownloadButtonProps {
    data: Installation[];
    /** Indica que los datos de la exportación aún se están cargando. */
    isLoading?: boolean;
}

// Texto seguro para las celdas cuando falta relación
function text(value: string | number | null | undefined, fallback = 'Sin Registro'){
    if(value === null || value === undefined) return fallback;

    const normalized = String(value).trim();

    return normalized.length === 0 ? fallback : normalized;
}

function readableDate(value: string | null | undefined){
    if(!value) return 'Sin Registro';

    const date = new Date(value);

    return Number.isNaN(date.getTime()) ? 'Sin Registro' : formatFullDate(value);
}

export function ExcelDownloadButton({ data, isLoading = false }: ExcelDownloadButtonProps) {
    const [isGenerating, setIsGenerating] = useState(false);
    const hasInstallations = data.length > 0;
    const isDisabled = !hasInstallations || isLoading;

    const generateExcel = async () => {
        const XLSX = await import('xlsx');
        if(!hasInstallations) return;

        setIsGenerating(true);

        try{
            const headers = [
                'ID',
                'Nombre del Cliente',
                'Correo del Cliente',
                'Cedula del Cliente',
                'Teléfono Principal del Cliente',
                'Teléfono Secundario del Cliente',
                'Cuadrilla Asignada',
                'Dirección de Instalación',
                'Fecha de Instalación',
                'Tipo de Instalación',
                'Material Utilizado',
                'Estado de Instalación',
            ]

            const dataXLSX = data.map((installation) => {
                const materials = (installation.installationMaterials ?? [])
                .map((material) => {
                    const name = material.material?.name ?? 'Sin Registro';
                    const quantity = material.quantity ?? 'Sin Registro';

                    if(!name && !quantity) return null;

                    return quantity === null || quantity === undefined ? name : `${name} (${quantity})`;
                }).filter((value): value is string => Boolean(value)).join(', ');

                return [
                    installation.id,
                    text(installation.client?.nameClient),
                    text(installation.client?.emailClient),
                    text(installation.client?.identificationClient),
                    text(installation.client?.mainPhoneNumber),
                    text(installation.client?.secondaryPhoneNumber),
                    text(installation.team?.nameTeam),
                    text(installation.address?.street),
                    readableDate(installation.dateOfInstallation),
                    text(installation.typeOfInstallation),
                    materials || 'Sin Registro',
                    text(installation.status),
                ]
            })

            const ws = XLSX.utils.aoa_to_sheet([headers, ...dataXLSX]);

            ws['!cols'] = headers.map((header, index) => ({
                wch: Math.min(60, Math.max(header.length + 2, ...dataXLSX.map((row) => String(row[index]).length + 2)))
            }));

            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, 'Instalaciones');

            const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });

            const dataBlob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });

            const today = new Date().toISOString().slice(0,10);

            const url = URL.createObjectURL(dataBlob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `instalaciones_${today}.xlsx`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            setTimeout(() => URL.revokeObjectURL(url), 100);
        }
        finally{
            setIsGenerating(false);
        }
    }

    return (
       <Button
            type="button"
            variant="secondary"
            onClick={generateExcel}
            disabled={isDisabled}
            isLoading={isGenerating || isLoading}
            loadingLabel={isLoading ? 'Cargando instalaciones…' : 'Generando Excel…'}
            title={
                isLoading
                    ? 'Cargando las instalaciones de la cuadrilla'
                    : hasInstallations
                      ? undefined
                      : 'No hay instalaciones para exportar en este periodo'
            }
            startIcon={
                <Download
                    aria-hidden="true"
                    className="h-4 w-4"
                    strokeWidth={1.75}
                />
            }
        >
            {hasInstallations ? `Descargar Excel (${data.length})` : 'Descargar Excel'}
        </Button> 
    )
}
