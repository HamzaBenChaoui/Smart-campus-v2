import React, { useState } from 'react';
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, Alert, TouchableOpacity } from 'react-native';
import LottieView from 'lottie-react-native';
import Input from '../components/Input';
import Button from '../components/Button';
import colors from '../constants/colors';
import { register, login } from '../api/auth';

const FILIERES = ['IL', 'SDBDIA', 'MGSI', 'SITCN'];
const SEMESTRES = ['S1', 'S2', 'S7', 'S8', 'S9', 'S10'];

const RegisterScreen = ({ navigation }) => {
  const [formData, setFormData] = useState({
    username: '', firstName: '', lastName: '', email: '',
    password: '', confirmPassword: '', filiere: 'IL', semestre: 'S1',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const update = (key, value) => setFormData({ ...formData, [key]: value });

  const validate = () => {
    let ok = true; let e = {};
    if (!formData.username) { e.username = 'Requis'; ok = false; }
    if (!formData.firstName) { e.firstName = 'Requis'; ok = false; }
    if (!formData.lastName) { e.lastName = 'Requis'; ok = false; }
    if (!formData.email || !/\S+@\S+\.\S+/.test(formData.email)) { e.email = 'Email invalide'; ok = false; }
    if (!formData.password || formData.password.length < 6) { e.password = 'Minimum 6 caractères'; ok = false; }
    if (formData.password !== formData.confirmPassword) { e.confirmPassword = 'Ne correspond pas'; ok = false; }
    setErrors(e); return ok;
  };

  const handleRegister = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      await register({
        username: formData.username, email: formData.email,
        password: formData.password, firstName: formData.firstName,
        lastName: formData.lastName, filiere: formData.filiere,
        semestre: formData.semestre,
      });
      // Auto-login after register
      await login(formData.username, formData.password);
      setShowSuccess(true);
      setTimeout(() => { setShowSuccess(false); navigation.replace('MainTabs'); }, 1200);
    } catch (err) {
      const msg = err.response?.data?.error || JSON.stringify(err.response?.data) || 'Erreur lors de l\'inscription.';
      Alert.alert('Erreur', msg);
    } finally {
      setLoading(false);
    }
  };

  if (showSuccess) return (
    <View style={styles.successContainer}>
      <LottieView source={require('../../assets/animations/success.json')} autoPlay loop={false} style={{ width: 120, height: 120 }} />
      <Text style={styles.successText}>Compte créé !</Text>
    </View>
  );

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Créer un compte</Text>
        <Input label="Nom d'utilisateur" placeholder="ibizzikhalid19" value={formData.username} onChangeText={v => update('username', v)} error={errors.username} autoCapitalize="none" />
        <View style={styles.row}>
          <View style={{ flex: 1 }}><Input label="Prénom" placeholder="Khalid" value={formData.firstName} onChangeText={v => update('firstName', v)} error={errors.firstName} /></View>
          <View style={{ width: 12 }} />
          <View style={{ flex: 1 }}><Input label="Nom" placeholder="IBIZZI" value={formData.lastName} onChangeText={v => update('lastName', v)} error={errors.lastName} /></View>
        </View>
        <Input label="Email" placeholder="exemple@ensiasd.ma" value={formData.email} onChangeText={v => update('email', v)} error={errors.email} keyboardType="email-address" autoCapitalize="none" />
        <Input label="Mot de passe" placeholder="••••••••" value={formData.password} onChangeText={v => update('password', v)} error={errors.password} secureTextEntry />
        <Input label="Confirmer le mot de passe" placeholder="••••••••" value={formData.confirmPassword} onChangeText={v => update('confirmPassword', v)} error={errors.confirmPassword} secureTextEntry />

        <Text style={styles.label}>Filière</Text>
        <View style={styles.chipRow}>
          {FILIERES.map(f => (
            <TouchableOpacity key={f} style={[styles.chip, formData.filiere === f && styles.chipActive]} onPress={() => update('filiere', f)}>
              <Text style={[styles.chipText, formData.filiere === f && styles.chipTextActive]}>{f}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Semestre</Text>
        <View style={styles.chipRow}>
          {SEMESTRES.map(s => (
            <TouchableOpacity key={s} style={[styles.chip, formData.semestre === s && styles.chipActive]} onPress={() => update('semestre', s)}>
              <Text style={[styles.chipText, formData.semestre === s && styles.chipTextActive]}>{s}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Button title={loading ? 'Inscription…' : 'S\'inscrire'} onPress={handleRegister} loading={loading} style={{ marginTop: 20 }} />
        <Button title="Déjà inscrit ? Se connecter" onPress={() => navigation.goBack()} variant="outline" style={{ marginTop: 10 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scrollContent: { flexGrow: 1, padding: 24, paddingTop: 48 },
  title: { fontSize: 26, fontWeight: '700', color: colors.text, marginBottom: 20 },
  row: { flexDirection: 'row' },
  label: { fontSize: 12, fontWeight: '600', color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8, marginTop: 8 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 13, color: colors.textMuted, fontWeight: '500' },
  chipTextActive: { color: '#fff' },
  successContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background },
  successText: { fontSize: 18, fontWeight: '600', color: colors.success, marginTop: 12 },
});

export default RegisterScreen;
