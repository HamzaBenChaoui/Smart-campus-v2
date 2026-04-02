import React, { useState } from 'react';
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, Alert, ScrollView } from 'react-native';
import LottieView from 'lottie-react-native';
import Input from '../components/Input';
import Button from '../components/Button';
import colors from '../constants/colors';
import { login } from '../api/auth';

const LoginScreen = ({ navigation }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const validate = () => {
    let isValid = true;
    let newErrors = {};
    if (!username) { newErrors.username = 'Le nom d\'utilisateur est requis.'; isValid = false; }
    if (!password) { newErrors.password = 'Le mot de passe est requis.'; isValid = false; }
    else if (password.length < 6) { newErrors.password = 'Minimum 6 caractères.'; isValid = false; }
    setErrors(newErrors);
    return isValid;
  };

  const handleLogin = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      await login(username, password);
      setShowSuccess(true);
      setTimeout(() => {
        setShowSuccess(false);
        navigation.replace('MainTabs');
      }, 1200);
    } catch (e) {
      const msg = e.response?.data?.error || 'Identifiants incorrects. Réessayez.';
      Alert.alert('Erreur de connexion', msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        {showSuccess ? (
          <View style={styles.successContainer}>
            <LottieView source={require('../../assets/animations/success.json')} autoPlay loop={false} style={{ width: 120, height: 120 }} />
            <Text style={styles.successText}>Connexion réussie !</Text>
          </View>
        ) : (
          <>
            <View style={styles.header}>
              <Text style={styles.title}>Bienvenue</Text>
              <Text style={styles.subtitle}>Connectez-vous à Smart Campus</Text>
            </View>
            <Input
              label="Nom d'utilisateur"
              placeholder="ibizzikhalid19"
              value={username}
              onChangeText={setUsername}
              error={errors.username}
              autoCapitalize="none"
            />
            <Input
              label="Mot de passe"
              placeholder="••••••••"
              value={password}
              onChangeText={setPassword}
              error={errors.password}
              secureTextEntry
            />
            <Button title={loading ? 'Connexion…' : 'Se connecter'} onPress={handleLogin} loading={loading} style={styles.btn} />
            <Button
              title="Pas encore inscrit ? S'inscrire"
              onPress={() => navigation.navigate('Register')}
              variant="outline"
              style={styles.btnOutline}
            />
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scrollContent: { flexGrow: 1, padding: 24, justifyContent: 'center' },
  header: { marginBottom: 32 },
  title: { fontSize: 30, fontWeight: '700', color: colors.text, marginBottom: 6 },
  subtitle: { fontSize: 15, color: colors.textMuted },
  btn: { marginTop: 16 },
  btnOutline: { marginTop: 12 },
  successContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  successText: { fontSize: 18, fontWeight: '600', color: colors.success, marginTop: 12 },
});

export default LoginScreen;
