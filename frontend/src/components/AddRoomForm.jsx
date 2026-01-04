import React, { useState } from 'react';
import { toast } from 'react-toastify';
import api from '../api/axios';

const AddRoomForm = ({ onAdded, onCancel }) => {
  const [formData, setFormData] = useState({
    number: '',
    building: '',
    floor: 1,
    type: 'single',
    capacity: 1,
    notes: ''
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'floor' || name === 'capacity' ? Number(value) : value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.number.trim()) {
      newErrors.number = 'Room number is required';
    }

    if (formData.capacity < 1) {
      newErrors.capacity = 'Capacity must be at least 1';
    }

    if (formData.floor < 1) {
      newErrors.floor = 'Floor must be at least 1';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      console.log('Sending room data:', formData);
      console.log('Current user:', JSON.parse(localStorage.getItem('user') || '{}'));
      console.log('Auth token:', localStorage.getItem('token'));
      const response = await api.post('/rooms', formData);
      console.log('Response received:', response.data);
      
      if (response.data.success) {
        toast.success(response.data.message || 'Room created successfully!');
        
        // Reset form
        setFormData({
          number: '',
          building: '',
          floor: 1,
          type: 'single',
          capacity: 1,
          notes: ''
        });
        
        // Call onAdded callback with the new room
        if (onAdded) {
          onAdded(response.data.room);
        }
      }
    } catch (error) {
      console.error('Error creating room:', error);
      console.error('Error response:', error.response);
      const errorMessage = error.response?.data?.message || 'Failed to create room';
      toast.error(errorMessage);
    }
  };

  return (
    <div style={{ 
      backgroundColor: 'white', 
      padding: '20px', 
      borderRadius: '8px', 
      border: '1px solid #ddd',
      marginBottom: '20px'
    }}>
      <h3 style={{ marginTop: 0, marginBottom: '20px' }}>Add New Room</h3>
      
      <form onSubmit={handleSubmit}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '15px' }}>
          {/* Room Number */}
          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>
              Room Number *
            </label>
            <input
              type="text"
              name="number"
              value={formData.number}
              onChange={handleChange}
              placeholder="e.g., 101, A-205"
              style={{
                width: '100%',
                padding: '8px',
                border: errors.number ? '1px solid #f44336' : '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '14px'
              }}
            />
            {errors.number && (
              <span style={{ color: '#f44336', fontSize: '12px' }}>{errors.number}</span>
            )}
          </div>

          {/* Building */}
          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>
              Building
            </label>
            <input
              type="text"
              name="building"
              value={formData.building}
              onChange={handleChange}
              placeholder="e.g., Main, North Wing"
              style={{
                width: '100%',
                padding: '8px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '14px'
              }}
            />
          </div>

          {/* Floor */}
          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>
              Floor
            </label>
            <input
              type="number"
              name="floor"
              value={formData.floor}
              onChange={handleChange}
              min="1"
              style={{
                width: '100%',
                padding: '8px',
                border: errors.floor ? '1px solid #f44336' : '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '14px'
              }}
            />
            {errors.floor && (
              <span style={{ color: '#f44336', fontSize: '12px' }}>{errors.floor}</span>
            )}
          </div>

          {/* Room Type */}
          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>
              Room Type
            </label>
            <select
              name="type"
              value={formData.type}
              onChange={handleChange}
              style={{
                width: '100%',
                padding: '8px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '14px'
              }}
            >
              <option value="single">Single</option>
              <option value="double">Double</option>
              <option value="suite">Suite</option>
            </select>
          </div>

          {/* Capacity */}
          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>
              Capacity *
            </label>
            <input
              type="number"
              name="capacity"
              value={formData.capacity}
              onChange={handleChange}
              min="1"
              max="10"
              style={{
                width: '100%',
                padding: '8px',
                border: errors.capacity ? '1px solid #f44336' : '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '14px'
              }}
            />
            {errors.capacity && (
              <span style={{ color: '#f44336', fontSize: '12px' }}>{errors.capacity}</span>
            )}
          </div>
        </div>

        {/* Notes */}
        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>
            Notes (Optional)
          </label>
          <textarea
            name="notes"
            value={formData.notes}
            onChange={handleChange}
            placeholder="Additional room information..."
            rows="3"
            style={{
              width: '100%',
              padding: '8px',
              border: '1px solid #ddd',
              borderRadius: '4px',
              fontSize: '14px',
              resize: 'vertical'
            }}
          />
        </div>

        {/* Form Actions */}
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              style={{
                padding: '10px 20px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                backgroundColor: 'white',
                cursor: 'pointer',
                fontSize: '14px'
              }}
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            style={{
              padding: '10px 20px',
              border: 'none',
              borderRadius: '4px',
              backgroundColor: '#007bff',
              color: 'white',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '500'
            }}
          >
            Create Room
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddRoomForm;