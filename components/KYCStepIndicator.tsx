import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/context/ThemeContext';
import { CircleCheck as CheckCircle } from 'lucide-react-native';

interface Step {
  id: string;
  title: string;
  icon: any;
}

interface KYCStepIndicatorProps {
  currentStep: string;
  steps: Step[];
}

export const KYCStepIndicator: React.FC<KYCStepIndicatorProps> = ({ currentStep, steps }) => {
  const { theme } = useTheme();

  const getCurrentStepIndex = () => {
    return steps.findIndex(step => step.id === currentStep);
  };

  const styles = StyleSheet.create({
    container: {
      paddingHorizontal: 24,
      paddingVertical: 16,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
      backgroundColor: theme.background,
    },
    stepsContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      position: 'relative',
      paddingHorizontal: 8,
    },
    step: {
      alignItems: 'center',
      flex: 1,
      zIndex: 2,
      maxWidth: 80,
    },
    stepCircle: {
      width: 28,
      height: 28,
      borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 8,
      borderWidth: 2,
    },
    stepCircleActive: {
      backgroundColor: theme.text,
      borderColor: theme.text,
    },
    stepCircleCompleted: {
      backgroundColor: '#10B981',
      borderColor: '#10B981',
    },
    stepCircleInactive: {
      backgroundColor: 'transparent',
      borderColor: theme.border,
    },
    stepNumber: {
      fontSize: 12,
      fontFamily: 'Inter-Bold',
    },
    stepNumberActive: {
      color: theme.background,
    },
    stepNumberInactive: {
      color: theme.textSecondary,
    },
    stepTitle: {
      fontSize: 10,
      fontFamily: 'Inter-SemiBold',
      textAlign: 'center',
      lineHeight: 12,
      paddingHorizontal: 2,
    },
    stepTitleActive: {
      color: theme.text,
    },
    stepTitleInactive: {
      color: theme.textSecondary,
    },
    connector: {
      position: 'absolute',
      top: 13,
      height: 2,
      backgroundColor: theme.border,
      zIndex: 1,
    },
    connectorCompleted: {
      backgroundColor: '#10B981',
    },
  });

  const currentStepIndex = getCurrentStepIndex();

  return (
    <View style={styles.container}>
      <View style={styles.stepsContainer}>
        {steps.map((step, index) => {
          const isActive = index === currentStepIndex;
          const isCompleted = index < currentStepIndex;

          return (
            <React.Fragment key={step.id}>
              {index > 0 && (
                <View style={[
                  styles.connector,
                  {
                    left: `${((index - 1) / (steps.length - 1)) * 100}%`,
                    width: `${100 / (steps.length - 1)}%`,
                  },
                  isCompleted && styles.connectorCompleted
                ]} />
              )}
              <View style={styles.step}>
                <View style={[
                  styles.stepCircle,
                  isActive && styles.stepCircleActive,
                  isCompleted && styles.stepCircleCompleted,
                  !isActive && !isCompleted && styles.stepCircleInactive,
                ]}>
                  {isCompleted ? (
                    <CheckCircle size={16} color="#FFFFFF" />
                  ) : (
                    <Text style={[
                      styles.stepNumber,
                      isActive && styles.stepNumberActive,
                      !isActive && styles.stepNumberInactive,
                    ]}>
                      {index + 1}
                    </Text>
                  )}
                </View>
                <Text style={[
                  styles.stepTitle,
                  isActive && styles.stepTitleActive,
                  !isActive && styles.stepTitleInactive,
                ]}>
                  {step.title}
                </Text>
              </View>
            </React.Fragment>
          );
        })}
      </View>
    </View>
  );
};