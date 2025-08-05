import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, Alert } from 'react-native';
import { useTheme } from '@/context/ThemeContext';
import { Camera, Upload, CircleCheck as CheckCircle, Circle as XCircle } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import { uploadKYCDocument } from '@/lib/storage';

interface DocumentUploadProps {
  selectedIdType: 'passport' | 'drivers_license' | 'national_id';
  documents: {
    id_front: string | null;
    id_back: string | null;
    selfie: string | null;
  };
  onDocumentUpload: (type: keyof DocumentUploadProps['documents'], uri: string) => void;
}

export const DocumentUpload: React.FC<DocumentUploadProps> = ({
  selectedIdType,
  documents,
  onDocumentUpload
}) => {
  const { theme } = useTheme();

  const getDocumentTitle = (type: keyof typeof documents) => {
    switch (type) {
      case 'id_front': 
        return selectedIdType === 'passport' ? 'Passport Photo' : 'ID Front';
      case 'id_back': 
        return selectedIdType === 'passport' ? 'Passport Back' : 'ID Back';
      case 'selfie': 
        return 'Selfie Photo';
    }
  };

  const getDocumentDescription = (type: keyof typeof documents) => {
    switch (type) {
      case 'id_front': 
        return 'Clear photo of the front of your ID';
      case 'id_back': 
        return 'Clear photo of the back of your ID';
      case 'selfie': 
        return 'Take a selfie holding your ID next to your face';
    }
  };

  const handleDocumentUpload = async (documentType: keyof typeof documents) => {
    Alert.alert(
      'Upload Document',
      'Choose how you want to upload your document',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Take Photo', onPress: () => takePhoto(documentType) },
        { text: 'Choose from Gallery', onPress: () => pickImage(documentType) },
      ]
    );
  };

  const takePhoto = async (documentType: keyof typeof documents) => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Camera permission is required to take photos');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: documentType === 'selfie' ? [1, 1] : [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        console.log(`Document ${documentType} captured:`, result.assets[0].uri);
        
        try {
          // Upload to Supabase storage
          const uploadResult = await uploadKYCDocument(result.assets[0].uri, documentType);
          onDocumentUpload(documentType, uploadResult.url);
          
          Alert.alert('Success', 'Document uploaded successfully!');
        } catch (error) {
          console.error('Upload error:', error);
          Alert.alert('Upload Failed', 'Failed to upload document. Please try again.');
        }
      } else {
        console.log('Photo capture was cancelled');
      }
    } catch (error) {
      console.error('Error taking photo:', error);
      Alert.alert('Error', `Failed to take photo: ${error.message || 'Please try again.'}`);
    }
  };

  const pickImage = async (documentType: keyof typeof documents) => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: documentType === 'selfie' ? [1, 1] : [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        console.log(`Document ${documentType} selected:`, result.assets[0].uri);
        
        try {
          // Upload to Supabase storage
          const uploadResult = await uploadKYCDocument(result.assets[0].uri, documentType);
          onDocumentUpload(documentType, uploadResult.url);
          
          Alert.alert('Success', 'Document uploaded successfully!');
        } catch (error) {
          console.error('Upload error:', error);
          Alert.alert('Upload Failed', 'Failed to upload document. Please try again.');
        }
      } else {
        console.log('Image selection was cancelled');
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', `Failed to select image: ${error.message || 'Please try again.'}`);
    }
  };

  const requiredDocuments = selectedIdType === 'passport' 
    ? ['id_front', 'selfie'] 
    : ['id_front', 'id_back', 'selfie'];

  const styles = StyleSheet.create({
    container: {
      gap: 16,
    },
    documentCard: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 16,
      padding: 14,
      marginHorizontal: 4,
    },
    documentHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 12,
      flexWrap: 'wrap',
      gap: 8,
    },
    documentTitle: {
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      flex: 1,
      flexWrap: 'wrap',
    },
    documentStatus: {
      flexDirection: 'row',
      alignItems: 'center',
      flexShrink: 0,
    },
    documentStatusText: {
      fontSize: 12,
      fontFamily: 'Inter-SemiBold',
      marginLeft: 4,
    },
    documentDescription: {
      fontSize: 13,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      marginBottom: 16,
      lineHeight: 18,
    },
    documentPreview: {
      width: '100%',
      height: 100,
      borderRadius: 12,
      backgroundColor: theme.border,
      marginBottom: 12,
    },
    uploadArea: {
      borderWidth: 2,
      borderColor: theme.border,
      borderStyle: 'dashed',
      borderRadius: 12,
      padding: 20,
      alignItems: 'center',
      marginBottom: 12,
      minHeight: 100,
      justifyContent: 'center',
    },
    uploadIcon: {
      marginBottom: 8,
    },
    uploadText: {
      fontSize: 13,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      marginBottom: 4,
      textAlign: 'center',
    },
    uploadHint: {
      fontSize: 12,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      textAlign: 'center',
      paddingHorizontal: 8,
      lineHeight: 16,
    },
    uploadButtons: {
      flexDirection: 'row',
      gap: 12,
    },
    uploadButton: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.background,
      borderWidth: 1,
      borderColor: theme.border,
      paddingVertical: 10,
      paddingHorizontal: 8,
      borderRadius: 12,
      minHeight: 44,
    },
    uploadButtonText: {
      fontSize: 13,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      marginLeft: 8,
      flexShrink: 1,
    },
  });

  return (
    <View style={styles.container}>
      {requiredDocuments.map((docType) => {
        const documentType = docType as keyof typeof documents;
        const hasDocument = documents[documentType];
        
        return (
          <View key={documentType} style={styles.documentCard}>
            <View style={styles.documentHeader}>
              <Text style={styles.documentTitle}>
                {getDocumentTitle(documentType)}
              </Text>
              <View style={styles.documentStatus}>
                {hasDocument ? (
                  <CheckCircle size={16} color="#10B981" />
                ) : (
                  <XCircle size={16} color={theme.textSecondary} />
                )}
                <Text style={[
                  styles.documentStatusText,
                  { color: hasDocument ? '#10B981' : theme.textSecondary }
                ]}>
                  {hasDocument ? 'Uploaded' : 'Required'}
                </Text>
              </View>
            </View>

            <Text style={styles.documentDescription}>
              {getDocumentDescription(documentType)}
            </Text>

            {hasDocument ? (
              <Image source={{ uri: hasDocument }} style={styles.documentPreview} />
            ) : (
              <TouchableOpacity 
                style={styles.uploadArea}
                onPress={() => handleDocumentUpload(documentType)}
              >
                <Upload size={32} color={theme.textSecondary} style={styles.uploadIcon} />
                <Text style={styles.uploadText}>
                  Upload {getDocumentTitle(documentType)}
                </Text>
                <Text style={styles.uploadHint}>
                  {getDocumentDescription(documentType)}
                </Text>
              </TouchableOpacity>
            )}

            <View style={styles.uploadButtons}>
              <TouchableOpacity 
                style={styles.uploadButton}
                onPress={() => takePhoto(documentType)}
              >
                <Camera size={16} color={theme.text} />
                <Text style={styles.uploadButtonText}>Take Photo</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.uploadButton}
                onPress={() => pickImage(documentType)}
              >
                <Upload size={16} color={theme.text} />
                <Text style={styles.uploadButtonText}>Upload</Text>
              </TouchableOpacity>
            </View>
          </View>
        );
      })}
    </View>
  );
};