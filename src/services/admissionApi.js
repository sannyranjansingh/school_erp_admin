const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const getToken = () => localStorage.getItem('token');

const handleResponse = async (response) => {
  // Check if response is ok
  if (!response.ok) {
    const text = await response.text();
    try {
      // Try to parse as JSON
      const data = JSON.parse(text);
      throw new Error(data.message || data.error || 'Something went wrong');
    } catch {
      // If not JSON, return text as error
      throw new Error(text || 'Something went wrong');
    }
  }
  
  const text = await response.text();
  if (!text) {
    return { success: true };
  }
  
  try {
    // Try to parse as JSON
    const data = JSON.parse(text);
    
    // ✅ FIXED: Handle different response structures
    if (data.data) {
      return data.data;
    }
    if (data.student) {
      return data;
    }
    return data;
  } catch {
    // If not JSON, return as is
    return text;
  }
};

export const getAdmissions = async () => {
  try {
    const response = await fetch(`${API_URL}/admissions`, {
      headers: {
        'Authorization': `Bearer ${getToken()}`,
        'Content-Type': 'application/json',
      },
    });
    return await handleResponse(response);
  } catch (error) {
    console.error('Get admissions error:', error);
    throw error;
  }
};

export const createAdmission = async (admissionData) => {
  try {
    const response = await fetch(`${API_URL}/admissions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${getToken()}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(admissionData),
    });
    return await handleResponse(response);
  } catch (error) {
    console.error('Create admission error:', error);
    throw error;
  }
};

export const approveAdmission = async (id) => {
  try {
    console.log('Approving admission:', id); // Debug log
    
    const response = await fetch(`${API_URL}/admissions/${id}/approve`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${getToken()}`,
        'Content-Type': 'application/json',
      },
    });
    
    const data = await handleResponse(response);
    console.log('Approve response:', data); // Debug log
    
    return data;
  } catch (error) {
    console.error('Approve admission error:', error);
    throw error;
  }
};