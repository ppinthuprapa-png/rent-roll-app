import Dexie, { type EntityTable } from 'dexie';

// Type Definitions
export interface Property {
    id?: number;
    name: string;
    totalArea: number;
    createdAt: Date;
}

export interface Unit {
    id?: number;
    propertyId: number;
    unitNumber: string;
    floor: string;
    areaSqm: number;
    status: 'VACANT' | 'OCCUPIED' | 'RESERVED';
    createdAt: Date;
}

export interface Tenant {
    id?: number;
    name: string;
    industry: string;
    contactInfo?: string;
    createdAt: Date;
}

export interface Lease {
    id?: number;
    tenantId: number;
    unitId: number;
    startDate: Date;
    endDate: Date;
    termMonths: number;
    status: 'ACTIVE' | 'EXPIRED' | 'TERMINATED';
    rentalFee: number;
    serviceFee: number;
    securityDeposit: number;
    createdAt: Date;
}

// Database Definition
const db = new Dexie('RentRollDB') as Dexie & {
    properties: EntityTable<Property, 'id'>;
    units: EntityTable<Unit, 'id'>;
    tenants: EntityTable<Tenant, 'id'>;
    leases: EntityTable<Lease, 'id'>;
};

// Schema Definition
db.version(1).stores({
    properties: '++id, name',
    units: '++id, propertyId, unitNumber, status',
    tenants: '++id, name, industry',
    leases: '++id, tenantId, unitId, status, endDate',
});

export { db };

// Property Settings Functions

/**
 * Get current property settings (or default)
 */
export async function getPropertySettings(): Promise<Property> {
    const property = await db.properties.toCollection().first();
    if (property) return property;

    // Return default if none exists
    return {
        name: 'My Property',
        totalArea: 10000,
        createdAt: new Date(),
    };
}

/**
 * Update property settings
 */
export async function updatePropertySettings(name: string, totalArea: number): Promise<void> {
    const existing = await db.properties.toCollection().first();
    if (existing) {
        await db.properties.update(existing.id!, { name, totalArea });
    } else {
        await db.properties.add({ name, totalArea, createdAt: new Date() });
    }
}

// Helper Functions

/**
 * Calculate WALE (Weighted Average Lease Expiry) by Revenue
 */
export async function calculateWALE(): Promise<number> {
    const leases = await db.leases.where('status').equals('ACTIVE').toArray();

    let totalWeightedRevenue = 0;
    let totalRevenue = 0;
    const today = new Date();

    for (const lease of leases) {
        const remainingTimeMillis = new Date(lease.endDate).getTime() - today.getTime();
        const remainingYears = Math.max(0, remainingTimeMillis / (1000 * 60 * 60 * 24 * 365.25));
        const monthlyRevenue = lease.rentalFee + lease.serviceFee;

        if (monthlyRevenue <= 0) continue;

        totalWeightedRevenue += remainingYears * monthlyRevenue;
        totalRevenue += monthlyRevenue;
    }

    if (totalRevenue === 0) return 0;
    return parseFloat((totalWeightedRevenue / totalRevenue).toFixed(2));
}

/**
 * Get Dashboard Stats
 */
export async function getDashboardStats() {
    const [activeLeases, units] = await Promise.all([
        db.leases.where('status').equals('ACTIVE').toArray(),
        db.units.toArray(),
    ]);

    const totalArea = units.reduce((acc, u) => acc + u.areaSqm, 0);
    const occupiedUnits = units.filter(u => u.status === 'OCCUPIED');
    const occupiedArea = occupiedUnits.reduce((acc, u) => acc + u.areaSqm, 0);
    const vacancyRate = totalArea > 0 ? ((totalArea - occupiedArea) / totalArea) * 100 : 0;

    const wale = await calculateWALE();

    let totalFaceRent = 0;
    activeLeases.forEach(lease => {
        totalFaceRent += lease.rentalFee;
    });
    const avgContractRate = occupiedArea > 0 ? totalFaceRent / occupiedArea : 0;

    return {
        summary: {
            totalActiveContracts: activeLeases.length,
            totalAreaSqm: totalArea,
            occupiedAreaSqm: occupiedArea,
            vacancyRate: parseFloat(vacancyRate.toFixed(1)),
        },
        financials: {
            waleYears: wale,
            avgContractRentalRate: parseFloat(avgContractRate.toFixed(2)),
        },
    };
}

/**
 * Get Leases with Tenant and Unit info for Rent Roll Table
 */
export async function getLeasesWithDetails() {
    const leases = await db.leases.where('status').equals('ACTIVE').toArray();

    const result = await Promise.all(leases.map(async (lease) => {
        const tenant = await db.tenants.get(lease.tenantId);
        const unit = await db.units.get(lease.unitId);
        return {
            ...lease,
            tenant: tenant || { id: 0, name: 'Unknown', industry: 'Unknown', createdAt: new Date() },
            unit: unit || { id: 0, unitNumber: '?', areaSqm: 0, floor: '?', propertyId: 0, status: 'VACANT' as const, createdAt: new Date() },
            financials: { rentalFee: lease.rentalFee, serviceFee: lease.serviceFee },
        };
    }));

    return result;
}

