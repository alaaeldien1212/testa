import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, Dimensions, Alert, TextInput, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Heart, Share, Star, MapPin, Wifi, Car, Snowflake, Utensils, MessageCircle, Clock, Users, Cigarette, PawPrint, Music, Volume2, ChevronLeft, ChevronRight } from 'lucide-react-native';
import { fetchActiveProperties } from '@/lib/admin';
import { useAuth } from '@/context/AuthContext';
import { ReviewCard } from '@/components/ReviewCard';
import { Calendar } from 'react-native-calendars';
import { Property } from '@/lib/admin';
import { getOrCreateConversation } from '@/lib/messaging';

const { width } = Dimensions.get('window');

const createStyles = (theme: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background,
  },
  header: {
    position: 'absolute',
    top: 60,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    zIndex: 10,
  },
  headerButton: {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 20,
    padding: 12,
  },
  headerButtonGroup: {
    flexDirection: 'row',
    gap: 12,
  },
  imageContainer: {
    height: 300,
    position: 'relative',
  },
  imageScrollView: {
    width: width,
    height: 300,
  },
  image: {
    width: width,
    height: 300,
    backgroundColor: theme.border,
  },
  imageNavButton: {
    position: 'absolute',
    top: '50%',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 20,
    padding: 8,
    zIndex: 5,
  },
  imageNavButtonLeft: {
    left: 16,
  },
  imageNavButtonRight: {
    right: 16,
  },
  imageIndicator: {
    position: 'absolute',
    bottom: 16,
    right: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  imageIndicatorText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontFamily: 'Inter-SemiBold',
  },
  content: {
    padding: 24,
  },
  titleSection: {
    marginBottom: 24,
  },
  propertyName: {
    fontSize: 24,
    fontFamily: 'Inter-Bold',
    color: theme.text,
    marginBottom: 8,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  locationText: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    color: theme.textSecondary,
    marginLeft: 8,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: theme.text,
    marginLeft: 8,
  },
  reviewsText: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    color: theme.textSecondary,
  },
  hostSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: theme.surface,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: theme.border,
    marginBottom: 24,
  },
  hostClickableArea: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 16,
  },
  hostAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: theme.border,
    marginRight: 16,
  },
  hostInfo: {
    flex: 1,
  },
  hostName: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: theme.text,
    marginBottom: 4,
  },
  hostLabel: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: theme.textSecondary,
  },
  contactButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.text,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  contactButtonText: {
    color: theme.background,
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    marginLeft: 8,
  },
  calendarSection: {
    marginBottom: 24,
  },
  durationSelector: {
    marginBottom: 24,
  },
  durationTitle: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: theme.text,
    marginBottom: 12,
  },
  durationOptions: {
    flexDirection: 'row',
    gap: 12,
  },
  durationOption: {
    flex: 1,
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  durationOptionActive: {
    backgroundColor: theme.text,
    borderColor: theme.text,
  },
  durationOptionText: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: theme.text,
    marginBottom: 4,
  },
  durationOptionTextActive: {
    color: theme.background,
  },
  durationPrice: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: theme.textSecondary,
    textAlign: 'center',
  },
  durationPriceActive: {
    color: theme.background,
  },
  monthNavigation: {
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingVertical: 12,
  },
  monthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  monthTitle: {
    fontSize: 18,
    fontFamily: 'Inter-Bold',
    color: theme.text,
  },
  monthNavButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: theme.background,
    borderWidth: 1,
    borderColor: theme.border,
  },
  monthTabs: {
    paddingHorizontal: 16,
  },
  monthTabsScroll: {
    flexDirection: 'row',
    gap: 8,
  },
  monthTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: theme.background,
    borderWidth: 1,
    borderColor: theme.border,
  },
  monthTabActive: {
    backgroundColor: theme.text,
    borderColor: theme.text,
  },
  monthTabText: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: theme.text,
  },
  monthTabTextActive: {
    color: theme.background,
  },
  calendarContainer: {
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
    borderTopWidth: 0,
    overflow: 'hidden',
  },
  dateSelectionInfo: {
    backgroundColor: theme.surface,
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: theme.border,
  },
  dateInfoText: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: theme.textSecondary,
    textAlign: 'center',
  },
  timeSelectionSection: {
    marginBottom: 24,
  },
  timeInputsContainer: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 12,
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
  timeInput: {
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    color: theme.text,
  },
  timeSelector: {
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    position: 'relative',
  },
  timeSelectorButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  timeSelectorText: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: theme.text,
  },
  timeSelectorPlaceholder: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    color: theme.textSecondary,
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
    maxHeight: 200,
    zIndex: 1000,
    shadowColor: theme.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  timeOption: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },
  timeOptionLast: {
    borderBottomWidth: 0,
  },
  timeOptionText: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    color: theme.text,
  },
  timeOptionHover: {
    backgroundColor: theme.background,
  },
  calculatedHours: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: theme.text,
    textAlign: 'center',
    backgroundColor: theme.surface,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.border,
  },
  quickAddHours: {
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
  },
  quickAddTitle: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: theme.text,
    marginBottom: 8,
  },
  quickAddDescription: {
    fontSize: 13,
    fontFamily: 'Inter-Regular',
    color: theme.textSecondary,
    marginBottom: 20,
    lineHeight: 18,
  },
  quickAddOptions: {
    flexDirection: 'row',
    gap: 12,
  },
  quickAddOption: {
    flex: 1,
    backgroundColor: theme.background,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 8,
    alignItems: 'center',
    minHeight: 70,
    justifyContent: 'center',
  },
  quickAddOptionActive: {
    backgroundColor: theme.text,
    borderColor: theme.text,
  },
  quickAddOptionText: {
    fontSize: 13,
    fontFamily: 'Inter-SemiBold',
    color: theme.text,
    marginBottom: 6,
    textAlign: 'center',
  },
  quickAddOptionTextActive: {
    color: theme.background,
  },
  quickAddOptionPrice: {
    fontSize: 11,
    fontFamily: 'Inter-Regular',
    color: theme.textSecondary,
    textAlign: 'center',
  },
  quickAddOptionPriceActive: {
    color: theme.background,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: 'Inter-Bold',
    color: theme.text,
    marginBottom: 16,
  },
  description: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    color: theme.text,
    lineHeight: 24,
    marginBottom: 24,
  },
  amenitiesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
  },
  amenityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.surface,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: theme.border,
  },
  amenityText: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: theme.text,
    marginLeft: 8,
  },
  houseRulesContainer: {
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
  },
  checkInOutContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  ruleItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
    flex: 1,
  },
  ruleContent: {
    marginLeft: 12,
    flex: 1,
  },
  ruleTitle: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: theme.text,
    marginBottom: 2,
  },
  ruleText: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: theme.textSecondary,
  },
  rulesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  ruleChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  ruleAllowed: {
    backgroundColor: theme.surface,
    borderColor: theme.text,
  },
  ruleNotAllowed: {
    backgroundColor: theme.surface,
    borderColor: theme.textSecondary,
  },
  ruleChipText: {
    fontSize: 12,
    fontFamily: 'Inter-SemiBold',
    marginLeft: 6,
  },
  additionalRules: {
    marginTop: 8,
  },
  additionalRulesTitle: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: theme.text,
    marginBottom: 8,
  },
  additionalRuleText: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: theme.textSecondary,
    marginBottom: 4,
    lineHeight: 20,
  },
  writeReviewButton: {
    backgroundColor: theme.text,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 24,
  },
  writeReviewButtonText: {
    color: theme.background,
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
  },
  writeReviewSection: {
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
  },
  writeReviewTitle: {
    fontSize: 18,
    fontFamily: 'Inter-Bold',
    color: theme.text,
    marginBottom: 16,
  },
  ratingSection: {
    marginBottom: 16,
  },
  ratingLabel: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: theme.text,
    marginBottom: 8,
  },
  starsContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  commentSection: {
    marginBottom: 16,
  },
  commentInput: {
    backgroundColor: theme.background,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    color: theme.text,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  reviewButtonsContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: theme.border,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: theme.text,
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
  },
  submitButton: {
    flex: 1,
    backgroundColor: theme.text,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  submitButtonText: {
    color: theme.background,
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
  },
  reviewsList: {
    marginBottom: 24,
  },
  emptyReviews: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  emptyReviewsText: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    color: theme.textSecondary,
    textAlign: 'center',
  },
  viewAllReviewsButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: theme.border,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 24,
  },
  viewAllReviewsText: {
    color: theme.text,
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
  },
  priceSection: {
    backgroundColor: theme.surface,
    padding: 24,
    borderTopWidth: 1,
    borderTopColor: theme.border,
    alignItems: 'center',
  },
  priceContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  price: {
    fontSize: 24,
    fontFamily: 'Inter-Bold',
    color: theme.text,
    textAlign: 'center',
  },
  priceUnit: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    color: theme.textSecondary,
  },
  totalPrice: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: theme.textSecondary,
    marginTop: 4,
    textAlign: 'center',
  },
  durationDisplay: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: theme.textSecondary,
    marginTop: 2,
    textAlign: 'center',
  },
  bookButton: {
    backgroundColor: theme.text,
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    width: '100%',
    alignItems: 'center',
    shadowColor: theme.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
  bookButtonText: {
    color: theme.background,
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.background,
  },
  loadingText: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    marginTop: 10,
  },
  retryButton: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
    marginTop: 10,
  },
  retryButtonText: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 18,
    fontFamily: 'Inter-Regular',
  },
});

