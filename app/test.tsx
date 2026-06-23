import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView } from 'react-native';
import { API_BASE_URL, requestApi } from '../services/apiClient';

export default function TestScreen() {
  const [logs, setLogs] = useState<string[]>([]);

  const addLog = (msg: string) => {
    setLogs((prev) => [...prev, `${new Date().toLocaleTimeString()} - ${msg}`]);
  };

  useEffect(() => {
    const runTest = async () => {
      addLog(`Testing API connection to: ${API_BASE_URL}`);
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => {
          addLog('🚨 AbortController triggered after 5s');
          controller.abort();
        }, 5000);

        addLog('Sending fetch request (with 5s timeout)...');
        const res = await fetch(`${API_BASE_URL}/api/v1/restaurants?page=0&size=10`, {
          signal: controller.signal,
        });
        clearTimeout(timeoutId);

        addLog(`Fetch completed. Status: ${res.status}`);
        const data = await res.json();
        addLog(`Response JSON keys: ${Object.keys(data).join(', ')}`);
      } catch (err: any) {
        addLog(`Error caught: ${err.name} - ${err.message}`);
      }

      addLog('--- Testing requestApi helper ---');
      try {
        addLog('Calling requestApi...');
        const result = await requestApi('/api/v1/restaurants?page=0&size=10');
        addLog(`requestApi returned success: ${result.success}, status: ${result.statusCode}, error: ${result.error}`);
      } catch (err: any) {
        addLog(`requestApi threw error: ${err.message}`);
      }
    };

    runTest();
  }, []);

  return (
    <ScrollView style={{ flex: 1, padding: 20, backgroundColor: '#fff' }}>
      <Text style={{ fontSize: 20, fontWeight: 'bold', marginBottom: 20 }}>Connection Test</Text>
      {logs.map((log, i) => (
        <Text key={i} style={{ marginBottom: 10, fontFamily: 'monospace' }}>
          {log}
        </Text>
      ))}
    </ScrollView>
  );
}
