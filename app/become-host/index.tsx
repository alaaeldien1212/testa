import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert, Image } from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Chrome as Home, MapPin, Camera, Upload, Wifi, Car, Snowflake, Utensils, Tv, WashingMachine, Coffee, Bath, Bed, Users, DollarSign, Calendar, Clock, ChevronRight } from 'lucide-react-native';
import { HostStepIndicator } from '@/components/HostStepIndicator';
import { CountrySelector } from '@/components/CountrySelector';
import * as ImagePicker from 'expo-image-picker';
import { uploadListingPicture } from '@/lib/storage';
import { createListing } from '@/lib/admin';

type HostStep = 'property-type' | 'location' | 'amenities' | 'photos' | 'title-description' | 'pricing' | 'availability' | 'review';

export default function BecomeHostScreen() {
  const { theme } = useTheme();
  const { user } = useAuth();
  const [currentStep, setCurrentStep] = useState<HostStep>('property-type');
  
  // Step 1: Property Type
  const [propertyType, setPropertyType] = useState<string>('');
  const [propertySubtype, setPropertySubtype] = useState<string>('');
  const [guestCapacity, setGuestCapacity] = useState<number>(1);
  const [bedrooms, setBedrooms] = useState<number>(1);
  const [bathrooms, setBathrooms] = useState<number>(1);
  
  // Step 2: Location
  const [country, setCountry] = useState<string>('');
  const [address, setAddress] = useState<string>('');
  const [city, setCity] = useState<string>('');
  const [state, setState] = useState<string>('');
  const [zipCode, setZipCode] = useState<string>('');
  
  // Step 3: Amenities
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  
  // Step 4: Photos
  const [photos, setPhotos] = useState<string[]>([]);
  
  // Step 5: Title & Description
  const [propertyTitle, setPropertyTitle] = useState<string>('');
  const [propertyDescription, setPropertyDescription] = useState<string>('');
  
  // Step 6: Pricing
  const [basePrice, setBasePrice] = useState<string>('');
  const [hourlyPricing, setHourlyPricing] = useState({
    fourHours: '',
    sixHours: '',
    twelveHours: '',
  });
  
  // Step 7: Availability
  const [instantBook, setInstantBook] = useState<boolean>(false);
  const [minimumStay, setMinimumStay] = useState<string>('1');
  const [maximumStay, setMaximumStay] = useState<string>('30');
  const [checkInTime, setCheckInTime] = useState<string>('15:00');
  const [checkOutTime, setCheckOutTime] = useState<string>('11:00');
  const [isUploading, setIsUploading] = useState<boolean>(false);

  const steps = [
    { id: 'property-type', title: 'Property', icon: Home },
    { id: 'location', title: 'Location', icon: MapPin },
    { id: 'amenities', title: 'Amenities', icon: Wifi },
    { id: 'photos', title: 'Photos', icon: Camera },
    { id: 'title-description', title: 'Details', icon: ChevronRight },
    { id: 'pricing', title: 'Pricing', icon: DollarSign },
    { id: 'availability', title: 'Availability', icon: Calendar },
    { id: 'review', title: 'Review', icon: ChevronRight },
  ];

  const propertyTypes = [
    { id: 'apartment', title: 'Apartment', description: 'A place within a multi-unit building' },
    { id: 'house', title: 'House', description: 'A standalone residential building' },
    { id: 'condo', title: 'Condominium', description: 'A privately owned unit in a building' },
    { id: 'villa', title: 'Villa', description: 'A luxurious standalone house' },
    { id: 'cabin', title: 'Cabin', description: 'A small wooden house in nature' },
    { id: 'loft', title: 'Loft', description: 'An open-plan living space' },
  ];

  const amenitiesList = [
    { id: 'wifi', title: 'WiFi', icon: Wifi },
    { id: 'kitchen', title: 'Kitchen', icon: Utensils },
    { id: 'parking', title: 'Free parking', icon: Car },
    { id: 'ac', title: 'Air conditioning', icon: Snowflake },
    { id: 'tv', title: 'TV', icon: Tv },
    { id: 'washer', title: 'Washer', icon: WashingMachine },
    { id: 'coffee', title: 'Coffee maker', icon: Coffee },
    { id: 'bathtub', title: 'Bathtub', icon: Bath },
    { id: 'bed_linens', title: 'Bed linens', icon: Bed },
  ];

  const countries = [
    { code: 'US', name: 'United States', flag: '🇺🇸', phoneCode: '+1' },
    { code: 'CA', name: 'Canada', flag: '🇨🇦', phoneCode: '+1' },
    { code: 'GB', name: 'United Kingdom', flag: '🇬🇧', phoneCode: '+44' },
    { code: 'FR', name: 'France', flag: '🇫🇷', phoneCode: '+33' },
    { code: 'DE', name: 'Germany', flag: '🇩🇪', phoneCode: '+49' },
    { code: 'IT', name: 'Italy', flag: '🇮🇹', phoneCode: '+39' },
    { code: 'ES', name: 'Spain', flag: '🇪🇸', phoneCode: '+34' },
    { code: 'AU', name: 'Australia', flag: '🇦🇺', phoneCode: '+61' },
    { code: 'JP', name: 'Japan', flag: '🇯🇵', phoneCode: '+81' },
    { code: 'BR', name: 'Brazil', flag: '🇧🇷', phoneCode: '+55' },
  ];

  const handleNext = () => {
    if (currentStep === 'property-type') {
      if (!propertyType) {
        Alert.alert('Error', 'Please select a property type');
        return;
      }
      setCurrentStep('location');
    } else if (currentStep === 'location') {
      if (!country || !address || !city) {
        Alert.alert('Error', 'Please fill in all required location fields');
        return;
      }
      setCurrentStep('amenities');
    } else if (currentStep === 'amenities') {
      setCurrentStep('photos');
    } else if (currentStep === 'photos') {
      if (photos.length === 0) {
        Alert.alert('Error', 'Please add at least one photo');
        return;
      }
      setCurrentStep('title-description');
    } else if (currentStep === 'title-description') {
      if (!propertyTitle || !propertyDescription) {
        Alert.alert('Error', 'Please provide a title and description');
        return;
      }
      setCurrentStep('pricing');
    } else if (currentStep === 'pricing') {
      if (!basePrice) {
        Alert.alert('Error', 'Please set a base price');
        return;
      }
      setCurrentStep('availability');
    } else if (currentStep === 'availability') {
      setCurrentStep('review');
    } else if (currentStep === 'review') {
      handleSubmitListing();
    }
  };

  const handleBack = () => {
    if (currentStep === 'location') {
      setCurrentStep('property-type');
    } else if (currentStep === 'amenities') {
      setCurrentStep('location');
    } else if (currentStep === 'photos') {
      setCurrentStep('amenities');
    } else if (currentStep === 'title-description') {
      setCurrentStep('photos');
    } else if (currentStep === 'pricing') {
      setCurrentStep('title-description');
    } else if (currentStep === 'availability') {
      setCurrentStep('pricing');
    } else if (currentStep === 'review') {
      setCurrentStep('availability');
    } else {
      router.back();
    }
  };

  const handleSubmitListing = async () => {
    if (!user?.id) {
      Alert.alert('Error', 'You must be logged in to submit a listing');
      return;
    }

    try {
      // Build the location string
      const fullLocation = [address, city, state, country].filter(Boolean).join(', ');
      
      // Parse hourly pricing
      const hourlyPricingData = {
        fourHours: hourlyPricing.fourHours ? parseFloat(hourlyPricing.fourHours) : undefined,
        sixHours: hourlyPricing.sixHours ? parseFloat(hourlyPricing.sixHours) : undefined,
        twelveHours: hourlyPricing.twelveHours ? parseFloat(hourlyPricing.twelveHours) : undefined,
      };

      const listingData = {
        userId: user.id,
        title: propertyTitle,
        description: propertyDescription,
        location: fullLocation,
        pricePerNight: parseFloat(basePrice),
        hourlyPricing: hourlyPricingData,
        images: photos,
        amenities: selectedAmenities,
        propertyType,
        bedrooms,
        bathrooms,
        maxGuests: guestCapacity,
        checkInTime,
        checkOutTime,
        minimumStay: parseInt(minimumStay) || 1,
        maximumStay: parseInt(maximumStay) || 30,
        instantBook,
      };

      await createListing(listingData);

      Alert.alert(
        'Listing Submitted',
        'Your property listing has been submitted for review. You will receive an update within 24-48 hours.',
        [{ text: 'OK', onPress: () => router.back() }]
      );
    } catch (error) {
      console.error('Error submitting listing:', error);
      Alert.alert('Error', 'Failed to submit your listing. Please try again.');
    }
  };

  const handleCountrySelect = (selectedCountry: typeof countries[0]) => {
    setCountry(selectedCountry.name);
  };

  const toggleAmenity = (amenityId: string) => {
    setSelectedAmenities(prev => 
      prev.includes(amenityId) 
        ? prev.filter(id => id !== amenityId)
        : [...prev, amenityId]
    );
  };

  const handleAddPhoto = async () => {
    Alert.alert(
      'Add Photo',
      'Choose how you want to add a photo',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Take Photo', onPress: () => takePhoto() },
        { text: 'Choose from Gallery', onPress: () => pickImage() },
      ]
    );
  };

  const takePhoto = async () => {
    setIsUploading(true);
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Camera permission is required to take photos');
        setIsUploading(false);
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        aspect: [4, 3],
        quality: 0.8,
      });
      
      if (!result.canceled && result.assets?.[0]) {
        console.log('Photo captured for listing:', result.assets[0].uri);
        
        // Upload to Supabase storage
        const uploadResult = await uploadListingPicture(result.assets[0].uri);
        setPhotos(prev => [...prev, uploadResult.url]);
        
        Alert.alert('Success', 'Photo uploaded successfully!');
      } else {
        console.log('Photo capture was cancelled');
      }
    } catch (error) {
      console.error('Error taking photo:', error);
      Alert.alert('Error', `Failed to take photo: ${(error as any)?.message || 'Please try again.'}`);
    } finally {
      setIsUploading(false);
    }
  };

  const pickImage = async () => {
    setIsUploading(true);
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Media library permission is required to select photos');
        setIsUploading(false);
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        aspect: [4, 3],
        quality: 0.8,
      });
      
      if (!result.canceled && result.assets?.[0]) {
        console.log('Image selected for listing:', result.assets[0].uri);
        
        // Upload to Supabase storage
        const uploadResult = await uploadListingPicture(result.assets[0].uri);
        setPhotos(prev => [...prev, uploadResult.url]);
        
        Alert.alert('Success', 'Photo uploaded successfully!');
      } else {
        console.log('Image selection was cancelled');
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', `Failed to select image: ${(error as any)?.message || 'Please try again.'}`);
    } finally {
      setIsUploading(false);
    }
  };

  const removePhoto = (index: number) => {
    setPhotos(prev => prev.filter((_, i) => i !== index));
  };

  const getButtonText = () => {
    switch (currentStep) {
      case 'property-type': return 'Continue';
      case 'location': return 'Continue';
      case 'amenities': return 'Continue';
      case 'photos': return 'Continue';
      case 'title-description': return 'Continue';
      case 'pricing': return 'Continue';
      case 'availability': return 'Continue';
      case 'review': return 'Submit Listing';
    }
  };

  const canProceed = () => {
    switch (currentStep) {
      case 'property-type': return propertyType;
      case 'location': return country && address && city;
      case 'amenities': return true;
      case 'photos': return photos.length > 0;
      case 'title-description': return propertyTitle && propertyDescription;
      case 'pricing': return basePrice;
      case 'availability': return true;
      case 'review': return true;
    }
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 24,
      paddingVertical: 16,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    backButton: {
      padding: 8,
      marginRight: 16,
    },
    title: {
      fontSize: 20,
      fontFamily: 'Inter-Bold',
      color: theme.text,
    },
    content: {
      flex: 1,
      paddingHorizontal: 24,
      paddingTop: 24,
    },
    stepContent: {
      flex: 1,
    },
    stepTitle: {
      fontSize: 24,
      fontFamily: 'Inter-Bold',
      color: theme.text,
      marginBottom: 8,
    },
    stepDescription: {
      fontSize: 16,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      lineHeight: 24,
      marginBottom: 32,
    },
    optionsGrid: {
      gap: 16,
    },
    optionCard: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 12,
      padding: 16,
    },
    optionCardActive: {
      backgroundColor: theme.text,
      borderColor: theme.text,
    },
    optionTitle: {
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      marginBottom: 4,
    },
    optionTitleActive: {
      color: theme.background,
    },
    optionDescription: {
      fontSize: 14,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
    },
    optionDescriptionActive: {
      color: theme.background,
    },
    counterSection: {
      marginTop: 24,
    },
    counterItem: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: theme.surface,
      padding: 16,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.border,
      marginBottom: 12,
    },
    counterLabel: {
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
    },
    counterControls: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 16,
    },
    counterButton: {
      backgroundColor: theme.background,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 20,
      width: 32,
      height: 32,
      alignItems: 'center',
      justifyContent: 'center',
    },
    counterValue: {
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      minWidth: 24,
      textAlign: 'center',
    },
    inputContainer: {
      marginBottom: 16,
    },
    label: {
      fontSize: 14,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      marginBottom: 8,
    },
    input: {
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
    textArea: {
      minHeight: 100,
      textAlignVertical: 'top',
    },
    amenitiesGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 12,
    },
    amenityItem: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      paddingHorizontal: 16,
      paddingVertical: 12,
      borderRadius: 20,
      minWidth: '45%',
    },
    amenityItemActive: {
      backgroundColor: theme.text,
      borderColor: theme.text,
    },
    amenityText: {
      fontSize: 14,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      marginLeft: 8,
    },
    amenityTextActive: {
      color: theme.background,
    },
    photosSection: {
      gap: 16,
    },
    addPhotoButton: {
      backgroundColor: theme.surface,
      borderWidth: 2,
      borderColor: theme.border,
      borderStyle: 'dashed',
      borderRadius: 12,
      padding: 32,
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: 120,
      marginBottom: 16,
    },
    addPhotoButtonDisabled: {
      opacity: 0.6,
      backgroundColor: theme.border,
    },
    addPhotoText: {
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      marginTop: 8,
      textAlign: 'center',
    },
    addPhotoHint: {
      fontSize: 12,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      marginTop: 4,
      textAlign: 'center',
    },
    photosGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 12,
      marginTop: 16,
    },
    photoItem: {
      position: 'relative',
      width: '48%',
      aspectRatio: 4/3,
    },
    photo: {
      width: '100%',
      height: '100%',
      borderRadius: 12,
      backgroundColor: theme.border,
    },
    removePhotoButton: {
      position: 'absolute',
      top: 8,
      right: 8,
      backgroundColor: 'rgba(0, 0, 0, 0.7)',
      borderRadius: 12,
      padding: 4,
    },
    pricingSection: {
      gap: 16,
    },
    pricingCard: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 12,
      padding: 16,
    },
    pricingTitle: {
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      marginBottom: 12,
    },
    pricingRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      marginBottom: 12,
    },
    pricingInput: {
      flex: 1,
      backgroundColor: theme.background,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 8,
      paddingHorizontal: 12,
      paddingVertical: 8,
      fontSize: 16,
      fontFamily: 'Inter-Regular',
      color: theme.text,
    },
    pricingLabel: {
      fontSize: 14,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      minWidth: 80,
    },
    toggleSection: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: theme.surface,
      padding: 16,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.border,
      marginBottom: 16,
    },
    toggleLabel: {
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
    },
    toggle: {
      width: 50,
      height: 30,
      borderRadius: 15,
      padding: 2,
      justifyContent: 'center',
    },
    toggleActive: {
      backgroundColor: theme.text,
    },
    toggleInactive: {
      backgroundColor: theme.border,
    },
    toggleCircle: {
      width: 26,
      height: 26,
      borderRadius: 13,
      backgroundColor: theme.background,
    },
    toggleCircleActive: {
      alignSelf: 'flex-end',
    },
    toggleCircleInactive: {
      alignSelf: 'flex-start',
    },
    reviewSection: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 16,
      padding: 20,
      marginBottom: 24,
    },
    reviewTitle: {
      fontSize: 18,
      fontFamily: 'Inter-Bold',
      color: theme.text,
      marginBottom: 16,
    },
    reviewItem: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      paddingVertical: 8,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    reviewLabel: {
      fontSize: 14,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      flex: 1,
    },
    reviewValue: {
      fontSize: 14,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      flex: 2,
      textAlign: 'right',
    },
    footer: {
      paddingHorizontal: 24,
      paddingBottom: 32,
      paddingTop: 16,
      borderTopWidth: 1,
      borderTopColor: theme.border,
    },
    buttonContainer: {
      flexDirection: 'row',
      gap: 12,
    },
    backButtonFooter: {
      flex: 1,
      backgroundColor: 'transparent',
      borderWidth: 1,
      borderColor: theme.border,
      paddingVertical: 16,
      borderRadius: 12,
      alignItems: 'center',
    },
    backButtonText: {
      color: theme.text,
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
    },
    nextButton: {
      flex: 2,
      backgroundColor: theme.text,
      paddingVertical: 16,
      borderRadius: 12,
      alignItems: 'center',
    },
    nextButtonDisabled: {
      opacity: 0.5,
    },
    nextButtonText: {
      color: theme.background,
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
    },
  });

  const renderStepContent = () => {
    switch (currentStep) {
      case 'property-type':
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>What type of property do you have?</Text>
            <Text style={styles.stepDescription}>
              Choose the option that best describes your property.
            </Text>
            
            <View style={styles.optionsGrid}>
              {propertyTypes.map((type) => {
                const isSelected = propertyType === type.id;
                return (
                  <TouchableOpacity
                    key={type.id}
                    style={[styles.optionCard, isSelected && styles.optionCardActive]}
                    onPress={() => setPropertyType(type.id)}
                  >
                    <Text style={[styles.optionTitle, isSelected && styles.optionTitleActive]}>
                      {type.title}
                    </Text>
                    <Text style={[styles.optionDescription, isSelected && styles.optionDescriptionActive]}>
                      {type.description}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={styles.counterSection}>
              <View style={styles.counterItem}>
                <Text style={styles.counterLabel}>Guests</Text>
                <View style={styles.counterControls}>
                  <TouchableOpacity 
                    style={styles.counterButton}
                    onPress={() => setGuestCapacity(Math.max(1, guestCapacity - 1))}
                  >
                    <Text style={{ color: theme.text, fontSize: 18 }}>-</Text>
                  </TouchableOpacity>
                  <Text style={styles.counterValue}>{guestCapacity}</Text>
                  <TouchableOpacity 
                    style={styles.counterButton}
                    onPress={() => setGuestCapacity(guestCapacity + 1)}
                  >
                    <Text style={{ color: theme.text, fontSize: 18 }}>+</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.counterItem}>
                <Text style={styles.counterLabel}>Bedrooms</Text>
                <View style={styles.counterControls}>
                  <TouchableOpacity 
                    style={styles.counterButton}
                    onPress={() => setBedrooms(Math.max(1, bedrooms - 1))}
                  >
                    <Text style={{ color: theme.text, fontSize: 18 }}>-</Text>
                  </TouchableOpacity>
                  <Text style={styles.counterValue}>{bedrooms}</Text>
                  <TouchableOpacity 
                    style={styles.counterButton}
                    onPress={() => setBedrooms(bedrooms + 1)}
                  >
                    <Text style={{ color: theme.text, fontSize: 18 }}>+</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.counterItem}>
                <Text style={styles.counterLabel}>Bathrooms</Text>
                <View style={styles.counterControls}>
                  <TouchableOpacity 
                    style={styles.counterButton}
                    onPress={() => setBathrooms(Math.max(1, bathrooms - 1))}
                  >
                    <Text style={{ color: theme.text, fontSize: 18 }}>-</Text>
                  </TouchableOpacity>
                  <Text style={styles.counterValue}>{bathrooms}</Text>
                  <TouchableOpacity 
                    style={styles.counterButton}
                    onPress={() => setBathrooms(bathrooms + 1)}
                  >
                    <Text style={{ color: theme.text, fontSize: 18 }}>+</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </View>
        );

      case 'location':
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Where is your property located?</Text>
            <Text style={styles.stepDescription}>
              Provide the location details for your property.
            </Text>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Country *</Text>
              <CountrySelector
                selectedCountry={country}
                onCountrySelect={handleCountrySelect}
                countries={countries}
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Street Address *</Text>
              <TextInput
                style={styles.input}
                value={address}
                onChangeText={setAddress}
                placeholder="Enter street address"
                placeholderTextColor={theme.textSecondary}
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>City *</Text>
              <TextInput
                style={styles.input}
                value={city}
                onChangeText={setCity}
                placeholder="Enter city"
                placeholderTextColor={theme.textSecondary}
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>State/Province</Text>
              <TextInput
                style={styles.input}
                value={state}
                onChangeText={setState}
                placeholder="Enter state or province"
                placeholderTextColor={theme.textSecondary}
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>ZIP/Postal Code</Text>
              <TextInput
                style={styles.input}
                value={zipCode}
                onChangeText={setZipCode}
                placeholder="Enter ZIP or postal code"
                placeholderTextColor={theme.textSecondary}
              />
            </View>
          </View>
        );

      case 'amenities':
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>What amenities do you offer?</Text>
            <Text style={styles.stepDescription}>
              Select all the amenities available at your property.
            </Text>

            <View style={styles.amenitiesGrid}>
              {amenitiesList.map((amenity) => {
                const isSelected = selectedAmenities.includes(amenity.id);
                const IconComponent = amenity.icon;
                
                return (
                  <TouchableOpacity
                    key={amenity.id}
                    style={[styles.amenityItem, isSelected && styles.amenityItemActive]}
                    onPress={() => toggleAmenity(amenity.id)}
                  >
                    <IconComponent 
                      size={20} 
                      color={isSelected ? theme.background : theme.text} 
                    />
                    <Text style={[styles.amenityText, isSelected && styles.amenityTextActive]}>
                      {amenity.title}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        );

      case 'photos':
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Add photos of your property</Text>
            <Text style={styles.stepDescription}>
              Upload high-quality photos that showcase your property's best features.
            </Text>

            <View style={styles.photosSection}>
              <TouchableOpacity 
                style={[styles.addPhotoButton, isUploading && styles.addPhotoButtonDisabled]} 
                onPress={handleAddPhoto}
                disabled={isUploading}
              >
                <Camera size={32} color={theme.textSecondary} />
                <Text style={styles.addPhotoText}>
                  {isUploading ? 'Uploading...' : 'Add Photo'}
                </Text>
                <Text style={styles.addPhotoHint}>
                  {isUploading ? 'Please wait...' : 'Take a photo or choose from gallery'}
                </Text>
              </TouchableOpacity>

              {photos.length > 0 && (
                <View style={styles.photosGrid}>
                  {photos.map((photo, index) => (
                    <View key={index} style={styles.photoItem}>
                      <Image source={{ uri: photo }} style={styles.photo} />
                      <TouchableOpacity 
                        style={styles.removePhotoButton}
                        onPress={() => removePhoto(index)}
                      >
                        <Text style={{ color: '#FFFFFF', fontSize: 16 }}>×</Text>
                      </TouchableOpacity>
                    </View>
                  ))}
                  
                  {photos.length < 10 && (
                    <TouchableOpacity 
                      style={[styles.photoItem, { 
                        backgroundColor: theme.surface,
                        borderWidth: 2,
                        borderColor: theme.border,
                        borderStyle: 'dashed',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }]}
                      onPress={handleAddPhoto}
                      disabled={isUploading}
                    >
                      <Camera size={24} color={theme.textSecondary} />
                      <Text style={{
                        fontSize: 10,
                        fontFamily: 'Inter-Regular',
                        color: theme.textSecondary,
                        marginTop: 4,
                        textAlign: 'center'
                      }}>
                        {isUploading ? 'Uploading...' : 'Add More'}
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              )}
            </View>
          </View>
        );

      case 'title-description':
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Create your listing</Text>
            <Text style={styles.stepDescription}>
              Write a compelling title and description for your property.
            </Text>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Property Title *</Text>
              <TextInput
                style={styles.input}
                value={propertyTitle}
                onChangeText={setPropertyTitle}
                placeholder="e.g., Cozy downtown apartment with city views"
                placeholderTextColor={theme.textSecondary}
                maxLength={50}
              />
              <Text style={{ fontSize: 12, color: theme.textSecondary, marginTop: 4 }}>
                {propertyTitle.length}/50 characters
              </Text>
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Description *</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={propertyDescription}
                onChangeText={setPropertyDescription}
                placeholder="Describe your property, its unique features, and what makes it special..."
                placeholderTextColor={theme.textSecondary}
                multiline
                maxLength={500}
              />
              <Text style={{ fontSize: 12, color: theme.textSecondary, marginTop: 4 }}>
                {propertyDescription.length}/500 characters
              </Text>
            </View>
          </View>
        );

      case 'pricing':
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Set your pricing</Text>
            <Text style={styles.stepDescription}>
              Set competitive prices for your property.
            </Text>

            <View style={styles.pricingSection}>
              <View style={styles.pricingCard}>
                <Text style={styles.pricingTitle}>Base Pricing</Text>
                <View style={styles.pricingRow}>
                  <Text style={styles.pricingLabel}>Per night</Text>
                  <TextInput
                    style={styles.pricingInput}
                    value={basePrice}
                    onChangeText={setBasePrice}
                    placeholder="0"
                    placeholderTextColor={theme.textSecondary}
                    keyboardType="numeric"
                  />
                  <Text style={styles.pricingLabel}>USD</Text>
                </View>
              </View>

              <View style={styles.pricingCard}>
                <Text style={styles.pricingTitle}>Hourly Pricing (Optional)</Text>
                <View style={styles.pricingRow}>
                  <Text style={styles.pricingLabel}>4 hours</Text>
                  <TextInput
                    style={styles.pricingInput}
                    value={hourlyPricing.fourHours}
                    onChangeText={(text) => setHourlyPricing(prev => ({ ...prev, fourHours: text }))}
                    placeholder="0"
                    placeholderTextColor={theme.textSecondary}
                    keyboardType="numeric"
                  />
                  <Text style={styles.pricingLabel}>USD/hr</Text>
                </View>
                <View style={styles.pricingRow}>
                  <Text style={styles.pricingLabel}>6 hours</Text>
                  <TextInput
                    style={styles.pricingInput}
                    value={hourlyPricing.sixHours}
                    onChangeText={(text) => setHourlyPricing(prev => ({ ...prev, sixHours: text }))}
                    placeholder="0"
                    placeholderTextColor={theme.textSecondary}
                    keyboardType="numeric"
                  />
                  <Text style={styles.pricingLabel}>USD/hr</Text>
                </View>
                <View style={styles.pricingRow}>
                  <Text style={styles.pricingLabel}>12 hours</Text>
                  <TextInput
                    style={styles.pricingInput}
                    value={hourlyPricing.twelveHours}
                    onChangeText={(text) => setHourlyPricing(prev => ({ ...prev, twelveHours: text }))}
                    placeholder="0"
                    placeholderTextColor={theme.textSecondary}
                    keyboardType="numeric"
                  />
                  <Text style={styles.pricingLabel}>USD/hr</Text>
                </View>
              </View>
            </View>
          </View>
        );

      case 'availability':
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Set availability preferences</Text>
            <Text style={styles.stepDescription}>
              Configure how guests can book your property.
            </Text>

            <View style={styles.toggleSection}>
              <Text style={styles.toggleLabel}>Instant Book</Text>
              <TouchableOpacity 
                style={[styles.toggle, instantBook ? styles.toggleActive : styles.toggleInactive]}
                onPress={() => setInstantBook(!instantBook)}
              >
                <View style={[
                  styles.toggleCircle,
                  instantBook ? styles.toggleCircleActive : styles.toggleCircleInactive
                ]} />
              </TouchableOpacity>
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Minimum Stay (nights)</Text>
              <TextInput
                style={styles.input}
                value={minimumStay}
                onChangeText={setMinimumStay}
                placeholder="1"
                placeholderTextColor={theme.textSecondary}
                keyboardType="numeric"
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Maximum Stay (nights)</Text>
              <TextInput
                style={styles.input}
                value={maximumStay}
                onChangeText={setMaximumStay}
                placeholder="30"
                placeholderTextColor={theme.textSecondary}
                keyboardType="numeric"
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Check-in Time</Text>
              <TextInput
                style={styles.input}
                value={checkInTime}
                onChangeText={setCheckInTime}
                placeholder="15:00"
                placeholderTextColor={theme.textSecondary}
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Check-out Time</Text>
              <TextInput
                style={styles.input}
                value={checkOutTime}
                onChangeText={setCheckOutTime}
                placeholder="11:00"
                placeholderTextColor={theme.textSecondary}
              />
            </View>
          </View>
        );

      case 'review':
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Review your listing</Text>
            <Text style={styles.stepDescription}>
              Please review all information before submitting your listing.
            </Text>

            <View style={styles.reviewSection}>
              <Text style={styles.reviewTitle}>Property Details</Text>
              <View style={styles.reviewItem}>
                <Text style={styles.reviewLabel}>Type</Text>
                <Text style={styles.reviewValue}>
                  {propertyTypes.find(type => type.id === propertyType)?.title}
                </Text>
              </View>
              <View style={styles.reviewItem}>
                <Text style={styles.reviewLabel}>Capacity</Text>
                <Text style={styles.reviewValue}>
                  {guestCapacity} guests, {bedrooms} bedrooms, {bathrooms} bathrooms
                </Text>
              </View>
              <View style={styles.reviewItem}>
                <Text style={styles.reviewLabel}>Location</Text>
                <Text style={styles.reviewValue}>
                  {address}, {city}, {country}
                </Text>
              </View>
              <View style={styles.reviewItem}>
                <Text style={styles.reviewLabel}>Amenities</Text>
                <Text style={styles.reviewValue}>
                  {selectedAmenities.length} selected
                </Text>
              </View>
              <View style={styles.reviewItem}>
                <Text style={styles.reviewLabel}>Photos</Text>
                <Text style={styles.reviewValue}>
                  {photos.length} photos
                </Text>
              </View>
              <View style={styles.reviewItem}>
                <Text style={styles.reviewLabel}>Title</Text>
                <Text style={styles.reviewValue}>
                  {propertyTitle}
                </Text>
              </View>
              <View style={styles.reviewItem}>
                <Text style={styles.reviewLabel}>Base Price</Text>
                <Text style={styles.reviewValue}>
                  ${basePrice}/night
                </Text>
              </View>
              <View style={styles.reviewItem}>
                <Text style={styles.reviewLabel}>Instant Book</Text>
                <Text style={styles.reviewValue}>
                  {instantBook ? 'Enabled' : 'Disabled'}
                </Text>
              </View>
            </View>
          </View>
        );
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <ArrowLeft size={24} color={theme.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Become a Host</Text>
      </View>

      <HostStepIndicator currentStep={currentStep} steps={steps} />

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {renderStepContent()}
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.buttonContainer}>
          {currentStep !== 'property-type' && (
            <TouchableOpacity style={styles.backButtonFooter} onPress={handleBack}>
              <Text style={styles.backButtonText}>Back</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity 
            style={[
              styles.nextButton,
              !canProceed() && styles.nextButtonDisabled,
              currentStep === 'property-type' && { flex: 1 }
            ]}
            onPress={handleNext}
            disabled={!canProceed()}
          >
            <Text style={styles.nextButtonText}>{getButtonText()}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}