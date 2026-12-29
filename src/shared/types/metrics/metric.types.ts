import type { User } from "../auth";
import type { Installation } from "../installations";
import type { Sale } from "../sales";
// Se define la interfaz de la respuesta de la API para las métricas

export interface MetricResponseAdmin {
    totalInstallations: number;
    totalUsers: number;
    totalEquipments: number;
    // El backend agrupa con `groupBy` por `teamId`, así que llega un arreglo
    totalInstallationsByTeam: Array<{
        teamId: number;
        _count: {
            teamId: number;
        };
    }>;
    newUsersThree: User[];
    newInstallationsThree: Installation[];
    totalInstallationsInstalled: number;
    totalInstallationsNotInstalled: number;
}

export interface MetricResponseTechnical {
    totalInstallationsByTeam: number;
    quantityOfPeopleInTeam: number;
    newInstallationsByTeam: Installation[];
}

export interface MetricResponseSeller {
    // Total de ventas del vendedor en el periodo elegido
    totalSales: number;
    // Ventas del vendedor en el periodo, ordenadas de la más reciente a la más antigua
    newSales: Sale[];
}