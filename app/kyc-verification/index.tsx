import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert } from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Globe, User, Phone, MapPin, FileCheck, ChevronRight } from 'lucide-react-native';
import { KYCStepIndicator } from '@/components/KYCStepIndicator';
import { CountrySelector } from '@/components/CountrySelector';
import { PhoneNumberInput } from '@/components/PhoneNumberInput';
import { DocumentUpload } from '@/components/DocumentUpload';
import { uploadKYCDocument } from '@/lib/storage';
import { supabase } from '@/lib/supabase';

type KYCStep = 'country' | 'personal' | 'documents' | 'review';

export default function KYCVerificationScreen() {
  const { theme } = useTheme();
  const { user } = useAuth();
  const [currentStep, setCurrentStep] = useState<KYCStep>('country');
  const [loading, setLoading] = useState(false);
  const [existingVerification, setExistingVerification] = useState<any>(null);
  
  // Step 1: Country
  const [selectedCountry, setSelectedCountry] = useState<string>('');
  
  // Step 2: Personal Information
  const [firstName, setFirstName] = useState(user?.name?.split(' ')[0] || '');
  const [lastName, setLastName] = useState(user?.name?.split(' ').slice(1).join(' ') || '');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [countryCode, setCountryCode] = useState('+1');
  const [address, setAddress] = useState('');
  const [postCode, setPostCode] = useState('');
  const [city, setCity] = useState('');
  
  // Step 3: Documents
  const [selectedIdType, setSelectedIdType] = useState<'passport' | 'drivers_license' | 'national_id'>('passport');
  const [documents, setDocuments] = useState({
    id_front: null as string | null,
    id_back: null as string | null,
    selfie: null as string | null,
  });

  // Check for existing verification on component mount
  useEffect(() => {
    if (user?.id) {
      checkExistingVerification();
    }
  }, [user?.id]);

  const steps = [
    { id: 'country', title: 'Country', icon: Globe },
    { id: 'personal', title: 'Personal Info', icon: User },
    { id: 'documents', title: 'Documents', icon: FileCheck },
    { id: 'review', title: 'Review', icon: ChevronRight },
  ];

  // Check for existing KYC verification
  const checkExistingVerification = async () => {
    if (!user?.id) return;
    
    try {
      const { data, error } = await supabase
        .from('kyc_verifications')
        .select('*')
        .eq('user_id', user.id)
        .order('submitted_at', { ascending: false })
        .limit(1)
        .single();

      if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
        console.error('Error checking existing verification:', error);
        return;
      }

      if (data) {
        setExistingVerification(data);
        console.log('Existing verification found:', data);
        
        // If approved, prevent submission
        if (data.status === 'approved') {
          Alert.alert(
            'Verification Already Approved',
            'Your KYC verification has already been approved. You cannot submit another verification.',
            [{ text: 'OK', onPress: () => router.back() }]
          );
          return;
        }
        
        // If pending, prevent submission
        if (data.status === 'pending') {
          Alert.alert(
            'Verification Pending',
            'You already have a KYC verification pending review. Please wait for admin approval.',
            [{ text: 'OK', onPress: () => router.back() }]
          );
          return;
        }
        
        // If rejected, allow resubmission
        if (data.status === 'rejected') {
          Alert.alert(
            'Previous Verification Rejected',
            'Your previous KYC verification was rejected. You can submit a new verification with updated documents.',
            [{ text: 'Continue', onPress: () => {} }]
          );
        }
      }
    } catch (error) {
      console.error('Error checking existing verification:', error);
    }
  };

  const countries = [
    { code: 'AF', name: 'Afghanistan', flag: '🇦🇫', phoneCode: '+93' },
    { code: 'AL', name: 'Albania', flag: '🇦🇱', phoneCode: '+355' },
    { code: 'DZ', name: 'Algeria', flag: '🇩🇿', phoneCode: '+213' },
    { code: 'AS', name: 'American Samoa', flag: '🇦🇸', phoneCode: '+1684' },
    { code: 'AD', name: 'Andorra', flag: '🇦🇩', phoneCode: '+376' },
    { code: 'AO', name: 'Angola', flag: '🇦🇴', phoneCode: '+244' },
    { code: 'AI', name: 'Anguilla', flag: '🇦🇮', phoneCode: '+1264' },
    { code: 'AG', name: 'Antigua and Barbuda', flag: '🇦🇬', phoneCode: '+1268' },
    { code: 'AR', name: 'Argentina', flag: '🇦🇷', phoneCode: '+54' },
    { code: 'AM', name: 'Armenia', flag: '🇦🇲', phoneCode: '+374' },
    { code: 'AW', name: 'Aruba', flag: '🇦🇼', phoneCode: '+297' },
    { code: 'AU', name: 'Australia', flag: '🇦🇺', phoneCode: '+61' },
    { code: 'AT', name: 'Austria', flag: '🇦🇹', phoneCode: '+43' },
    { code: 'AZ', name: 'Azerbaijan', flag: '🇦🇿', phoneCode: '+994' },
    { code: 'BS', name: 'Bahamas', flag: '🇧🇸', phoneCode: '+1242' },
    { code: 'BH', name: 'Bahrain', flag: '🇧🇭', phoneCode: '+973' },
    { code: 'BD', name: 'Bangladesh', flag: '🇧🇩', phoneCode: '+880' },
    { code: 'BB', name: 'Barbados', flag: '🇧🇧', phoneCode: '+1246' },
    { code: 'BY', name: 'Belarus', flag: '🇧🇾', phoneCode: '+375' },
    { code: 'BE', name: 'Belgium', flag: '🇧🇪', phoneCode: '+32' },
    { code: 'BZ', name: 'Belize', flag: '🇧🇿', phoneCode: '+501' },
    { code: 'BJ', name: 'Benin', flag: '🇧🇯', phoneCode: '+229' },
    { code: 'BM', name: 'Bermuda', flag: '🇧🇲', phoneCode: '+1441' },
    { code: 'BT', name: 'Bhutan', flag: '🇧🇹', phoneCode: '+975' },
    { code: 'BO', name: 'Bolivia', flag: '🇧🇴', phoneCode: '+591' },
    { code: 'BA', name: 'Bosnia and Herzegovina', flag: '🇧🇦', phoneCode: '+387' },
    { code: 'BW', name: 'Botswana', flag: '🇧🇼', phoneCode: '+267' },
    { code: 'BR', name: 'Brazil', flag: '🇧🇷', phoneCode: '+55' },
    { code: 'BN', name: 'Brunei', flag: '🇧🇳', phoneCode: '+673' },
    { code: 'BG', name: 'Bulgaria', flag: '🇧🇬', phoneCode: '+359' },
    { code: 'BF', name: 'Burkina Faso', flag: '🇧🇫', phoneCode: '+226' },
    { code: 'BI', name: 'Burundi', flag: '🇧🇮', phoneCode: '+257' },
    { code: 'CV', name: 'Cape Verde', flag: '🇨🇻', phoneCode: '+238' },
    { code: 'KH', name: 'Cambodia', flag: '🇰🇭', phoneCode: '+855' },
    { code: 'CM', name: 'Cameroon', flag: '🇨🇲', phoneCode: '+237' },
    { code: 'CA', name: 'Canada', flag: '🇨🇦', phoneCode: '+1' },
    { code: 'KY', name: 'Cayman Islands', flag: '🇰🇾', phoneCode: '+1345' },
    { code: 'CF', name: 'Central African Republic', flag: '🇨🇫', phoneCode: '+236' },
    { code: 'TD', name: 'Chad', flag: '🇹🇩', phoneCode: '+235' },
    { code: 'CL', name: 'Chile', flag: '🇨🇱', phoneCode: '+56' },
    { code: 'CN', name: 'China', flag: '🇨🇳', phoneCode: '+86' },
    { code: 'CO', name: 'Colombia', flag: '🇨🇴', phoneCode: '+57' },
    { code: 'KM', name: 'Comoros', flag: '🇰🇲', phoneCode: '+269' },
    { code: 'CG', name: 'Congo', flag: '🇨🇬', phoneCode: '+242' },
    { code: 'CD', name: 'Congo (DRC)', flag: '🇨🇩', phoneCode: '+243' },
    { code: 'CK', name: 'Cook Islands', flag: '🇨🇰', phoneCode: '+682' },
    { code: 'CR', name: 'Costa Rica', flag: '🇨🇷', phoneCode: '+506' },
    { code: 'CI', name: 'Côte d\'Ivoire', flag: '🇨🇮', phoneCode: '+225' },
    { code: 'HR', name: 'Croatia', flag: '🇭🇷', phoneCode: '+385' },
    { code: 'CU', name: 'Cuba', flag: '🇨🇺', phoneCode: '+53' },
    { code: 'CW', name: 'Curaçao', flag: '🇨🇼', phoneCode: '+599' },
    { code: 'CY', name: 'Cyprus', flag: '🇨🇾', phoneCode: '+357' },
    { code: 'CZ', name: 'Czech Republic', flag: '🇨🇿', phoneCode: '+420' },
    { code: 'DK', name: 'Denmark', flag: '🇩🇰', phoneCode: '+45' },
    { code: 'DJ', name: 'Djibouti', flag: '🇩🇯', phoneCode: '+253' },
    { code: 'DM', name: 'Dominica', flag: '🇩🇲', phoneCode: '+1767' },
    { code: 'DO', name: 'Dominican Republic', flag: '🇩🇴', phoneCode: '+1809' },
    { code: 'EC', name: 'Ecuador', flag: '🇪🇨', phoneCode: '+593' },
    { code: 'EG', name: 'Egypt', flag: '🇪🇬', phoneCode: '+20' },
    { code: 'SV', name: 'El Salvador', flag: '🇸🇻', phoneCode: '+503' },
    { code: 'GQ', name: 'Equatorial Guinea', flag: '🇬🇶', phoneCode: '+240' },
    { code: 'ER', name: 'Eritrea', flag: '🇪🇷', phoneCode: '+291' },
    { code: 'EE', name: 'Estonia', flag: '🇪🇪', phoneCode: '+372' },
    { code: 'SZ', name: 'Eswatini', flag: '🇸🇿', phoneCode: '+268' },
    { code: 'ET', name: 'Ethiopia', flag: '🇪🇹', phoneCode: '+251' },
    { code: 'FK', name: 'Falkland Islands', flag: '🇫🇰', phoneCode: '+500' },
    { code: 'FO', name: 'Faroe Islands', flag: '🇫🇴', phoneCode: '+298' },
    { code: 'FJ', name: 'Fiji', flag: '🇫🇯', phoneCode: '+679' },
    { code: 'FI', name: 'Finland', flag: '🇫🇮', phoneCode: '+358' },
    { code: 'FR', name: 'France', flag: '🇫🇷', phoneCode: '+33' },
    { code: 'GF', name: 'French Guiana', flag: '🇬🇫', phoneCode: '+594' },
    { code: 'PF', name: 'French Polynesia', flag: '🇵🇫', phoneCode: '+689' },
    { code: 'GA', name: 'Gabon', flag: '🇬🇦', phoneCode: '+241' },
    { code: 'GM', name: 'Gambia', flag: '🇬🇲', phoneCode: '+220' },
    { code: 'GE', name: 'Georgia', flag: '🇬🇪', phoneCode: '+995' },
    { code: 'DE', name: 'Germany', flag: '🇩🇪', phoneCode: '+49' },
    { code: 'GH', name: 'Ghana', flag: '🇬🇭', phoneCode: '+233' },
    { code: 'GI', name: 'Gibraltar', flag: '🇬🇮', phoneCode: '+350' },
    { code: 'GR', name: 'Greece', flag: '🇬🇷', phoneCode: '+30' },
    { code: 'GL', name: 'Greenland', flag: '🇬🇱', phoneCode: '+299' },
    { code: 'GD', name: 'Grenada', flag: '🇬🇩', phoneCode: '+1473' },
    { code: 'GP', name: 'Guadeloupe', flag: '🇬🇵', phoneCode: '+590' },
    { code: 'GU', name: 'Guam', flag: '🇬🇺', phoneCode: '+1671' },
    { code: 'GT', name: 'Guatemala', flag: '🇬🇹', phoneCode: '+502' },
    { code: 'GG', name: 'Guernsey', flag: '🇬🇬', phoneCode: '+44' },
    { code: 'GN', name: 'Guinea', flag: '🇬🇳', phoneCode: '+224' },
    { code: 'GW', name: 'Guinea-Bissau', flag: '🇬🇼', phoneCode: '+245' },
    { code: 'GY', name: 'Guyana', flag: '🇬🇾', phoneCode: '+592' },
    { code: 'HT', name: 'Haiti', flag: '🇭🇹', phoneCode: '+509' },
    { code: 'HN', name: 'Honduras', flag: '🇭🇳', phoneCode: '+504' },
    { code: 'HK', name: 'Hong Kong', flag: '🇭🇰', phoneCode: '+852' },
    { code: 'HU', name: 'Hungary', flag: '🇭🇺', phoneCode: '+36' },
    { code: 'IS', name: 'Iceland', flag: '🇮🇸', phoneCode: '+354' },
    { code: 'IN', name: 'India', flag: '🇮🇳', phoneCode: '+91' },
    { code: 'ID', name: 'Indonesia', flag: '🇮🇩', phoneCode: '+62' },
    { code: 'IR', name: 'Iran', flag: '🇮🇷', phoneCode: '+98' },
    { code: 'IQ', name: 'Iraq', flag: '🇮🇶', phoneCode: '+964' },
    { code: 'IE', name: 'Ireland', flag: '🇮🇪', phoneCode: '+353' },
    { code: 'IM', name: 'Isle of Man', flag: '🇮🇲', phoneCode: '+44' },
    { code: 'IL', name: 'Israel', flag: '🇮🇱', phoneCode: '+972' },
    { code: 'IT', name: 'Italy', flag: '🇮🇹', phoneCode: '+39' },
    { code: 'JM', name: 'Jamaica', flag: '🇯🇲', phoneCode: '+1876' },
    { code: 'JP', name: 'Japan', flag: '🇯🇵', phoneCode: '+81' },
    { code: 'JE', name: 'Jersey', flag: '🇯🇪', phoneCode: '+44' },
    { code: 'JO', name: 'Jordan', flag: '🇯🇴', phoneCode: '+962' },
    { code: 'KZ', name: 'Kazakhstan', flag: '🇰🇿', phoneCode: '+7' },
    { code: 'KE', name: 'Kenya', flag: '🇰🇪', phoneCode: '+254' },
    { code: 'KI', name: 'Kiribati', flag: '🇰🇮', phoneCode: '+686' },
    { code: 'KP', name: 'North Korea', flag: '🇰🇵', phoneCode: '+850' },
    { code: 'KR', name: 'South Korea', flag: '🇰🇷', phoneCode: '+82' },
    { code: 'KW', name: 'Kuwait', flag: '🇰🇼', phoneCode: '+965' },
    { code: 'KG', name: 'Kyrgyzstan', flag: '🇰🇬', phoneCode: '+996' },
    { code: 'LA', name: 'Laos', flag: '🇱🇦', phoneCode: '+856' },
    { code: 'LV', name: 'Latvia', flag: '🇱🇻', phoneCode: '+371' },
    { code: 'LB', name: 'Lebanon', flag: '🇱🇧', phoneCode: '+961' },
    { code: 'LS', name: 'Lesotho', flag: '🇱🇸', phoneCode: '+266' },
    { code: 'LR', name: 'Liberia', flag: '🇱🇷', phoneCode: '+231' },
    { code: 'LY', name: 'Libya', flag: '🇱🇾', phoneCode: '+218' },
    { code: 'LI', name: 'Liechtenstein', flag: '🇱🇮', phoneCode: '+423' },
    { code: 'LT', name: 'Lithuania', flag: '🇱🇹', phoneCode: '+370' },
    { code: 'LU', name: 'Luxembourg', flag: '🇱🇺', phoneCode: '+352' },
    { code: 'MO', name: 'Macao', flag: '🇲🇴', phoneCode: '+853' },
    { code: 'MK', name: 'North Macedonia', flag: '🇲🇰', phoneCode: '+389' },
    { code: 'MG', name: 'Madagascar', flag: '🇲🇬', phoneCode: '+261' },
    { code: 'MW', name: 'Malawi', flag: '🇲🇼', phoneCode: '+265' },
    { code: 'MY', name: 'Malaysia', flag: '🇲🇾', phoneCode: '+60' },
    { code: 'MV', name: 'Maldives', flag: '🇲🇻', phoneCode: '+960' },
    { code: 'ML', name: 'Mali', flag: '🇲🇱', phoneCode: '+223' },
    { code: 'MT', name: 'Malta', flag: '🇲🇹', phoneCode: '+356' },
    { code: 'MH', name: 'Marshall Islands', flag: '🇲🇭', phoneCode: '+692' },
    { code: 'MQ', name: 'Martinique', flag: '🇲🇶', phoneCode: '+596' },
    { code: 'MR', name: 'Mauritania', flag: '🇲🇷', phoneCode: '+222' },
    { code: 'MU', name: 'Mauritius', flag: '🇲🇺', phoneCode: '+230' },
    { code: 'YT', name: 'Mayotte', flag: '🇾🇹', phoneCode: '+262' },
    { code: 'MX', name: 'Mexico', flag: '🇲🇽', phoneCode: '+52' },
    { code: 'FM', name: 'Micronesia', flag: '🇫🇲', phoneCode: '+691' },
    { code: 'MD', name: 'Moldova', flag: '🇲🇩', phoneCode: '+373' },
    { code: 'MC', name: 'Monaco', flag: '🇲🇨', phoneCode: '+377' },
    { code: 'MN', name: 'Mongolia', flag: '🇲🇳', phoneCode: '+976' },
    { code: 'ME', name: 'Montenegro', flag: '🇲🇪', phoneCode: '+382' },
    { code: 'MS', name: 'Montserrat', flag: '🇲🇸', phoneCode: '+1664' },
    { code: 'MA', name: 'Morocco', flag: '🇲🇦', phoneCode: '+212' },
    { code: 'MZ', name: 'Mozambique', flag: '🇲🇿', phoneCode: '+258' },
    { code: 'MM', name: 'Myanmar', flag: '🇲🇲', phoneCode: '+95' },
    { code: 'NA', name: 'Namibia', flag: '🇳🇦', phoneCode: '+264' },
    { code: 'NR', name: 'Nauru', flag: '🇳🇷', phoneCode: '+674' },
    { code: 'NP', name: 'Nepal', flag: '🇳🇵', phoneCode: '+977' },
    { code: 'NL', name: 'Netherlands', flag: '🇳🇱', phoneCode: '+31' },
    { code: 'NC', name: 'New Caledonia', flag: '🇳🇨', phoneCode: '+687' },
    { code: 'NZ', name: 'New Zealand', flag: '🇳🇿', phoneCode: '+64' },
    { code: 'NI', name: 'Nicaragua', flag: '🇳🇮', phoneCode: '+505' },
    { code: 'NE', name: 'Niger', flag: '🇳🇪', phoneCode: '+227' },
    { code: 'NG', name: 'Nigeria', flag: '🇳🇬', phoneCode: '+234' },
    { code: 'NU', name: 'Niue', flag: '🇳🇺', phoneCode: '+683' },
    { code: 'NF', name: 'Norfolk Island', flag: '🇳🇫', phoneCode: '+672' },
    { code: 'MP', name: 'Northern Mariana Islands', flag: '🇲🇵', phoneCode: '+1670' },
    { code: 'NO', name: 'Norway', flag: '🇳🇴', phoneCode: '+47' },
    { code: 'OM', name: 'Oman', flag: '🇴🇲', phoneCode: '+968' },
    { code: 'PK', name: 'Pakistan', flag: '🇵🇰', phoneCode: '+92' },
    { code: 'PW', name: 'Palau', flag: '🇵🇼', phoneCode: '+680' },
    { code: 'PS', name: 'Palestine', flag: '🇵🇸', phoneCode: '+970' },
    { code: 'PA', name: 'Panama', flag: '🇵🇦', phoneCode: '+507' },
    { code: 'PG', name: 'Papua New Guinea', flag: '🇵🇬', phoneCode: '+675' },
    { code: 'PY', name: 'Paraguay', flag: '🇵🇾', phoneCode: '+595' },
    { code: 'PE', name: 'Peru', flag: '🇵🇪', phoneCode: '+51' },
    { code: 'PH', name: 'Philippines', flag: '🇵🇭', phoneCode: '+63' },
    { code: 'PN', name: 'Pitcairn Islands', flag: '🇵🇳', phoneCode: '+64' },
    { code: 'PL', name: 'Poland', flag: '🇵🇱', phoneCode: '+48' },
    { code: 'PT', name: 'Portugal', flag: '🇵🇹', phoneCode: '+351' },
    { code: 'PR', name: 'Puerto Rico', flag: '🇵🇷', phoneCode: '+1787' },
    { code: 'QA', name: 'Qatar', flag: '🇶🇦', phoneCode: '+974' },
    { code: 'RE', name: 'Réunion', flag: '🇷🇪', phoneCode: '+262' },
    { code: 'RO', name: 'Romania', flag: '🇷🇴', phoneCode: '+40' },
    { code: 'RU', name: 'Russia', flag: '🇷🇺', phoneCode: '+7' },
    { code: 'RW', name: 'Rwanda', flag: '🇷🇼', phoneCode: '+250' },
    { code: 'BL', name: 'Saint Barthélemy', flag: '🇧🇱', phoneCode: '+590' },
    { code: 'SH', name: 'Saint Helena', flag: '🇸🇭', phoneCode: '+290' },
    { code: 'KN', name: 'Saint Kitts and Nevis', flag: '🇰🇳', phoneCode: '+1869' },
    { code: 'LC', name: 'Saint Lucia', flag: '🇱🇨', phoneCode: '+1758' },
    { code: 'MF', name: 'Saint Martin', flag: '🇲🇫', phoneCode: '+590' },
    { code: 'PM', name: 'Saint Pierre and Miquelon', flag: '🇵🇲', phoneCode: '+508' },
    { code: 'VC', name: 'Saint Vincent and the Grenadines', flag: '🇻🇨', phoneCode: '+1784' },
    { code: 'WS', name: 'Samoa', flag: '🇼🇸', phoneCode: '+685' },
    { code: 'SM', name: 'San Marino', flag: '🇸🇲', phoneCode: '+378' },
    { code: 'ST', name: 'São Tomé and Príncipe', flag: '🇸🇹', phoneCode: '+239' },
    { code: 'SA', name: 'Saudi Arabia', flag: '🇸🇦', phoneCode: '+966' },
    { code: 'SN', name: 'Senegal', flag: '🇸🇳', phoneCode: '+221' },
    { code: 'RS', name: 'Serbia', flag: '🇷🇸', phoneCode: '+381' },
    { code: 'SC', name: 'Seychelles', flag: '🇸🇨', phoneCode: '+248' },
    { code: 'SL', name: 'Sierra Leone', flag: '🇸🇱', phoneCode: '+232' },
    { code: 'SG', name: 'Singapore', flag: '🇸🇬', phoneCode: '+65' },
    { code: 'SX', name: 'Sint Maarten', flag: '🇸🇽', phoneCode: '+1721' },
    { code: 'SK', name: 'Slovakia', flag: '🇸🇰', phoneCode: '+421' },
    { code: 'SI', name: 'Slovenia', flag: '🇸🇮', phoneCode: '+386' },
    { code: 'SB', name: 'Solomon Islands', flag: '🇸🇧', phoneCode: '+677' },
    { code: 'SO', name: 'Somalia', flag: '🇸🇴', phoneCode: '+252' },
    { code: 'ZA', name: 'South Africa', flag: '🇿🇦', phoneCode: '+27' },
    { code: 'GS', name: 'South Georgia', flag: '🇬🇸', phoneCode: '+500' },
    { code: 'SS', name: 'South Sudan', flag: '🇸🇸', phoneCode: '+211' },
    { code: 'ES', name: 'Spain', flag: '🇪🇸', phoneCode: '+34' },
    { code: 'LK', name: 'Sri Lanka', flag: '🇱🇰', phoneCode: '+94' },
    { code: 'SD', name: 'Sudan', flag: '🇸🇩', phoneCode: '+249' },
    { code: 'SR', name: 'Suriname', flag: '🇸🇷', phoneCode: '+597' },
    { code: 'SJ', name: 'Svalbard and Jan Mayen', flag: '🇸🇯', phoneCode: '+47' },
    { code: 'SE', name: 'Sweden', flag: '🇸🇪', phoneCode: '+46' },
    { code: 'CH', name: 'Switzerland', flag: '🇨🇭', phoneCode: '+41' },
    { code: 'SY', name: 'Syria', flag: '🇸🇾', phoneCode: '+963' },
    { code: 'TW', name: 'Taiwan', flag: '🇹🇼', phoneCode: '+886' },
    { code: 'TJ', name: 'Tajikistan', flag: '🇹🇯', phoneCode: '+992' },
    { code: 'TZ', name: 'Tanzania', flag: '🇹🇿', phoneCode: '+255' },
    { code: 'TH', name: 'Thailand', flag: '🇹🇭', phoneCode: '+66' },
    { code: 'TL', name: 'Timor-Leste', flag: '🇹🇱', phoneCode: '+670' },
    { code: 'TG', name: 'Togo', flag: '🇹🇬', phoneCode: '+228' },
    { code: 'TK', name: 'Tokelau', flag: '🇹🇰', phoneCode: '+690' },
    { code: 'TO', name: 'Tonga', flag: '🇹🇴', phoneCode: '+676' },
    { code: 'TT', name: 'Trinidad and Tobago', flag: '🇹🇹', phoneCode: '+1868' },
    { code: 'TN', name: 'Tunisia', flag: '🇹🇳', phoneCode: '+216' },
    { code: 'TR', name: 'Turkey', flag: '🇹🇷', phoneCode: '+90' },
    { code: 'TM', name: 'Turkmenistan', flag: '🇹🇲', phoneCode: '+993' },
    { code: 'TC', name: 'Turks and Caicos Islands', flag: '🇹🇨', phoneCode: '+1649' },
    { code: 'TV', name: 'Tuvalu', flag: '🇹🇻', phoneCode: '+688' },
    { code: 'UG', name: 'Uganda', flag: '🇺🇬', phoneCode: '+256' },
    { code: 'UA', name: 'Ukraine', flag: '🇺🇦', phoneCode: '+380' },
    { code: 'AE', name: 'United Arab Emirates', flag: '🇦🇪', phoneCode: '+971' },
    { code: 'GB', name: 'United Kingdom', flag: '🇬🇧', phoneCode: '+44' },
    { code: 'US', name: 'United States', flag: '🇺🇸', phoneCode: '+1' },
    { code: 'UY', name: 'Uruguay', flag: '🇺🇾', phoneCode: '+598' },
    { code: 'UZ', name: 'Uzbekistan', flag: '🇺🇿', phoneCode: '+998' },
    { code: 'VU', name: 'Vanuatu', flag: '🇻🇺', phoneCode: '+678' },
    { code: 'VA', name: 'Vatican City', flag: '🇻🇦', phoneCode: '+39' },
    { code: 'VE', name: 'Venezuela', flag: '🇻🇪', phoneCode: '+58' },
    { code: 'VN', name: 'Vietnam', flag: '🇻🇳', phoneCode: '+84' },
    { code: 'VG', name: 'British Virgin Islands', flag: '🇻🇬', phoneCode: '+1284' },
    { code: 'VI', name: 'U.S. Virgin Islands', flag: '🇻🇮', phoneCode: '+1340' },
    { code: 'WF', name: 'Wallis and Futuna', flag: '🇼🇫', phoneCode: '+681' },
    { code: 'EH', name: 'Western Sahara', flag: '🇪🇭', phoneCode: '+212' },
    { code: 'YE', name: 'Yemen', flag: '🇾🇪', phoneCode: '+967' },
    { code: 'ZM', name: 'Zambia', flag: '🇿🇲', phoneCode: '+260' },
    { code: 'ZW', name: 'Zimbabwe', flag: '🇿🇼', phoneCode: '+263' },
  ];

  const idTypes = [
    { id: 'passport', label: 'Passport', description: 'Government-issued passport' },
    { id: 'drivers_license', label: 'Driver\'s License', description: 'Valid driver\'s license' },
    { id: 'national_id', label: 'National ID', description: 'Government-issued ID card' },
  ];

  const handleNext = () => {
    if (currentStep === 'country') {
      if (!selectedCountry) {
        Alert.alert('Error', 'Please select your country');
        return;
      }
      setCurrentStep('personal');
    } else if (currentStep === 'personal') {
      if (!firstName || !lastName || !phoneNumber || !address || !postCode || !city) {
        Alert.alert('Error', 'Please fill in all required fields');
        return;
      }
      setCurrentStep('documents');
    } else if (currentStep === 'documents') {
      const requiredDocs = selectedIdType === 'passport' 
        ? ['id_front', 'selfie'] 
        : ['id_front', 'id_back', 'selfie'];
      
      const missingDocs = requiredDocs.filter(doc => !documents[doc as keyof typeof documents]);
      if (missingDocs.length > 0) {
        Alert.alert('Error', 'Please upload all required documents');
        return;
      }
      setCurrentStep('review');
    } else if (currentStep === 'review') {
      submitKYCVerification();
    }
  };

  const handleBack = () => {
    if (currentStep === 'personal') {
      setCurrentStep('country');
    } else if (currentStep === 'documents') {
      setCurrentStep('personal');
    } else if (currentStep === 'review') {
      setCurrentStep('documents');
    } else {
      router.back();
    }
  };

  const submitKYCVerification = async () => {
    console.log('Starting KYC verification submission...');
    
    if (loading) return;
    setLoading(true);
    
    try {
      if (!user?.id) {
        console.error('User not authenticated');
        Alert.alert('Error', 'User not authenticated');
        return;
      }

      console.log('User authenticated:', user.id);
      console.log('Form data:', {
        firstName,
        lastName,
        phoneNumber,
        selectedCountry,
        selectedIdType,
        documents
      });

      // Prepare the verification data
      const verificationData = {
        user_id: user.id,
        status: 'pending',
        id_type: selectedIdType,
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        phone_number: `${countryCode} ${phoneNumber}`.trim(),
        address: address.trim(),
        city: city.trim(),
        country: selectedCountry,
        postal_code: postCode.trim(),
        id_front_url: documents.id_front!,
        id_back_url: documents.id_back,
        selfie_url: documents.selfie!,
        submitted_at: new Date().toISOString(),
      };

      console.log('Submitting KYC verification:', verificationData);

      let result;
      
      // If there's an existing rejected verification, update it
      if (existingVerification && existingVerification.status === 'rejected') {
        console.log('Updating existing rejected verification:', existingVerification.id);
        
        result = await supabase
          .from('kyc_verifications')
          .update({
            ...verificationData,
            rejection_reason: null, // Clear rejection reason
            reviewed_by: null, // Clear reviewer
            reviewed_at: null, // Clear review date
          })
          .eq('id', existingVerification.id)
          .select()
          .single();
      } else {
        // Insert new verification
        result = await supabase
          .from('kyc_verifications')
          .insert([verificationData])
          .select()
          .single();
      }

      if (result.error) {
        console.error('KYC submission error:', result.error);
        throw result.error;
      }

      console.log('KYC verification submitted successfully:', result.data);

      // Update user's KYC status to pending
      const { error: profileError } = await supabase
        .from('profiles')
        .update({ 
          kyc_status: 'pending',
          updated_at: new Date().toISOString()
        })
        .eq('id', user.id);

      if (profileError) {
        console.error('Profile update error:', profileError);
        // Don't throw here as the main submission was successful
      }

      console.log('KYC verification process completed successfully');
      
      // Navigate to success page
      router.replace('/kyc-verification/success');

    } catch (error) {
      console.error('Error submitting KYC verification:', error);
      Alert.alert(
        'Submission Failed',
        `There was an error submitting your verification: ${error instanceof Error ? error.message : 'Unknown error'}. Please try again.`,
        [{ text: 'OK' }]
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCountrySelect = (country: typeof countries[0]) => {
    setSelectedCountry(country.name);
    setCountryCode(country.phoneCode);
  };

  const handleDocumentUpload = (type: keyof typeof documents, uri: string) => {
    console.log(`Document ${type} uploaded:`, uri);
    setDocuments(prev => ({ ...prev, [type]: uri }));
  };

  const getButtonText = () => {
    switch (currentStep) {
      case 'country': return 'Continue';
      case 'personal': return 'Continue';
      case 'documents': return 'Continue';
      case 'review': return 'Submit Verification';
    }
  };

  const canProceed = () => {
    switch (currentStep) {
      case 'country': return selectedCountry;
      case 'personal': return firstName && lastName && phoneNumber && address && postCode && city;
      case 'documents': {
        const requiredDocs = selectedIdType === 'passport' 
          ? ['id_front', 'selfie'] 
          : ['id_front', 'id_back', 'selfie'];
        return requiredDocs.every(doc => documents[doc as keyof typeof documents]);
      }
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
    countryList: {
      gap: 12,
    },
    countryOption: {
      flexDirection: 'row',
    },
    formSection: {
      marginBottom: 24,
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
    phoneContainer: {
      flexDirection: 'row',
      gap: 12,
    },
    countryCodeInput: {
      width: 80,
    },
    phoneInput: {
      flex: 1,
    },
    idTypeSelector: {
      marginBottom: 24,
    },
    idTypeOptions: {
      gap: 12,
    },
    idTypeOption: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 12,
      padding: 16,
    },
    idTypeOptionActive: {
      backgroundColor: theme.text,
      borderColor: theme.text,
    },
    idTypeTitle: {
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      marginBottom: 4,
    },
    idTypeTitleActive: {
      color: theme.background,
    },
    idTypeDescription: {
      fontSize: 14,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
    },
    idTypeDescriptionActive: {
      color: theme.background,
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
      alignItems: 'center',
      paddingVertical: 8,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    reviewLabel: {
      fontSize: 14,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
    },
    reviewValue: {
      fontSize: 14,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      flex: 1,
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
      case 'country':
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Select Your Country</Text>
            <Text style={styles.stepDescription}>
              Choose your country of residence to ensure we comply with local regulations and verification requirements.
            </Text>
            <CountrySelector
              selectedCountry={selectedCountry}
              onCountrySelect={handleCountrySelect}
              countries={countries}
            />
          </View>
        );

      case 'personal':
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Personal Information</Text>
            <Text style={styles.stepDescription}>
              Please provide your personal details. This information must match your ID document exactly.
            </Text>
            
            <View style={styles.formSection}>
              <View style={styles.inputContainer}>
                <Text style={styles.label}>First Name *</Text>
                <TextInput
                  style={styles.input}
                  value={firstName}
                  onChangeText={setFirstName}
                  placeholder="Enter your first name"
                  placeholderTextColor={theme.textSecondary}
                />
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.label}>Last Name *</Text>
                <TextInput
                  style={styles.input}
                  value={lastName}
                  onChangeText={setLastName}
                  placeholder="Enter your last name"
                  placeholderTextColor={theme.textSecondary}
                />
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.label}>Phone Number *</Text>
                <PhoneNumberInput
                  value={phoneNumber}
                  onChangeText={setPhoneNumber}
                  countryCode={countryCode}
                  onCountryCodeChange={setCountryCode}
                  countries={countries}
                />
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.label}>Street Address *</Text>
                <TextInput
                  style={styles.input}
                  value={address}
                  onChangeText={setAddress}
                  placeholder="Enter your street address"
                  placeholderTextColor={theme.textSecondary}
                />
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.label}>City *</Text>
                <TextInput
                  style={styles.input}
                  value={city}
                  onChangeText={setCity}
                  placeholder="Enter your city"
                  placeholderTextColor={theme.textSecondary}
                />
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.label}>Postal Code *</Text>
                <TextInput
                  style={styles.input}
                  value={postCode}
                  onChangeText={setPostCode}
                  placeholder="Enter postal code"
                  placeholderTextColor={theme.textSecondary}
                />
              </View>
            </View>
          </View>
        );

      case 'documents':
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Upload Documents</Text>
            <Text style={styles.stepDescription}>
              Upload clear photos of your ID document and a selfie for verification. Make sure all text is readable and photos are well-lit.
            </Text>

            <View style={styles.idTypeSelector}>
              <Text style={styles.label}>Select ID Type *</Text>
              <View style={styles.idTypeOptions}>
                {idTypes.map((type) => {
                  const isSelected = selectedIdType === type.id;
                  return (
                    <TouchableOpacity
                      key={type.id}
                      style={[styles.idTypeOption, isSelected && styles.idTypeOptionActive]}
                      onPress={() => setSelectedIdType(type.id as any)}
                    >
                      <Text style={[styles.idTypeTitle, isSelected && styles.idTypeTitleActive]}>
                        {type.label}
                      </Text>
                      <Text style={[styles.idTypeDescription, isSelected && styles.idTypeDescriptionActive]}>
                        {type.description}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            <DocumentUpload
              selectedIdType={selectedIdType}
              documents={documents}
              onDocumentUpload={handleDocumentUpload}
            />
          </View>
        );

      case 'review':
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Review & Submit</Text>
            <Text style={styles.stepDescription}>
              Please review your information before submitting for verification. Processing typically takes 24-48 hours.
            </Text>

            <View style={styles.reviewSection}>
              <Text style={styles.reviewTitle}>Personal Information</Text>
              <View style={styles.reviewItem}>
                <Text style={styles.reviewLabel}>Country</Text>
                <Text style={styles.reviewValue}>{selectedCountry}</Text>
              </View>
              <View style={styles.reviewItem}>
                <Text style={styles.reviewLabel}>Name</Text>
                <Text style={styles.reviewValue}>{firstName} {lastName}</Text>
              </View>
              <View style={styles.reviewItem}>
                <Text style={styles.reviewLabel}>Phone</Text>
                <Text style={styles.reviewValue}>{countryCode} {phoneNumber}</Text>
              </View>
              <View style={styles.reviewItem}>
                <Text style={styles.reviewLabel}>Address</Text>
                <Text style={styles.reviewValue}>{address}, {city} {postCode}</Text>
              </View>
              <View style={styles.reviewItem}>
                <Text style={styles.reviewLabel}>ID Type</Text>
                <Text style={styles.reviewValue}>
                  {idTypes.find(type => type.id === selectedIdType)?.label}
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
        <Text style={styles.title}>Identity Verification</Text>
      </View>

      <KYCStepIndicator currentStep={currentStep} steps={steps} />

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {renderStepContent()}
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.buttonContainer}>
          {currentStep !== 'country' && (
            <TouchableOpacity style={styles.backButtonFooter} onPress={handleBack}>
              <Text style={styles.backButtonText}>Back</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity 
            style={[
              styles.nextButton,
              !canProceed() && styles.nextButtonDisabled,
              currentStep === 'country' && { flex: 1 }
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