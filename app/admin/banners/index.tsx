import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Image, Alert, Modal } from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Plus, CreditCard as Edit, Trash2, Eye, EyeOff, ChevronUp, ChevronDown, Save, X } from 'lucide-react-native';

interface Banner {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  actionText: string;
  actionUrl: string;
  isActive: boolean;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export default function AdminBannersScreen() {
  const { theme } = useTheme();
  const [banners, setBanners] = useState<Banner[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingBanner, setEditingBanner] = useState<Banner | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    subtitle: '',
    imageUrl: '',
    actionText: '',
    actionUrl: '',
  });

  useEffect(() => {
    fetchBanners();
  }, []);

  const fetchBanners = async () => {
    // Mock data for now - in real app, fetch from Supabase
    const mockBanners: Banner[] = [
      {
        id: '1',
        title: 'Discover Amazing Places',
        subtitle: 'Book unique stays around the world',
        imageUrl: 'https://images.pexels.com/photos/1643383/pexels-photo-1643383.jpeg?auto=compress&cs=tinysrgb&w=800',
        actionText: 'Explore Now',
        actionUrl: '/search',
        isActive: true,
        order: 1,
        createdAt: '2024-01-01',
        updatedAt: '2024-01-01',
      },
      {
        id: '2',
        title: 'Become a Host',
        subtitle: 'Earn money by hosting travelers',
        imageUrl: 'https://images.pexels.com/photos/1396122/pexels-photo-1396122.jpeg?auto=compress&cs=tinysrgb&w=800',
        actionText: 'Start Hosting',
        actionUrl: '/become-host',
        isActive: true,
        order: 2,
        createdAt: '2024-01-02',
        updatedAt: '2024-01-02',
      },
      {
        id: '3',
        title: 'Special Offers',
        subtitle: 'Save up to 30% on your next booking',
        imageUrl: 'https://images.pexels.com/photos/1029599/pexels-photo-1029599.jpeg?auto=compress&cs=tinysrgb&w=800',
        actionText: 'View Deals',
        actionUrl: '/search',
        isActive: false,
        order: 3,
        createdAt: '2024-01-03',
        updatedAt: '2024-01-03',
      },
    ];

    setBanners(mockBanners);
  };

  const handleCreateBanner = () => {
    if (!formData.title || !formData.subtitle || !formData.imageUrl || !formData.actionText) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    const newBanner: Banner = {
      id: Date.now().toString(),
      title: formData.title,
      subtitle: formData.subtitle,
      imageUrl: formData.imageUrl,
      actionText: formData.actionText,
      actionUrl: formData.actionUrl || '/search',
      isActive: true,
      order: banners.length + 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setBanners(prev => [...prev, newBanner]);
    setShowCreateModal(false);
    resetForm();
    Alert.alert('Success', 'Banner created successfully!');
  };

  const handleEditBanner = (banner: Banner) => {
    setEditingBanner(banner);
    setFormData({
      title: banner.title,
      subtitle: banner.subtitle,
      imageUrl: banner.imageUrl,
      actionText: banner.actionText,
      actionUrl: banner.actionUrl,
    });
    setShowCreateModal(true);
  };

  const handleUpdateBanner = () => {
    if (!editingBanner) return;

    if (!formData.title || !formData.subtitle || !formData.imageUrl || !formData.actionText) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    const updatedBanner: Banner = {
      ...editingBanner,
      title: formData.title,
      subtitle: formData.subtitle,
      imageUrl: formData.imageUrl,
      actionText: formData.actionText,
      actionUrl: formData.actionUrl || '/search',
      updatedAt: new Date().toISOString(),
    };

    setBanners(prev => prev.map(banner => 
      banner.id === editingBanner.id ? updatedBanner : banner
    ));
    
    setShowCreateModal(false);
    setEditingBanner(null);
    resetForm();
    Alert.alert('Success', 'Banner updated successfully!');
  };

  const handleDeleteBanner = (bannerId: string) => {
    Alert.alert(
      'Delete Banner',
      'Are you sure you want to delete this banner?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setBanners(prev => prev.filter(banner => banner.id !== bannerId));
            Alert.alert('Success', 'Banner deleted successfully!');
          }
        }
      ]
    );
  };

  const handleToggleActive = (bannerId: string) => {
    setBanners(prev => prev.map(banner =>
      banner.id === bannerId ? { ...banner, isActive: !banner.isActive } : banner
    ));
  };

  const handleMoveUp = (bannerId: string) => {
    setBanners(prev => {
      const bannerIndex = prev.findIndex(b => b.id === bannerId);
      if (bannerIndex <= 0) return prev;

      const newBanners = [...prev];
      [newBanners[bannerIndex], newBanners[bannerIndex - 1]] = [newBanners[bannerIndex - 1], newBanners[bannerIndex]];
      
      // Update order values
      newBanners.forEach((banner, index) => {
        banner.order = index + 1;
      });

      return newBanners;
    });
  };

  const handleMoveDown = (bannerId: string) => {
    setBanners(prev => {
      const bannerIndex = prev.findIndex(b => b.id === bannerId);
      if (bannerIndex >= prev.length - 1) return prev;

      const newBanners = [...prev];
      [newBanners[bannerIndex], newBanners[bannerIndex + 1]] = [newBanners[bannerIndex + 1], newBanners[bannerIndex]];
      
      // Update order values
      newBanners.forEach((banner, index) => {
        banner.order = index + 1;
      });

      return newBanners;
    });
  };

  const resetForm = () => {
    setFormData({
      title: '',
      subtitle: '',
      imageUrl: '',
      actionText: '',
      actionUrl: '',
    });
  };

  const handleCloseModal = () => {
    setShowCreateModal(false);
    setEditingBanner(null);
    resetForm();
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
    createButton: {
      backgroundColor: theme.text,
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 20,
      flexDirection: 'row',
      alignItems: 'center',
    },
    createButtonText: {
      color: theme.background,
      fontSize: 14,
      fontFamily: 'Inter-SemiBold',
      marginLeft: 8,
    },
    content: {
      paddingHorizontal: 24,
      paddingTop: 24,
    },
    statsContainer: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 16,
      padding: 20,
      marginBottom: 24,
    },
    statsTitle: {
      fontSize: 18,
      fontFamily: 'Inter-Bold',
      color: theme.text,
      marginBottom: 16,
      textAlign: 'center',
    },
    statsGrid: {
      flexDirection: 'row',
      justifyContent: 'space-around',
    },
    statItem: {
      alignItems: 'center',
    },
    statNumber: {
      fontSize: 20,
      fontFamily: 'Inter-Bold',
      color: theme.text,
      marginBottom: 4,
    },
    statLabel: {
      fontSize: 12,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      textAlign: 'center',
    },
    bannersList: {
      gap: 16,
      paddingBottom: 140,
    },
    bannerCard: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 16,
      overflow: 'hidden',
      shadowColor: theme.shadow,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 4,
    },
    bannerCardInactive: {
      opacity: 0.6,
    },
    bannerPreview: {
      height: 120,
      position: 'relative',
    },
    bannerPreviewImage: {
      width: '100%',
      height: '100%',
      backgroundColor: theme.border,
    },
    bannerPreviewOverlay: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.4)',
      justifyContent: 'center',
      alignItems: 'center',
      padding: 16,
    },
    bannerPreviewTitle: {
      fontSize: 16,
      fontFamily: 'Inter-Bold',
      color: '#FFFFFF',
      textAlign: 'center',
      marginBottom: 4,
    },
    bannerPreviewSubtitle: {
      fontSize: 12,
      fontFamily: 'Inter-Regular',
      color: '#FFFFFF',
      textAlign: 'center',
      opacity: 0.9,
    },
    bannerInfo: {
      padding: 16,
    },
    bannerHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 8,
    },
    bannerTitle: {
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      flex: 1,
    },
    statusBadge: {
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 12,
    },
    statusBadgeActive: {
      backgroundColor: '#10B981',
    },
    statusBadgeInactive: {
      backgroundColor: '#6B7280',
    },
    statusText: {
      fontSize: 12,
      fontFamily: 'Inter-SemiBold',
      color: '#FFFFFF',
    },
    bannerDetails: {
      marginBottom: 12,
    },
    detailRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 4,
    },
    detailLabel: {
      fontSize: 14,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
    },
    detailValue: {
      fontSize: 14,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
    },
    bannerActions: {
      flexDirection: 'row',
      gap: 8,
    },
    actionButton: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 8,
      borderRadius: 8,
      borderWidth: 1,
    },
    editButton: {
      backgroundColor: theme.text,
      borderColor: theme.text,
    },
    toggleButton: {
      backgroundColor: 'transparent',
      borderColor: theme.border,
    },
    deleteButton: {
      backgroundColor: 'transparent',
      borderColor: '#EF4444',
    },
    orderButton: {
      backgroundColor: 'transparent',
      borderColor: theme.border,
      flex: 0,
      paddingHorizontal: 8,
    },
    actionButtonText: {
      fontSize: 12,
      fontFamily: 'Inter-SemiBold',
      marginLeft: 4,
    },
    editButtonText: {
      color: theme.background,
    },
    toggleButtonText: {
      color: theme.text,
    },
    deleteButtonText: {
      color: '#EF4444',
    },
    modal: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    modalContent: {
      backgroundColor: theme.background,
      borderRadius: 16,
      padding: 24,
      margin: 20,
      width: '90%',
      maxWidth: 500,
      maxHeight: '80%',
    },
    modalHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 20,
    },
    modalTitle: {
      fontSize: 20,
      fontFamily: 'Inter-Bold',
      color: theme.text,
    },
    closeButton: {
      padding: 8,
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
      paddingVertical: 12,
      fontSize: 16,
      fontFamily: 'Inter-Regular',
      color: theme.text,
    },
    textArea: {
      minHeight: 80,
      textAlignVertical: 'top',
    },
    imagePreview: {
      width: '100%',
      height: 120,
      borderRadius: 12,
      backgroundColor: theme.border,
      marginTop: 8,
    },
    modalActions: {
      flexDirection: 'row',
      gap: 12,
      marginTop: 20,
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
    saveButton: {
      flex: 1,
      backgroundColor: theme.text,
      paddingVertical: 12,
      borderRadius: 12,
      alignItems: 'center',
      flexDirection: 'row',
      justifyContent: 'center',
    },
    saveButtonText: {
      color: theme.background,
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      marginLeft: 8,
    },
    emptyState: {
      alignItems: 'center',
      paddingVertical: 64,
    },
    emptyText: {
      fontSize: 16,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      textAlign: 'center',
      marginTop: 16,
    },
  });

  const activeBanners = banners.filter(b => b.isActive);
  const inactiveBanners = banners.filter(b => !b.isActive);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <ArrowLeft size={24} color={theme.text} />
          </TouchableOpacity>
          <Text style={styles.title}>Advertising Banners</Text>
        </View>
        <TouchableOpacity 
          style={styles.createButton}
          onPress={() => setShowCreateModal(true)}
        >
          <Plus size={16} color={theme.background} />
          <Text style={styles.createButtonText}>Create Banner</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.statsContainer}>
          <Text style={styles.statsTitle}>Banner Overview</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{banners.length}</Text>
              <Text style={styles.statLabel}>Total Banners</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{activeBanners.length}</Text>
              <Text style={styles.statLabel}>Active</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{inactiveBanners.length}</Text>
              <Text style={styles.statLabel}>Inactive</Text>
            </View>
          </View>
        </View>

        {banners.length > 0 ? (
          <View style={styles.bannersList}>
            {banners.sort((a, b) => a.order - b.order).map((banner, index) => (
              <View 
                key={banner.id} 
                style={[styles.bannerCard, !banner.isActive && styles.bannerCardInactive]}
              >
                <View style={styles.bannerPreview}>
                  <Image source={{ uri: banner.imageUrl }} style={styles.bannerPreviewImage} />
                  <View style={styles.bannerPreviewOverlay}>
                    <Text style={styles.bannerPreviewTitle}>{banner.title}</Text>
                    <Text style={styles.bannerPreviewSubtitle}>{banner.subtitle}</Text>
                  </View>
                </View>

                <View style={styles.bannerInfo}>
                  <View style={styles.bannerHeader}>
                    <Text style={styles.bannerTitle}>{banner.title}</Text>
                    <View style={[
                      styles.statusBadge,
                      banner.isActive ? styles.statusBadgeActive : styles.statusBadgeInactive
                    ]}>
                      <Text style={styles.statusText}>
                        {banner.isActive ? 'ACTIVE' : 'INACTIVE'}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.bannerDetails}>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Action Text</Text>
                      <Text style={styles.detailValue}>{banner.actionText}</Text>
                    </View>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Action URL</Text>
                      <Text style={styles.detailValue}>{banner.actionUrl}</Text>
                    </View>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Order</Text>
                      <Text style={styles.detailValue}>#{banner.order}</Text>
                    </View>
                  </View>

                  <View style={styles.bannerActions}>
                    <TouchableOpacity 
                      style={[styles.actionButton, styles.orderButton]}
                      onPress={() => handleMoveUp(banner.id)}
                      disabled={index === 0}
                    >
                      <ChevronUp size={16} color={index === 0 ? theme.textSecondary : theme.text} />
                    </TouchableOpacity>
                    
                    <TouchableOpacity 
                      style={[styles.actionButton, styles.orderButton]}
                      onPress={() => handleMoveDown(banner.id)}
                      disabled={index === banners.length - 1}
                    >
                      <ChevronDown size={16} color={index === banners.length - 1 ? theme.textSecondary : theme.text} />
                    </TouchableOpacity>

                    <TouchableOpacity 
                      style={[styles.actionButton, styles.editButton]}
                      onPress={() => handleEditBanner(banner)}
                    >
                      <Edit size={14} color={theme.background} />
                      <Text style={[styles.actionButtonText, styles.editButtonText]}>Edit</Text>
                    </TouchableOpacity>

                    <TouchableOpacity 
                      style={[styles.actionButton, styles.toggleButton]}
                      onPress={() => handleToggleActive(banner.id)}
                    >
                      {banner.isActive ? (
                        <EyeOff size={14} color={theme.text} />
                      ) : (
                        <Eye size={14} color={theme.text} />
                      )}
                      <Text style={[styles.actionButtonText, styles.toggleButtonText]}>
                        {banner.isActive ? 'Hide' : 'Show'}
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity 
                      style={[styles.actionButton, styles.deleteButton]}
                      onPress={() => handleDeleteBanner(banner.id)}
                    >
                      <Trash2 size={14} color="#EF4444" />
                      <Text style={[styles.actionButtonText, styles.deleteButtonText]}>Delete</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <Plus size={48} color={theme.textSecondary} />
            <Text style={styles.emptyText}>
              No banners created yet.{'\n'}
              Create your first promotional banner!
            </Text>
          </View>
        )}
      </ScrollView>

      <Modal
        visible={showCreateModal}
        transparent
        animationType="slide"
        onRequestClose={handleCloseModal}
      >
        <View style={styles.modal}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingBanner ? 'Edit Banner' : 'Create New Banner'}
              </Text>
              <TouchableOpacity style={styles.closeButton} onPress={handleCloseModal}>
                <X size={24} color={theme.text} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.inputContainer}>
                <Text style={styles.label}>Banner Title *</Text>
                <TextInput
                  style={styles.input}
                  value={formData.title}
                  onChangeText={(text) => setFormData(prev => ({ ...prev, title: text }))}
                  placeholder="Enter banner title"
                  placeholderTextColor={theme.textSecondary}
                  maxLength={50}
                />
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.label}>Subtitle *</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={formData.subtitle}
                  onChangeText={(text) => setFormData(prev => ({ ...prev, subtitle: text }))}
                  placeholder="Enter banner subtitle"
                  placeholderTextColor={theme.textSecondary}
                  multiline
                  maxLength={100}
                />
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.label}>Image URL *</Text>
                <TextInput
                  style={styles.input}
                  value={formData.imageUrl}
                  onChangeText={(text) => setFormData(prev => ({ ...prev, imageUrl: text }))}
                  placeholder="https://images.pexels.com/..."
                  placeholderTextColor={theme.textSecondary}
                />
                {formData.imageUrl && (
                  <Image source={{ uri: formData.imageUrl }} style={styles.imagePreview} />
                )}
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.label}>Action Button Text *</Text>
                <TextInput
                  style={styles.input}
                  value={formData.actionText}
                  onChangeText={(text) => setFormData(prev => ({ ...prev, actionText: text }))}
                  placeholder="e.g., Explore Now, Book Today"
                  placeholderTextColor={theme.textSecondary}
                  maxLength={20}
                />
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.label}>Action URL</Text>
                <TextInput
                  style={styles.input}
                  value={formData.actionUrl}
                  onChangeText={(text) => setFormData(prev => ({ ...prev, actionUrl: text }))}
                  placeholder="/search, /become-host, etc."
                  placeholderTextColor={theme.textSecondary}
                />
              </View>
            </ScrollView>

            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.cancelButton} onPress={handleCloseModal}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.saveButton} 
                onPress={editingBanner ? handleUpdateBanner : handleCreateBanner}
              >
                <Save size={16} color={theme.background} />
                <Text style={styles.saveButtonText}>
                  {editingBanner ? 'Update' : 'Create'} Banner
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}