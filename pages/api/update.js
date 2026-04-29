import pool from '../../lib/db';

export default async function handler(req, res) {
    // Solo permitir método PUT
    if (req.method !== 'PUT') {
        return res.status(405).json({ message: 'Method not allowed' });
    }
    
    const data = req.body;
    
    if (!data.serialNumber) {
        return res.status(400).json({ message: 'Serial number required' });
    }
    
    try {
        // 1. Obtener el UserID del electrodoméstico
        const [applianceRows] = await pool.query(
            'SELECT UserID FROM Appliance WHERE SerialNumber = ?',
            [data.serialNumber]
        );
        
        if (applianceRows.length === 0) {
            return res.status(404).json({ message: 'Appliance not found' });
        }
        
        const userID = applianceRows[0].UserID;
        
        // 2. Actualizar datos del usuario
        await pool.query(
            `UPDATE User 
             SET FirstName = ?, LastName = ?, Address = ?, Mobile = ?, Email = ?, Eircode = ?
             WHERE UserID = ?`,
            [data.FirstName, data.LastName, data.Address, data.Mobile, data.Email, data.Eircode, userID]
        );
        
        // 3. Actualizar datos del electrodoméstico
        await pool.query(
            `UPDATE Appliance 
             SET ApplianceType = ?, Brand = ?, ModelNumber = ?, PurchaseDate = ?, 
                 WarrantyExpirationDate = ?, CostOfAppliance = ?
             WHERE SerialNumber = ?`,
            [data.ApplianceType, data.Brand, data.ModelNumber, 
             data.PurchaseDate, data.WarrantyExpirationDate, 
             data.CostOfAppliance, data.serialNumber]
        );
        
        return res.status(200).json({ message: '✅ Appliance has been updated!' });
        
    } catch (error) {
        console.error('UPDATE ERROR:', error);
        return res.status(500).json({ message: error.message });
    }
}