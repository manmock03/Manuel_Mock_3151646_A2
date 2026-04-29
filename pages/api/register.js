// pages/api/register.js
import fs from 'fs';
import path from 'path';

const inventoryPath = path.join(process.cwd(), 'inventory.json');

// Function to sanitize input (prevent XSS)
function sanitizeInput(input) {
  if (!input) return '';
  return input
    .replace(/[&<>]/g, function(m) {
      if (m === '&') return '&amp;';
      if (m === '<') return '&lt;';
      if (m === '>') return '&gt;';
      return m;
    })
    .trim();
}

// Validate Eircode
function validateEircode(eircode) {
  const eircodeRegex = /^[A-Za-z]\d{2}\s?[A-Za-z0-9]{4}$/;
  return eircodeRegex.test(eircode);
}

// Validate Model Number (000-000-0000)
function validateModelNumber(modelNumber) {
  const regex = /^\d{3}-\d{3}-\d{4}$/;
  return regex.test(modelNumber);
}

// Validate Serial Number (0000-0000-0000)
function validateSerialNumber(serialNumber) {
  const regex = /^\d{4}-\d{4}-\d{4}$/;
  return regex.test(serialNumber);
}

// Validate dates
function validateDates(purchaseDate, warrantyDate) {
  const purchase = new Date(purchaseDate);
  const warranty = new Date(warrantyDate);
  
  if (isNaN(purchase.getTime()) || isNaN(warranty.getTime())) {
    return { valid: false, message: 'Invalid dates' };
  }
  
  if (warranty < purchase) {
    return { valid: false, message: 'Warranty expiration date cannot be earlier than purchase date' };
  }
  
  return { valid: true };
}

export default async function handler(req, res) {
  console.log('API called with method:', req.method);
  
  // Only allow POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }
  
  try {
    // Get data from request body
    const applianceData = req.body;
    
    console.log('Received data:', applianceData);
    
    // Check if data was received
    if (!applianceData || Object.keys(applianceData).length === 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'No data received',
        errors: { general: 'No data received. Please fill out the form.' }
      });
    }
    
    const errors = {};
    
    // Eircode validation
    if (!applianceData.eircode) {
      errors.eircode = 'Eircode is required';
    } else if (!validateEircode(applianceData.eircode)) {
      errors.eircode = 'Invalid Eircode format. Must be like: D12 1234, D12ABCD, or d12 1234';
    }
    
    // Appliance Type validation
    const validTypes = ['Refrigerator', 'Washing Machine', 'Dishwasher', 'Oven', 'Microwave', 'Dryer'];
    if (!applianceData.applianceType) {
      errors.applianceType = 'Please select an appliance type';
    } else if (!validTypes.includes(applianceData.applianceType)) {
      errors.applianceType = 'Invalid appliance type selected';
    }
    
    // Brand validation
    if (!applianceData.brand) {
      errors.brand = 'Brand is required';
    } else if (applianceData.brand.length < 2) {
      errors.brand = 'Brand must be at least 2 characters';
    }
    
    // Model Number validation
    if (!applianceData.modelNumber) {
      errors.modelNumber = 'Model number is required';
    } else if (!validateModelNumber(applianceData.modelNumber)) {
      errors.modelNumber = 'Invalid model number format. Must be: 000-000-0000';
    }
    
    // Serial Number validation
    if (!applianceData.serialNumber) {
      errors.serialNumber = 'Serial number is required';
    } else if (!validateSerialNumber(applianceData.serialNumber)) {
      errors.serialNumber = 'Invalid serial number format. Must be: 0000-0000-0000';
    }
    
    // Purchase Date validation
    if (!applianceData.purchaseDate) {
      errors.purchaseDate = 'Purchase date is required';
    }
    
    // Warranty Expiration validation
    if (!applianceData.warrantyExpiration) {
      errors.warrantyExpiration = 'Warranty expiration date is required';
    }
    
    // Combined date validation
    if (applianceData.purchaseDate && applianceData.warrantyExpiration) {
      const dateValidation = validateDates(applianceData.purchaseDate, applianceData.warrantyExpiration);
      if (!dateValidation.valid) {
        errors.warrantyExpiration = dateValidation.message;
      }
    }
    
    // If validation errors exist, return them
    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ 
        success: false, 
        errors, 
        formData: applianceData 
      });
    }
    
    // Sanitize data to prevent XSS
    const sanitizedData = {
      eircode: applianceData.eircode.toUpperCase(),
      applianceType: sanitizeInput(applianceData.applianceType),
      brand: sanitizeInput(applianceData.brand),
      modelNumber: sanitizeInput(applianceData.modelNumber),
      serialNumber: sanitizeInput(applianceData.serialNumber),
      purchaseDate: applianceData.purchaseDate,
      warrantyExpiration: applianceData.warrantyExpiration,
      registeredAt: new Date().toISOString()
    };
    
    // Read existing inventory
    let inventory = [];
    try {
      if (fs.existsSync(inventoryPath)) {
        const fileContent = fs.readFileSync(inventoryPath, 'utf-8');
        inventory = JSON.parse(fileContent);
      }
    } catch (error) {
      console.log('No existing inventory or error reading, creating new');
      inventory = [];
    }
    
    // Add new appliance
    inventory.push(sanitizedData);
    
    // Save to JSON file
    fs.writeFileSync(inventoryPath, JSON.stringify(inventory, null, 2));
    
    // Return success response
    return res.status(200).json({
      success: true,
      message: 'Appliance registered successfully',
      appliance: sanitizedData
    });
    
  } catch (error) {
    console.error('Registration error:', error);
    return res.status(500).json({ 
      success: false, 
      message: 'Internal server error. Please try again later.' 
    });
  }
}