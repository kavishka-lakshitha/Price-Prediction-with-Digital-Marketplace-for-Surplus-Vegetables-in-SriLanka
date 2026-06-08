// ConfigContext.js
// Context for managing backend URL configuration

import React, { createContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const ConfigContext = createContext();

export const ConfigProvider = ({ children }) => {
  const [baseUrl, setBaseUrlState] = useState("http://192.168.43.143:5000");
  const [loading, setLoading] = useState(true);

  // Load saved URL from storage on app start
  useEffect(() => {
    loadUrl();
  }, []);

  const loadUrl = async () => {
    try {
      const savedUrl = await AsyncStorage.getItem('BASE_URL');
      if (savedUrl) {
        setBaseUrlState(savedUrl);
      }
    } catch (err) {
      console.error('Error loading URL:', err);
    } finally {
      setLoading(false);
    }
  };

  const setBaseUrl = async (url) => {
    try {
      // Validate URL format
      if (!url.startsWith('http://') && !url.startsWith('https://')) {
        url = 'http://' + url;
      }
      await AsyncStorage.setItem('BASE_URL', url);
      setBaseUrlState(url);
      return true;
    } catch (err) {
      console.error('Error saving URL:', err);
      return false;
    }
  };

  return (
    <ConfigContext.Provider value={{ baseUrl, setBaseUrl, loading }}>
      {children}
    </ConfigContext.Provider>
  );
};
