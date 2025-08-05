import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal, ScrollView, TextInput } from 'react-native';
import { useTheme } from '@/context/ThemeContext';
import { Search, ChevronDown } from 'lucide-react-native';

interface Country {
  code: string;
  name: string;
  flag: string;
  phoneCode: string;
}

interface CountrySelectorProps {
  selectedCountry: string;
  onCountrySelect: (country: Country) => void;
  countries: Country[];
}

export const CountrySelector: React.FC<CountrySelectorProps> = ({
  selectedCountry,
  onCountrySelect,
  countries
}) => {
  const { theme } = useTheme();
  const [isVisible, setIsVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredCountries = countries.filter(country =>
    country.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const selectedCountryData = countries.find(c => c.name === selectedCountry);

  const styles = StyleSheet.create({
    selector: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 12,
      paddingHorizontal: 14,
      paddingVertical: 14,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      minHeight: 50,
    },
    selectorContent: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
      minWidth: 0,
    },
    flag: {
      fontSize: 18,
      marginRight: 12,
      flexShrink: 0,
    },
    countryName: {
      fontSize: 16,
      fontFamily: 'Inter-Regular',
      color: theme.text,
      flex: 1,
      flexWrap: 'wrap',
    },
    placeholder: {
      fontSize: 16,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      flex: 1,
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
      maxHeight: '75%',
      paddingBottom: 20,
    },
    modalHeader: {
      padding: 16,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    modalTitle: {
      fontSize: 18,
      fontFamily: 'Inter-Bold',
      color: theme.text,
      textAlign: 'center',
    },
    searchContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 12,
      paddingHorizontal: 14,
      paddingVertical: 10,
      margin: 16,
    },
    searchInput: {
      flex: 1,
      fontSize: 16,
      fontFamily: 'Inter-Regular',
      color: theme.text,
      marginLeft: 12,
      minHeight: 40,
    },
    countryList: {
      paddingHorizontal: 16,
      paddingBottom: 16,
    },
    countryOption: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
      minHeight: 50,
    },
    countryInfo: {
      flex: 1,
      marginLeft: 12,
      minWidth: 0,
    },
    countryOptionName: {
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      flexWrap: 'wrap',
    },
    phoneCode: {
      fontSize: 14,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
    },
  });

  return (
    <>
      <TouchableOpacity style={styles.selector} onPress={() => setIsVisible(true)}>
        <View style={styles.selectorContent}>
          {selectedCountryData ? (
            <>
              <Text style={styles.flag}>{selectedCountryData.flag}</Text>
              <Text style={styles.countryName}>{selectedCountryData.name}</Text>
            </>
          ) : (
            <Text style={styles.placeholder}>Select your country</Text>
          )}
        </View>
        <ChevronDown size={20} color={theme.textSecondary} />
      </TouchableOpacity>

      <Modal
        visible={isVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setIsVisible(false)}
      >
        <View style={styles.modal}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Country</Text>
            </View>

            <View style={styles.searchContainer}>
              <Search size={20} color={theme.textSecondary} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search countries..."
                placeholderTextColor={theme.textSecondary}
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
            </View>

            <ScrollView style={styles.countryList}>
              {filteredCountries.map((country) => (
                <TouchableOpacity
                  key={country.code}
                  style={styles.countryOption}
                  onPress={() => {
                    onCountrySelect(country);
                    setIsVisible(false);
                    setSearchQuery('');
                  }}
                >
                  <Text style={styles.flag}>{country.flag}</Text>
                  <View style={styles.countryInfo}>
                    <Text style={styles.countryOptionName}>{country.name}</Text>
                    <Text style={styles.phoneCode}>{country.phoneCode}</Text>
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