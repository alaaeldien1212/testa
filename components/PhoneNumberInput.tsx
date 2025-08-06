import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Modal, ScrollView } from 'react-native';
import { useTheme } from '@/context/ThemeContext';
import { ChevronDown } from 'lucide-react-native';

interface Country {
  code: string;
  name: string;
  flag: string;
  phoneCode: string;
}

interface PhoneNumberInputProps {
  value: string;
  onChangeText: (text: string) => void;
  countryCode: string;
  onCountryCodeChange: (code: string) => void;
  countries: Country[];
}

export const PhoneNumberInput: React.FC<PhoneNumberInputProps> = ({
  value,
  onChangeText,
  countryCode,
  onCountryCodeChange,
  countries
}) => {
  const { theme } = useTheme();
  const [isCountryModalVisible, setIsCountryModalVisible] = useState(false);

  const selectedCountry = countries.find(c => c.phoneCode === countryCode);

  const styles = StyleSheet.create({
    container: {
      flexDirection: 'row',
      gap: 12,
    },
    countrySelector: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 12,
      paddingHorizontal: 12,
      paddingVertical: 16,
      flexDirection: 'row',
      alignItems: 'center',
      minWidth: 100,
    },
    flag: {
      fontSize: 16,
      marginRight: 8,
    },
    phoneCode: {
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      marginRight: 4,
    },
    phoneInput: {
      flex: 1,
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 16,
      fontSize: 16,
      fontFamily: 'Inter-Regular',
      color: theme.text,
    },
    modal: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      justifyContent: 'flex-end',
    },
    modalContent: {
      backgroundColor: theme.background,
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      maxHeight: '60%',
    },
    modalHeader: {
      padding: 20,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    modalTitle: {
      fontSize: 18,
      fontFamily: 'Inter-Bold',
      color: theme.text,
      textAlign: 'center',
    },
    countryList: {
      paddingHorizontal: 20,
      paddingBottom: 20,
    },
    countryOption: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 16,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    countryInfo: {
      flex: 1,
      marginLeft: 12,
    },
    countryName: {
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
    },
    countryPhoneCode: {
      fontSize: 14,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
    },
  });

  return (
    <>
      <View style={styles.container}>
        <TouchableOpacity 
          style={styles.countrySelector}
          onPress={() => setIsCountryModalVisible(true)}
        >
          <Text style={styles.flag}>{selectedCountry?.flag || '🌍'}</Text>
          <Text style={styles.phoneCode}>{countryCode}</Text>
          <ChevronDown size={16} color={theme.textSecondary} />
        </TouchableOpacity>

        <TextInput
          style={styles.phoneInput}
          value={value}
          onChangeText={onChangeText}
          placeholder="Phone number"
          placeholderTextColor={theme.textSecondary}
          keyboardType="phone-pad"
        />
      </View>

      <Modal
        visible={isCountryModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setIsCountryModalVisible(false)}
      >
        <View style={styles.modal}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Country Code</Text>
            </View>

            <ScrollView style={styles.countryList}>
              {countries.map((country) => (
                <TouchableOpacity
                  key={country.code}
                  style={styles.countryOption}
                  onPress={() => {
                    onCountryCodeChange(country.phoneCode);
                    setIsCountryModalVisible(false);
                  }}
                >
                  <Text style={styles.flag}>{country.flag}</Text>
                  <View style={styles.countryInfo}>
                    <Text style={styles.countryName}>{country.name}</Text>
                    <Text style={styles.countryPhoneCode}>{country.phoneCode}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>
  );
};