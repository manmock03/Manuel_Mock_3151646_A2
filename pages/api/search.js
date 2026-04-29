import pool from '../../lib/db';

export default async function handler(req, res) {
    // Solo permitir método GET
    if (req.method !== 'GET') {
        return res.status(405).json({ message: 'Method not allowed' });
    }
    
    const { serial } = req.query;
    
    if (!serial) {
        return res.status(400).json({ message: 'Serial number required' });
    }
    
    try {
        const [rows] = await pool.query(
            `SELECT a.*, u.FirstName, u.LastName, u.Email, u.Mobile, u.Address, u.Eircode
             FROM Appliance a 
             JOIN User u ON a.UserID = u.UserID 
             WHERE a.SerialNumber = ?`,
            [serial]
        );
        
        if (rows.length === 0) {
            return res.status(404).json({ message: 'No matching appliance found!' });
        }
        
        return res.status(200).json(rows[0]);
        
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Server error' });
    }
}