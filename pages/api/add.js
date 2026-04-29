import pool from '../../lib/db';

export default async function handler(req, res) {
    // Solo permitir método POST
    if (req.method !== 'POST') {
        return res.status(405).json({ message: 'Method not allowed' });
    }

    const data = req.body;

    // Validación de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(data.email)) {
        return res.status(400).json({ message: 'Invalid email format' });
    }

    // Validación de Eircode
    const eircodeRegex = /^[A-Z0-9]{3} [A-Z0-9]{4}$/;
    if (!eircodeRegex.test(data.eircode)) {
        return res.status(400).json({ message: 'Invalid Eircode format. Use: D01 XXXX' });
    }

    // Validar que la fecha de garantía no sea anterior a la compra
    if (new Date(data.warrantyDate) < new Date(data.purchaseDate)) {
        return res.status(400).json({ message: 'Warranty date cannot be earlier than purchase date' });
    }

    try {
        // 1. Verificar si el usuario ya existe por email
        const [existingUser] = await pool.query(
            'SELECT UserID FROM User WHERE email = ?',
            [data.email]
        );
        
        let userID;

        if (existingUser.length > 0) {
            userID = existingUser[0].UserID;
        } else {
            // 2. Insertar nuevo usuario
            const [userResult] = await pool.query(
                `INSERT INTO User (FirstName, LastName, Address, Mobile, Email, Eircode)
                 VALUES (?, ?, ?, ?, ?, ?)`,
                [data.firstName, data.lastName, data.address, data.mobile, data.email, data.eircode]
            );
            userID = userResult.insertId;
        }

        // 3. Insertar electrodoméstico
        await pool.query(
            `INSERT INTO Appliance (UserID, ApplianceType, Brand, ModelNumber, SerialNumber, 
                                    PurchaseDate, WarrantyExpirationDate, CostOfAppliance)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [userID, data.applianceType, data.brand, data.modelNumber, data.serialNumber,
             data.purchaseDate, data.warrantyDate, data.cost]
        );

        return res.status(200).json({ message: '✅ Appliance added successfully!' });

    } catch (error) {
        console.error(error);
        // Error de duplicado (serial number único)
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ message: '❌ Serial number already exists!' });
        }
        return res.status(500).json({ message: '❌ Server error. Please try again.' });
    }
}