export default function PropertyDetailsScreen() {
  const params = useLocalSearchParams();
  const id = params?.id as string;
  const { theme } = useTheme();
  const { user } = useAuth();
  const styles = createStyles(theme);
  const [isFavorite, setIsFavorite] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [selectedDates, setSelectedDates] = useState<{[key: string]: any}>({});
  const [checkInDate, setCheckInDate] = useState<string>('');
  const [checkOutDate, setCheckOutDate] = useState<string>('');
  const [selectedDuration, setSelectedDuration] = useState<4 | 6 | 12 | 'full'>('full');
  const [checkInTime, setCheckInTime] = useState<string>('15:00');
  const [checkOutTime, setCheckOutTime] = useState<string>('11:00');
  const [showWriteReview, setShowWriteReview] = useState(false);
  const [rating, setRating] = useState(0);
  const [reviewComment, setReviewComment] = useState('');
  const [currentMonth, setCurrentMonth] = useState(new Date().toISOString().slice(0, 7));
  const [showCheckInDropdown, setShowCheckInDropdown] = useState(false);
  const [showCheckOutDropdown, setShowCheckOutDropdown] = useState(false);
  const [selectedExtraHours, setSelectedExtraHours] = useState<number>(0);
  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    if (id) {
      loadProperty();
    } else {
      setError('No property ID provided');
      setLoading(false);
    }
  }, [id]);

  const loadProperty = async () => {
    try {
      setLoading(true);
      setError(null);
      const properties = await fetchActiveProperties();
      const foundProperty = properties.find(p => p.id === id);
      if (foundProperty) {
        setProperty(foundProperty);
      } else {
        setError('Property not found');
      }
    } catch (err) {
      console.error('Error loading property:', err);
      setError('Failed to load property details');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.text} />
          <Text style={[styles.loadingText, { color: theme.text }]}>Loading property details...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !property) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={styles.errorContainer}>
          <Text style={[styles.errorText, { color: theme.text }]}>{error || 'Property not found'}</Text>
          <TouchableOpacity 
            style={[styles.retryButton, { backgroundColor: theme.text }]}
            onPress={loadProperty}
          >
            <Text style={[styles.retryButtonText, { color: theme.background }]}>Retry</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const amenityIcons: { [key: string]: any } = {
    'WiFi': Wifi,
    'Kitchen': Utensils,
    'Parking': Car,
    'Air Conditioning': Snowflake,
    'Ocean View': MapPin,
    'Beach Access': MapPin,
    'Fireplace': MapPin,
    'Mountain View': MapPin,
    'Hiking Trails': MapPin,
    'Hot Tub': MapPin,
    'Gym Access': MapPin,
    'Rooftop': MapPin,
  };

  const handleContactHost = async () => {
    if (!user?.id) {
      Alert.alert('Login Required', 'Please log in to contact the host');
      return;
    }

    try {
      const conversationId = await getOrCreateConversation(user.id, property.hostId);
      router.push(`/chat/${conversationId}`);
    } catch (error) {
      console.error('Error creating conversation:', error);
      Alert.alert('Error', 'Failed to start conversation. Please try again.');
    }
  };

  const handleSubmitReview = () => {
    if (rating === 0) {
      Alert.alert('Error', 'Please select a rating');
      return;
    }
    if (!reviewComment.trim()) {
      Alert.alert('Error', 'Please write a comment');
      return;
    }

    Alert.alert('Success', 'Your review has been submitted!');
    setRating(0);
    setReviewComment('');
    setShowWriteReview(false);
  };

  const renderStars = (currentRating: number, onPress?: (rating: number) => void) => {
    return Array.from({ length: 5 }, (_, index) => (
      <TouchableOpacity
        key={index}
        onPress={() => onPress?.(index + 1)}
        disabled={!onPress}
      >
        <Star
          size={onPress ? 24 : 16}
          color={index < currentRating ? '#FFD700' : theme.border}
          fill={index < currentRating ? '#FFD700' : 'transparent'}
        />
      </TouchableOpacity>
    ));
  };

  const onDayPress = (day: any) => {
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

  const calculateTotalHours = () => {
    if (!checkInDate || !checkOutDate) return 0;
    
    const checkInDateTime = new Date(`${checkInDate}T${convertTo24Hour(checkInTime)}`);
    const checkOutDateTime = new Date(`${checkOutDate}T${convertTo24Hour(checkOutTime)}`);
    
    const hoursDiff = (checkOutDateTime.getTime() - checkInDateTime.getTime()) / (1000 * 60 * 60);
    return Math.max(Math.round(hoursDiff * 2) / 2, 0.5); // Round to nearest 0.5 hour
  };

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

  const handleQuickAddHours = (hours: number) => {
    if (!checkInDate || !checkOutDate) return;
    
    setSelectedExtraHours(hours);
    
    if (hours > 0) {
      // Calculate new checkout time by adding hours to the base checkout
      const baseCheckOut = new Date(`${checkOutDate}T${convertTo24Hour('11:00 AM')}`);
      const newCheckOut = new Date(baseCheckOut.getTime() + (hours * 60 * 60 * 1000));
      
      const newHour = newCheckOut.getHours();
      const newMinute = newCheckOut.getMinutes();
      const hour12 = newHour === 0 ? 12 : newHour > 12 ? newHour - 12 : newHour;
      const ampm = newHour < 12 ? 'AM' : 'PM';
      const newTimeString = `${hour12}:${newMinute.toString().padStart(2, '0')} ${ampm}`;
      
      setCheckOutTime(newTimeString);
    } else {
      // Reset to default checkout time when no extra hours
      setCheckOutTime('11:00 AM');
    }
  };

  const calculatePrice = () => {
    const totalHours = calculateTotalHours();
    
    // If no specific times are set, treat as full days
    if (checkInTime === '15:00' && checkOutTime === '11:00') {
      const days = Math.ceil((new Date(checkOutDate).getTime() - new Date(checkInDate).getTime()) / (1000 * 60 * 60 * 24));
      return days * property.price;
    }
    
    // Check if it's exactly 4, 6, or 12 hours for special pricing
    if (selectedExtraHours > 0) {
      const baseDays = Math.ceil((new Date(checkOutDate).getTime() - new Date(checkInDate).getTime()) / (1000 * 60 * 60 * 24));
      const basePrice = baseDays * property.price;
      
      if (selectedExtraHours === 4) {
        return basePrice + (selectedExtraHours * property.hourlyPricing.fourHours);
      } else if (selectedExtraHours === 6) {
        return basePrice + (selectedExtraHours * property.hourlyPricing.sixHours);
      } else if (selectedExtraHours === 12) {
        return basePrice + (selectedExtraHours * property.hourlyPricing.twelveHours);
      }
    }
    
    // Default calculation for custom times
    const fullDays = Math.floor(totalHours / 24);
    const remainingHours = totalHours % 24;
    let totalPrice = fullDays * property.price;
    
    if (remainingHours > 0) {
      // Use average hourly rate for custom times
      const avgHourlyRate = (property.hourlyPricing.fourHours + property.hourlyPricing.sixHours + property.hourlyPricing.twelveHours) / 3;
      totalPrice += avgHourlyRate * remainingHours;
    }
    
    return totalPrice;
  };

  const formatDuration = () => {
    const totalHours = calculateTotalHours();
    
    // If using default times, show as days
    if (checkInTime === '15:00' && checkOutTime === '11:00') {
      const days = Math.ceil((new Date(checkOutDate).getTime() - new Date(checkInDate).getTime()) / (1000 * 60 * 60 * 24));
      return `${days} day${days > 1 ? 's' : ''}`;
    }
    
    // If extra hours were added, show base days + extra hours
    if (selectedExtraHours > 0) {
      const baseDays = Math.ceil((new Date(checkOutDate).getTime() - new Date(checkInDate).getTime()) / (1000 * 60 * 60 * 24));
      return `${baseDays} day${baseDays > 1 ? 's' : ''} + ${selectedExtraHours} hours`;
    }
    
    // For custom times, show total hours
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

  const getMonthName = (monthString: string) => {
    const date = new Date(monthString + '-01');
    return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  };

  const getNextMonth = (monthString: string) => {
    const date = new Date(monthString + '-01');
    date.setMonth(date.getMonth() + 1);
    return date.toISOString().slice(0, 7);
  };

  const getPrevMonth = (monthString: string) => {
    const date = new Date(monthString + '-01');
    date.setMonth(date.getMonth() - 1);
    return date.toISOString().slice(0, 7);
  };

  const generateMonthTabs = () => {
    const months = [];
    const currentDate = new Date();
    
    for (let i = 0; i < 12; i++) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth() + i, 1);
      const monthString = date.toISOString().slice(0, 7);
      months.push({
        key: monthString,
        name: date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
      });
    }
    
    return months;
  };

  const handleImageScroll = (event: any) => {
    const scrollPosition = event.nativeEvent.contentOffset.x;
    const imageIndex = Math.round(scrollPosition / width);
    setCurrentImageIndex(imageIndex);
  };

  const navigateToImage = (direction: 'prev' | 'next') => {
    if (!property?.images) return;
    
    let newIndex;
    if (direction === 'prev') {
      newIndex = currentImageIndex > 0 ? currentImageIndex - 1 : property.images.length - 1;
    } else {
      newIndex = currentImageIndex < property.images.length - 1 ? currentImageIndex + 1 : 0;
    }
    
    setCurrentImageIndex(newIndex);
  };
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerButton} onPress={() => router.back()}>
          <ArrowLeft size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <View style={styles.headerButtonGroup}>
          <TouchableOpacity style={styles.headerButton}>
            <Share size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.headerButton}
            onPress={() => setIsFavorite(!isFavorite)}
          >
            <Heart 
              size={24} 
              color={isFavorite ? '#FF0000' : '#FFFFFF'} 
              fill={isFavorite ? '#FF0000' : 'transparent'}
            />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.imageContainer}>
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onScroll={handleImageScroll}
            scrollEventThrottle={16}
            style={styles.imageScrollView}
          >
            {property.images.map((imageUri, index) => (
              <Image key={index} source={{ uri: imageUri }} style={styles.image} />
            ))}
          </ScrollView>
          
          {property.images.length > 1 && (
            <>
              <TouchableOpacity 
                style={[styles.imageNavButton, styles.imageNavButtonLeft]}
                onPress={() => navigateToImage('prev')}
              >
                <ChevronLeft size={24} color="#FFFFFF" />
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.imageNavButton, styles.imageNavButtonRight]}
                onPress={() => navigateToImage('next')}
              >
                <ChevronRight size={24} color="#FFFFFF" />
              </TouchableOpacity>
            </>
          )}
          
          <View style={styles.imageIndicator}>
            <Text style={styles.imageIndicatorText}>
              {currentImageIndex + 1} / {property.images.length}
            </Text>
          </View>
        </View>

        <View style={styles.content}>
          <View style={styles.titleSection}>
            <Text style={styles.propertyName}>{property.name}</Text>
            <View style={styles.locationContainer}>
              <MapPin size={16} color={theme.textSecondary} />
              <Text style={styles.locationText}>{property.location}</Text>
            </View>
            <View style={styles.ratingContainer}>
              <Star size={16} color={theme.text} fill={theme.text} />
              <Text style={styles.ratingText}>{property.rating}</Text>
              <Text style={styles.reviewsText}> ({property.reviews} reviews)</Text>
            </View>
          </View>

          <View style={styles.hostSection}>
            <TouchableOpacity 
              style={styles.hostClickableArea}
              onPress={() => router.push(`/host/${property.hostId}`)}
            >
              <Image source={{ uri: property.hostAvatar }} style={styles.hostAvatar} />
              <View style={styles.hostInfo}>
                <Text style={styles.hostName}>Hosted by {property.hostName}</Text>
                <Text style={styles.hostLabel}>Superhost</Text>
              </View>
            </TouchableOpacity>
            <TouchableOpacity style={styles.contactButton} onPress={handleContactHost}>
              <MessageCircle size={16} color={theme.background} />
              <Text style={styles.contactButtonText}>Contact</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.sectionTitle}>Select dates</Text>
          
          <View style={styles.calendarSection}>
            <View style={styles.monthNavigation}>
              <View style={styles.monthHeader}>
                <TouchableOpacity 
                  style={styles.monthNavButton}
                  onPress={() => setCurrentMonth(getPrevMonth(currentMonth))}
                >
                  <ChevronLeft size={20} color={theme.text} />
                </TouchableOpacity>
                <Text style={styles.monthTitle}>{getMonthName(currentMonth)}</Text>
                <TouchableOpacity 
                  style={styles.monthNavButton}
                  onPress={() => setCurrentMonth(getNextMonth(currentMonth))}
                >
                  <ChevronRight size={20} color={theme.text} />
                </TouchableOpacity>
              </View>
              
              <View style={styles.monthTabs}>
                <ScrollView 
                  horizontal 
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.monthTabsScroll}
                >
                  {generateMonthTabs().map((month) => {
                    const isActive = currentMonth === month.key;
                    return (
                      <TouchableOpacity
                        key={month.key}
                        style={[styles.monthTab, isActive && styles.monthTabActive]}
                        onPress={() => setCurrentMonth(month.key)}
                      >
                        <Text style={[styles.monthTabText, isActive && styles.monthTabTextActive]}>
                          {month.name}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              </View>
            </View>
            
            <View style={styles.calendarContainer}>
              <Calendar
                onDayPress={onDayPress}
                markingType="period"
                markedDates={selectedDates}
                minDate={new Date().toISOString().split('T')[0]}
                current={currentMonth + '-01'}
                hideArrows={true}
                disableMonthChange={true}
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
          </View>

          {checkInDate && checkOutDate && (
            <View style={styles.timeSelectionSection}>
              <Text style={styles.sectionTitle}>Select Times</Text>
              <View style={styles.timeInputsContainer}>
                <View style={styles.timeInputGroup}>
                  <Text style={styles.timeLabel}>Check-in Time</Text>
                  <View style={styles.timeSelector}>
                    <TouchableOpacity 
                      style={styles.timeSelectorButton}
                      onPress={() => setShowCheckInDropdown(!showCheckInDropdown)}
                    >
                      <Text style={checkInTime ? styles.timeSelectorText : styles.timeSelectorPlaceholder}>
                        {checkInTime || 'Select time'}
                      </Text>
                      <ChevronRight size={16} color={theme.textSecondary} />
                    </TouchableOpacity>
                    {showCheckInDropdown && (
                      <View style={styles.timeDropdown}>
                        <ScrollView style={{ maxHeight: 200 }}>
                          {timeOptions.map((time, index) => (
                            <TouchableOpacity
                              key={time}
                              style={[styles.timeOption, index === timeOptions.length - 1 && styles.timeOptionLast]}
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
                  <Text style={styles.timeLabel}>Check-out Time</Text>
                  <View style={styles.timeSelector}>
                    <TouchableOpacity 
                      style={styles.timeSelectorButton}
                      onPress={() => setShowCheckOutDropdown(!showCheckOutDropdown)}
                    >
                      <Text style={checkOutTime ? styles.timeSelectorText : styles.timeSelectorPlaceholder}>
                        {checkOutTime || 'Select time'}
                      </Text>
                      <ChevronRight size={16} color={theme.textSecondary} />
                    </TouchableOpacity>
                    {showCheckOutDropdown && (
                      <View style={styles.timeDropdown}>
                        <ScrollView style={{ maxHeight: 200 }}>
                          {timeOptions.map((time, index) => (
                            <TouchableOpacity
                              key={time}
                              style={[styles.timeOption, index === timeOptions.length - 1 && styles.timeOptionLast]}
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
                      <Text>+${4 * property.hourlyPricing.fourHours}</Text>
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
                      <Text>+${6 * property.hourlyPricing.sixHours}</Text>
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
                      <Text>+${12 * property.hourlyPricing.twelveHours}</Text>
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          )}

          <Text style={styles.sectionTitle}>About this place</Text>
          <Text style={styles.description}>{property.description}</Text>

          <Text style={styles.sectionTitle}>What this place offers</Text>
          <View style={styles.amenitiesGrid}>
            {property.amenities.map((amenity, index) => {
              const IconComponent = amenityIcons[amenity] || Wifi;
              return (
                <View key={index} style={styles.amenityItem}>
                  <IconComponent size={16} color={theme.text} />
                  <Text style={styles.amenityText}>{amenity}</Text>
                </View>
              );
            })}
          </View>

          <Text style={styles.sectionTitle}>House Rules</Text>
          <View style={styles.houseRulesContainer}>
            <View style={styles.checkInOutContainer}>
              <View style={styles.ruleItem}>
                <Clock size={16} color={theme.text} />
                <View style={styles.ruleContent}>
                  <Text style={styles.ruleTitle}>Check-in</Text>
                  <Text style={styles.ruleText}>{property.houseRules.checkIn}</Text>
                </View>
              </View>
              <View style={styles.ruleItem}>
                <Clock size={16} color={theme.text} />
                <View style={styles.ruleContent}>
                  <Text style={styles.ruleTitle}>Check-out</Text>
                  <Text style={styles.ruleText}>{property.houseRules.checkOut}</Text>
                </View>
              </View>
            </View>

            <View style={styles.ruleItem}>
              <Users size={16} color={theme.text} />
              <View style={styles.ruleContent}>
                <Text style={styles.ruleTitle}>Maximum guests</Text>
                <Text style={styles.ruleText}>{property.houseRules.maxGuests} guests</Text>
              </View>
            </View>

            <View style={styles.ruleItem}>
              <Volume2 size={16} color={theme.text} />
              <View style={styles.ruleContent}>
                <Text style={styles.ruleTitle}>Quiet hours</Text>
                <Text style={styles.ruleText}>{property.houseRules.quietHours}</Text>
              </View>
            </View>

            <View style={styles.rulesGrid}>
              <View style={[styles.ruleChip, property.houseRules.smokingAllowed ? styles.ruleAllowed : styles.ruleNotAllowed]}>
                <Cigarette size={14} color={property.houseRules.smokingAllowed ? theme.text : theme.textSecondary} />
                <Text style={[styles.ruleChipText, { color: property.houseRules.smokingAllowed ? theme.text : theme.textSecondary }]}>
                  {property.houseRules.smokingAllowed ? 'Smoking allowed' : 'No smoking'}
                </Text>
              </View>

              <View style={[styles.ruleChip, property.houseRules.petsAllowed ? styles.ruleAllowed : styles.ruleNotAllowed]}>
                <PawPrint size={14} color={property.houseRules.petsAllowed ? theme.text : theme.textSecondary} />
                <Text style={[styles.ruleChipText, { color: property.houseRules.petsAllowed ? theme.text : theme.textSecondary }]}>
                  {property.houseRules.petsAllowed ? 'Pets allowed' : 'No pets'}
                </Text>
              </View>

              <View style={[styles.ruleChip, property.houseRules.partiesAllowed ? styles.ruleAllowed : styles.ruleNotAllowed]}>
                <Music size={14} color={property.houseRules.partiesAllowed ? theme.text : theme.textSecondary} />
                <Text style={[styles.ruleChipText, { color: property.houseRules.partiesAllowed ? theme.text : theme.textSecondary }]}>
                  {property.houseRules.partiesAllowed ? 'Parties allowed' : 'No parties'}
                </Text>
              </View>
            </View>

            {property.houseRules.additionalRules.length > 0 && (
              <View style={styles.additionalRules}>
                <Text style={styles.additionalRulesTitle}>Additional rules:</Text>
                {property.houseRules.additionalRules.map((rule, index) => (
                  <Text key={index} style={styles.additionalRuleText}>• {rule}</Text>
                ))}
              </View>
            )}
          </View>

          <Text style={styles.sectionTitle}>Reviews ({property.reviews})</Text>
          
          <View style={styles.reviewsList}>
            <Text style={styles.emptyReviewsText}>
              {property.reviews > 0 ? (
                'Reviews feature coming soon!'
              ) : (
                'No reviews yet. Be the first to share your experience!'
              )}
            </Text>
          </View>

          {property.reviews > 3 && (
            <TouchableOpacity 
              style={styles.viewAllReviewsButton}
              onPress={() => router.push(`/reviews/${property.id}`)}
            >
              <Text style={styles.viewAllReviewsText}>View All Reviews</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>

      {checkInDate && checkOutDate && (
        <View style={styles.priceSection}>
          <View style={styles.priceContainer}>
            <Text style={styles.price}>
              ${Math.round(calculatePrice())}
            </Text>
            <Text style={styles.durationDisplay}>
              {formatDuration()}
            </Text>
            <Text style={styles.totalPrice}>
              Total for your stay
            </Text>
          </View>
          
          {checkInDate && checkOutDate && (
            <TouchableOpacity style={styles.bookButton}>
            <Text style={styles.bookButtonText}>Reserve</Text>
          </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  );
}