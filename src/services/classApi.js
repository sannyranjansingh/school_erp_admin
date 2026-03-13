const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const getToken = () => localStorage.getItem('token');

const handleResponse = async (response) => {
  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.message || 'Something went wrong');
  }
  
  return data;
};

// Class APIs
export const getClasses = async () => {
  try {
    const response = await fetch(`${API_URL}/classsection/class`, {
      headers: {
        'Authorization': `Bearer ${getToken()}`,
        'Content-Type': 'application/json',
      },
    });
    const data = await handleResponse(response);
    return data.data || data;
  } catch (error) {
    console.error('Get classes error:', error);
    throw error;
  }
};

export const createClass = async (classData) => {
  try {
    const response = await fetch(`${API_URL}/classsection/class/create`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${getToken()}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(classData),
    });
    const data = await handleResponse(response);
    return data.data || data;
  } catch (error) {
    console.error('Create class error:', error);
    throw error;
  }
};

export const updateClass = async (id, classData) => {
  try {
    const response = await fetch(`${API_URL}/classsection/class/${id}`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${getToken()}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(classData),
    });
    const data = await handleResponse(response);
    return data.data || data;
  } catch (error) {
    console.error('Update class error:', error);
    throw error;
  }
};

// Section APIs
export const getSectionsByClass = async (classId) => {
  try {
    const response = await fetch(`${API_URL}/classsection/section/class/${classId}`, {
      headers: {
        'Authorization': `Bearer ${getToken()}`,
        'Content-Type': 'application/json',
      },
    });
    const data = await handleResponse(response);
    return data.data || data;
  } catch (error) {
    console.error('Get sections error:', error);
    throw error;
  }
};

export const createSection = async (sectionData) => {
  try {
    const response = await fetch(`${API_URL}/classsection/section/create`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${getToken()}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(sectionData),
    });
    const data = await handleResponse(response);
    return data.data || data;
  } catch (error) {
    console.error('Create section error:', error);
    throw error;
  }
};

export const updateSection = async (id, sectionData) => {
  try {
    const response = await fetch(`${API_URL}/classsection/section/${id}`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${getToken()}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(sectionData),
    });
    const data = await handleResponse(response);
    return data.data || data;
  } catch (error) {
    console.error('Update section error:', error);
    throw error;
  }
};