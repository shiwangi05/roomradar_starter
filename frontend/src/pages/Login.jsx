import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';

export default function Login(){
  const [email,setEmail]=useState('');
  const [password,setPassword]=useState('');
  const navigate = useNavigate();

  // Redirect if already logged in
  useEffect(() => {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    if (token && user) {
      navigate('/dashboard');
    }
  }, [navigate]);

  const submit = async (e) => {
    e.preventDefault();
    try{
      console.log('Attempting login...');
      const res = await api.post('/auth/login', { email, password });
      console.log('Login response:', res.data);
      
      if(res.data.token){
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('user', JSON.stringify(res.data.user));
        console.log('Token and user stored in localStorage');
        console.log('Stored token:', localStorage.getItem('token'));
        console.log('Stored user:', localStorage.getItem('user'));
        alert('Login successful!');
        // Small delay to ensure localStorage is updated, then navigate
        setTimeout(() => {
          navigate('/dashboard');
        }, 100);
      }
    }catch(err){ 
      console.error('Login error:', err);
      const message = err.response?.data?.message || 'Login failed';
      alert(message);
    }
  };

  return (
    <div style={{ maxWidth: '400px', margin: '50px auto', padding: '20px' }}>
      <h2>Login</h2>
      <form onSubmit={submit}>
        <div style={{ marginBottom: '15px' }}>
          <input 
            placeholder="Email" 
            type="email"
            value={email} 
            onChange={e=>setEmail(e.target.value)}
            required
            style={{
              width: '100%',
              padding: '10px',
              border: '1px solid #ddd',
              borderRadius: '4px'
            }}
          />
        </div>
        <div style={{ marginBottom: '20px' }}>
          <input 
            placeholder="Password" 
            type="password" 
            value={password} 
            onChange={e=>setPassword(e.target.value)}
            required
            style={{
              width: '100%',
              padding: '10px',
              border: '1px solid #ddd',
              borderRadius: '4px'
            }}
          />
        </div>
        <button 
          type="submit"
          style={{
            width: '100%',
            padding: '10px',
            backgroundColor: '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          Login
        </button>
      </form>
      <p style={{ textAlign: 'center', marginTop: '20px' }}>
        Don't have an account? <Link to="/register">Register here</Link>
      </p>
      <p style={{ color: '#666', fontSize: '14px', textAlign: 'center' }}>
        Admin credentials: admin@hostel.com / admin123
      </p>
    </div>
  );
}
