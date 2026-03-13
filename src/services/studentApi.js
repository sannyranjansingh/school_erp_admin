const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const handleResponse = async (response) => {
  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.message || data.error || 'Something went wrong');
  }
  
  return data.data || data;
};

// Get all students with filters
export const getStudents = async (filters = {}) => {
  try {
    const queryString = new URLSearchParams(filters).toString();
    const url = `${API_URL}/admissions/students/all${queryString ? `?${queryString}` : ''}`;
    
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
      },
    });
    return await handleResponse(response);
  } catch (error) {
    console.error('Get students error:', error);
    throw error;
  }
};

// Get students by class
export const getStudentsByClass = async (classId, sectionId = null) => {
  try {
    let url = `${API_URL}/admissions/students/class/${classId}`;
    if (sectionId) {
      url += `?sectionId=${sectionId}`;
    }
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
      },
    });
    return await handleResponse(response);
  } catch (error) {
    console.error('Get students by class error:', error);
    throw error;
  }
};

// Get student statistics
export const getStudentStats = async () => {
  try {
    const response = await fetch(`${API_URL}/admissions/students/stats`, {
      headers: {
        'Content-Type': 'application/json',
      },
    });
    return await handleResponse(response);
  } catch (error) {
    console.error('Get student stats error:', error);
    throw error;
  }
};

// Get single student by ID
export const getStudentById = async (id) => {
  try {
    const response = await fetch(`${API_URL}/admissions/students/${id}`, {
      headers: {
        'Content-Type': 'application/json',
      },
    });
    return await handleResponse(response);
  } catch (error) {
    console.error('Get student error:', error);
    throw error;
  }
};

// Update student
export const updateStudent = async (id, studentData) => {
  try {
    const response = await fetch(`${API_URL}/admissions/students/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(studentData),
    });
    return await handleResponse(response);
  } catch (error) {
    console.error('Update student error:', error);
    throw error;
  }
};

// Delete student
export const deleteStudent = async (id) => {
  try {
    const response = await fetch(`${API_URL}/admissions/students/${id}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    return await handleResponse(response);
  } catch (error) {
    console.error('Delete student error:', error);
    throw error;
  }
};

// Transfer student
export const transferStudent = async (id, newClassId, newSectionId) => {
  try {
    const response = await fetch(`${API_URL}/admissions/students/${id}/transfer`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ newClassId, newSectionId }),
    });
    return await handleResponse(response);
  } catch (error) {
    console.error('Transfer student error:', error);
    throw error;
  }
};