/**
 * Create a new Lease
 */
export async function createLease(data: {
    tenantName: string;
    industry: string;
    unitNumber: string;
    floor: string;
    areaSqm: string;
    startDate: string;
    endDate: string;
    rentalFee: string;
    serviceFee: string;
    securityDeposit: string;
}) {
    // Find or create tenant
    let tenant = await db.tenants.where('name').equals(data.tenantName).first();
    if (!tenant) {
        const id = await db.tenants.add({
            name: data.tenantName,
            industry: data.industry,
            createdAt: new Date(),
        });
        tenant = await db.tenants.get(id);
    }

    // Find unit
    let unit = await db.units.where('unitNumber').equals(data.unitNumber).first();
    if (!unit) {
        // Create unit with provided data
        const id = await db.units.add({
            propertyId: 1,
            unitNumber: data.unitNumber,
            floor: data.floor,
            areaSqm: parseFloat(data.areaSqm),
            status: 'VACANT',
            createdAt: new Date(),
        });
        unit = await db.units.get(id);
    } else {
        // Update existing unit with new area if provided
        await db.units.update(unit.id!, {
            floor: data.floor,
            areaSqm: parseFloat(data.areaSqm)
        });
        unit = await db.units.get(unit.id!);
    }

    if (!tenant || !unit) throw new Error('Failed to create tenant or unit');

    // Calculate term
    const start = new Date(data.startDate);
    const end = new Date(data.endDate);
    const termMonths = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24 * 30));

    // Create lease
    await db.leases.add({
        tenantId: tenant.id!,
        unitId: unit.id!,
        startDate: start,
        endDate: end,
        termMonths,
        status: 'ACTIVE',
        rentalFee: parseFloat(data.rentalFee),
        serviceFee: parseFloat(data.serviceFee),
        securityDeposit: parseFloat(data.securityDeposit),
        createdAt: new Date(),
    });

    // Update unit status
    await db.units.update(unit.id!, { status: 'OCCUPIED' });

    return { success: true };
}

/**
 * Force Seed Demo Data (Clear existing and reload)
 */
export async function forceSeedDemoData() {
    // Clear all existing data
    await db.leases.clear();
    await db.tenants.clear();
    await db.units.clear();
    await db.properties.clear();

    // Then seed fresh data
    await seedDemoDataInternal();
}

/**
 * Seed Office Building Demo Data (only if empty)
 * Realistic Thai commercial office building with multiple tenants
 */
export async function seedDemoData() {
    const existingUnits = await db.units.count();
    if (existingUnits > 0) return; // Already seeded
    await seedDemoDataInternal();
}

