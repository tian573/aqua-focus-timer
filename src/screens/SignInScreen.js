// src/screens/SignInScreen.js
import React, {useState, useEffect, useRef} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
  Alert,
  Animated,
  Dimensions,
  ImageBackground,
  Image,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import auth from '@react-native-firebase/auth';
import {GoogleSignin} from '@react-native-google-signin/google-signin';

const {width, height} = Dimensions.get('window');

const SignInScreen = ({navigation}) => {
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({
    email: '',
    password: '',
    general: '',
  });
  
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const onEmailSignIn = async () => {
    try {
      // Clear previous errors
      setErrors({email: '', password: '', general: ''});

      // Validation
      let hasError = false;
      const newErrors = {email: '', password: '', general: ''};

      if (!email.trim()) {
        newErrors.email = 'Email is required';
        hasError = true;
      } else if (!validateEmail(email)) {
        newErrors.email = 'Please enter a valid email address';
        hasError = true;
      }

      if (!password.trim()) {
        newErrors.password = 'Password is required';
        hasError = true;
      }

      if (hasError) {
        setErrors(newErrors);
        return;
      }

      setLoading(true);

      // Sign in with email and password
      await auth().signInWithEmailAndPassword(email, password);
      
      // Navigation will happen automatically via AppNavigator auth state listener

    } catch (error) {
      console.error('Email Sign-In Error:', error.message);
      
      let errorMessage = 'Failed to sign in. Please try again.';
      
      if (error.code === 'auth/user-not-found') {
        errorMessage = 'No account found with this email. Please sign up first.';
      } else if (error.code === 'auth/wrong-password') {
        errorMessage = 'Incorrect password. Please try again.';
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = 'Invalid email address.';
      } else if (error.code === 'auth/user-disabled') {
        errorMessage = 'This account has been disabled.';
      } else if (error.code === 'auth/network-request-failed') {
        errorMessage = 'Network error. Please check your connection.';
      } else if (error.code === 'auth/too-many-requests') {
        errorMessage = 'Too many failed attempts. Please try again later.';
      }
      
      setErrors({...errors, general: errorMessage});
    } finally {
      setLoading(false);
    }
  };

  const onGoogleSignIn = async () => {
    try {
      setLoading(true);

      // Check if Google Play Services is available
      await GoogleSignin.hasPlayServices({showPlayServicesUpdateDialog: true});
      
      // Sign in with Google
      const response = await GoogleSignin.signIn();
      
      // Validate response structure
      if (!response || !response.data) {
        throw new Error('Invalid sign-in response');
      }

      const {idToken} = response.data;
      
      if (!idToken) {
        throw new Error('No ID token received from Google');
      }

      // Create Firebase credential
      const googleCredential = auth.GoogleAuthProvider.credential(idToken);
      
      // Sign in to Firebase
      const userCredential = await auth().signInWithCredential(googleCredential);
      
      // Check if this is a new user
      if (userCredential.additionalUserInfo?.isNewUser) {
        // Delete the newly created user
        await userCredential.user.delete();
        
        // Sign out from Google
        await GoogleSignin.signOut();
        
        Alert.alert(
          'Account Not Found',
          'This account is not registered yet. Please sign up first.',
          [{text: 'OK'}]
        );
        return;
      }
      
      // Navigation will happen automatically via AppNavigator auth state listener

    } catch (error) {
      console.error('Google Sign-In Error:', error.message);
      
      // Provide specific error messages
      let errorMessage = 'Failed to sign in with Google. Please try again.';
      
      if (error.code === 'CANCELED') {
        errorMessage = 'Sign-in was cancelled.';
      } else if (error.message.includes('NETWORK_ERROR')) {
        errorMessage = 'Network error. Please check your connection.';
      } else if (error.message.includes('No ID token')) {
        errorMessage = 'Could not retrieve authentication token.';
      }
      
      Alert.alert('Error', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ImageBackground
        source={require('../../assets/image/landingpage.png')}
        style={styles.backgroundImage}
        resizeMode="cover">
        {/* Subtle overlay for depth */}
        <View style={styles.overlay} />

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardView}>
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled">
            <Animated.View
              style={[
                styles.content,
                {
                  opacity: fadeAnim,
                  transform: [{translateY: slideAnim}],
                },
              ]}>
              {/* Title */}
              <Text style={styles.title}>WELCOME BACK</Text>
              <Text style={styles.subtitle}>Continue your focus journey</Text>

              {/* Sign In Card */}
              <View style={styles.card}>
                <View style={styles.waveDecoration}>
                  <View style={styles.waveTop} />
                  <View style={[styles.waveTop, styles.waveTop2]} />
                </View>

                {/* Lightbulb Icon */}
                <View style={styles.lightbulbContainer}>
                  {/* Glow */}
                  <View style={styles.lightbulbGlow} />
                  
                  {/* Bulb */}
                  <View style={styles.lightbulbBulb} />
                  
                  {/* Base */}
                  <View style={styles.lightbulbBase} />
                </View>

                <Text style={styles.cardTitle}>Sign In</Text>
                <Text style={styles.cardSubtitle}>Dive back into your aquarium</Text>

                {/* Email Input */}
                <View style={styles.inputContainer}>
                  <View style={styles.inputIcon}>
                    <View style={styles.emailIcon} />
                  </View>
                  <TextInput
                    style={styles.input}
                    placeholder="Email"
                    placeholderTextColor="#8BA5B8"
                    value={email}
                    onChangeText={(text) => {
                      setEmail(text);
                      if (errors.email) setErrors({...errors, email: ''});
                    }}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                </View>
                {errors.email ? (
                  <View style={styles.errorContainer}>
                    <View style={styles.errorIcon}>
                      <Text style={styles.errorIconText}>!</Text>
                    </View>
                    <Text style={styles.errorText}>{errors.email}</Text>
                  </View>
                ) : null}

                {/* Password Input */}
                <View style={styles.inputContainer}>
                  <View style={styles.inputIcon}>
                    <View style={styles.lockIcon} />
                  </View>
                  <TextInput
                    style={styles.input}
                    placeholder="Password"
                    placeholderTextColor="#8BA5B8"
                    value={password}
                    onChangeText={(text) => {
                      setPassword(text);
                      if (errors.password) setErrors({...errors, password: ''});
                    }}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                  />
                  <TouchableOpacity
                    style={styles.eyeIcon}
                    onPress={() => setShowPassword(!showPassword)}>
                    <View style={styles.eye}>
                      {!showPassword && <View style={styles.eyeSlash} />}
                    </View>
                  </TouchableOpacity>
                </View>
                {errors.password ? (
                  <View style={styles.errorContainer}>
                    <View style={styles.errorIcon}>
                      <Text style={styles.errorIconText}>!</Text>
                    </View>
                    <Text style={styles.errorText}>{errors.password}</Text>
                  </View>
                ) : null}

                {/* General Error Message */}
                {errors.general ? (
                  <View style={[styles.errorContainer, styles.generalErrorContainer]}>
                    <View style={styles.errorIcon}>
                      <Text style={styles.errorIconText}>!</Text>
                    </View>
                    <Text style={styles.errorText}>{errors.general}</Text>
                  </View>
                ) : null}

                {/* Sign In Button */}
                <TouchableOpacity
                  style={styles.signInButton}
                  onPress={onEmailSignIn}
                  disabled={loading}
                  activeOpacity={0.8}>
                  <View style={styles.buttonContent}>
                    {loading ? (
                      <ActivityIndicator color="#fff" size="small" />
                    ) : (
                      <Text style={styles.signInButtonText}>Sign In</Text>
                    )}
                  </View>
                </TouchableOpacity>

                <View style={styles.divider}>
                  <View style={styles.dividerLine} />
                  <Text style={styles.dividerText}>or</Text>
                  <View style={styles.dividerLine} />
                </View>

                {/* Google Sign In Button */}
                <TouchableOpacity
                  style={styles.googleButton}
                  onPress={onGoogleSignIn}
                  disabled={loading}
                  activeOpacity={0.8}>
                  <View style={styles.buttonContent}>
                    {loading ? (
                      <ActivityIndicator color="#fff" size="small" />
                    ) : (
                      <>
                        <Image
                          source={{uri: 'https://www.google.com/favicon.ico'}}
                          style={styles.googleIcon}
                        />
                        <Text style={styles.googleButtonText}>Sign in with Google</Text>
                      </>
                    )}
                  </View>
                </TouchableOpacity>

                <View style={styles.divider}>
                  <View style={styles.dividerLine} />
                </View>

                <TouchableOpacity
                  style={styles.backButton}
                  onPress={() => navigation.navigate('Landing')}
                  activeOpacity={0.8}>
                  <View style={styles.backIcon}>
                    <View style={styles.arrowLeft} />
                  </View>
                  <Text style={styles.backButtonText}>Back to Home</Text>
                </TouchableOpacity>
              </View>

              {/* Bottom hint */}
              <View style={styles.bottomHint}>
                <Text style={styles.hintText}>Don't have an account?</Text>
                <TouchableOpacity onPress={() => navigation.navigate('SignUp')}>
                  <Text style={styles.hintLink}>Sign Up</Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          </ScrollView>
        </KeyboardAvoidingView>
      </ImageBackground>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D2841',
  },
  backgroundImage: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    paddingVertical: 40,
  },
  title: {
    fontSize: 38,
    fontWeight: '900',
    color: '#FFFFFF',
    marginBottom: 8,
    letterSpacing: 5,
    textShadowColor: '#00D4FF',
    textShadowOffset: {width: 0, height: 0},
    textShadowRadius: 20,
    fontFamily: 'sans-serif-condensed',
    fontVariant: ['small-caps'],
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 17,
    color: '#E0F7FF',
    marginBottom: 30,
    fontStyle: 'italic',
    letterSpacing: 2,
    textShadowColor: 'rgba(0, 0, 0, 0.9)',
    textShadowOffset: {width: 2, height: 2},
    textShadowRadius: 8,
    fontFamily: 'serif',
  },
  card: {
    width: '100%',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    borderRadius: 20,
    padding: 30,
    borderWidth: 2,
    borderColor: 'rgba(0, 212, 255, 0.4)',
    shadowColor: '#00D4FF',
    shadowOffset: {width: 0, height: 8},
    shadowOpacity: 0.3,
    shadowRadius: 15,
    position: 'relative',
    overflow: 'hidden',
  },
  waveDecoration: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 6,
  },
  waveTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: '#00D4FF',
    opacity: 0.8,
  },
  waveTop2: {
    top: 3,
    opacity: 0.5,
  },
  
  // ===== LIGHTBULB ICON DESIGN =====
  lightbulbContainer: {
    width: 60,
    height: 70,
    alignSelf: 'center',
    marginBottom: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  // Glow effect
  lightbulbGlow: {
    position: 'absolute',
    top: 8,
    width: 45,
    height: 45,
    backgroundColor: 'rgba(255, 215, 0, 0.3)',
    borderRadius: 22.5,
  },
  
  // Main bulb
  lightbulbBulb: {
    width: 35,
    height: 40,
    backgroundColor: '#FFD700',
    borderTopLeftRadius: 17.5,
    borderTopRightRadius: 17.5,
    borderBottomLeftRadius: 3,
    borderBottomRightRadius: 3,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.6)',
    shadowColor: '#FFD700',
    shadowOffset: {width: 0, height: 0},
    shadowOpacity: 0.8,
    shadowRadius: 12,
    marginTop: 10,
  },
  
  // Base
  lightbulbBase: {
    width: 24,
    height: 12,
    backgroundColor: '#A0A0A0',
    borderRadius: 2,
    marginTop: 2,
  },

  // Card content styles
  cardTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 8,
    letterSpacing: 2,
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: {width: 1, height: 1},
    textShadowRadius: 4,
  },
  cardSubtitle: {
    fontSize: 15,
    color: '#B0E0E6',
    marginBottom: 25,
    textAlign: 'center',
    letterSpacing: 1,
    fontStyle: 'italic',
  },

  // Input styles
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'rgba(0, 212, 255, 0.3)',
    marginBottom: 8,
    paddingHorizontal: 15,
  },
  inputIcon: {
    width: 24,
    height: 24,
    marginRight: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emailIcon: {
    width: 18,
    height: 14,
    borderWidth: 2,
    borderColor: '#00D4FF',
    borderRadius: 3,
  },
  lockIcon: {
    width: 16,
    height: 18,
    borderWidth: 2,
    borderColor: '#00D4FF',
    borderRadius: 4,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
  },
  input: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 16,
    paddingVertical: 16,
    fontWeight: '500',
  },
  eyeIcon: {
    padding: 5,
  },
  eye: {
    width: 24,
    height: 18,
    borderWidth: 2,
    borderColor: '#00D4FF',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eyeSlash: {
    width: 2,
    height: 20,
    backgroundColor: '#00D4FF',
    transform: [{rotate: '45deg'}],
  },

  // Error Message Styles
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
    paddingHorizontal: 5,
  },
  generalErrorContainer: {
    backgroundColor: 'rgba(255, 59, 48, 0.15)',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 59, 48, 0.4)',
  },
  errorIcon: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#FF3B30',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  errorIconText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900',
  },
  errorText: {
    color: '#FF6B6B',
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
    letterSpacing: 0.3,
  },

  // Sign In Button
  signInButton: {
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#FFD700',
    shadowOffset: {width: 0, height: 6},
    shadowOpacity: 0.6,
    shadowRadius: 12,
    elevation: 8,
    marginBottom: 20,
    marginTop: 10,
  },
  signInButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 1,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: {width: 1, height: 1},
    textShadowRadius: 3,
  },

  // Google Button
  googleButton: {
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#00D4FF',
    shadowOffset: {width: 0, height: 6},
    shadowOpacity: 0.6,
    shadowRadius: 12,
    elevation: 8,
    marginBottom: 20,
  },
  buttonContent: {
    backgroundColor: '#00A8CC',
    padding: 18,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
  },
  googleIcon: {
    width: 20,
    height: 20,
    marginRight: 8,
  },
  googleButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 1,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: {width: 1, height: 1},
    textShadowRadius: 3,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 20,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  },
  dividerText: {
    color: '#B0E0E6',
    fontSize: 14,
    marginHorizontal: 15,
    fontWeight: '600',
    letterSpacing: 1,
  },
  backButton: {
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
    borderWidth: 2,
    borderColor: 'rgba(0, 212, 255, 0.6)',
  },
  backIcon: {
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrowLeft: {
    width: 0,
    height: 0,
    backgroundColor: 'transparent',
    borderStyle: 'solid',
    borderRightWidth: 10,
    borderTopWidth: 6,
    borderBottomWidth: 6,
    borderRightColor: '#00D4FF',
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
  },
  backButtonText: {
    color: '#00D4FF',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 1,
  },
  bottomHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 25,
  },
  hintText: {
    color: '#B0E0E6',
    fontSize: 15,
    letterSpacing: 0.5,
  },
  hintLink: {
    color: '#00D4FF',
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.5,
    textDecorationLine: 'underline',
  },
});

export default SignInScreen;