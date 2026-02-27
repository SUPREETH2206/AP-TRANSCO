import Location from '../models/Location';

const locations = [
    { district: 'VISAKHAPATNAM', mandal: 'BHEEMILI', locality: 'TAGARAPUVALASA', pincode: '531162' },
    { district: 'VISAKHAPATNAM', mandal: 'GAJUWAKA', locality: 'SRINAGAR', pincode: '530026' },
    { district: 'GUNTUR', mandal: 'MANGALAGIRI', locality: 'ATMAKUR', pincode: '522503' },
    { district: 'GUNTUR', mandal: 'TENALI', locality: 'CHENCHUPET', pincode: '522201' },
    { district: 'NTR', mandal: 'VIJAYAWADA_URBAN', locality: 'BENZ_CIRCLE', pincode: '520010' },
    { district: 'NTR', mandal: 'VIJAYAWADA_RURAL', locality: 'ENIKEPADU', pincode: '521108' },
    { district: 'KRISHNA', mandal: 'MACHILIPATNAM', locality: 'CHILAKALAPUDI', pincode: '521002' },
    { district: 'YSR_KADAPA', mandal: 'KADAPA', locality: 'AKKAYAPALLI', pincode: '516001' },
    { district: 'KURNOOL', mandal: 'KURNOOL', locality: 'BUDHAVARAPETA', pincode: '518002' },
    { district: 'CHITTOOR', mandal: 'CHITTOOR', locality: 'GREAMSPET', pincode: '517002' },
    { district: 'EAST_GODAVARI', mandal: 'RAJAHMUNDRY', locality: 'DANAVAIPETA', pincode: '533103' },
    { district: 'WEST_GODAVARI', mandal: 'BHIMAVARAM', locality: 'BHIMAVARAM_TOWN', pincode: '534201' },
    { district: 'TIRUPATI', mandal: 'TIRUPATI', locality: 'TIRUPATI_TOWN', pincode: '517501' },
    { district: 'NELLORE', mandal: 'NELLORE', locality: 'NELLORE_TOWN', pincode: '524001' }
];

export const seedLocations = async () => {
    console.log('Seeding AP Locations Master (MongoDB)...');
    await Location.deleteMany({});
    await Location.insertMany(locations.map(loc => ({
        ...loc,
        district: loc.district.toUpperCase(),
        mandal: loc.mandal.toUpperCase(),
        locality: loc.locality.toUpperCase()
    })));
    console.log(`Seeded ${locations.length} AP localities into Master.`);
};
