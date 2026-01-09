import { ThemedButton } from '@/components/ThemedButton';
import { ThemedText } from '@/components/ThemedText';
import { useThemeColor } from '@/hooks/useThemeColor';
import { Typography } from '@/constants/Typography';
import { PredioBorderRadius, PredioSpacing } from '@/constants/Colors';
import { CreditCapacityData, useCreditsStore } from '@/store/creditsStore';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Modal,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width: screenWidth } = Dimensions.get('window');

const LOAN_TERM_OPTIONS = Array.from({ length: 30 }, (_, i) => i + 1);

export default function CreditosScreen() {
  const router = useRouter();
  const {
    creditData,
    loanOffer,
    isCalculating,
    hasCalculated,
    setCreditData,
    calculateLoanOffer,
    updateTargetPayment,
    updateDownPayment,
    clearCalculation,
  } = useCreditsStore();

  // Form state
  const [monthlyIncome, setMonthlyIncome] = useState('');
  const [otherDebts, setOtherDebts] = useState('');
  const [propertyValue, setPropertyValue] = useState('');
  const [requestedAmount, setRequestedAmount] = useState('');
  const [loanTermYears, setLoanTermYears] = useState<number>(15);
  const [targetPayment, setTargetPayment] = useState('');
  const [downPayment, setDownPayment] = useState('');
  const [currency, setCurrency] = useState<'BOB' | 'USD'>('USD');

  // Modal states
  const [showLoanTermModal, setShowLoanTermModal] = useState(false);
  const [currentStep, setCurrentStep] = useState<'input' | 'results'>(
    hasCalculated ? 'results' : 'input'
  );

  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const borderColor = useThemeColor({}, 'border');
  const primaryColor = useThemeColor({}, 'tint');
  const cardColor = useThemeColor({}, 'card');
  const mutedColor = useThemeColor({}, 'textSecondary');
  const successColor = useThemeColor({}, 'success');

  // Initialize form with existing data
  React.useEffect(() => {
    if (creditData) {
      // Data is stored in USD, convert to display currency
      const exchangeRate = 6.96;
      const incomeDisplay = currency === 'BOB' ? creditData.monthlyIncome * exchangeRate : creditData.monthlyIncome;
      const debtsDisplay = currency === 'BOB' ? creditData.otherDebts * exchangeRate : creditData.otherDebts;
      const propValueDisplay = currency === 'BOB' ? creditData.propertyValue * exchangeRate : creditData.propertyValue;
      const reqAmountDisplay = currency === 'BOB' ? creditData.requestedAmount * exchangeRate : creditData.requestedAmount;
      
      setMonthlyIncome(Math.round(incomeDisplay).toString());
      setOtherDebts(Math.round(debtsDisplay).toString());
      setPropertyValue(Math.round(propValueDisplay).toString());
      setRequestedAmount(Math.round(reqAmountDisplay).toString());
      setLoanTermYears(creditData.loanTermYears);
      setTargetPayment(creditData.targetPayment?.toString() || '');
      setDownPayment(creditData.downPayment?.toString() || '');
    }
  }, [creditData, currency]);

  const handleCalculate = () => {
    if (!monthlyIncome || !otherDebts || !propertyValue || !requestedAmount) {
      Alert.alert('Campos requeridos', 'Por favor completa todos los campos obligatorios.');
      return;
    }

    const income = parseFloat(monthlyIncome);
    const debts = parseFloat(otherDebts);
    const propValue = parseFloat(propertyValue);
    const reqAmount = parseFloat(requestedAmount);

    if (isNaN(income) || income <= 0 || 
        isNaN(debts) || debts < 0 ||
        isNaN(propValue) || propValue <= 0 ||
        isNaN(reqAmount) || reqAmount <= 0) {
      Alert.alert('Valores inválidos', 'Por favor ingresa valores válidos en todos los campos.');
      return;
    }

    if (reqAmount > propValue) {
      Alert.alert('Monto solicitado inválido', 'El monto solicitado no puede ser mayor al valor de la propiedad.');
      return;
    }

    if (debts >= income) {
      Alert.alert('Deudas muy altas', 'Las otras deudas no pueden ser iguales o mayores al ingreso mensual.');
      return;
    }

    // Convert to USD for calculation consistency
    const exchangeRate = 6.96;
    const incomeUSD = currency === 'BOB' ? income / exchangeRate : income;
    const debtsUSD = currency === 'BOB' ? debts / exchangeRate : debts;
    const propValueUSD = currency === 'BOB' ? propValue / exchangeRate : propValue;
    const reqAmountUSD = currency === 'BOB' ? reqAmount / exchangeRate : reqAmount;

    const data: CreditCapacityData = {
      monthlyIncome: incomeUSD,
      otherDebts: debtsUSD,
      propertyValue: propValueUSD,
      requestedAmount: reqAmountUSD,
      loanTermYears: loanTermYears,
    };

    setCreditData(data);
    calculateLoanOffer(data);
    setCurrentStep('results');
  };

  const handleUpdatePayments = () => {
    const target = targetPayment ? parseFloat(targetPayment) : 0;
    const down = downPayment ? parseFloat(downPayment) : 0;
    
    if (target > 0) updateTargetPayment(target);
    if (down > 0) updateDownPayment(down);
  };

  const handleNewCalculation = () => {
    clearCalculation();
    setCurrentStep('input');
    setMonthlyIncome('');
    setOtherDebts('');
    setPropertyValue('');
    setRequestedAmount('');
    setLoanTermYears(15);
    setTargetPayment('');
    setDownPayment('');
    setCurrency('USD');
  };

  const formatCurrency = (amount: number) => {
    return `$${amount.toLocaleString('en-US')}`;
  };

  const formatCurrencyForDisplay = (amountUSD: number) => {
    if (currency === 'BOB') {
      const amountBOB = amountUSD * 6.96;
      return `${amountBOB.toLocaleString('en-US', { maximumFractionDigits: 0 })} Bs`;
    } else {
      return `$${amountUSD.toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
    }
  };

  if (currentStep === 'results' && loanOffer) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor }]}>
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.resultsHeader}>
            <Ionicons name="checkmark-circle" size={32} color={successColor} />
            <ThemedText style={styles.title}>Tu Capacidad de Compra</ThemedText>
          </View>
          
          {/* Main Price Display */}
          <View style={[
            styles.priceCard,
            { backgroundColor: cardColor, borderColor },
            cardColor === '#ffffff' && styles.cardShadowLight
          ]}>
            <View style={styles.priceCardHeader}>
              <Ionicons name="home" size={24} color={successColor} />
              <ThemedText style={[styles.priceLabel, { color: mutedColor }]}>
                Precio objetivo de hoy
              </ThemedText>
            </View>
            <ThemedText style={[styles.mainPrice, { color: successColor }]}>
              {formatCurrencyForDisplay(loanOffer.maxPropertyPrice)}
            </ThemedText>
            <TouchableOpacity style={styles.infoButton}>
              <ThemedText style={[styles.infoText, { color: primaryColor }]}>
                Qué significa esto
              </ThemedText>
            </TouchableOpacity>
          </View>

          {/* Payment Capacity Progress */}
          <View style={[
            styles.progressCard,
            { backgroundColor: cardColor, borderColor },
            cardColor === '#ffffff' && styles.cardShadowLight
          ]}>
            <View style={styles.progressHeaderWithIcon}>
              <View style={styles.progressTitleRow}>
                <Ionicons name="analytics" size={20} color={primaryColor} />
                <ThemedText style={[styles.progressLabel, { marginLeft: 8 }]}>Capacidad utilizada</ThemedText>
              </View>
              <ThemedText style={[styles.progressPercentage, { color: primaryColor }]}>
                {Math.round((loanOffer.monthlyPayment / loanOffer.maxMonthlyPayment) * 100)}%
              </ThemedText>
            </View>
            <View style={[styles.progressBar, { backgroundColor: borderColor }]}>
              <View 
                style={[
                  styles.progressFill, 
                  { 
                    backgroundColor: primaryColor, 
                    width: `${Math.min(Math.round((loanOffer.monthlyPayment / loanOffer.maxMonthlyPayment) * 100), 100)}%` 
                  }
                ]} 
              />
            </View>
            <ThemedText style={[styles.maxAmount, { color: mutedColor }]}>
              Máximo: {formatCurrencyForDisplay(loanOffer.maxMonthlyPayment)}/mes
            </ThemedText>
          </View>

          {/* Adjustment Inputs */}
          <View style={[
            styles.inputCard,
            { backgroundColor: cardColor, borderColor },
            cardColor === '#ffffff' && styles.cardShadowLight
          ]}>
            <View style={styles.cardHeaderWithIcon}>
              <Ionicons name="settings" size={20} color={primaryColor} />
              <ThemedText style={[styles.cardTitle, { marginLeft: 8 }]}>Ajusta tus preferencias</ThemedText>
            </View>
            
            <View style={styles.inputSection}>
              <View style={styles.labelWithIcon}>
                <Ionicons name="cash-outline" size={16} color={primaryColor} />
                <ThemedText style={[styles.inputLabel, { color: textColor, marginLeft: 8 }]}>
                  Pago objetivo
                </ThemedText>
              </View>
              <View style={styles.inputRow}>
                <TextInput
                  style={[styles.paymentInput, { color: textColor, borderColor }]}
                  value={targetPayment}
                  onChangeText={setTargetPayment}
                  placeholder={loanOffer.monthlyPayment.toString()}
                  placeholderTextColor={mutedColor}
                  keyboardType="numeric"
                  onBlur={handleUpdatePayments}
                />
                <ThemedText style={[styles.inputSuffix, { color: mutedColor }]}>
                  /mes
                </ThemedText>
              </View>
            </View>

            <View style={styles.inputSection}>
              <View style={styles.labelWithIcon}>
                <Ionicons name="home-outline" size={16} color={primaryColor} />
                <ThemedText style={[styles.inputLabel, { color: textColor, marginLeft: 8 }]}>
                  Pago inicial
                </ThemedText>
              </View>
              <TextInput
                style={[styles.paymentInput, { color: textColor, borderColor }]}
                value={downPayment}
                onChangeText={setDownPayment}
                placeholder={Math.round(loanOffer.maxPropertyPrice * 0.20).toString()}
                placeholderTextColor={mutedColor}
                keyboardType="numeric"
                onBlur={handleUpdatePayments}
              />
            </View>
          </View>

          {/* PREDIO Préstamos Offer */}
          <View style={[styles.offerCard, { backgroundColor: primaryColor }]}>
            <View style={styles.offerHeaderWithIcon}>
              <Ionicons name="star" size={24} color="white" />
              <ThemedText style={styles.offerTitle}>Qué podría ofrecer PREDIO Préstamos</ThemedText>
            </View>
            
            <View style={styles.offerRow}>
              <View style={styles.offerLabelContainer}>
                <Ionicons name="home" size={16} color="white" />
                <ThemedText style={styles.offerLabel}>Precio máximo de la propiedad</ThemedText>
              </View>
              <ThemedText style={styles.offerValue}>
                {formatCurrencyForDisplay(loanOffer.maxPropertyPrice)}
              </ThemedText>
            </View>

            <View style={styles.offerRow}>
              <View style={styles.offerLabelContainer}>
                <Ionicons name="card-outline" size={16} color="white" />
                <ThemedText style={styles.offerLabel}>Pago mensual estimado</ThemedText>
              </View>
              <ThemedText style={styles.offerValue}>
                {formatCurrencyForDisplay(loanOffer.monthlyPayment)}/mes
              </ThemedText>
            </View>

            <View style={styles.offerRow}>
              <View style={styles.offerLabelContainer}>
                <Ionicons name="calendar-outline" size={16} color="white" />
                <ThemedText style={styles.offerLabel}>Opción de préstamo</ThemedText>
              </View>
              <ThemedText style={styles.offerValue}>{loanOffer.loanTerm} fijo</ThemedText>
            </View>

            <View style={styles.offerRow}>
              <View style={styles.offerLabelContainer}>
                <Ionicons name="analytics-outline" size={16} color="white" />
                <ThemedText style={styles.offerLabel}>Tasa de interés</ThemedText>
              </View>
              <ThemedText style={styles.offerValue}>{loanOffer.interestRate}</ThemedText>
            </View>

            <ThemedButton
              title="Registrarse para guardar"
              style={styles.requestCreditButton}
              onPress={() => Alert.alert(
                'Próximamente', 
                'Te conectaremos con un especialista en créditos de PREDIO para iniciar tu solicitud. Por ahora puedes hacer una nueva consulta.',
                [
                  { text: 'Nueva Consulta', onPress: handleNewCalculation }
                ]
              )}
            />
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor }]}>
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <ThemedText style={styles.title}>
          Encuentra casas dentro de tu presupuesto
        </ThemedText>
        <ThemedText style={[styles.subtitle, { color: mutedColor }]}>
          Ve una perspectiva en tiempo real de lo que puedes permitir con tu situación financiera actual
        </ThemedText>

        {/* Currency Selector */}
        <View style={styles.currencySection}>
          <ThemedText style={[styles.currencyLabel, { color: textColor }]}>
            Moneda de cálculo
          </ThemedText>
          <View style={styles.currencySelector}>
            <TouchableOpacity
              style={[
                styles.currencyButton,
                {
                  backgroundColor: currency === 'BOB' ? primaryColor : cardColor,
                  borderColor: currency === 'BOB' ? primaryColor : borderColor,
                }
              ]}
              onPress={() => setCurrency('BOB')}
            >
              <ThemedText
                style={[
                  styles.currencyButtonText,
                  { color: currency === 'BOB' ? '#fff' : textColor }
                ]}
              >
                BOB
              </ThemedText>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[
                styles.currencyButton,
                {
                  backgroundColor: currency === 'USD' ? primaryColor : cardColor,
                  borderColor: currency === 'USD' ? primaryColor : borderColor,
                  borderLeftWidth: 0,
                }
              ]}
              onPress={() => setCurrency('USD')}
            >
              <ThemedText
                style={[
                  styles.currencyButtonText,
                  { color: currency === 'USD' ? '#fff' : textColor }
                ]}
              >
                USD
              </ThemedText>
            </TouchableOpacity>
          </View>
          
          {currency === 'USD' && (
            <ThemedText style={[styles.exchangeDisclaimer, { color: mutedColor }]}>
              Se utiliza el tipo de cambio oficial (6.96 Bs)
            </ThemedText>
          )}
        </View>

        {/* Monthly Income Field */}
        <View style={styles.formGroup}>
          <View style={styles.labelWithIcon}>
            <Ionicons name="wallet" size={20} color={primaryColor} />
            <ThemedText style={[styles.label, { marginLeft: 8 }]}>Ingreso mensual *</ThemedText>
          </View>
          <View style={[styles.inputContainer, { borderColor, backgroundColor: cardColor }]}>
            <ThemedText style={[styles.currencyPrefix, { color: mutedColor }]}>
              {currency === 'USD' ? '$' : 'Bs'}
            </ThemedText>
            <TextInput
              style={[styles.input, { color: textColor }]}
              value={monthlyIncome}
              onChangeText={setMonthlyIncome}
              placeholder={currency === 'USD' ? '3,000' : '20,800'}
              placeholderTextColor={mutedColor}
              keyboardType="numeric"
            />
          </View>
        </View>

        {/* Other Debts Field */}
        <View style={styles.formGroup}>
          <View style={styles.labelWithIcon}>
            <Ionicons name="card" size={20} color={primaryColor} />
            <ThemedText style={[styles.label, { marginLeft: 8 }]}>Otras deudas mensuales *</ThemedText>
          </View>
          <View style={[styles.inputContainer, { borderColor, backgroundColor: cardColor }]}>
            <ThemedText style={[styles.currencyPrefix, { color: mutedColor }]}>
              {currency === 'USD' ? '$' : 'Bs'}
            </ThemedText>
            <TextInput
              style={[styles.input, { color: textColor }]}
              value={otherDebts}
              onChangeText={setOtherDebts}
              placeholder={currency === 'USD' ? '500' : '3,500'}
              placeholderTextColor={mutedColor}
              keyboardType="numeric"
            />
          </View>
          <View style={styles.helpTextContainer}>
            <Ionicons name="information-circle-outline" size={14} color={mutedColor} />
            <ThemedText style={[styles.helpText, { color: mutedColor }]}>
              Monto que pagas mensualmente por otros créditos
            </ThemedText>
          </View>
        </View>

        {/* Property Value Field */}
        <View style={styles.formGroup}>
          <View style={styles.labelWithIcon}>
            <Ionicons name="home" size={20} color={primaryColor} />
            <ThemedText style={[styles.label, { marginLeft: 8 }]}>Valor de la propiedad *</ThemedText>
          </View>
          <View style={[styles.inputContainer, { borderColor, backgroundColor: cardColor }]}>
            <ThemedText style={[styles.currencyPrefix, { color: mutedColor }]}>
              {currency === 'USD' ? '$' : 'Bs'}
            </ThemedText>
            <TextInput
              style={[styles.input, { color: textColor }]}
              value={propertyValue}
              onChangeText={setPropertyValue}
              placeholder={currency === 'USD' ? '150,000' : '1,044,000'}
              placeholderTextColor={mutedColor}
              keyboardType="numeric"
            />
          </View>
        </View>

        {/* Requested Amount Field */}
        <View style={styles.formGroup}>
          <View style={styles.labelWithIcon}>
            <Ionicons name="cash" size={20} color={primaryColor} />
            <ThemedText style={[styles.label, { marginLeft: 8 }]}>Monto solicitado *</ThemedText>
          </View>
          <View style={[styles.inputContainer, { borderColor, backgroundColor: cardColor }]}>
            <ThemedText style={[styles.currencyPrefix, { color: mutedColor }]}>
              {currency === 'USD' ? '$' : 'Bs'}
            </ThemedText>
            <TextInput
              style={[styles.input, { color: textColor }]}
              value={requestedAmount}
              onChangeText={setRequestedAmount}
              placeholder={currency === 'USD' ? '120,000' : '835,200'}
              placeholderTextColor={mutedColor}
              keyboardType="numeric"
            />
          </View>
          <View style={styles.helpTextContainer}>
            <Ionicons name="information-circle-outline" size={14} color={mutedColor} />
            <ThemedText style={[styles.helpText, { color: mutedColor }]}>
              Monto del préstamo que necesitas
            </ThemedText>
          </View>
        </View>

        {/* Loan Term Field */}
        <View style={styles.formGroup}>
          <View style={styles.labelWithIcon}>
            <Ionicons name="calendar" size={20} color={primaryColor} />
            <ThemedText style={[styles.label, { marginLeft: 8 }]}>Plazo del préstamo *</ThemedText>
          </View>
          <TouchableOpacity
            style={[styles.selector, { borderColor, backgroundColor: cardColor }]}
            onPress={() => setShowLoanTermModal(true)}
          >
            <ThemedText style={[styles.selectorText, { color: textColor }]}>
              {loanTermYears} {loanTermYears === 1 ? 'año' : 'años'}
            </ThemedText>
            <Ionicons name="chevron-down" size={20} color={mutedColor} />
          </TouchableOpacity>
        </View>

        <View style={styles.continueButtonContainer}>
          <ThemedButton
            title={isCalculating ? "Calculando..." : "Continuar"}
            style={styles.continueButton}
            onPress={handleCalculate}
            disabled={isCalculating}
          />
        </View>

        {isCalculating && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={primaryColor} />
            <ThemedText style={[styles.loadingText, { color: mutedColor }]}>
              Calculando tu capacidad de compra...
            </ThemedText>
          </View>
        )}
      </ScrollView>

      {/* Loan Term Selection Modal */}
      <Modal
        visible={showLoanTermModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <SafeAreaView style={[styles.modal, { backgroundColor }]}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowLoanTermModal(false)}>
              <ThemedText style={[styles.modalCancel, { color: primaryColor }]}>
                Cancelar
              </ThemedText>
            </TouchableOpacity>
            <ThemedText style={styles.modalTitle}>Plazo del Préstamo</ThemedText>
            <View style={styles.modalSpacer} />
          </View>

          <ScrollView style={styles.modalContent}>
            {LOAN_TERM_OPTIONS.map((years) => (
              <TouchableOpacity
                key={years}
                style={[styles.modalItem, { borderBottomColor: borderColor }]}
                onPress={() => {
                  setLoanTermYears(years);
                  setShowLoanTermModal(false);
                }}
              >
                <ThemedText style={[
                  styles.modalItemText,
                  loanTermYears === years && { color: primaryColor, fontWeight: '600' }
                ]}>
                  {years} {years === 1 ? 'año' : 'años'}
                </ThemedText>
                {loanTermYears === years && (
                  <Ionicons name="checkmark" size={20} color={primaryColor} />
                )}
              </TouchableOpacity>
            ))}
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: PredioSpacing.xl,
    paddingTop: PredioSpacing.xl,
  },
  title: {
    ...Typography.h1,
    marginBottom: 10,
  },
  subtitle: {
    ...Typography.body,
    marginBottom: 30,
  },
  formGroup: {
    marginBottom: PredioSpacing.xl,
  },
  label: {
    ...Typography.body,
    fontFamily: 'Inter-Medium',
    marginBottom: PredioSpacing.sm,
  },
  selector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: PredioSpacing.lg,
    borderWidth: 1,
    borderRadius: PredioBorderRadius.md,
    minHeight: 50,
  },
  selectorText: {
    ...Typography.body,
    flex: 1,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: PredioBorderRadius.md,
    paddingHorizontal: PredioSpacing.lg,
    minHeight: 50,
  },
  currencyPrefix: {
    ...Typography.body,
    marginRight: 5,
  },
  input: {
    flex: 1,
    ...Typography.body,
    padding: 0,
  },
  helpText: {
    ...Typography.caption,
    marginLeft: 4,
  },
  helpTextContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: PredioSpacing.xs,
    gap: 4,
  },
  continueButtonContainer: {
    marginTop: 20,
    marginBottom: 40,
    paddingHorizontal: 10,
  },
  continueButton: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 8,
  },
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 14,
  },
  
  // Results screen styles
  priceCard: {
    borderWidth: 1,
    borderRadius: PredioBorderRadius.lg,
    padding: PredioSpacing.xl,
    marginBottom: PredioSpacing.xl,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  priceLabel: {
    ...Typography.caption,
    marginBottom: PredioSpacing.sm,
  },
  mainPrice: {
    fontSize: 36,
    fontFamily: 'Outfit-Bold',
    marginBottom: 10,
  },
  priceSubtext: {
    fontSize: 14,
  },
  detailsCard: {
    borderWidth: 1,
    borderRadius: PredioBorderRadius.lg,
    padding: PredioSpacing.xl,
    marginBottom: PredioSpacing.xl,
  },
  sectionTitle: {
    ...Typography.h2,
    marginBottom: PredioSpacing.lg,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  detailLabel: {
    fontSize: 14,
    flex: 1,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  newCalculationButton: {
    marginTop: 10,
    marginBottom: 40,
  },
  
  // Modal styles
  modal: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
  },
  modalCancel: {
    fontSize: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  modalSpacer: {
    width: 60,
  },
  modalContent: {
    flex: 1,
  },
  modalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  modalItemText: {
    fontSize: 16,
    fontWeight: '500',
  },

  // New styles for results screen
     infoButton: {
     marginTop: 8,
     paddingVertical: 4,
   },
  infoText: {
    fontSize: 12,
    textDecorationLine: 'underline',
  },
  progressCard: {
    borderWidth: 1,
    borderRadius: PredioBorderRadius.lg,
    padding: PredioSpacing.xl,
    marginBottom: PredioSpacing.xl,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  progressLabel: {
    ...Typography.caption,
    fontFamily: 'Inter-Medium',
  },
  progressPercentage: {
    ...Typography.caption,
    fontFamily: 'Inter-Bold',
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    marginBottom: 10,
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  maxAmount: {
    fontSize: 12,
    textAlign: 'right',
  },
  inputCard: {
    borderWidth: 1,
    borderRadius: PredioBorderRadius.lg,
    padding: PredioSpacing.xl,
    marginBottom: PredioSpacing.xl,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  inputSection: {
    marginBottom: 15,
  },
  inputLabel: {
    ...Typography.caption,
    fontFamily: 'Inter-Medium',
    marginBottom: PredioSpacing.sm,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  paymentInput: {
    flex: 1,
    ...Typography.body,
    padding: 10,
    borderWidth: 1,
    borderRadius: PredioBorderRadius.sm,
    minWidth: 100,
  },
  inputSuffix: {
    ...Typography.body,
    marginLeft: 5,
  },
       offerCard: {
    borderRadius: PredioBorderRadius.lg,
    padding: PredioSpacing.xl,
    marginBottom: PredioSpacing.xl,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 12,
  },
   offerTitle: {
     ...Typography.h2,
     color: 'white',
     marginBottom: PredioSpacing.lg,
   },
   offerRow: {
     flexDirection: 'row',
     justifyContent: 'space-between',
     alignItems: 'center',
     marginBottom: 10,
   },
   offerLabel: {
     ...Typography.caption,
     fontFamily: 'Inter-Medium',
     color: 'white',
     marginLeft: 6,
   },
   offerLabelContainer: {
     flexDirection: 'row',
     alignItems: 'center',
     flex: 1,
   },
   offerValue: {
     ...Typography.caption,
     fontFamily: 'Inter-Semibold',
     color: 'white',
   },
   requestCreditButton: {
     marginTop: 15,
     marginBottom: 0,
     backgroundColor: 'white',
   },
  // New styles for currency selector
  currencySection: {
    marginBottom: 20,
    alignItems: 'center',
  },
  currencyLabel: {
    ...Typography.caption,
    fontFamily: 'Inter-Medium',
    marginBottom: PredioSpacing.sm,
  },
     currencySelector: {
     flexDirection: 'row',
     borderRadius: PredioBorderRadius.md,
     overflow: 'hidden',
     width: 200,
   },
   currencyButton: {
     flex: 1,
     paddingVertical: 12,
     paddingHorizontal: 20,
     alignItems: 'center',
     justifyContent: 'center',
     borderWidth: 1,
   },
  currencyButtonText: {
    ...Typography.button,
  },
  exchangeDisclaimer: {
    ...Typography.caption,
    marginTop: 5,
    textAlign: 'center',
  },
  labelWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  resultsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0', // Placeholder for borderColor
  },
  priceCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  offerHeaderWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  progressHeaderWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  progressTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardHeaderWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  cardTitle: {
    ...Typography.body,
    fontFamily: 'Inter-Semibold',
  },
  cardShadowLight: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 1,
  },
}); 