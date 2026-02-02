// src/screens/SignUpScreen.js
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

const SignUpScreen = ({navigation}) => {
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({
    email: '',
    password: '',
    confirmPassword: '',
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

  const onEmailSignUp = async () => {
    try {
      // Clear previous errors
      setErrors({email: '', password: '', confirmPassword: '', general: ''});

      // Validation
      let hasError = false;
      const newErrors = {email: '', password: '', confirmPassword: '', general: ''};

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
      } else if (password.length < 6) {
        newErrors.password = 'Password must be at least 6 characters';
        hasError = true;
      }

      if (!confirmPassword.trim()) {
        newErrors.confirmPassword = 'Please confirm your password';
        hasError = true;
      } else if (password !== confirmPassword) {
        newErrors.confirmPassword = 'Passwords do not match';
        hasError = true;
      }

      if (hasError) {
        setErrors(newErrors);
        return;
      }

      setLoading(true);

      // Create user with email and password
      await auth().createUserWithEmailAndPassword(email, password);
      
      // Navigation will happen automatically via AppNavigator auth state listener

    } catch (error) {
      console.error('Email Sign-Up Error:', error.message);
      
      let errorMessage = 'Failed to sign up. Please try again.';
      
      if (error.code === 'auth/email-already-in-use') {
        setErrors({
          ...errors, 
          general: 'email-already-in-use'
        });
        return;
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = 'Invalid email address.';
      } else if (error.code === 'auth/weak-password') {
        errorMessage = 'Password is too weak. Please use a stronger password.';
      } else if (error.code === 'auth/network-request-failed') {
        errorMessage = 'Network error. Please check your connection.';
      }
      
      setErrors({...errors, general: errorMessage});
    } finally {
      setLoading(false);
    }
  };

  const onGoogleSignUp = async () => {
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
      await auth().signInWithCredential(googleCredential);
      
      // Navigation will happen automatically via AppNavigator auth state listener

    } catch (error) {
      console.error('Google Sign-Up Error:', error.message);
      
      // Provide specific error messages
      let errorMessage = 'Failed to sign up with Google. Please try again.';
      
      if (error.code === 'CANCELED') {
        errorMessage = 'Sign-up was cancelled.';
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
              <Text style={styles.title}>START YOUR JOURNEY</Text>
              <Text style={styles.subtitle}>Begin your focus adventure</Text>

              {/* Sign Up Card */}
              <View style={styles.card}>
                <View style={styles.waveDecoration}>
                  <View style={styles.waveTop} />
                  <View style={[styles.waveTop, styles.waveTop2]} />
                </View>

                {/* Simple Fishing Rod Icon */}
                <View style={styles.fishingRodContainer}>
                  {/* Handle */}
                  <View style={styles.simpleHandle} />
                  
                  {/* Reel */}
                  <View style={styles.simpleReel}>
                    <View style={styles.reelCircle} />
                  </View>
                  
                  {/* Rod shaft */}
                  <View style={styles.simpleRodShaft} />
                  
                  {/* Fishing Line */}
                  <View style={styles.simpleLine} />
                  
                  {/* Hook */}
                  <View style={styles.simpleHook} />
                </View>

                <Text style={styles.cardTitle}>Create Account</Text>
                <Text style={styles.cardSubtitle}>Cast your first line into productivity</Text>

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

                {/* Confirm Password Input */}
                <View style={styles.inputContainer}>
                  <View style={styles.inputIcon}>
                    <View style={styles.lockIcon} />
                  </View>
                  <TextInput
                    style={styles.input}
                    placeholder="Confirm Password"
                    placeholderTextColor="#8BA5B8"
                    value={confirmPassword}
                    onChangeText={(text) => {
                      setConfirmPassword(text);
                      if (errors.confirmPassword) setErrors({...errors, confirmPassword: ''});
                    }}
                    secureTextEntry={!showConfirmPassword}
                    autoCapitalize="none"
                  />
                  <TouchableOpacity
                    style={styles.eyeIcon}
                    onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
                    <View style={styles.eye}>
                      {!showConfirmPassword && <View style={styles.eyeSlash} />}
                    </View>
                  </TouchableOpacity>
                </View>
                {errors.confirmPassword ? (
                  <View style={styles.errorContainer}>
                    <View style={styles.errorIcon}>
                      <Text style={styles.errorIconText}>!</Text>
                    </View>
                    <Text style={styles.errorText}>{errors.confirmPassword}</Text>
                  </View>
                ) : null}

                {/* General Error Message */}
                {errors.general ? (
                  errors.general === 'email-already-in-use' ? (
                    <View style={[styles.errorContainer, styles.specialErrorContainer]}>
                      <View style={styles.warningIcon}>
                        <Text style={styles.warningIconText}>!</Text>
                      </View>
                      <View style={styles.errorTextContainer}>
                        <Text style={styles.specialErrorText}>
                          This email is already registered.
                        </Text>
                        <TouchableOpacity 
                          onPress={() => navigation.navigate('SignIn')}
                          style={styles.errorLinkContainer}>
                          <Text style={styles.errorLinkText}>
                            Go to Sign In →
                          </Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  ) : (
                    <View style={[styles.errorContainer, styles.generalErrorContainer]}>
                      <View style={styles.errorIcon}>
                        <Text style={styles.errorIconText}>!</Text>
                      </View>
                      <Text style={styles.errorText}>{errors.general}</Text>
                    </View>
                  )
                ) : null}

                {/* Sign Up Button */}
                <TouchableOpacity
                  style={styles.signUpButton}
                  onPress={onEmailSignUp}
                  disabled={loading}
                  activeOpacity={0.8}>
                  <View style={styles.buttonContent}>
                    {loading ? (
                      <ActivityIndicator color="#fff" size="small" />
                    ) : (
                      <Text style={styles.signUpButtonText}>Sign Up</Text>
                    )}
                  </View>
                </TouchableOpacity>

                <View style={styles.divider}>
                  <View style={styles.dividerLine} />
                  <Text style={styles.dividerText}>or</Text>
                  <View style={styles.dividerLine} />
                </View>

                {/* Google Sign Up Button */}
                <TouchableOpacity
                  style={styles.googleButton}
                  onPress={onGoogleSignUp}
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
                        <Text style={styles.googleButtonText}>Sign up with Google</Text>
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
                <Text style={styles.hintText}>Already have an account?</Text>
                <TouchableOpacity onPress={() => navigation.navigate('SignIn')}>
                  <Text style={styles.hintLink}>Sign In</Text>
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
  
  // ===== SIMPLE FISHING ROD DESIGN =====
  fishingRodContainer: {
    width: 100,
    height: 100,
    alignSelf: 'center',
    marginBottom: 20,
    position: 'relative',
    transform: [{rotate: '-30deg'}],
  },
  
  // Simple Handle
  simpleHandle: {
    position: 'absolute',
    left: 5,
    top: 45,
    width: 12,
    height: 25,
    backgroundColor: '#8B4513',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#5D2E0F',
  },
  
  // Simple Reel
  simpleReel: {
    position: 'absolute',
    left: 18,
    top: 48,
    width: 18,
    height: 18,
    backgroundColor: '#2C3E50',
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#1A252F',
  },
  reelCircle: {
    width: 12,
    height: 12,
    backgroundColor: '#34495E',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#1A252F',
  },
  
  // Simple Rod Shaft
  simpleRodShaft: {
    position: 'absolute',
    left: 35,
    top: 25,
    width: 6,
    height: 75,
    backgroundColor: '#1E5A8E',
    borderRadius: 3,
    borderLeftWidth: 1,
    borderLeftColor: '#3A8FC9',
    borderRightWidth: 1,
    borderRightColor: '#0D3A5F',
    shadowColor: '#00D4FF',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.5,
    shadowRadius: 4,
  },
  
  // Simple Fishing Line
  simpleLine: {
    position: 'absolute',
    left: 37,
    top: 25,
    width: 1.5,
    height: 50,
    backgroundColor: '#E8E8E8',
    opacity: 0.9,
  },
  
  // Simple Hook
  simpleHook: {
    position: 'absolute',
    left: 32,
    top: 75,
    width: 12,
    height: 12,
    borderWidth: 2,
    borderColor: '#C0C0C0',
    borderRadius: 6,
    borderTopColor: 'transparent',
    borderLeftColor: 'transparent',
    transform: [{rotate: '45deg'}],
    backgroundColor: 'transparent',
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
  specialErrorContainer: {
    backgroundColor: 'rgba(255, 159, 10, 0.15)',
    padding: 15,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'rgba(255, 159, 10, 0.5)',
    shadowColor: '#FF9F0A',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 8,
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
  warningIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FF9F0A',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  warningIconText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '900',
  },
  errorText: {
    color: '#FF6B6B',
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
    letterSpacing: 0.3,
  },
  errorTextContainer: {
    flex: 1,
  },
  specialErrorText: {
    color: '#FFB340',
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 8,
    letterSpacing: 0.3,
  },
  errorLinkContainer: {
    alignSelf: 'flex-start',
  },
  errorLinkText: {
    color: '#00D4FF',
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 0.5,
    textDecorationLine: 'underline',
  },

  // Sign Up Button
  signUpButton: {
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
  signUpButtonText: {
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

export default SignUpScreen;