import mysql from 'mysql2/promise';

const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: 'W1x2y3z4@',
    database: 'appliance_inventory',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

export default pool;