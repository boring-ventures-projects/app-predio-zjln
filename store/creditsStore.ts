import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CreditCapacityData {
  monthlyIncome: number;
  otherDebts: number;
  propertyValue: number;
  requestedAmount: number;
  loanTermYears: number;
  targetPayment?: number;
  downPayment?: number;
}

export interface LoanOffer {
  maxPropertyPrice: number;
  maxMonthlyPayment: number;
  loanTerm: string;
  interestRate: string;
  monthlyPayment: number;
  totalInterest: number;
}

interface CreditsState {
  creditData: CreditCapacityData | null;
  loanOffer: LoanOffer | null;
  isCalculating: boolean;
  hasCalculated: boolean;
  
  // Actions
  setCreditData: (data: CreditCapacityData) => void;
  calculateLoanOffer: (data: CreditCapacityData) => void;
  updateTargetPayment: (amount: number) => void;
  updateDownPayment: (amount: number) => void;
  clearCalculation: () => void;
}

export const useCreditsStore = create<CreditsState>()(
  persist(
    (set, get) => ({
      creditData: null,
      loanOffer: null,
      isCalculating: false,
      hasCalculated: false,

      setCreditData: (data: CreditCapacityData) => {
        set({ creditData: data });
      },

      calculateLoanOffer: (data: CreditCapacityData) => {
        set({ isCalculating: true });
        
        // Simulate calculation delay
        setTimeout(() => {
          const { monthlyIncome, otherDebts, propertyValue, requestedAmount, loanTermYears } = data;
          
          // Calculate debt-to-income ratio
          const availableIncome = monthlyIncome - otherDebts;
          
          // Conservative DTI ratio - 30% of available income
          const maxMonthlyPayment = availableIncome * 0.30;
          
          // Base interest rate (can be adjusted based on other factors)
          const baseInterestRate = 7.5;
          const monthlyRate = baseInterestRate / 100 / 12;
          const loanTermMonths = loanTermYears * 12;
          
          // Calculate monthly payment for requested amount
          let monthlyPayment = 0;
          let totalInterest = 0;
          
          if (monthlyRate > 0 && requestedAmount > 0) {
            monthlyPayment = requestedAmount * 
              (monthlyRate * Math.pow(1 + monthlyRate, loanTermMonths)) / 
              (Math.pow(1 + monthlyRate, loanTermMonths) - 1);
            
            totalInterest = (monthlyPayment * loanTermMonths) - requestedAmount;
          }
          
          // Calculate maximum loan amount with available payment capacity
          let maxLoanAmount = 0;
          if (monthlyRate > 0) {
            maxLoanAmount = maxMonthlyPayment * 
              ((Math.pow(1 + monthlyRate, loanTermMonths) - 1) / 
               (monthlyRate * Math.pow(1 + monthlyRate, loanTermMonths)));
          }
          
          const offer: LoanOffer = {
            maxPropertyPrice: propertyValue,
            maxMonthlyPayment: Math.round(maxMonthlyPayment),
            loanTerm: `${loanTermYears} años`,
            interestRate: `${baseInterestRate.toFixed(2)}%`,
            monthlyPayment: Math.round(monthlyPayment),
            totalInterest: Math.round(totalInterest),
          };
          
          set({ 
            loanOffer: offer, 
            isCalculating: false, 
            hasCalculated: true,
            creditData: {
              ...data,
              targetPayment: data.targetPayment || Math.round(monthlyPayment),
              downPayment: data.downPayment || Math.round(propertyValue * 0.20),
            }
          });
        }, 2000);
      },

      updateTargetPayment: (amount: number) => {
        const currentData = get().creditData;
        if (currentData) {
          set({ 
            creditData: { ...currentData, targetPayment: amount }
          });
        }
      },

      updateDownPayment: (amount: number) => {
        const currentData = get().creditData;
        if (currentData) {
          set({ 
            creditData: { ...currentData, downPayment: amount }
          });
        }
      },

      clearCalculation: () => {
        set({ 
          creditData: null, 
          loanOffer: null, 
          hasCalculated: false,
          isCalculating: false 
        });
      },
    }),
    {
      name: 'credits-storage',
      storage: {
        getItem: async (name) => {
          const value = await AsyncStorage.getItem(name);
          return value ? JSON.parse(value) : null;
        },
        setItem: async (name, value) => {
          await AsyncStorage.setItem(name, JSON.stringify(value));
        },
        removeItem: async (name) => {
          await AsyncStorage.removeItem(name);
        },
      },
    }
  )
); 