async function seedDemoDataInternal() {

    // Create Property: SPI Tower (Typical Grade A Office Building in Bangkok)
    await db.properties.add({
        name: 'SPI Tower',
        totalArea: 12500, // 12,500 sqm NLA
        createdAt: new Date(),
    });

    // Create Units (20 units across 10 floors)
    const units = [
        // Ground Floor (Retail/Lobby)
        { propertyId: 1, unitNumber: 'G01', floor: 'G', areaSqm: 350, status: 'OCCUPIED' as const },
        { propertyId: 1, unitNumber: 'G02', floor: 'G', areaSqm: 280, status: 'OCCUPIED' as const },
        // Floor 2-10 (Office Space)
        { propertyId: 1, unitNumber: '201', floor: '2', areaSqm: 450, status: 'OCCUPIED' as const },
        { propertyId: 1, unitNumber: '202', floor: '2', areaSqm: 380, status: 'VACANT' as const },
        { propertyId: 1, unitNumber: '301', floor: '3', areaSqm: 620, status: 'OCCUPIED' as const },
        { propertyId: 1, unitNumber: '302', floor: '3', areaSqm: 210, status: 'OCCUPIED' as const },
        { propertyId: 1, unitNumber: '401', floor: '4', areaSqm: 850, status: 'OCCUPIED' as const },
        { propertyId: 1, unitNumber: '501', floor: '5', areaSqm: 520, status: 'OCCUPIED' as const },
        { propertyId: 1, unitNumber: '502', floor: '5', areaSqm: 310, status: 'OCCUPIED' as const },
        { propertyId: 1, unitNumber: '601', floor: '6', areaSqm: 830, status: 'OCCUPIED' as const },
        { propertyId: 1, unitNumber: '701', floor: '7', areaSqm: 450, status: 'OCCUPIED' as const },
        { propertyId: 1, unitNumber: '702', floor: '7', areaSqm: 380, status: 'VACANT' as const },
        { propertyId: 1, unitNumber: '801', floor: '8', areaSqm: 830, status: 'OCCUPIED' as const },
        { propertyId: 1, unitNumber: '901', floor: '9', areaSqm: 620, status: 'OCCUPIED' as const },
        { propertyId: 1, unitNumber: '902', floor: '9', areaSqm: 210, status: 'RESERVED' as const },
        { propertyId: 1, unitNumber: '1001', floor: '10', areaSqm: 1200, status: 'OCCUPIED' as const },
    ];

    await db.units.bulkAdd(units.map(u => ({ ...u, createdAt: new Date() })));

    // Create Tenants (Various industries typical of Thai office buildings)
    const tenants = [
        { name: 'SCB Securities', industry: 'Finance' },
        { name: 'PTT Digital Solutions', industry: 'Tech' },
        { name: 'Kerry Logistics Thailand', industry: 'Logistics' },
        { name: 'KPMG Advisory', industry: 'Finance' },
        { name: 'LINE Company Thailand', industry: 'Tech' },
        { name: 'TRUE Corporation', industry: 'Tech' },
        { name: 'Grab Thailand', industry: 'Tech' },
        { name: 'Minor Food Group', industry: 'F&B' },
        { name: 'Central Retail', industry: 'Retail' },
        { name: 'Bangkok Airways', industry: 'Logistics' },
        { name: 'Starbucks Coffee', industry: 'F&B' },
        { name: 'CP ALL Public Company', industry: 'Retail' },
    ];

    await db.tenants.bulkAdd(tenants.map(t => ({ ...t, createdAt: new Date() })));

    // Create Leases with varying terms (some expiring soon for alerts)
    const today = new Date();
    const leases = [
        // Ground Floor Retail
        { tenantId: 11, unitId: 1, startDate: addMonths(today, -24), endDate: addMonths(today, 12), rentalFee: 157500, serviceFee: 52500 }, // Starbucks
        { tenantId: 12, unitId: 2, startDate: addMonths(today, -18), endDate: addMonths(today, 6), rentalFee: 126000, serviceFee: 42000 }, // CP ALL - Expiring Soon

        // Office Floors
        { tenantId: 1, unitId: 3, startDate: addMonths(today, -36), endDate: addMonths(today, 24), rentalFee: 315000, serviceFee: 67500 }, // SCB Securities
        { tenantId: 3, unitId: 5, startDate: addMonths(today, -12), endDate: addMonths(today, 24), rentalFee: 434000, serviceFee: 93000 }, // Kerry Logistics
        { tenantId: 4, unitId: 6, startDate: addMonths(today, -6), endDate: addMonths(today, 30), rentalFee: 147000, serviceFee: 31500 }, // KPMG
        { tenantId: 5, unitId: 7, startDate: addMonths(today, -24), endDate: addMonths(today, 12), rentalFee: 595000, serviceFee: 127500 }, // LINE
        { tenantId: 6, unitId: 8, startDate: addMonths(today, -18), endDate: addMonths(today, 2), rentalFee: 364000, serviceFee: 78000 }, // TRUE - CRITICAL
        { tenantId: 7, unitId: 9, startDate: addMonths(today, -12), endDate: addMonths(today, 24), rentalFee: 217000, serviceFee: 46500 }, // Grab
        { tenantId: 2, unitId: 10, startDate: addMonths(today, -48), endDate: addMonths(today, 12), rentalFee: 581000, serviceFee: 124500 }, // PTT Digital
        { tenantId: 8, unitId: 11, startDate: addMonths(today, -6), endDate: addMonths(today, 30), rentalFee: 315000, serviceFee: 67500 }, // Minor Food
        { tenantId: 9, unitId: 13, startDate: addMonths(today, -24), endDate: addMonths(today, 4), rentalFee: 581000, serviceFee: 124500 }, // Central Retail - Upcoming
        { tenantId: 10, unitId: 14, startDate: addMonths(today, -12), endDate: addMonths(today, 24), rentalFee: 434000, serviceFee: 93000 }, // Bangkok Airways
        { tenantId: 4, unitId: 16, startDate: addMonths(today, -36), endDate: addMonths(today, 36), rentalFee: 840000, serviceFee: 180000 }, // KPMG (Whole Floor 10)
    ];

    await db.leases.bulkAdd(leases.map(l => ({
        ...l,
        termMonths: monthsBetween(l.startDate, l.endDate),
        status: 'ACTIVE' as const,
        securityDeposit: l.rentalFee * 3,
        createdAt: new Date(),
    })));
}

// Helper functions for date manipulation
function addMonths(date: Date, months: number): Date {
    const result = new Date(date);
    result.setMonth(result.getMonth() + months);
    return result;
}

function monthsBetween(start: Date, end: Date): number {
    return Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24 * 30));
}
