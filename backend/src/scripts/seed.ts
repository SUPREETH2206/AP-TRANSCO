import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import User from '../models/User';
import Consumer from '../models/Consumer';
import Case from '../models/Case';
import MeterEvent from '../models/MeterEvent';
import AccessLog from '../models/AccessLog';
import Location from '../models/Location';
import bcrypt from 'bcryptjs';
import { seedLocations } from './seedLocations';

export const seedData = async () => {
    let mongod: MongoMemoryServer | null = null;
    try {
        let uri = process.env.MONGODB_URI;
        if (!uri) {
            console.log('MONGODB_URI not found in environment, using MongoMemoryServer...');
            mongod = await MongoMemoryServer.create();
            uri = mongod.getUri();
            console.log('Using MongoMemoryServer for seeding at', uri);
        } else {
            console.log('Connecting to MongoDB at', uri.replace(/:([^:@]+)@/, ':****@'));
        }

        if (mongoose.connection.readyState === 0) {
            await mongoose.connect(uri);
        }

        console.log('Clearing existing database (MongoDB)...');
        await AccessLog.deleteMany({});
        await Case.deleteMany({});
        await MeterEvent.deleteMany({});
        await Consumer.deleteMany({});
        await User.deleteMany({});
        await Location.deleteMany({});

        await seedLocations();

        console.log('Seeding Users...');
        const salt = await bcrypt.genSalt(10);

        const users = [
            { name: 'AP TRANSCO Admin', email: 'admin@aptransco.gov.in', password: 'admin123', role: 'ADMIN', department: 'IT & Vigilance HQ' },
            { name: 'Vigilance Analyst', email: 'analyst@aptransco.gov.in', password: 'analyst123', role: 'ANALYST', department: 'Analytics Division' },
            { name: 'Field Officer', email: 'field@aptransco.gov.in', password: 'field123', role: 'FIELD', department: 'Vijayawada Operations' },
            { name: 'Senior Supervisor', email: 'supervisor@aptransco.gov.in', password: 'sup123', role: 'ANALYST', department: 'Regional Oversight' },
            { name: 'System Operator', email: 'operator@aptransco.gov.in', password: 'op123', role: 'FIELD', department: 'Grid Management' },
        ];

        const createdUsers = [];
        for (const u of users) {
            const passwordHash = await bcrypt.hash(u.password, salt);
            const user = await User.findOneAndUpdate(
                { email: u.email },
                { name: u.name, email: u.email, passwordHash, role: u.role as any, department: u.department, isActive: true },
                { upsert: true, new: true }
            );
            createdUsers.push(user);
        }
        console.log(`Seeded users: ${createdUsers.map(u => u.email).join(', ')}`);

        const fieldUser = createdUsers[2];

        console.log('Seeding 50+ Consumers with AP Coordinates...');
        const baseConsumers = [
            { consumerNo: 'AP10001', name: 'Krishna Cold Storage', district: 'KRISHNA', mandal: 'VIJAYAWADA_RURAL', locality: 'KIADB Area', coordinates: [16.5062, 80.6480], sanctionedLoadKW: 500, feederId: 'FDR-VJA-01', meterType: 'LT-CT', phaseType: '3-PHASE' },
            { consumerNo: 'AP10002', name: 'Vizag Steel Ancillary', district: 'VISAKHAPATNAM', mandal: 'GAJUWAKA', locality: 'Industrial Zone', coordinates: [17.6868, 83.2185], sanctionedLoadKW: 1200, feederId: 'FDR-VSK-05', meterType: 'HT', phaseType: '3-PHASE' },
            { consumerNo: 'AP10003', name: 'Guntur Tobacco Factory', district: 'GUNTUR', mandal: 'GUNTUR', locality: 'Etukuru', coordinates: [16.3067, 80.4365], sanctionedLoadKW: 800, feederId: 'FDR-GNT-02', meterType: 'LT-CT', phaseType: '3-PHASE' },
            { consumerNo: 'AP10004', name: 'Nellore Shrimp Farm', district: 'NELLORE', mandal: 'NELLORE', locality: 'Muttukuru', coordinates: [14.4426, 80.0125], sanctionedLoadKW: 200, feederId: 'FDR-NLR-03', meterType: 'LT', phaseType: '3-PHASE' },
            { consumerNo: 'AP10005', name: 'Srikakulam Granite', district: 'SRIKAKULAM', mandal: 'ETCHERLA', locality: 'Pydibhimavaram', coordinates: [18.2949, 83.8957], sanctionedLoadKW: 1500, feederId: 'FDR-SKL-01', meterType: 'HT', phaseType: '3-PHASE' },
        ];

        // Generate 50 more
        const extendedConsumers = [...baseConsumers];
        for (let i = 6; i <= 55; i++) {
            const lat = 13 + Math.random() * 5;
            const lng = 77 + Math.random() * 6;
            extendedConsumers.push({
                consumerNo: `AP100${i.toString().padStart(2, '0')}`,
                name: `Consumer Site #${i}`,
                district: 'VARIOUS', mandal: 'VARIOUS', locality: 'Grid Point',
                coordinates: [lat, lng],
                sanctionedLoadKW: 50 + Math.floor(Math.random() * 1000),
                feederId: `FDR-GEN-${i}`,
                meterType: 'LT',
                phaseType: '3-PHASE'
            });
        }

        const savedConsumers = await Consumer.insertMany(extendedConsumers.map(c => ({
            ...c,
            consumerNumber: c.consumerNo,
            address: `${c.locality}, ${c.mandal}, ${c.district}`,
            connectionType: c.meterType || 'DOMESTIC'
        })));

        console.log('Seeding 20+ Cases...');
        const casesData = [
            { caseNumber: 'APC-5001', consumerId: savedConsumers[0]._id, status: 'OPEN', severity: 'CRITICAL', score: 95, anomalyType: 'METER_TAMPER', reasons: ['Critical Magnet Interference'], description: 'Suspected industrial theft.', estimatedLossINR: 1200000, createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000) },
            { caseNumber: 'APC-5002', consumerId: savedConsumers[1]._id, status: 'FIELD_ASSIGNED', severity: 'CRITICAL', score: 88, anomalyType: 'MULTIPLE_ANOMALIES', reasons: ['Phase Imbalance: 55%', 'Cover Open'], description: 'Tampering indicators at plant.', estimatedLossINR: 1560000, assignedOfficerId: fieldUser._id, createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) },
            { caseNumber: 'APC-5003', consumerId: savedConsumers[2]._id, status: 'UNDER_REVIEW', severity: 'HIGH', score: 78, anomalyType: 'LOAD_DROP', reasons: ['Consumption drop > 70%'], description: 'Gradual decrease in load.', estimatedLossINR: 850000, createdAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000) },
            { caseNumber: 'APC-5004', consumerId: savedConsumers[3]._id, status: 'OPEN', severity: 'HIGH', score: 72, anomalyType: 'NIGHT_USAGE_SPIKE', reasons: ['Peak usage at 2AM'], description: 'Suspicious off-hour heavy usage profile.', estimatedLossINR: 350000, createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000) },
            { caseNumber: 'APC-5005', consumerId: savedConsumers[4]._id, status: 'FIELD_ASSIGNED', severity: 'HIGH', score: 82, anomalyType: 'PHASE_IMBALANCE', reasons: ['Severe phase mismatch'], description: 'Bypassing one phase.', estimatedLossINR: 900000, assignedOfficerId: fieldUser._id, createdAt: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000) },
        ];

        // Add 15 more cases
        for (let i = 6; i <= 20; i++) {
            casesData.push({
                caseNumber: `APC-50${i.toString().padStart(2, '0')}`,
                consumerId: savedConsumers[i + 5]._id,
                status: 'OPEN',
                severity: i % 3 === 0 ? 'CRITICAL' : 'HIGH',
                score: 70 + (i % 25),
                anomalyType: 'ILLEGAL_TAP',
                reasons: ['Consumption/Amperage Mismatch'],
                description: `Suspicious energy audit discrepancy at site ${i}`,
                estimatedLossINR: 50000 + (i * 10000),
                createdAt: new Date(Date.now() - (i * 2) * 24 * 60 * 60 * 1000)
            } as any);
        }

        await Case.insertMany(casesData);

        console.log('Seeding 30 Access Logs...');
        const logEntries = [];
        for (let i = 0; i < 30; i++) {
            const randomUser = createdUsers[Math.floor(Math.random() * createdUsers.length)];
            const actions = ['LOGIN', 'VIEW', 'UPDATE', 'SEARCH', 'EXPORT'];
            const resources = ['Dashboard', 'Cases', 'Command Center', 'Settings', 'Grid Standards'];
            logEntries.push({
                userId: randomUser._id,
                action: actions[Math.floor(Math.random() * actions.length)],
                resource: resources[Math.floor(Math.random() * resources.length)],
                status: 'SUCCESS',
                timestamp: new Date(Date.now() - i * 24 * 60 * 60 * 1000)
            });
        }
        await AccessLog.insertMany(logEntries);

        console.log('Seeding baseline events for all consumers (6 Months History)...');
        const events = [];
        const now = Date.now();
        for (const consumer of savedConsumers) {
            // Seed ~60 events per consumer (one every ~3 days for 6 months)
            for (let i = 0; i < 60; i++) {
                events.push({
                    consumerId: consumer._id,
                    timestamp: new Date(now - (i * 3) * 24 * 60 * 60 * 1000),
                    voltage: 230 + Math.random() * 20,
                    current: 40 + Math.random() * 30,
                    powerFactor: 0.92 + Math.random() * 0.07,
                    energyKwh: 1000 + (60 - i) * 50 + Math.random() * 100,
                    tamperFlags: [],
                    isAnomalous: false
                });
            }
        }
        await MeterEvent.insertMany(events);

        console.log('Seeding complete.');
    } catch (err) {
        console.error('Seed error:', err);
    }
};

if (require.main === module) {
    seedData().then(() => {
        mongoose.connection.close();
        process.exit(0);
    }).catch(err => {
        console.error(err);
        process.exit(1);
    });
}
