import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Star, Send } from 'lucide-react-native';
import { ReviewCard } from '@/components/ReviewCard';
import { mockReviews, mockProperties } from '@/data/mockData';

export default function ReviewsScreen() {
  const { propertyId } = useLocalSearchParams();
  const { theme } = useTheme();
  const { user } = useAuth();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [showWriteReview, setShowWriteReview] = useState(false);

  const property = mockProperties.find(p => p.id === propertyId);
  const propertyReviews = mockReviews.filter(review => review.propertyId === propertyId);

  const handleSubmitReview = () => {
    if (rating === 0) {
      Alert.alert('Error', 'Please select a rating');
      return;
    }
    if (!comment.trim()) {
      Alert.alert('Error', 'Please write a comment');
      return;
    }

    Alert.alert('Success', 'Your review has been submitted!');
    setRating(0);
    setComment('');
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
          size={24}
          color={index < currentRating ? '#FFD700' : theme.border}
          fill={index < currentRating ? '#FFD700' : 'transparent'}
        />
      </TouchableOpacity>
    ));
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 24,
      paddingVertical: 16,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    headerLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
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
    writeReviewButton: {
      backgroundColor: theme.text,
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 20,
    },
    writeReviewButtonText: {
      color: theme.background,
      fontSize: 14,
      fontFamily: 'Inter-SemiBold',
    },
    content: {
      paddingHorizontal: 24,
      paddingTop: 24,
    },
    propertyInfo: {
      marginBottom: 24,
      paddingBottom: 24,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    propertyName: {
      fontSize: 18,
      fontFamily: 'Inter-Bold',
      color: theme.text,
      marginBottom: 8,
    },
    ratingOverview: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    overallRating: {
      fontSize: 16,
      fontFamily: 'Inter-Bold',
      color: theme.text,
      marginLeft: 8,
    },
    reviewCount: {
      fontSize: 14,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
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
    submitButton: {
      backgroundColor: theme.text,
      paddingVertical: 12,
      borderRadius: 12,
      alignItems: 'center',
      flexDirection: 'row',
      justifyContent: 'center',
    },
    submitButtonText: {
      color: theme.background,
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      marginLeft: 8,
    },
    reviewsSection: {
      marginBottom: 100,
    },
    sectionTitle: {
      fontSize: 18,
      fontFamily: 'Inter-Bold',
      color: theme.text,
      marginBottom: 16,
    },
    emptyState: {
      alignItems: 'center',
      paddingVertical: 32,
    },
    emptyText: {
      fontSize: 16,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      textAlign: 'center',
    },
  });

  if (!property) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>Property not found</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <ArrowLeft size={24} color={theme.text} />
          </TouchableOpacity>
          <Text style={styles.title}>Reviews</Text>
        </View>
        {!showWriteReview && (
          <TouchableOpacity 
            style={styles.writeReviewButton}
            onPress={() => setShowWriteReview(true)}
          >
            <Text style={styles.writeReviewButtonText}>Write Review</Text>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.propertyInfo}>
          <Text style={styles.propertyName}>{property.name}</Text>
          <View style={styles.ratingOverview}>
            <Star size={16} color="#FFD700" fill="#FFD700" />
            <Text style={styles.overallRating}>{property.rating}</Text>
            <Text style={styles.reviewCount}> ({property.reviews} reviews)</Text>
          </View>
        </View>

        {showWriteReview && (
          <View style={styles.writeReviewSection}>
            <Text style={styles.writeReviewTitle}>Write a Review</Text>
            
            <View style={styles.ratingSection}>
              <Text style={styles.ratingLabel}>Rating</Text>
              <View style={styles.starsContainer}>
                {renderStars(rating, setRating)}
              </View>
            </View>

            <View style={styles.commentSection}>
              <Text style={styles.ratingLabel}>Comment</Text>
              <TextInput
                style={styles.commentInput}
                value={comment}
                onChangeText={setComment}
                placeholder="Share your experience..."
                placeholderTextColor={theme.textSecondary}
                multiline
              />
            </View>

            <TouchableOpacity style={styles.submitButton} onPress={handleSubmitReview}>
              <Send size={16} color={theme.background} />
              <Text style={styles.submitButtonText}>Submit Review</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.reviewsSection}>
          <Text style={styles.sectionTitle}>
            All Reviews ({propertyReviews.length})
          </Text>
          
          {propertyReviews.length > 0 ? (
            propertyReviews.map((review) => (
              <ReviewCard key={review.id} review={review} />
            ))
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>
                No reviews yet.{'\n'}
                Be the first to share your experience!
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}