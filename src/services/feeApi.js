const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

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
    return data; // FIXED: Return full data, not just data.data
  } catch {
    // If not JSON, return as is
    return text;
  }
};

// ==================== FEE STRUCTURE APIS ====================

export const createFeeStructure = async (structureData) => {
  try {
    const response = await fetch(`${API_URL}/fees/structures`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(structureData),
    });
    return await handleResponse(response);
  } catch (error) {
    console.error('Create fee structure error:', error);
    throw error;
  }
};

export const getFeeStructures = async (filters = {}) => {
  try {
    const queryString = new URLSearchParams(filters).toString();
    const url = `${API_URL}/fees/structures${queryString ? `?${queryString}` : ''}`;
    
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
      },
    });
    const data = await handleResponse(response);
    return data.data || []; // FIXED: Return data.data or empty array
  } catch (error) {
    console.error('Get fee structures error:', error);
    throw error;
  }
};

export const updateFeeStructure = async (id, structureData) => {
  try {
    const response = await fetch(`${API_URL}/fees/structures/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(structureData),
    });
    return await handleResponse(response);
  } catch (error) {
    console.error('Update fee structure error:', error);
    throw error;
  }
};

// ==================== STUDENT FEE APIS ====================

export const getFees = async (filters = {}) => {
  try {
    const queryString = new URLSearchParams(filters).toString();
    const url = `${API_URL}/fees${queryString ? `?${queryString}` : ''}`;
    
    console.log('Fetching fees from:', url);
    
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    console.log('Response status:', response.status);
    
    const data = await handleResponse(response);
    console.log('Fees data received:', data);
    
    // FIXED: Return proper structure
    return {
      data: data.data || [],
      stats: data.stats || {
        totalFees: 0,
        totalPaid: 0,
        totalDue: 0,
        paidCount: 0,
        partialCount: 0,
        pendingCount: 0,
        overdueCount: 0
      }
    };
  } catch (error) {
    console.error('Get fees error:', error);
    throw error;
  }
};

export const getStudentFee = async (studentId) => {
  try {
    const response = await fetch(`${API_URL}/fees/student/${studentId}`, {
      headers: {
        'Content-Type': 'application/json',
      },
    });
    const data = await handleResponse(response);
    return data.data || data; // FIXED: Return data.data or data
  } catch (error) {
    console.error('Get student fee error:', error);
    throw error;
  }
};

// ==================== PAYMENT APIS ====================

export const recordPayment = async (feeId, paymentData) => {
  try {
    console.log('Recording payment:', { feeId, paymentData });
    
    const response = await fetch(`${API_URL}/fees/${feeId}/payments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(paymentData),
    });
    
    const result = await handleResponse(response);
    console.log('Payment recorded successfully:', result);
    
    return result;
  } catch (error) {
    console.error('Record payment error:', error);
    // Rethrow with a clean message
    throw new Error(error.message || 'Failed to record payment');
  }
};

export const getPayments = async (filters = {}) => {
  try {
    const queryString = new URLSearchParams(filters).toString();
    const url = `${API_URL}/fees/payments${queryString ? `?${queryString}` : ''}`;
    
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
      },
    });
    const data = await handleResponse(response);
    return data.data || []; // FIXED: Return data.data or empty array
  } catch (error) {
    console.error('Get payments error:', error);
    throw error;
  }
};

export const getPaymentReceipt = async (id) => {
  try {
    const response = await fetch(`${API_URL}/fees/payments/${id}/receipt`, {
      headers: {
        'Content-Type': 'application/json',
      },
    });
    const data = await handleResponse(response);
    return data.data || data; // FIXED: Return data.data or data
  } catch (error) {
    console.error('Get payment receipt error:', error);
    throw error;
  }
};

// ==================== REPORT APIS ====================

export const getFeeReport = async (filters = {}) => {
  try {
    const queryString = new URLSearchParams(filters).toString();
    const url = `${API_URL}/fees/reports/collection${queryString ? `?${queryString}` : ''}`;
    
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
      },
    });
    const data = await handleResponse(response);
    return data.data || data; // FIXED: Return data.data or data
  } catch (error) {
    console.error('Get fee report error:', error);
    throw error;
  }
};

export const getDueFeesReport = async (filters = {}) => {
  try {
    const queryString = new URLSearchParams(filters).toString();
    const url = `${API_URL}/fees/reports/due${queryString ? `?${queryString}` : ''}`;
    
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
      },
    });
    const data = await handleResponse(response);
    return data.data || data; // FIXED: Return data.data or data
  } catch (error) {
    console.error('Get due fees report error:', error);
    throw error;
  }
};