import pool from '../../lib/db';

export default async function handler(req, res) {
    // only use delete method
    if (req.method !== 'DELETE') {
        return res.status(405).json({ message: 'Method not allowed' });
    }
    
    const { serialNumber } = req.body;
    
    if (!serialNumber) {
        return res.status(400).json({ message: 'Serial number required' });
    }
    
    try {
        // Verified if the item exist
        const [applianceRows] = await pool.query(
            'SELECT UserID FROM Appliance WHERE SerialNumber = ?',
            [serialNumber]
        );
        
        if (applianceRows.length === 0) {
            return res.status(404).json({ message: 'Appliance not found' });
        }
        
        const userID = applianceRows[0].UserID;
        
        // Delete item
        await pool.query(
            'DELETE FROM Appliance WHERE SerialNumber = ?',
            [serialNumber]
        );
        
        // Verify if the user have another items
        const [remainingAppliances] = await pool.query(
            'SELECT COUNT(*) as count FROM Appliance WHERE UserID = ?',
            [userID]
        );
        
    
        if (remainingAppliances[0].count === 0) {
            await pool.query('DELETE FROM User WHERE UserID = ?', [userID]);
        }
        
        return res.status(200).json({ message: '✅ Appliance Deleted successfully!' });
        
    } catch (error) {
        console.error('DELETE ERROR:', error);
        return res.status(500).json({ message: 'Server error' });
    }
}