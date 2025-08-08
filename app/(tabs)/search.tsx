import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { useTheme } from '@/context/ThemeContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Calendar, MapPin, Users, Clock, ChevronRight } from 'lucide-react-native';
import { SearchFilters } from '@/components/SearchFilters';
import { PropertyCard } from '@/components/PropertyCard';
import { fetchActiveProperties, searchProperties } from '@/lib/admin';
import { Property } from '@/types';
import { Calendar as CalendarComponent } from 'react-native-calendars';
import * as Location from 'expo-location';

export default function SearchScreen() {
  const { theme } = useTheme();
  const [properties, setProperties] = useState<Property[]>([]);
  const [filteredProperties, setFilteredProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCalendar, setShowCalendar] = useState(false);
  const [selectedDates, setSelectedDates] = useState<{[key: string]: any}>({});
  const [checkInDate, setCheckInDate] = useState<string>('');
  const [checkOutDate, setCheckOutDate] = useState<string>('');
  const [guests, setGuests] = useState(1);
  const [currentLocation, setCurrentLocation] = useState<string>('');
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);
  const [checkInTime, setCheckInTime] = useState<string>('3:00 PM');
  const [checkOutTime, setCheckOutTime] = useState<string>('11:00 AM');
  const [showTimeSelection, setShowTimeSelection] = useState(false);
  const [showCheckInDropdown, setShowCheckInDropdown] = useState(false);
  const [showCheckOutDropdown, setShowCheckOutDropdown] = useState(false);
  const [selectedExtraHours, setSelectedExtraHours] = useState<number>(0);

  useEffect(() => {
    fetchProperties();
  }, []);

  const fetchProperties = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchActiveProperties();
      // Transform the data to match the Property interface from types
      const transformedData: Property[] = data.map(property => ({
        ...property,
        hostAvatar: property.hostAvatar || ''
      }));
      setProperties(transformedData);
      setFilteredProperties(transformedData);
    } catch (err) {
      console.error('Error fetching properties:', err);
      setError('Failed to load properties. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    try {
      setLoading(true);
      const filters: any = {};
      
      if (currentLocation) {
        filters.location = currentLocation;
      }
      
      if (guests > 1) {
        filters.guests = guests;
      }
      
      if (checkInDate) {
        filters.checkIn = checkInDate;
      }
      
      if (checkOutDate) {
        filters.checkOut = checkOutDate;
      }

      const searchResults = await searchProperties(filters);
      const transformedResults: Property[] = searchResults.map(property => ({
        ...property,
        hostAvatar: property.hostAvatar || ''
      }));
      setFilteredProperties(transformedResults);
    } catch (err) {
      console.error('Error searching properties:', err);
      Alert.alert('Search Error', 'Failed to search properties. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDateSelect = (day: any) => {
    const dateString = day.dateString;
    
    if (!checkInDate) {
      setCheckInDate(dateString);
      setCheckOutDate('');
      const range = getDateRange(dateString, dateString);
      setSelectedDates(range);
    } else if (!checkOutDate) {
      const checkIn = new Date(checkInDate);
      const checkOut = new Date(dateString);
      
      if (checkOut >= checkIn) {
        setCheckOutDate(dateString);
        const range = getDateRange(checkInDate, dateString);
        setSelectedDates(range);
      } else {
        setCheckInDate(dateString);
        setCheckOutDate('');
        const range = getDateRange(dateString, dateString);
        setSelectedDates(range);
      }
    } else {
      setCheckInDate(dateString);
      setCheckOutDate('');
      const range = getDateRange(dateString, dateString);
      setSelectedDates(range);
    }
  };

  const getDateRange = (startDate: string, endDate: string) => {
    const range: {[key: string]: any} = {};
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const dateString = d.toISOString().split('T')[0];
      if (dateString === startDate && dateString === endDate) {
        range[dateString] = {
          selected: true,
          startingDay: true,
          endingDay: true,
          color: theme.text,
          textColor: theme.background
        };
      } else if (dateString === startDate) {
        range[dateString] = {
          selected: true,
          startingDay: true,
          color: theme.text,
          textColor: theme.background
        };
      } else if (dateString === endDate) {
        range[dateString] = {
          selected: true,
          endingDay: true,
          color: theme.text,
          textColor: theme.background
        };
      } else {
        range[dateString] = {
          selected: true,
          color: theme.text,
          textColor: theme.background
        };
      }
    }
    
    return range;
  };

  const handleLocationSearch = async () => {
    setIsLoadingLocation(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Location Permission',
          'Please enable location access to find nearby properties',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Settings', onPress: () => Location.requestForegroundPermissionsAsync() }
          ]
        );
        setIsLoadingLocation(false);
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      const address = await Location.reverseGeocodeAsync({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });

      if (address[0]) {
        const locationString = `${address[0].city}, ${address[0].region}`;
        setCurrentLocation(locationString);
        
        // Use the search function with location filter
        await handleSearch();
      }
    } catch (error) {
      console.error('Error getting location:', error);
      Alert.alert('Location Error', 'Failed to get your current location. Please try again.');
    } finally {
      setIsLoadingLocation(false);
    }
  };

  const handleFiltersChange = (filters: any) => {
    // Apply client-side filters to the current properties
    let filtered = [...properties];
    
    if (filters.priceRange) {
      filtered = filtered.filter(property => 
        property.price >= filters.priceRange.min && 
        property.price <= filters.priceRange.max
      );
    }
    
    if (filters.amenities && filters.amenities.length > 0) {
      filtered = filtered.filter(property =>
        filters.amenities.some((amenity: string) => 
          property.amenities.includes(amenity)
        )
      );
    }
    
    if (filters.propertyType) {
      // Note: propertyType is not in the current Property interface
      // This would need to be added to the database schema
    }
    
    setFilteredProperties(filtered);
  };

  const generateTimeOptions = () => {
    const times = [];
    for (let hour = 0; hour < 24; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        const hour12 = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
        const ampm = hour < 12 ? 'AM' : 'PM';
        const timeString = `${hour12}:${minute.toString().padStart(2, '0')} ${ampm}`;
        times.push(timeString);
      }
    }
    return times;
  };

  const timeOptions = generateTimeOptions();

  const convertTo24Hour = (time12h: string) => {
    const [time, modifier] = time12h.split(' ');
    let [hours, minutes] = time.split(':');
    if (hours === '12') {
      hours = '00';
    }
    if (modifier === 'PM') {
      hours = (parseInt(hours, 10) + 12).toString();
    }
    return `${hours.padStart(2, '0')}:${minutes}`;
  };

  const calculateTotalHours = () => {
    if (!checkInDate || !checkOutDate) return 0;
    
    const checkInDateTime = new Date(`${checkInDate}T${convertTo24Hour(checkInTime)}`);
    const checkOutDateTime = new Date(`${checkOutDate}T${convertTo24Hour(checkOutTime)}`);
    
    const hoursDiff = (checkOutDateTime.getTime() - checkInDateTime.getTime()) / (1000 * 60 * 60);
    return Math.max(Math.round(hoursDiff * 2) / 2, 0.5);
  };

  const formatDuration = () => {
    const totalHours = calculateTotalHours();
    
    if (checkInTime === '3:00 PM' && checkOutTime === '11:00 AM') {
      const days = Math.ceil((new Date(checkOutDate).getTime() - new Date(checkInDate).getTime()) / (1000 * 60 * 60 * 24));
      return `${days} day${days > 1 ? 's' : ''}`;
    }
    
    if (selectedExtraHours > 0) {
      const baseDays = Math.ceil((new Date(checkOutDate).getTime() - new Date(checkInDate).getTime()) / (1000 * 60 * 60 * 24));
      return `${baseDays} day${baseDays > 1 ? 's' : ''} + ${selectedExtraHours} hours`;
    }
    
    if (totalHours >= 24) {
      const fullDays = Math.floor(totalHours / 24);
      const remainingHours = totalHours % 24;
      if (remainingHours > 0) {
        return `${fullDays} day${fullDays > 1 ? 's' : ''} + ${remainingHours} hours`;
      } else {
        return `${fullDays} day${fullDays > 1 ? 's' : ''}`;
      }
    } else {
      return `${totalHours} hours`;
    }
  };

  const handleQuickAddHours = (hours: number) => {
    if (!checkInDate || !checkOutDate) return;
    
    setSelectedExtraHours(hours);
    
    if (hours > 0) {
      const baseCheckOut = new Date(`${checkOutDate}T${convertTo24Hour('11:00 AM')}`);
      const newCheckOut = new Date(baseCheckOut.getTime() + (hours * 60 * 60 * 1000));
      
      const newHour = newCheckOut.getHours();
      const newMinute = newCheckOut.getMinutes();
      const hour12 = newHour === 0 ? 12 : newHour > 12 ? newHour - 12 : newHour;
      const ampm = newHour < 12 ? 'AM' : 'PM';
      const newTimeString = `${hour12}:${newMinute.toString().padStart(2, '0')} ${ampm}`;
      
      setCheckOutTime(newTimeString);
    } else {
      setCheckOutTime('11:00 AM');
    }
  };

  const clearDates = () => {
    setCheckInDate('');
    setCheckOutDate('');
    setSelectedDates({});
    setShowTimeSelection(false);
    setCheckInTime('3:00 PM');
    setCheckOutTime('11:00 AM');
    setSelectedExtraHours(0);
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    content: {
      paddingHorizontal: 24,
      paddingTop: 16,
    },
    title: {
      fontSize: 24,
      fontFamily: 'Inter-Bold',
      color: theme.text,
      marginBottom: 24,
    },
    searchControls: {
      gap: 16,
      marginBottom: 24,
    },
    controlsRow: {
      flexDirection: 'row',
      gap: 12,
    },
    controlButton: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      paddingVertical: 16,
      paddingHorizontal: 12,
      borderRadius: 12,
      shadowColor: theme.shadow,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 4,
    },
    controlButtonActive: {
      backgroundColor: theme.text,
      borderColor: theme.text,
    },
    controlButtonText: {
      fontSize: 14,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      marginLeft: 8,
      textAlign: 'center',
    },
    controlButtonTextActive: {
      color: theme.background,
    },
    guestsSelector: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 12,
      padding: 16,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    guestsLabel: {
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
    },
    guestsControls: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 16,
    },
    guestsButton: {
      backgroundColor: theme.background,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 20,
      width: 32,
      height: 32,
      alignItems: 'center',
      justifyContent: 'center',
    },
    guestsValue: {
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      minWidth: 24,
      textAlign: 'center',
    },
    calendarSection: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 16,
      overflow: 'hidden',
      marginBottom: 16,
    },
    calendarHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: 16,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    calendarTitle: {
      fontSize: 18,
      fontFamily: 'Inter-Bold',
      color: theme.text,
    },
    clearDatesButton: {
      backgroundColor: theme.background,
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: theme.border,
    },
    clearDatesText: {
      fontSize: 12,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
    },
    dateSelectionInfo: {
      padding: 16,
      borderTopWidth: 1,
      borderTopColor: theme.border,
      backgroundColor: theme.background,
    },
    dateInfoText: {
      fontSize: 14,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      textAlign: 'center',
    },
    locationInfo: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 12,
      padding: 16,
      marginBottom: 16,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    locationText: {
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      flex: 1,
    },
    locationPlaceholder: {
      fontSize: 16,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      flex: 1,
    },
    resultsContainer: {
      gap: 16,
      paddingBottom: 120,
    },
    resultsText: {
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      marginBottom: 16,
    },
    propertyGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 16,
      paddingBottom: 120,
    },
    timeSelectionSection: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 16,
      padding: 16,
      marginBottom: 16,
    },
    timeHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 16,
    },
    timeTitle: {
      fontSize: 18,
      fontFamily: 'Inter-Bold',
      color: theme.text,
    },
    clearTimesButton: {
      backgroundColor: theme.background,
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: theme.border,
    },
    clearTimesText: {
      fontSize: 12,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
    },
    timeInputsContainer: {
      flexDirection: 'row',
      gap: 12,
      marginBottom: 16,
    },
    timeInputGroup: {
      flex: 1,
    },
    timeLabel: {
      fontSize: 14,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      marginBottom: 8,
    },
    timeSelector: {
      backgroundColor: theme.background,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 12,
      paddingHorizontal: 12,
      paddingVertical: 12,
      position: 'relative',
    },
    timeSelectorButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    timeSelectorText: {
      fontSize: 14,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
    },
    timeDropdown: {
      position: 'absolute',
      top: '100%',
      left: 0,
      right: 0,
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 12,
      marginTop: 4,
      maxHeight: 150,
      zIndex: 1000,
      shadowColor: theme.shadow,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.15,
      shadowRadius: 12,
      elevation: 8,
    },
    timeOption: {
      paddingHorizontal: 12,
      paddingVertical: 10,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    timeOptionLast: {
      borderBottomWidth: 0,
    },
    timeOptionText: {
      fontSize: 14,
      fontFamily: 'Inter-Regular',
      color: theme.text,
    },
    calculatedHours: {
      fontSize: 14,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      textAlign: 'center',
      backgroundColor: theme.background,
      padding: 12,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.border,
      marginBottom: 16,
    },
    quickAddHours: {
      backgroundColor: theme.background,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 12,
      padding: 16,
    },
    quickAddTitle: {
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      marginBottom: 6,
    },
    quickAddDescription: {
      fontSize: 12,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      marginBottom: 16,
      lineHeight: 16,
    },
    quickAddOptions: {
      flexDirection: 'row',
      gap: 8,
    },
    quickAddOption: {
      flex: 1,
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 12,
      paddingVertical: 12,
      paddingHorizontal: 6,
      alignItems: 'center',
      minHeight: 60,
      justifyContent: 'center',
    },
    quickAddOptionActive: {
      backgroundColor: theme.text,
      borderColor: theme.text,
    },
    quickAddOptionText: {
      fontSize: 12,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      marginBottom: 4,
      textAlign: 'center',
    },
    quickAddOptionTextActive: {
      color: theme.background,
    },
    quickAddOptionPrice: {
      fontSize: 10,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      textAlign: 'center',
    },
    quickAddOptionPriceActive: {
      color: theme.background,
    },
  });

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          <Text style={styles.title}>Search & Filters</Text>
          
          <View style={styles.searchControls}>
            <View style={styles.controlsRow}>
              <TouchableOpacity 
                style={[styles.controlButton, showCalendar && styles.controlButtonActive]}
                onPress={() => setShowCalendar(!showCalendar)}
              >
                <Calendar size={20} color={showCalendar ? theme.background : theme.text} />
                <Text style={[styles.controlButtonText, showCalendar && styles.controlButtonTextActive]}>
                  {checkInDate && checkOutDate 
                    ? `${checkInDate} → ${checkOutDate}`
                    : 'Select Dates'
                  }
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.controlButton, isLoadingLocation && styles.controlButtonActive]}
                onPress={handleLocationSearch}
                disabled={isLoadingLocation}
              >
                <MapPin size={20} color={isLoadingLocation ? theme.background : theme.text} />
                <Text style={[styles.controlButtonText, isLoadingLocation && styles.controlButtonTextActive]}>
                  {isLoadingLocation ? 'Finding...' : 'Near Me'}
                </Text>
              </TouchableOpacity>
            </View>

            {checkInDate && checkOutDate && (
              <TouchableOpacity 
                style={[styles.controlButton, showTimeSelection && styles.controlButtonActive]}
                onPress={() => setShowTimeSelection(!showTimeSelection)}
              >
                <Clock size={20} color={showTimeSelection ? theme.background : theme.text} />
                <Text style={[styles.controlButtonText, showTimeSelection && styles.controlButtonTextActive]}>
                  {formatDuration()}
                </Text>
              </TouchableOpacity>
            )}

            <View style={styles.guestsSelector}>
              <Text style={styles.guestsLabel}>Guests</Text>
              <View style={styles.guestsControls}>
                <TouchableOpacity 
                  style={styles.guestsButton}
                  onPress={() => setGuests(Math.max(1, guests - 1))}
                >
                  <Text style={{ color: theme.text, fontSize: 18 }}>-</Text>
                </TouchableOpacity>
                <Text style={styles.guestsValue}>{guests}</Text>
                <TouchableOpacity 
                  style={styles.guestsButton}
                  onPress={() => setGuests(guests + 1)}
                >
                  <Text style={{ color: theme.text, fontSize: 18 }}>+</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {currentLocation && (
            <View style={styles.locationInfo}>
              <Text style={styles.locationText}>📍 Searching near: {currentLocation}</Text>
              <TouchableOpacity onPress={() => {
                setCurrentLocation('');
                setFilteredProperties(properties);
              }}>
                <Text style={{ color: theme.textSecondary, fontSize: 14 }}>Clear</Text>
              </TouchableOpacity>
            </View>
          )}

          {showTimeSelection && checkInDate && checkOutDate && (
            <View style={styles.timeSelectionSection}>
              <View style={styles.timeHeader}>
                <Text style={styles.timeTitle}>Select Times</Text>
                <TouchableOpacity 
                  style={styles.clearTimesButton} 
                  onPress={() => {
                    setCheckInTime('3:00 PM');
                    setCheckOutTime('11:00 AM');
                    setSelectedExtraHours(0);
                  }}
                >
                  <Text style={styles.clearTimesText}>Reset</Text>
                </TouchableOpacity>
              </View>
              
              <View style={styles.timeInputsContainer}>
                <View style={styles.timeInputGroup}>
                  <Text style={styles.timeLabel}>Check-in</Text>
                  <View style={styles.timeSelector}>
                    <TouchableOpacity 
                      style={styles.timeSelectorButton}
                      onPress={() => {
                        setShowCheckInDropdown(!showCheckInDropdown);
                        setShowCheckOutDropdown(false);
                      }}
                    >
                      <Text style={styles.timeSelectorText}>{checkInTime}</Text>
                      <ChevronRight size={16} color={theme.textSecondary} />
                    </TouchableOpacity>
                    {showCheckInDropdown && (
                      <View style={styles.timeDropdown}>
                        <ScrollView style={{ maxHeight: 150 }}>
                          {timeOptions.slice(0, 20).map((time, index) => (
                            <TouchableOpacity
                              key={time}
                              style={[styles.timeOption, index === 19 && styles.timeOptionLast]}
                              onPress={() => {
                                setCheckInTime(time);
                                setShowCheckInDropdown(false);
                              }}
                            >
                              <Text style={styles.timeOptionText}>{time}</Text>
                            </TouchableOpacity>
                          ))}
                        </ScrollView>
                      </View>
                    )}
                  </View>
                </View>
                
                <View style={styles.timeInputGroup}>
                  <Text style={styles.timeLabel}>Check-out</Text>
                  <View style={styles.timeSelector}>
                    <TouchableOpacity 
                      style={styles.timeSelectorButton}
                      onPress={() => {
                        setShowCheckOutDropdown(!showCheckOutDropdown);
                        setShowCheckInDropdown(false);
                      }}
                    >
                      <Text style={styles.timeSelectorText}>{checkOutTime}</Text>
                      <ChevronRight size={16} color={theme.textSecondary} />
                    </TouchableOpacity>
                    {showCheckOutDropdown && (
                      <View style={styles.timeDropdown}>
                        <ScrollView style={{ maxHeight: 150 }}>
                          {timeOptions.slice(0, 20).map((time, index) => (
                            <TouchableOpacity
                              key={time}
                              style={[styles.timeOption, index === 19 && styles.timeOptionLast]}
                              onPress={() => {
                                setCheckOutTime(time);
                                setShowCheckOutDropdown(false);
                              }}
                            >
                              <Text style={styles.timeOptionText}>{time}</Text>
                            </TouchableOpacity>
                          ))}
                        </ScrollView>
                      </View>
                    )}
                  </View>
                </View>
              </View>
              
              <Text style={styles.calculatedHours}>
                Total: {formatDuration()}
              </Text>
              
              <View style={styles.quickAddHours}>
                <Text style={styles.quickAddTitle}>Add Extra Hours</Text>
                <Text style={styles.quickAddDescription}>
                  Extend your booking beyond standard times
                </Text>
                <View style={styles.quickAddOptions}>
                  <TouchableOpacity 
                    style={[
                      styles.quickAddOption, 
                      selectedExtraHours === 4 && styles.quickAddOptionActive
                    ]}
                    onPress={() => handleQuickAddHours(selectedExtraHours === 4 ? 0 : 4)}
                  >
                    <Text style={[
                      styles.quickAddOptionText,
                      selectedExtraHours === 4 && styles.quickAddOptionTextActive
                    ]}>
                      +4 Hours
                    </Text>
                    <Text style={[
                      styles.quickAddOptionPrice,
                      selectedExtraHours === 4 && styles.quickAddOptionPriceActive
                    ]}>
                      From $25/hr
                    </Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity 
                    style={[
                      styles.quickAddOption,
                      selectedExtraHours === 6 && styles.quickAddOptionActive
                    ]}
                    onPress={() => handleQuickAddHours(selectedExtraHours === 6 ? 0 : 6)}
                  >
                    <Text style={[
                      styles.quickAddOptionText,
                      selectedExtraHours === 6 && styles.quickAddOptionTextActive
                    ]}>
                      +6 Hours
                    </Text>
                    <Text style={[
                      styles.quickAddOptionPrice,
                      selectedExtraHours === 6 && styles.quickAddOptionPriceActive
                    ]}>
                      From $22/hr
                    </Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity 
                    style={[
                      styles.quickAddOption,
                      selectedExtraHours === 12 && styles.quickAddOptionActive
                    ]}
                    onPress={() => handleQuickAddHours(selectedExtraHours === 12 ? 0 : 12)}
                  >
                    <Text style={[
                      styles.quickAddOptionText,
                      selectedExtraHours === 12 && styles.quickAddOptionTextActive
                    ]}>
                      +12 Hours
                    </Text>
                    <Text style={[
                      styles.quickAddOptionPrice,
                      selectedExtraHours === 12 && styles.quickAddOptionPriceActive
                    ]}>
                      From $20/hr
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          )}
          
          {showCalendar && (
            <View style={styles.calendarSection}>
              <View style={styles.calendarHeader}>
                <Text style={styles.calendarTitle}>Select Your Dates</Text>
                {(checkInDate || checkOutDate) && (
                  <TouchableOpacity style={styles.clearDatesButton} onPress={clearDates}>
                    <Text style={styles.clearDatesText}>Clear</Text>
                  </TouchableOpacity>
                )}
              </View>
              
              <CalendarComponent
                onDayPress={handleDateSelect}
                markingType="period"
                markedDates={selectedDates}
                minDate={new Date().toISOString().split('T')[0]}
                theme={{
                  backgroundColor: theme.surface,
                  calendarBackground: theme.surface,
                  textSectionTitleColor: theme.text,
                  selectedDayBackgroundColor: theme.text,
                  selectedDayTextColor: theme.background,
                  todayTextColor: theme.text,
                  dayTextColor: theme.text,
                  textDisabledColor: theme.textSecondary,
                  dotColor: theme.text,
                  selectedDotColor: theme.background,
                  arrowColor: theme.text,
                  disabledArrowColor: theme.textSecondary,
                  monthTextColor: theme.text,
                  indicatorColor: theme.text,
                  textDayFontFamily: 'Inter-Regular',
                  textMonthFontFamily: 'Inter-SemiBold',
                  textDayHeaderFontFamily: 'Inter-SemiBold',
                  textDayFontSize: 16,
                  textMonthFontSize: 18,
                  textDayHeaderFontSize: 14,
                }}
              />
              
              {(checkInDate || checkOutDate) && (
                <View style={styles.dateSelectionInfo}>
                  <Text style={styles.dateInfoText}>
                    {checkInDate ? (
                      checkOutDate 
                        ? `Selected: ${checkInDate} → ${checkOutDate}`
                        : `Check-in: ${checkInDate} (Select check-out date)`
                    ) : (
                      'Select your check-in date'
                    )}
                  </Text>
                </View>
              )}
            </View>
          )}
          
          <SearchFilters onFiltersChange={handleFiltersChange} />
          
          <Text style={styles.resultsText}>
            {filteredProperties.length} properties found
          </Text>
          
          <View style={styles.propertyGrid}>
            {loading ? (
              <ActivityIndicator size="large" color={theme.text} />
            ) : error ? (
              <Text style={{ color: theme.textSecondary, textAlign: 'center', padding: 20 }}>{error}</Text>
            ) : filteredProperties.length === 0 ? (
              <Text style={{ color: theme.textSecondary, textAlign: 'center', padding: 20 }}>No properties found matching your criteria.</Text>
            ) : (
              <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingLeft: 24 }}
              >
                {filteredProperties.map((property) => (
                  <PropertyCard key={property.id} property={property} />
                ))}
              </ScrollView>
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}