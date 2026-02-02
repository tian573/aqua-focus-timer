import React, {useEffect} from 'react';
import {GoogleSignin} from '@react-native-google-signin/google-signin';
import {ThemeProvider} from './src/context/ThemeContext';
import AppNavigator from './src/navigation/AppNavigator';

function App() {
  useEffect(() => {
    GoogleSignin.configure({
      webClientId: '168222188151-6s16v5rh9t24gpm9htv5ghkibapnd48i.apps.googleusercontent.com', 
    });
  }, []);

  return (
    <ThemeProvider>
      <AppNavigator />
    </ThemeProvider>
  );
}

export default App;