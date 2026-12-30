import React, { useState, useRef, useEffect } from 'react';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import {
  GestureHandlerRootView,
  Gesture,
  GestureDetector,
} from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  FadeIn,
} from 'react-native-reanimated';

import { scheduleOnRN } from 'react-native-worklets';

import {
View,
Text,
TextInput,
Image,
ActivityIndicator,
ScrollView,
TouchableOpacity,
PanResponder,
StatusBar,
StyleSheet,
Alert,
KeyboardAvoidingView,
Platform,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

export default function App() {
const [screen, setScreen] = useState('welcome');
const [viewedBusiness, setViewedBusiness] = useState(null);
const [productOpenedFromBusinessProfile, setProductOpenedFromBusinessProfile] = useState(false);
const [fullScreenImage, setFullScreenImage] = useState(null);
const [fullScreenImages, setFullScreenImages] = useState([]);
const [fullScreenImageIndex, setFullScreenImageIndex] = useState(0);
const zoomScale = useSharedValue(1);
const savedZoomScale = useSharedValue(1);

const imageTranslateX = useSharedValue(0);
const imageTranslateY = useSharedValue(0);

const savedTranslateX = useSharedValue(0);
const savedTranslateY = useSharedValue(0);
const animatedImageStyle = useAnimatedStyle(() => ({
  transform: [
    { translateX: imageTranslateX.value },
    { translateY: imageTranslateY.value },
    { scale: zoomScale.value },
  ],
}));
const changeFullScreenPhoto = (direction) => {
  const nextIndex = fullScreenImageIndex + direction;

  if (nextIndex < 0 || nextIndex >= fullScreenImages.length) {
    return;
  }

  setFullScreenImageIndex(nextIndex);
  setFullScreenImage(fullScreenImages[nextIndex]);

  zoomScale.value = 1;
  savedZoomScale.value = 1;

  imageTranslateX.value = 0;
  imageTranslateY.value = 0;

  savedTranslateX.value = 0;
  savedTranslateY.value = 0;
};
const pinchGesture = Gesture.Pinch()
  .onUpdate((event) => {
    zoomScale.value = Math.max(
      1,
      Math.min(savedZoomScale.value * event.scale, 4)
    );
  })
  .onEnd(() => {
    savedZoomScale.value = zoomScale.value;
  });

const panGesture = Gesture.Pan()
  .onUpdate((event) => {
    if (zoomScale.value > 1) {
      imageTranslateX.value =
        savedTranslateX.value + event.translationX;

      imageTranslateY.value =
        savedTranslateY.value + event.translationY;
    }
  })
  .onEnd((event) => {
    if (zoomScale.value > 1) {
      savedTranslateX.value = imageTranslateX.value;
      savedTranslateY.value = imageTranslateY.value;
    } else if (Math.abs(event.translationX) > 60) {
      if (event.translationX < 0) {
        scheduleOnRN(changeFullScreenPhoto, 1);
      } else {
        scheduleOnRN(changeFullScreenPhoto, -1);
      }
    }
  });

const photoGestures = Gesture.Simultaneous(
  pinchGesture,
  panGesture
);
const [accountType, setAccountType] = useState('Buyer');
const [userName, setUserName] = useState('');
const [email, setEmail] = useState('');
const [password, setPassword] = useState('');
const [search, setSearch] = useState('');
const [sortOption, setSortOption] = useState('newest');
const [selectedCategory, setSelectedCategory] = useState('All');
const [selectedLocation, setSelectedLocation] = useState('All locations');
const [products, setProducts] = useState([]);
const [stockQuantityInputs, setStockQuantityInputs] = useState({});
const [favourites, setFavourites] = useState([]);
const [selectedProduct, setSelectedProduct] = useState(null);
const [selectedProductImageIndex, setSelectedProductImageIndex] = useState(0);
const [loadingProductImages, setLoadingProductImages] = useState({});
const [failedProductImages, setFailedProductImages] = useState({});
const [productGalleryWidth, setProductGalleryWidth] = useState(0);
const productGalleryRef = useRef(null);
const [businessName, setBusinessName] = useState('');
const [businessLocation, setBusinessLocation] = useState('');
const [businessDescription, setBusinessDescription] = useState('');
const [businessLogo, setBusinessLogo] = useState(null);
const [isEditingBusinessProfile, setIsEditingBusinessProfile] = useState(true);
const [productName, setProductName] = useState('');
const [productPrice, setProductPrice] = useState('');
const [productDescription, setProductDescription] = useState('');
const [productCategory, setProductCategory] = useState('Clothing & Fashion');
const [productAvailability, setProductAvailability] = useState('In Stock');
const [productQuantity, setProductQuantity] = useState('1');
const [productImage, setProductImage] = useState(null);
const [productImages, setProductImages] = useState([]);
const [editingImageIndex, setEditingImageIndex] = useState(0);
const [editorImage, setEditorImage] = useState(null);
const [editorRotation, setEditorRotation] = useState(0);
const [editorFlipHorizontal, setEditorFlipHorizontal] = useState(false);
const [editorFlipVertical, setEditorFlipVertical] = useState(false);
const [editorImageSize, setEditorImageSize] = useState(null);
const [editorBusy, setEditorBusy] = useState(false);
const [editorCrop, setEditorCrop] = useState({
  x: 0.08,
  y: 0.08,
  width: 0.84,
  height: 0.84,
});

const [editorZoom, setEditorZoom] = useState(1);
const changeEditorZoom = (amount) => {
  setEditorZoom((previous) =>
    Math.max(1, Math.min(3, Number((previous + amount).toFixed(2))))
  );
};
const [editorMode, setEditorMode] = useState('crop');
const [editorOffset, setEditorOffset] = useState({
  x: 0,
  y: 0,
});

const [editorFrame, setEditorFrame] = useState({
  width: 0,
  height: 0,
});

const editorGestureStart = useRef(null);
const editorZoomRef = useRef(editorZoom);
editorZoomRef.current = editorZoom;

const editorOffsetRef = useRef(editorOffset);
editorOffsetRef.current = editorOffset;

const editorModeRef = useRef(editorMode);
editorModeRef.current = editorMode;
const editorCropRef = useRef(editorCrop);
editorCropRef.current = editorCrop;

const editorFrameRef = useRef(editorFrame);
editorFrameRef.current = editorFrame;

const editorImageSizeRef = useRef(editorImageSize);
editorImageSizeRef.current = editorImageSize;

const cropPanResponder = useRef(null);

if (!cropPanResponder.current) {
  cropPanResponder.current = PanResponder.create({

    onStartShouldSetPanResponder: () => true,

    onMoveShouldSetPanResponder: () => true,

    onPanResponderGrant: (event) => {
      const frame = editorFrameRef.current;

      if (!frame.width || !frame.height) return;

      const offset = editorOffsetRef.current;

      if (editorModeRef.current === 'move') {
        editorGestureStart.current = {
          mode: 'moveImage',
          offset: { ...offset },
        };
        return;
      }

      const crop = editorCropRef.current;

      const left = crop.x * frame.width;
      const top = crop.y * frame.height;
      const right = left + crop.width * frame.width;
      const bottom = top + crop.height * frame.height;

      const touchX = event.nativeEvent.locationX;
      const touchY = event.nativeEvent.locationY;

      const nearLeft = Math.abs(touchX - left) < 28;
      const nearRight = Math.abs(touchX - right) < 28;
      const nearTop = Math.abs(touchY - top) < 28;
      const nearBottom = Math.abs(touchY - bottom) < 28;

      let mode = 'none';

      if (nearLeft && nearTop) mode = 'tl';
      else if (nearRight && nearTop) mode = 'tr';
      else if (nearLeft && nearBottom) mode = 'bl';
      else if (nearRight && nearBottom) mode = 'br';
      else if (nearLeft && touchY >= top && touchY <= bottom) mode = 'l';
      else if (nearRight && touchY >= top && touchY <= bottom) mode = 'r';
      else if (nearTop && touchX >= left && touchX <= right) mode = 't';
      else if (nearBottom && touchX >= left && touchX <= right) mode = 'b';
      else if (
        touchX >= left &&
        touchX <= right &&
        touchY >= top &&
        touchY <= bottom
      ) {
        mode = 'move';
      }

      editorGestureStart.current = {
        crop: { ...crop },
        mode,
        frameWidth: frame.width,
        frameHeight: frame.height,
      };
    },

    onPanResponderMove: (_, gesture) => {
      const start = editorGestureStart.current;

      if (!start || start.mode === 'none') return;

      if (start.mode === 'moveImage') {
        setEditorOffset({
          x: start.offset.x + gesture.dx,
          y: start.offset.y + gesture.dy,
        });
        return;
      }

      const dx = gesture.dx / start.frameWidth;
      const dy = gesture.dy / start.frameHeight;

      const original = start.crop;

      let x = original.x;
      let y = original.y;
      let right = original.x + original.width;
      let bottom = original.y + original.height;

      const minimum = 0.08;

      if (start.mode === 'move') {
        x = Math.max(0, Math.min(1 - original.width, original.x + dx));
        y = Math.max(0, Math.min(1 - original.height, original.y + dy));

        right = x + original.width;
        bottom = y + original.height;

      } else {
        if (start.mode.includes('l')) {
          x = Math.max(0, Math.min(right - minimum, original.x + dx));
        }

        if (start.mode.includes('r')) {
          right = Math.min(1, Math.max(x + minimum, original.x + original.width + dx));
        }

        if (start.mode.includes('t')) {
          y = Math.max(0, Math.min(bottom - minimum, original.y + dy));
        }

        if (start.mode.includes('b')) {
          bottom = Math.min(1, Math.max(y + minimum, original.y + original.height + dy));
        }
      }

      const nextCrop = {
        x,
        y,
        width: right - x,
        height: bottom - y,
      };

      editorCropRef.current = nextCrop;
      setEditorCrop(nextCrop);
    },

    onPanResponderTerminationRequest: () => false,
  });
}

const [messages, setMessages] = useState([]);
const [orders, setOrders] = useState([]);
const [orderQuantity, setOrderQuantity] = useState('1');
const [orderFulfilment, setOrderFulfilment] = useState('Collection');
const [currentUser, setCurrentUser] = useState(null);
useEffect(() => {
  if (!currentUser) return;

  setBusinessName(currentUser.business || '');
  setBusinessLocation(currentUser.businessLocation || '');
  setBusinessDescription(currentUser.businessDescription || '');
  setBusinessLogo(currentUser.businessLogo || null);
}, [currentUser]);
const businessProfileCompletion = Math.round(
  [
    currentUser?.business || businessName,
    currentUser?.businessLocation || businessLocation,
    currentUser?.businessDescription || businessDescription,
    currentUser?.businessLogo || businessLogo,
  ].filter(Boolean).length / 4 * 100
);
const categories = [
'All',
'Clothing & Fashion',
'Phones & Electronics',
'Furniture & Home',
'Cars & Motor Parts',
'Food & Catering',
'Beauty',
'Technology & Services',
'Construction & Hardware',
'Agriculture',
'Education',
'Art & Crafts',
];

const sampleProducts = [
{
id: '1',
name: 'Fashion Collection',
price: '25',
category: 'Clothing & Fashion',
description: 'Discover fashionable clothing from Zimbabwean businesses.',
seller: 'Harare Fashion Store',
location: 'Harare',
},
{
id: '2',
name: 'Smartphone',
price: '150',
category: 'Phones & Electronics',
description: 'Explore phones and electronics offered by local sellers.',
seller: 'Tech Hub Zimbabwe',
location: 'Harare',
},
{
id: '3',
name: 'Home Furniture',
price: '80',
category: 'Furniture & Home',
description: 'Find furniture and useful items for your home.',
seller: 'HomeStyle',
location: 'Chitungwiza',
},
{
id: '4',
name: 'Beauty Products',
price: '15',
category: 'Beauty',
description: 'Browse beauty products from local businesses.',
seller: 'Beauty Corner',
location: 'Bulawayo',
},
];

const marketplaceProducts = [...sampleProducts, ...products];

const filteredProducts = marketplaceProducts.filter((product) => {
  const matchesSearch =
    product.name.toLowerCase().includes(search.toLowerCase()) ||
    product.category.toLowerCase().includes(search.toLowerCase()) ||
    product.seller.toLowerCase().includes(search.toLowerCase());

  const matchesCategory =
    selectedCategory === 'All' ||
    product.category === selectedCategory;

 const mainLocations = [
  'Harare',
  'Bulawayo',
  'Mutare',
  'Gweru',
  'Masvingo',
  'Chitungwiza',
  'Kwekwe',
];

const matchesLocation =
  selectedLocation === 'All locations' ||
  (
    selectedLocation === 'Other locations'
      ? !mainLocations.some(
          (location) =>
            (product.location || '').toLowerCase() ===
            location.toLowerCase()
        )
      : (product.location || '').toLowerCase() ===
        selectedLocation.toLowerCase()
  );
  return matchesSearch && matchesCategory && matchesLocation;
});

const goTo = (nextScreen) => {
setScreen(nextScreen);
};

const showNotice = (title, message) => {
Alert.alert(title, message);
};

const toggleFavourite = (productId) => {
setFavourites((previous) =>
previous.includes(productId)
? previous.filter((id) => id !== productId)
: [...previous, productId]
);
};

const registerUser = () => {
if (!userName.trim() || !email.trim() || !password.trim()) {
showNotice(
'Missing information',
'Please enter your name, email and password.'
);
return;
}

if (password.length < 6) {
  showNotice(
    'Password too short',
    'Please use at least 6 characters.'
  );
  return;
}
setCurrentUser({
  name: userName.trim(),
  email: email.trim(),
  type: accountType,
  business: businessName.trim(),
  businessLocation: businessLocation.trim(),
  businessDescription: businessDescription.trim(),
});

setScreen('home');

showNotice(
  'Welcome to ZimMarket!',
  'Your demonstration profile is ready. Online account creation will be connected later.'
);

};

const signInUser = () => {
if (!email.trim() || !password.trim()) {
showNotice(
'Missing information',
'Please enter your email and password.'
);
return;
}

if (password.length < 6) {
  showNotice(
    'Check your password',
    'Please enter a password with at least 6 characters.'
  );
  return;
}

setCurrentUser({
  name: userName.trim() || 'ZimMarket User',
  email: email.trim(),
  type: accountType,
  business: businessName.trim(),
});

setScreen('home');

showNotice(
  'Welcome back!',
  'This is a demonstration sign-in. Real account verification will be added later.'
);

};
  const editProductImage = (index) => {
  const uri = productImages[index];

  if (!uri) return;

  setEditingImageIndex(index);

  Image.getSize(
    uri,
    (width, height) => {
      setEditorImage(uri);
      setEditorImageSize({ width, height });
      setEditorRotation(0);
      setEditorFlipHorizontal(false);
      setEditorFlipVertical(false);

      setEditorCrop({
        x: 0.08,
        y: 0.08,
        width: 0.84,
        height: 0.84,
      });

      setEditorZoom(1);
      setEditorOffset({ x: 0, y: 0 });
      setEditorMode('crop');
      setEditorBusy(false);
      setScreen('photoEditor');
    },
    () => {
      showNotice(
        'Photo error',
        'Could not open this photo for editing.'
      );
    }
  );
};
  const pickProductImage = async () => {
  try {
    if (productImages.length >= 5) {
      showNotice(
        "Photo limit reached",
        "You can add a maximum of 5 photos per product."
      );
      return;
    }

    setEditingImageIndex(productImages.length);

    const permission =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      showNotice(
        "Permission needed",
        "Allow ZimMarket to access your photos."
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: false,
      quality: 1,
    });

    if (!result.canceled && result.assets?.length > 0) {
      const uri = result.assets[0].uri;

      Image.getSize(
        uri,
        (width, height) => {
          setEditorImage(uri);
          setEditorImageSize({ width, height });
          setEditorRotation(0);
          setEditorFlipHorizontal(false);
          setEditorFlipVertical(false);

          setEditorCrop({
            x: 0.08,
            y: 0.08,
            width: 0.84,
            height: 0.84,
          });

          setEditorZoom(1);
          setEditorOffset({ x: 0, y: 0 });
          setEditorMode("crop");

          setEditorBusy(false);
          setScreen("photoEditor");
        },
        () => {
          showNotice(
            "Photo error",
            "Could not read this image. Please choose another photo."
          );
        }
      );
    }
  } catch (error) {
    showNotice(
      "Photo error",
      "Could not open your gallery. Please try again."
    );
  }
};
  const pickBusinessLogo = async () => {
  try {
    const permission =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      showNotice(
        'Permission needed',
        'Allow ZimMarket to access your photos.'
      );
      return;
    }

    const result =
      await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 1,
      });

    if (!result.canceled && result.assets?.length > 0) {
      setBusinessLogo(result.assets[0].uri);
    }
  } catch (error) {
    showNotice(
      'Photo error',
      'Could not open your gallery. Please try again.'
    );
  }
};
  const transformEditorImage = async (operation) => {
  if (!editorImage || editorBusy) return;

  try {
    setEditorBusy(true);

    const actions = [];

    if (operation === 'rotate') {
      actions.push({ rotate: 90 });
    }

    if (operation === 'horizontal') {
      actions.push({
        flip: ImageManipulator.FlipType.Horizontal,
      });
    }

    if (operation === 'vertical') {
      actions.push({
        flip: ImageManipulator.FlipType.Vertical,
      });
    }

    const result = await ImageManipulator.manipulateAsync(
      editorImage,
      actions,
      {
        compress: 0.9,
        format: ImageManipulator.SaveFormat.JPEG,
      }
    );

    setEditorImage(result.uri);

    setEditorImageSize({
      width: result.width,
      height: result.height,
    });

    setEditorZoom(1);
    setEditorOffset({ x: 0, y: 0 });

    if (operation === 'rotate') {
      setEditorRotation((previous) => (previous + 90) % 360);
    }

    if (operation === 'horizontal') {
      setEditorFlipHorizontal((previous) => !previous);
    }

    if (operation === 'vertical') {
      setEditorFlipVertical((previous) => !previous);
    }

  } catch (error) {
    console.log('TRANSFORM ERROR:', error);

    showNotice(
      'Editing error',
      error?.message || 'Could not apply that image adjustment.'
    );
  } finally {
    setEditorBusy(false);
  }
};
const cropEditorImage = async () => {
  if (!editorImage || !editorImageSize || editorBusy) return;

  try {
    setEditorBusy(true);

    const crop = editorCropRef.current;

    const cropLeft = crop.x * editorFrame.width;
    const cropTop = crop.y * editorFrame.height;
    const cropRight = cropLeft + crop.width * editorFrame.width;
    const cropBottom = cropTop + crop.height * editorFrame.height;

    const originX = Math.max(
      0,
      Math.floor(
        ((cropLeft - editorDisplayLeft) / editorDisplayWidth) *
        editorImageSize.width
      )
    );

    const originY = Math.max(
      0,
      Math.floor(
        ((cropTop - editorDisplayTop) / editorDisplayHeight) *
        editorImageSize.height
      )
    );

    const endX = Math.min(
      editorImageSize.width,
      Math.ceil(
        ((cropRight - editorDisplayLeft) / editorDisplayWidth) *
        editorImageSize.width
      )
    );

    const endY = Math.min(
      editorImageSize.height,
      Math.ceil(
        ((cropBottom - editorDisplayTop) / editorDisplayHeight) *
        editorImageSize.height
      )
    );

    const width = endX - originX;
    const height = endY - originY;

    if (width <= 0 || height <= 0) {
      throw new Error('The crop frame is outside the photo.');
    }

    const result = await ImageManipulator.manipulateAsync(
      editorImage,
      [
        {
          crop: {
            originX,
            originY,
            width,
            height,
          },
        },
      ],
      {
        compress: 0.9,
        format: ImageManipulator.SaveFormat.JPEG,
      }
    );

    const nextImages = [...productImages];

    if (editingImageIndex < nextImages.length) {
      nextImages[editingImageIndex] = result.uri;
    } else if (nextImages.length < 5) {
      nextImages.push(result.uri);
    } else {
      showNotice(
        'Photo limit reached',
        'You can add a maximum of 5 photos.'
      );
      return;
    }

    setProductImages(nextImages);
    setProductImage(nextImages[0] || result.uri);

    setEditorImage(result.uri);

    setEditorImageSize({
      width: result.width,
      height: result.height,
    });

    setScreen('addProduct');

  } catch (error) {
    console.log('CROP ERROR DETAILS:', error);

    showNotice(
      'Crop error',
      error?.message || 'Could not save the cropped photo.'
    );
  } finally {
    setEditorBusy(false);
  }
};
const addProduct = () => {
  if (!productName.trim() || !productPrice.trim()) {
    showNotice(
      'Missing information',
      'Enter a product name and price.'
    );
    return;
  }

  const savedImages =
    productImages.length > 0
      ? [...productImages]
      : productImage
      ? [productImage]
      : [];

  const newProduct = {
    id: Date.now().toString(),
    createdAt: Date.now(),

    image: savedImages[0] || null,
    images: savedImages,

    name: productName.trim(),
    price: productPrice.trim(),
    category: productCategory,
    quantity: Number(productQuantity) || 0,

availability:
  Number(productQuantity) === 0
    ? 'Out of Stock'
    : Number(productQuantity) <= 5
      ? 'Limited Stock'
      : 'In Stock',
    description:
      productDescription.trim() ||
      'Contact the seller for details.',

    seller:
  currentUser?.business ||
  currentUser?.name ||
  'ZimMarket Seller',

location:
  currentUser?.businessLocation ||
  'Zimbabwe',

sellerDescription:
  currentUser?.businessDescription ||
  '',
    sellerType: currentUser?.type || accountType,
    sellerLogo: currentUser?.businessLogo || null,
  };

  setProducts((previous) => [newProduct, ...previous]);

  setProductName('');
  setProductPrice('');
  setProductDescription('');
  setProductImage(null);
  setProductImages([]);
  setEditingImageIndex(0);
  setProductQuantity('1');

  setScreen('home');

  showNotice(
    'Product added!',
    'Your product has been added to this demonstration marketplace.'
  );
};

  const sendMessage = (product) => {
    setMessages((previous) => [
      ...previous,
      {
        id: Date.now().toString(),
        product: product.name,
        seller: product.seller,
        message: 'New enquiry about ' + product.name,
        createdAt: new Date().toISOString(),
      },
    ]);

    showNotice(
      'Enquiry created',
      'Your enquiry is saved on this device for this demonstration.'
    );
    };

  const placeOrder = (product) => {
    const quantity = Number(orderQuantity);

    if (!Number.isInteger(quantity) || quantity <= 0) {
      showNotice('Invalid quantity', 'Enter a valid order quantity.');
      return;
    }

    if (
      product.quantity !== undefined &&
      quantity > product.quantity
    ) {
      showNotice(
        'Insufficient stock',
        'The available quantity is ' + product.quantity + '.'
      );
      return;
    }

    const newOrder = {
      id: Date.now().toString(),
      productId: product.id,
      product: product.name,
      seller: product.seller,
      buyer: currentUser?.name || 'ZimMarket Buyer',
      quantity: quantity,
      unitPrice: product.price,
      fulfilment: orderFulfilment,
      status: 'Pending',
      createdAt: Date.now(),
    };

    setOrders((previous) => [newOrder, ...previous]);

    setOrderQuantity('1');

    showNotice(
      'Order submitted',
      'Your order has been sent to the seller.'
    );
  };

  const contactBusiness = () => {
  if (!viewedBusiness) return;

  setMessages((previous) => [
    ...previous,
    {
      id: Date.now().toString(),
      product: 'General Business Enquiry',
      seller: viewedBusiness.seller,
      message:
        'New enquiry about your business: ' +
        viewedBusiness.seller,
    },
  ]);

  showNotice(
    'Enquiry created',
    'Your business enquiry has been saved.'
  );
};

  const button = (label, action, primary = false) => (
    <TouchableOpacity
      key={label}
      style={[
        styles.button,
        primary && styles.primaryButton,
      ]}
      onPress={action}
      activeOpacity={0.8}
    >
      <Text
        style={[
          styles.buttonText,
          primary && styles.primaryButtonText,
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );

  const input = (
    placeholder,
    value,
    setter,
    secure = false,
    keyboard = 'default'
  ) => (
    <TextInput
      style={styles.input}
      placeholder={placeholder}
      placeholderTextColor="#777777"
      value={value}
      onChangeText={setter}
      secureTextEntry={secure}
      keyboardType={keyboard}
      autoCapitalize={keyboard === 'email-address' ? 'none' : 'sentences'}
    />
  );

  const heading = (title, subtitle) => (
    <View style={styles.headingArea}>
      <Text style={styles.heading}>{title}</Text>
      {!!subtitle && (
        <Text style={styles.subtitle}>{subtitle}</Text>
      )}
    </View>
  );
	const editorBaseScale =
  editorImageSize && editorFrame.width && editorFrame.height
    ? Math.min(
        editorFrame.width / editorImageSize.width,
        editorFrame.height / editorImageSize.height
      )
    : 1;

const editorDisplayWidth = editorImageSize
  ? editorImageSize.width * editorBaseScale * editorZoom
  : 0;

const editorDisplayHeight = editorImageSize
  ? editorImageSize.height * editorBaseScale * editorZoom
  : 0;

const editorDisplayLeft =
  (editorFrame.width - editorDisplayWidth) / 2 + editorOffset.x;

const editorDisplayTop =
  (editorFrame.height - editorDisplayHeight) / 2 + editorOffset.y;
  return (
  <GestureHandlerRootView style={{ flex: 1 }}>
    <SafeAreaView style={styles.container}>
      <StatusBar
        barStyle="light-content"
        backgroundColor="#123B32"
      />

      {screen === 'photoViewer' ? (
  <View
    style={{
      flex: 1,
      backgroundColor: '#000000',
      justifyContent: 'center',
      alignItems: 'center',
    }}
  >
    <TouchableOpacity
      onPress={() => {
        setSelectedProductImageIndex(fullScreenImageIndex);
productGalleryRef.current?.scrollTo({
  x: fullScreenImageIndex * productGalleryWidth,
  animated: false,
});
        setScreen('product');
        setFullScreenImage(null);
        zoomScale.value = 1;
        savedZoomScale.value = 1;
        imageTranslateX.value = 0;
        imageTranslateY.value = 0;
        savedTranslateX.value = 0;
        savedTranslateY.value = 0;
      }}
      style={{
        position: 'absolute',
        top: 20,
        right: 20,
        zIndex: 10,
        padding: 12,
      }}
    >
      <Text style={{ color: '#FFFFFF', fontSize: 30 }}>✕</Text>
    </TouchableOpacity>

    {fullScreenImage && (
      <GestureDetector gesture={photoGestures}>
        <Animated.Image
          key={fullScreenImageIndex}
entering={FadeIn.duration(180)}
          source={{
  uri: fullScreenImages[fullScreenImageIndex] || fullScreenImage,
}}
          resizeMode="contain"
          style={[
            {
              width: '100%',
              height: '85%',
            },
            animatedImageStyle,
          ]}
        />
      </GestureDetector>
    )}
    {fullScreenImages.length > 1 && (
  <ScrollView
    horizontal
    showsHorizontalScrollIndicator={false}
    style={{
      position: 'absolute',
      bottom: 85,
      maxHeight: 70,
    }}
    contentContainerStyle={{
      alignItems: 'center',
      paddingHorizontal: 12,
    }}
  >
    {fullScreenImages.map((photo, index) => (
      <TouchableOpacity
        key={index}
        onPress={() => {
          setFullScreenImageIndex(index);
          setFullScreenImage(photo);

          zoomScale.value = 1;
          savedZoomScale.value = 1;

          imageTranslateX.value = 0;
          imageTranslateY.value = 0;
          savedTranslateX.value = 0;
          savedTranslateY.value = 0;
        }}
        style={{
          marginHorizontal: 5,
          borderWidth: fullScreenImageIndex === index ? 3 : 1,
          borderColor:
            fullScreenImageIndex === index ? '#16834A' : '#FFFFFF',
          borderRadius: 9,
          overflow: 'hidden',
        }}
      >
        <Image
          source={{ uri: photo }}
          style={{
            width: 52,
            height: 52,
          }}
        />
      </TouchableOpacity>
    ))}
  </ScrollView>
)}
        {fullScreenImages.length > 1 && (
      <View
        style={{
          position: 'absolute',
          bottom: 30,
          alignSelf: 'center',
          backgroundColor: '#16834A',
          paddingHorizontal: 18,
          paddingVertical: 8,
          borderRadius: 20,
        }}
      >
        <Text
          style={{
            color: '#FFFFFF',
            fontSize: 14,
            fontWeight: 'bold',
          }}
        >
          {fullScreenImageIndex + 1} / {fullScreenImages.length}
        </Text>
      </View>
    )}
  </View>
) : screen === 'welcome' ? (
        <View style={styles.welcome}>
          <View style={styles.sun} />
          <View style={styles.welcomeContent}>
            <View style={styles.logoIcon}>
              <Text style={styles.logoEmoji}>🛍️</Text>
            </View>

            <Text style={styles.logoTitle}>
              <Text style={styles.logoZim}>Zim</Text>
              <Text style={styles.logoMarket}>Market</Text>
            </Text>

            <Text style={styles.tagline}>
              Zimbabwean businesses.
            </Text>
            <Text style={styles.tagline}>
              One marketplace.
            </Text>

            <View style={styles.welcomeSpacer} />

            <Text style={styles.welcomeMessage}>
              Discover local businesses.{'\n'}
              Shop Zimbabwean.
            </Text>

            {button(
              'Get Started  →',
              () => goTo('account'),
              true
            )}

            {button(
              'Sign In',
              () => goTo('signin')
            )}

            <Text style={styles.footerText}>
              Proudly connecting Zimbabwe 🇿🇼
            </Text>
          </View>
        </View>
      ) : screen === 'account' ? (
        <ScrollView contentContainerStyle={styles.page}>
          {heading(
            'Join ZimMarket',
            'First, choose the account that suits you.'
          )}

          {[
            {
              type: 'Buyer',
              emoji: '🛒',
              title: 'Buyer / Customer',
              detail:
                'Discover products, contact sellers and place orders.',
            },
            {
              type: 'Supplier',
              emoji: '📦',
              title: 'Supplier',
              detail:
                'Supply goods to retailers and other businesses.',
            },
            {
              type: 'Retailer',
              emoji: '🏪',
              title: 'Retailer',
              detail:
                'List products and sell directly to customers.',
            },
          ].map((item) => (
            <TouchableOpacity
              key={item.type}
              style={[
                styles.accountCard,
                accountType === item.type &&
                  styles.selectedAccountCard,
              ]}
              onPress={() => setAccountType(item.type)}
            >
              <Text style={styles.accountEmoji}>
                {item.emoji}
              </Text>

              <View style={styles.accountTextArea}>
                <Text style={styles.accountTitle}>
                  {item.title}
                </Text>
                <Text style={styles.accountDetail}>
                  {item.detail}
                </Text>
              </View>

              <Text style={styles.checkmark}>
                {accountType === item.type ? '●' : '○'}
              </Text>
            </TouchableOpacity>
          ))}

          {button(
            'Continue as ' + accountType,
            () => goTo('register'),
            true
          )}

          {button(
            'Already have an account? Sign In',
            () => goTo('signin')
          )}

          {button(
            '⬅️ Back',
            () => goTo('welcome')
          )}
        </ScrollView>
      ) : screen === 'register' ? (
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView contentContainerStyle={styles.page}>
            {heading(
              'Create Your Account',
              'Register as a ' + accountType + '.'
            )}

            {input('Full name', userName, setUserName)}

            {input(
              'Email address',
              email,
              setEmail,
              false,
              'email-address'
            )}

            {input(
              'Password (at least 6 characters)',
              password,
              setPassword,
              true
            )}

            {accountType !== 'Buyer' &&
              input(
                'Business name',
                businessName,
                setBusinessName
              )}

            <Text style={styles.helperText}>
              Your account type: {accountType}
            </Text>

            {button(
              'Create Account',
              registerUser,
              true
            )}

            {button(
              '⬅️ Change Account Type',
              () => goTo('account')
            )}

            {button(
              'Already registered? Sign In',
              () => goTo('signin')
            )}
          </ScrollView>
        </KeyboardAvoidingView>
      ) : screen === 'signin' ? (
        <ScrollView contentContainerStyle={styles.page}>
          {heading(
            'Welcome Back',
            'Sign in to continue to ZimMarket.'
          )}

          {input(
            'Email address',
            email,
            setEmail,
            false,
            'email-address'
          )}

          {input(
            'Password',
            password,
            setPassword,
            true
          )}

          {button(
            'Sign In',
            signInUser,
            true
          )}

          {button(
            'Create a New Account',
            () => goTo('account')
          )}

          {button(
            '⬅️ Back',
            () => goTo('welcome')
          )}
        </ScrollView>
              ) : screen === 'home' ? (
        <View style={styles.flex}>
          <View style={styles.homeHeader}>
            <View>
              <Text style={styles.homeLogo}>
                <Text style={styles.homeLogoZim}>Zim</Text>
                <Text style={styles.logoMarket}>Market</Text>
              </Text>

              <Text style={styles.homeGreeting}>
                Hello, {currentUser?.name || 'there'}!
              </Text>
            </View>

            <TouchableOpacity
              style={styles.profileButton}
              onPress={() => goTo('profile')}
            >
              <Text style={styles.profileButtonText}>
                👤
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.homeContent}
          >
            <Text style={styles.marketplaceTitle}>
              Discover Zimbabwe 🇿🇼
            </Text>

            <Text style={styles.marketplaceSubtitle}>
              Find products from businesses near you.
            </Text>

            {input(
              '🔍 Search products, categories or sellers...',
              search,
              setSearch
            )}

            <View style={styles.sectionHeadingRow}>
              <Text style={styles.sectionTitle}>
                Categories
              </Text>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
            >
              {categories.map((category) => (
                <TouchableOpacity
                  key={category}
                  style={[
                    styles.categoryChip,
                    selectedCategory === category &&
                      styles.selectedCategoryChip,
                  ]}
                  onPress={() => setSelectedCategory(category)}
                >
                  <Text
                    style={[
                      styles.categoryChipText,
                      selectedCategory === category &&
                        styles.selectedCategoryChipText,
                    ]}
                  >
                    {category}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 10 }}
            >
              {[
                'All locations',
                'Harare',
                'Bulawayo',
                'Mutare',
                'Gweru',
                'Masvingo',
                'Chitungwiza',
                'Kwekwe',
                'Other locations',
              ].map((location) => (
                <TouchableOpacity
                  key={location}
                  style={[
                    styles.categoryChip,
                    selectedLocation === location &&
                      styles.selectedCategoryChip,
                  ]}
                  onPress={() => setSelectedLocation(location)}
                >
                  <Text
                    style={[
                      styles.categoryChipText,
                      selectedLocation === location &&
                        styles.selectedCategoryChipText,
                    ]}
                  >
                    {location}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <View style={styles.sectionHeadingRow}>
              <Text style={styles.sectionTitle}>
                Products for You
              </Text>

              <Text style={styles.productCount}>
                {filteredProducts.length} items
              </Text>
            </View>

            {filteredProducts.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyEmoji}>🔎</Text>
                <Text style={styles.emptyTitle}>
                  No products found
                </Text>
                <Text style={styles.emptyDescription}>
                  Try another search or category.
                </Text>
              </View>
            ) : (
              <View style={styles.productGrid}>
                {filteredProducts.map((product) => (
                  <View
                    key={product.id}
                    style={styles.productCard}
                  >
                    <TouchableOpacity
                      style={styles.productImagePlaceholder}
                      onPress={() => {
                        setSelectedProductImageIndex(0);
                        setSelectedProduct(product);
                        goTo('product');
                      }}
                    >
                      {product.image ? (
                        <Image
                          source={{ uri: product.image }}
                          style={styles.productCardImage}
                        />
                      ) : (
                        <Text style={styles.productEmoji}>
                          {product.category === 'Clothing & Fashion'
                            ? '👕'
                            : product.category === 'Phones & Electronics'
                            ? '📱'
                            : product.category === 'Furniture & Home'
                            ? '🛋️'
                            : product.category === 'Cars & Motor Parts'
                            ? '🚗'
                            : product.category === 'Food & Catering'
                            ? '🍲'
                            : product.category === 'Beauty'
                            ? '💄'
                            : product.category === 'Agriculture'
                            ? '🌱'
                            : product.category === 'Construction & Hardware'
                            ? '🧰'
                            : product.category === 'Education'
                            ? '📚'
                            : product.category === 'Art & Crafts'
                            ? '🎨'
                            : '💼'}
                        </Text>
                      )}
                    </TouchableOpacity>

                    <View style={styles.productInfo}>
                      <Text
                        style={styles.productName}
                        numberOfLines={2}
                      >
                        {product.name}
                      </Text>

                      <Text style={styles.productPrice}>
                        US${product.price}
                      </Text>

                      <Text
                        style={styles.productSeller}
                        numberOfLines={1}
                      >
                        🏪 {product.seller}
                      </Text>

                      <Text style={styles.productLocation}>
                        📍 {product.location}
                      </Text>
                     <View
  style={{
   alignSelf: 'flex-start',
marginTop: 9,
marginBottom: 9,
paddingHorizontal: 11,
paddingVertical: 6,
borderRadius: 20,
borderWidth: 1,
borderColor:
  (product.availability || 'In Stock') === 'Out of Stock'
    ? '#F3CACA'
    : (product.availability || 'In Stock') === 'Limited Stock'
      ? '#F0DDAA'
      : '#CDE5D3',
    backgroundColor:
      (product.availability || 'In Stock') === 'Out of Stock'
        ? '#FDEAEA'
        : (product.availability || 'In Stock') === 'Limited Stock'
          ? '#FFF3D6'
          : '#EAF4ED',
  }}
>
  <Text
    style={{
      fontSize: 10,
      fontWeight: 'bold',
      color:
        (product.availability || 'In Stock') === 'Out of Stock'
          ? '#C62828'
          : (product.availability || 'In Stock') === 'Limited Stock'
            ? '#A66A00'
            : '#16834A',
    }}
  >
    {product.availability || 'In Stock'}
  </Text>
</View> 

                      <View style={styles.productActions}>
                        <TouchableOpacity
                          style={styles.viewProductButton}
                          onPress={() => {
                            setSelectedProductImageIndex(0);
                            setSelectedProduct(product);
                            goTo('product');
                          }}
                        >
                          <Text style={styles.viewProductText}>
                            View
                          </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={styles.favouriteButton}
                          onPress={() => toggleFavourite(product.id)}
                        >
                          <Text style={styles.favouriteText}>
                            {favourites.includes(product.id)
                              ? '❤️'
                              : '🤍'}
                          </Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            )}

            <View style={styles.bottomSpacing} />
          </ScrollView>

                <View style={styles.bottomNav}>
            <TouchableOpacity
              style={styles.navItem}
              onPress={() => goTo('home')}
            >
              <Text style={styles.navEmoji}>🏠</Text>
            <Text style={screen === 'home' ? styles.navActiveText : styles.navText}>
  Home
</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.navItem}
              onPress={() =>
                goTo(
                  (currentUser?.type || accountType) === 'Buyer'
                    ? 'myOrders'
                    : 'orders'
                )
              }
            >
              <Text style={styles.navEmoji}>📦</Text>
         <Text
  style={
    screen === 'myOrders' || screen === 'orders'
      ? styles.navActiveText
      : styles.navText
  }
>
  Orders
</Text> 
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.navItem}
              onPress={() => goTo('profile')}
            >
              <Text style={styles.navEmoji}>👤</Text>
          <Text style={screen === 'profile' ? styles.navActiveText : styles.navText}>
  My Profile
</Text> 
            </TouchableOpacity>
          </View>
        </View>
      ) : screen === 'product' ? (
        <ScrollView contentContainerStyle={styles.page}>
          {selectedProduct ? (
            <>
              {heading(
                selectedProduct.name,
                selectedProduct.category
              )}

              <View
  style={styles.detailImage}
  onLayout={(event) =>
    setProductGalleryWidth(event.nativeEvent.layout.width)
  }
>
  {(selectedProduct.images?.length > 0 ||
    selectedProduct.image) ? (
    <ScrollView
      ref={productGalleryRef}
      horizontal
      pagingEnabled
      showsHorizontalScrollIndicator={false}
      onMomentumScrollEnd={(event) => {
        if (productGalleryWidth > 0) {
          setSelectedProductImageIndex(
            Math.round(
              event.nativeEvent.contentOffset.x /
              productGalleryWidth
            )
          );
        }
      }}
    >
      {(selectedProduct.images?.length > 0
        ? selectedProduct.images
        : [selectedProduct.image]
      ).map((photo, index) => (
        <View
          key={index}
          style={{
            width: productGalleryWidth,
            height: 190,
          }}
        >
          <TouchableOpacity
  activeOpacity={0.95}
  onPress={() => {
    setFullScreenImage(photo);
		setFullScreenImages(
  selectedProduct.images?.length > 0
    ? selectedProduct.images
    : [selectedProduct.image]
);
setFullScreenImageIndex(index);
    zoomScale.value = 1;
    savedZoomScale.value = 1;

    imageTranslateX.value = 0;
    imageTranslateY.value = 0;

    savedTranslateX.value = 0;
    savedTranslateY.value = 0;

    setScreen('photoViewer');
  }}
>
  <Image
  source={{ uri: photo }}
  style={[
    styles.detailProductImage,
    {
      opacity: failedProductImages[photo] ? 0 : 1,
    },
  ]}
  onLoadStart={() => {
    setLoadingProductImages(prev => ({
      ...prev,
      [photo]: true,
    }));
  }}
  onLoadEnd={() => {
    setLoadingProductImages(prev => ({
      ...prev,
      [photo]: false,
    }));
  }}
  onError={() => {
    setFailedProductImages(prev => ({
      ...prev,
      [photo]: true,
    }));
  }}
/>
{loadingProductImages[photo] && !failedProductImages[photo] && (
  <View
    style={{
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: '#F3F6F3',
    }}
  >
    <ActivityIndicator size="large" color="#16834A" />
    <Text style={{ color: '#666666', marginTop: 8 }}>
      Loading photo...
    </Text>
  </View>
)}

{failedProductImages[photo] && (
  <View
    style={{
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: '#F3F6F3',
    }}
  >
    <Text style={{ fontSize: 40 }}>🛍️</Text>
    <Text style={{ color: '#666666', marginTop: 8 }}>
      Photo unavailable
    </Text>
  </View>
)}
</TouchableOpacity>
        </View>
      ))}
    </ScrollView>
  ) : (
    <Text style={styles.detailEmoji}>🛍️</Text>
  )}
</View>

{(selectedProduct.images?.length > 1) && (
  <>
    <View
  style={{
    alignSelf: 'center',
    backgroundColor: '#16834A',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 12,
  }}
>
  <Text
    style={{
      color: '#FFFFFF',
      fontSize: 13,
      fontWeight: 'bold',
    }}
  >
    {selectedProductImageIndex + 1} / {selectedProduct.images.length} Photos
  </Text>
</View>

    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      {selectedProduct.images.map((photo, index) => (
        <TouchableOpacity
          key={index}
          onPress={() => {
            setSelectedProductImageIndex(index);
            productGalleryRef.current?.scrollTo({
              x: index * productGalleryWidth,
              animated: true,
            });
          }}
          style={{
  marginRight: 10,
  marginBottom: 18,
  padding: 3,
  backgroundColor: '#FFFFFF',
  borderRadius: 12,
  elevation: 2,
}}
        >
          <Image
            source={{ uri: photo }}
            style={{
              width: 60,
              height: 60,
              borderRadius: 9,
borderWidth: selectedProductImageIndex === index ? 3 : 1,
borderColor: selectedProductImageIndex === index ? '#16834A' : '#E0E7E1',
            }}
          />
        </TouchableOpacity>
      ))}
    </ScrollView>
  </>
)}

							<View
  style={{
    backgroundColor: '#E8F4EC',
    padding: 16,
    borderRadius: 14,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#16834A',
  }}
>
  <Text
    style={{
      color: '#567064',
      fontSize: 13,
      fontWeight: '600',
      marginBottom: 4,
    }}
  >
    PRICE
  </Text>

  <Text
    style={{
      color: '#123B32',
      fontSize: 28,
      fontWeight: 'bold',
    }}
  >
    US$ {selectedProduct.price}
  </Text>
</View>
          <View
  style={{
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 14,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: '#E6ECE7',
  }}
>
  <Text
    style={{
      color: '#123B32',
      fontSize: 17,
      fontWeight: 'bold',
      marginBottom: 10,
    }}
  >
    Product Description
  </Text>

  <Text
    style={{
      color: '#58665F',
      fontSize: 15,
      lineHeight: 23,
    }}
  >
    {selectedProduct.description}
  </Text>
</View>

              <View
  style={{
    backgroundColor: '#FAFCFA',
    padding: 16,
    borderRadius: 14,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E6ECE7',
  }}
>
  <Text
    style={{
      color: '#123B32',
      fontSize: 18,
      fontWeight: 'bold',
      marginBottom: 14,
    }}
  >
    Seller Information
  </Text>

  <View
style={{
  flexDirection: 'row',
  alignItems: 'flex-start',
  marginBottom: 4,
}}
>
{selectedProduct.sellerLogo ? (
 <Image
  source={{ uri: selectedProduct.sellerLogo }}
  style={{
    width: 100,
height: 100,
borderRadius: 50,
    marginRight: 22,
    backgroundColor: '#EAF4ED',
    borderWidth: 2,
    borderColor: '#DCEBE1',
    elevation: 3,
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.12,
    shadowRadius: 3,
  }}
/>
) : (
  <View
    style={{
  width: 84,
height: 84,
borderRadius: 42,
marginRight: 22,
      backgroundColor: '#EAF4ED',
      borderWidth: 2,
borderColor: '#DCEBE1',
elevation: 3,
shadowColor: '#000000',
shadowOffset: {
  width: 0,
  height: 2,
},
shadowOpacity: 0.12,
shadowRadius: 3,
      alignItems: 'center',
      justifyContent: 'center',
    }}
  >
    <Text style={{ fontSize: 27 }}>🏪</Text>
  </View>
)}

   <View
  style={{
    flex: 1,
    justifyContent: 'center',
  }}
>
      <Text style={{ color: '#7A8980', fontSize: 12 }}>
     BUSINESS / SELLER NAME 
      </Text>

      <Text
        style={{
          color: '#123B32',
          fontSize: 18,
          fontWeight: 'bold',
          marginBottom: 3,
        }}
      >
        {selectedProduct.seller}
      </Text>
      <View
  style={{
    alignSelf: 'flex-start',
    marginTop: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    backgroundColor:
      selectedProduct.sellerType === 'Supplier'
        ? '#EAF1FC'
        : '#EAF4ED',
  }}
>
  <Text
    style={{
      fontSize: 11,
      fontWeight: 'bold',
      color:
        selectedProduct.sellerType === 'Supplier'
          ? '#174EA6'
          : '#16834A',
    }}
  >
    {selectedProduct.sellerType === 'Supplier'
      ? 'BUSINESS SUPPLIER'
      : selectedProduct.sellerType === 'Retailer'
        ? 'RETAIL BUSINESS'
        : 'ZIMMARKET BUSINESS'}
  </Text>
</View>
      <View
  style={{
    alignSelf: 'flex-start',
    marginTop: 7,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    backgroundColor: '#EAF4ED',
borderWidth: 1,
borderColor: '#DCEBE1',
    flexDirection: 'row',
    alignItems: 'center',
  }}
>
  <Text
    style={{
      fontSize: 11,
      fontWeight: 'bold',
      color: '#16834A',
    }}
  >
    ✓ ZIMMARKET MEMBER
  </Text>
</View>
    </View>
  </View>

  <View
    style={{
      height: 1,
      backgroundColor: '#E6ECE7',
      marginVertical: 14,
    }}
  />

<View
  style={{
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F2F8F4',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginTop: 4,
  }}
>
  <Text style={{ fontSize: 20, marginRight: 10 }}>
    📍
  </Text>

  <View>
    <Text
      style={{
        color: '#7A8980',
        fontSize: 11,
        fontWeight: '600',
      }}
    >
      BUSINESS LOCATION
    </Text>

    <Text
      style={{
        color: '#123B32',
        fontSize: 14,
        fontWeight: '600',
        marginTop: 3,
      }}
    >
      {selectedProduct.location}
    </Text>
  </View>
</View>
<TouchableOpacity
  onPress={() => {
    setViewedBusiness(selectedProduct);
    goTo('businessProfile');
  }}
  style={{
    alignSelf: 'flex-end',
    marginTop: 12,
    paddingVertical: 6,
  }}
>
  <Text
    style={{
      color: '#16834A',
      fontSize: 13,
      fontWeight: 'bold',
    }}
  >
    View Business Profile →
  </Text>
</TouchableOpacity>
</View>
           <View
  style={{
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    marginBottom: 16,
  }}
>
  <View
    style={{
      paddingHorizontal: 14,
      paddingVertical: 9,
      borderRadius: 20,
      backgroundColor:
        (selectedProduct.availability || 'In Stock') === 'Out of Stock'
          ? '#FDEAEA'
          : (selectedProduct.availability || 'In Stock') === 'Limited Stock'
            ? '#FFF3D6'
            : '#EAF4ED',
    }}
  >
    <Text
      style={{
        fontSize: 13,
        fontWeight: 'bold',
        color:
          (selectedProduct.availability || 'In Stock') === 'Out of Stock'
            ? '#C62828'
            : (selectedProduct.availability || 'In Stock') === 'Limited Stock'
              ? '#A66A00'
              : '#16834A',
      }}
    >
      ● {selectedProduct.availability || 'In Stock'}
    </Text>
  </View>

  {selectedProduct.quantity !== undefined && (
    <Text
      style={{
        color: '#58665F',
        fontSize: 14,
        fontWeight: '600',
      }}
    >
      {selectedProduct.quantity} available
    </Text>
  )}
</View>
              {(selectedProduct.availability === 'Limited Stock' ||
  selectedProduct.availability === 'Out of Stock') && (
  <View
    style={{
      backgroundColor:
        selectedProduct.availability === 'Out of Stock'
          ? '#FDEAEA'
          : '#FFF3D6',
      padding: 13,
      borderRadius: 12,
      marginBottom: 14,
      borderWidth: 1,
      borderColor:
        selectedProduct.availability === 'Out of Stock'
          ? '#F3C5C5'
          : '#F0D99C',
    }}
  >
    <Text
      style={{
        fontSize: 14,
        fontWeight: 'bold',
        color:
          selectedProduct.availability === 'Out of Stock'
            ? '#C62828'
            : '#A66A00',
      }}
    >
      {selectedProduct.availability === 'Out of Stock'
        ? '⚠️ Sorry, this product is currently unavailable.'
        : `⚠️ Hurry! Only ${selectedProduct.quantity} items left.`}
    </Text>
  </View>
)}
              <TouchableOpacity
  onPress={() => sendMessage(selectedProduct)}
style={{
  backgroundColor: '#16834A',
  paddingVertical: 17,
  borderRadius: 14,
  alignItems: 'center',
  justifyContent: 'center',
  marginBottom: 12,
  elevation: 8,
  shadowColor: '#000000',
  shadowOffset: {
    width: 0,
    height: 3,
  },
  shadowOpacity: 0.18,
  shadowRadius: 6,
}}
>
  <Text
    style={{
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: 'bold',
    }}
  >
    💬 Contact Seller
  </Text>
</TouchableOpacity>

<View
  style={{
    backgroundColor: '#F3F8F4',
    padding: 15,
    borderRadius: 14,
    marginBottom: 15,
  }}
>
  <Text style={{ fontSize: 17, fontWeight: 'bold', marginBottom: 12 }}>
    Place an Order
  </Text>

  <Text style={{ marginBottom: 6, fontWeight: '600' }}>
    Quantity to order
  </Text>

<TextInput
  value={orderQuantity}
  onChangeText={(value) =>
    setOrderQuantity(value.replace(/[^0-9]/g, ''))
  }
  keyboardType="numeric"
  placeholder="Enter quantity"
  style={{
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
  }}
/>

<Text
  style={{
    color: '#58665F',
    fontSize: 12,
    marginBottom: 14,
  }}
>
  Maximum available: {selectedProduct.quantity ?? 0} items
</Text>
  <Text style={{ marginBottom: 8, fontWeight: '600' }}>
    Fulfilment Method
  </Text>

  <View style={{ flexDirection: 'row', marginBottom: 15 }}>
    {['Collection', 'Delivery'].map((method) => (
      <TouchableOpacity
        key={method}
        onPress={() => setOrderFulfilment(method)}
        style={{
          flex: 1,
          padding: 11,
          borderRadius: 10,
          marginRight: method === 'Collection' ? 8 : 0,
          backgroundColor:
            orderFulfilment === method ? '#16834A' : '#FFFFFF',
          borderWidth: 1,
          borderColor: '#16834A',
          alignItems: 'center',
        }}
      >
        <Text
          style={{
            color: orderFulfilment === method ? '#FFFFFF' : '#16834A',
            fontWeight: 'bold',
          }}
        >
          {method}
        </Text>
      </TouchableOpacity>
    ))}
  </View>

  <TouchableOpacity
    onPress={() => placeOrder(selectedProduct)}
  style={{
  backgroundColor: '#16834A',
  padding: 15,
  borderRadius: 12,
  alignItems: 'center',
  elevation: 8,
  shadowColor: '#000000',
  shadowOffset: {
    width: 0,
    height: 3,
  },
  shadowOpacity: 0.30,
  shadowRadius: 6,
}}
  >
    <Text style={{ color: '#FFFFFF', fontWeight: 'bold', fontSize: 16 }}>
      Place Order
    </Text>
  </TouchableOpacity>
</View>

{!productOpenedFromBusinessProfile && (
  <View style={{ marginBottom: 12 }}>
    {button(
      '🏪 View Business Profile',
      () => {
        setViewedBusiness(selectedProduct);
        goTo('businessProfile');
      },
      true
    )}
  </View>
)}
              <TouchableOpacity
  onPress={() => toggleFavourite(selectedProduct.id)}
  style={{
    backgroundColor: '#FFFFFF',
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#16834A',
    marginBottom: 15,
  }}
>
  <Text
    style={{
      color: '#16834A',
      fontSize: 15,
      fontWeight: 'bold',
    }}
  >
    {favourites.includes(selectedProduct.id)
      ? '❤️ Remove from Favourites'
      : '💙 Save to Favourites'}
  </Text>
</TouchableOpacity>
{productOpenedFromBusinessProfile && (
  <View style={{ marginTop: 5, marginBottom: 12 }}>
    {button(
      '⬅️ Back to Business Profile',
      () => {
        setProductOpenedFromBusinessProfile(false);
        goTo('businessProfile');
      },
      true
    )}
  </View>
)}
              {!productOpenedFromBusinessProfile && button(
  '⬅️ Back to Marketplace',
  () => goTo('home')
)}
            </>
          ) : (
            <>
              {heading('Product Details', '')}
              {button('Back', () => goTo('home'))}
            </>
          )}
        </ScrollView>
      ) : screen === 'favourites' ? (
        <ScrollView contentContainerStyle={styles.page}>
          {heading(
            'Saved Favourites',
            'Products you have saved.'
          )}

          {marketplaceProducts
            .filter((product) =>
              favourites.includes(product.id)
            )
            .map((product) => (
              <TouchableOpacity
                key={product.id}
                style={styles.savedProduct}
                onPress={() => {
                  setSelectedProductImageIndex(0);
                  setSelectedProduct(product);
                  goTo('product');
                }}
              >
                <Text style={styles.savedProductEmoji}>🛍️</Text>

                <View style={styles.savedProductInfo}>
                  <Text style={styles.accountTitle}>
                    {product.name}
                  </Text>
                  <Text style={styles.productPrice}>
                    US${product.price}
                  </Text>
                </View>

                <Text style={styles.favouriteText}>❤️</Text>
              </TouchableOpacity>
            ))}

          {favourites.length === 0 && (
            <Text style={styles.emptyDescription}>
              You haven't saved any products yet.
            </Text>
          )}

          {button(
            '⬅️ Back to Marketplace',
            () => goTo('home'),
            true
          )}
        </ScrollView>
              ) : screen === 'dashboard' ? (
        <ScrollView contentContainerStyle={styles.page}>
          {heading(
            'Business Dashboard',
            'Manage your ZimMarket business.'
          )}

          <View style={styles.dashboardCard}>
            <Text style={styles.dashboardEmoji}>🏪</Text>
            <Text style={styles.dashboardTitle}>
              {currentUser?.business ||
                currentUser?.name ||
                'My Business'}
            </Text>
            <Text style={styles.accountDetail}>
              Account type: {accountType}
            </Text>
          </View>

          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>
                {products.filter(
                  (product) =>
                    product.seller ===
                    (currentUser?.business ||
                      currentUser?.name ||
                      'ZimMarket Seller')
                ).length}
              </Text>
              <Text style={styles.statLabel}>Products</Text>
            </View>

            <View style={styles.statCard}>
              <Text style={styles.statNumber}>
                {messages.length}
              </Text>
              <Text style={styles.statLabel}>Enquiries</Text>
            </View>

            <View style={styles.statCard}>
              <Text style={styles.statNumber}>
                {favourites.length}
              </Text>
              <Text style={styles.statLabel}>Saved items</Text>
            </View>
                    </View>

          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>
                {orders.filter(
                  (order) =>
                    order.seller ===
                    (currentUser?.business ||
                      currentUser?.name ||
                      'ZimMarket Seller')
                ).length}
              </Text>
              <Text style={styles.statLabel}>Total Orders</Text>
            </View>

            <View style={styles.statCard}>
              <Text style={styles.statNumber}>
                {orders.filter(
                  (order) =>
                    order.seller ===
                      (currentUser?.business ||
                        currentUser?.name ||
                        'ZimMarket Seller') &&
                    order.status === 'Pending'
                ).length}
              </Text>
              <Text style={styles.statLabel}>Pending</Text>
            </View>

            <View style={styles.statCard}>
              <Text style={styles.statNumber}>
                {orders.filter(
                  (order) =>
                    order.seller ===
                      (currentUser?.business ||
                        currentUser?.name ||
                        'ZimMarket Seller') &&
                    order.status === 'Completed'
                ).length}
              </Text>
              <Text style={styles.statLabel}>Completed</Text>
            </View>
          </View>

          {button(
            '➕ Add a Product',
            () => goTo('addProduct'),
            true
          )}
          {button(
            '📦 Manage Customer Orders',
            () => goTo('orders')
          )}
                    {button(
            '📜 Order History',
            () => goTo('orderHistory')
          )}
          {button(
            '💬 View Enquiries',
            () => goTo('messages')
          )}

          {button(
            '🏪 Business Profile',
            () => goTo('profile')
          )}
         <View style={{ marginTop: 20, marginBottom: 12 }}>
  <Text
    style={{
      fontSize: 19,
      fontWeight: 'bold',
      color: '#26352B',
      marginBottom: 12,
    }}
  >
    📦 My Products
  </Text>

  {products.filter(
    (product) =>
      product.seller ===
      (currentUser?.business ||
        currentUser?.name ||
        'ZimMarket Seller')
  ).length === 0 ? (
    <Text style={{ color: '#68756E', paddingVertical: 15 }}>
      You haven't added any products yet.
    </Text>
  ) : (
    products
      .filter(
        (product) =>
          product.seller ===
          (currentUser?.business ||
            currentUser?.name ||
            'ZimMarket Seller')
      )
      .map((product) => (
        <View
          key={product.id}
          style={{
            backgroundColor: '#FFFFFF',
            padding: 13,
            borderRadius: 12,
            marginBottom: 12,
            elevation: 2,
          }}
        >
          <Text style={styles.productName}>
            {product.name}
          </Text>

          <Text style={styles.productPrice}>
            US${product.price}
          </Text>

          <Text style={styles.accountDetail}>
            Availability: {product.availability || 'In Stock'}
          </Text>
          <Text
  style={{
    fontSize: 13,
    color: '#58665F',
    marginTop: 5,
  }}
>
  Quantity Available: {product.quantity ?? 'Not set'}
</Text>
          {product.quantity === 0 ? (
  <Text
    style={{
      color: '#C62828',
      backgroundColor: '#FDEAEA',
      padding: 8,
      borderRadius: 8,
      fontSize: 12,
      fontWeight: 'bold',
      marginTop: 8,
    }}
  >
    ⚠️ OUT OF STOCK — Restock required
  </Text>
) : product.quantity <= 5 ? (
  <Text
    style={{
      color: '#A66A00',
      backgroundColor: '#FFF3D6',
      padding: 8,
      borderRadius: 8,
      fontSize: 12,
      fontWeight: 'bold',
      marginTop: 8,
    }}
  >
    ⚠️ LOW STOCK — Consider restocking
  </Text>
) : null}

          <View style={{ marginTop: 10 }}>
  <TextInput
    value={
      stockQuantityInputs[product.id] ??
      String(product.quantity ?? 1)
    }
    onChangeText={(value) =>
      setStockQuantityInputs((previous) => ({
        ...previous,
        [product.id]: value.replace(/[^0-9]/g, ''),
      }))
    }
    placeholder="Enter quantity"
    keyboardType="numeric"
    style={{
      backgroundColor: '#F5F8F6',
      borderWidth: 1,
      borderColor: '#DCE8DF',
      borderRadius: 10,
      padding: 11,
      fontSize: 14,
    }}
  />

  <TouchableOpacity
    onPress={() => {
      const rawQuantity =
        stockQuantityInputs[product.id] ??
        String(product.quantity ?? 1);

      if (rawQuantity.trim() === '') {
        Alert.alert('Invalid quantity', 'Enter a quantity first.');
        return;
      }

      const quantity = Number(rawQuantity);

      const availability =
        quantity === 0
          ? 'Out of Stock'
          : quantity <= 5
            ? 'Limited Stock'
            : 'In Stock';

      setProducts((previous) =>
        previous.map((item) =>
          item.id === product.id
            ? { ...item, quantity, availability }
            : item
        )
      );

      Alert.alert('Stock Updated', 'Product quantity has been updated.');
    }}
    style={{
      backgroundColor: '#16834A',
      paddingVertical: 11,
      borderRadius: 10,
      alignItems: 'center',
      marginTop: 9,
    }}
  >
    <Text style={{ color: '#FFFFFF', fontWeight: 'bold' }}>
      Save Quantity
    </Text>
  </TouchableOpacity>
</View>
        </View>
      ))
  )}
</View> 

          {button(
            '⬅️ Back to Marketplace',
            () => goTo('home')
          )}
        </ScrollView>
            ) : screen === 'photoEditor' ? (
        <ScrollView contentContainerStyle={styles.page}>
          {heading(
            'Edit Product Photo',
            'Adjust your photo before adding it to your product.'
          )}

          <View
            style={styles.editorWorkspace}
            onLayout={(event) => {
              setEditorFrame({
                width: event.nativeEvent.layout.width,
                height: event.nativeEvent.layout.height,
              });
            }}
            {...cropPanResponder.current.panHandlers}
          >
            {editorImage ? (
              <Image
                source={{ uri: editorImage }}
                style={{
                  position: 'absolute',
                  left: editorDisplayLeft,
                  top: editorDisplayTop,
                  width: editorDisplayWidth,
                  height: editorDisplayHeight,
                }}
                resizeMode="stretch"
                pointerEvents="none"
              />
            ) : null}

            <View
              pointerEvents="none"
              style={{
                position: 'absolute',
                left: editorCrop.x * editorFrame.width,
								top: editorCrop.y * editorFrame.height,
								width: editorCrop.width * editorFrame.width,
								height: editorCrop.height * editorFrame.height,
                borderWidth: 2,
                borderColor: '#FFFFFF',
                backgroundColor: 'rgba(255,255,255,0.08)',
              }}
            />
          </View>

          <View style={styles.editorControls}>
            <TouchableOpacity
              style={styles.editorButton}
              onPress={() => transformEditorImage('rotate')}
              disabled={editorBusy}
            >
              <Text style={styles.editorButtonText}>↻ Rotate</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.editorButton}
              onPress={() => transformEditorImage('horizontal')}
              disabled={editorBusy}
            >
              <Text style={styles.editorButtonText}>↔ Flip H</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.editorButton}
              onPress={() => transformEditorImage('vertical')}
              disabled={editorBusy}
            >
              <Text style={styles.editorButtonText}>↕ Flip V</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.editorControls}>
            <TouchableOpacity
              style={styles.editorButton}
              onPress={() => setEditorMode('crop')}
            >
              <Text style={styles.editorButtonText}>Crop</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.editorButton}
              onPress={() => setEditorMode('move')}
            >
              <Text style={styles.editorButtonText}>Move Photo</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.editorControls}>
            <TouchableOpacity
              style={styles.editorButton}
              onPress={() => changeEditorZoom(-0.1)}
            >
              <Text style={styles.editorButtonText}>− Zoom</Text>
            </TouchableOpacity>

            <Text style={styles.editorZoomText}>
              {editorZoom.toFixed(1)}×
            </Text>

            <TouchableOpacity
              style={styles.editorButton}
              onPress={() => changeEditorZoom(0.1)}
            >
              <Text style={styles.editorButtonText}>+ Zoom</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.editorUseButton}
            onPress={cropEditorImage}
            disabled={editorBusy}
          >
            <Text style={styles.editorUseButtonText}>
              {editorBusy ? 'Please wait...' : 'Use Photo'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.editorCancelButton}
            onPress={() => setScreen('addProduct')}
            disabled={editorBusy}
          >
            <Text style={styles.editorCancelButtonText}>Cancel</Text>
          </TouchableOpacity>
        </ScrollView>
      ) : screen === 'addProduct' ? (
        <ScrollView contentContainerStyle={styles.page}>
          {heading(
            'Add a Product',
            'Show Zimbabwe what your business offers.'
          )}
					<View style={{ marginBottom: 18 }}>
  <Text style={styles.fieldLabel}>
    Product Photos ({productImages.length}/5)
  </Text>

  <TouchableOpacity
    onPress={pickProductImage}
    style={styles.photoButton}
    disabled={productImages.length >= 5}
  >
    <Text style={styles.photoButtonText}>
      {productImages.length === 0
        ? '📸 Choose Product Photo'
        : productImages.length >= 5
        ? 'Maximum 5 Photos Reached'
        : '📸 Add Another Photo'}
    </Text>
  </TouchableOpacity>

  <ScrollView
    horizontal
    showsHorizontalScrollIndicator={false}
    style={{ marginTop: 12 }}
  >
    {productImages.map((uri, index) => (
      <View
        key={`${uri}-${index}`}
        style={{
          marginRight: 12,
          width: 115,
        }}
      >
        <Image
          source={{ uri }}
          style={{
            width: 115,
            height: 105,
            borderRadius: 10,
          }}
        />

        <Text
          style={{
            textAlign: 'center',
            marginTop: 5,
            fontWeight: '600',
          }}
        >
          {index === 0 ? 'Main Photo' : `Photo ${index + 1}`}
        </Text>

        <TouchableOpacity
          onPress={() => editProductImage(index)}
          style={{
            backgroundColor: '#E8F0E8',
            padding: 7,
            borderRadius: 6,
            marginTop: 5,
          }}
        >
          <Text style={{ textAlign: 'center' }}>
            Edit
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => {
            const nextImages = productImages.filter(
              (_, imageIndex) => imageIndex !== index
            );

            setProductImages(nextImages);
            setProductImage(nextImages[0] || null);
          }}
          style={{
            backgroundColor: '#FCE8E8',
            padding: 7,
            borderRadius: 6,
            marginTop: 5,
          }}
        >
          <Text
            style={{
              textAlign: 'center',
              color: '#C62828',
            }}
          >
            Remove
          </Text>
        </TouchableOpacity>
      </View>
    ))}
  </ScrollView>
</View>

          {input(
            'Product name',
            productName,
            setProductName
          )}

          {input(
            'Price in US dollars',
            productPrice,
            setProductPrice,
            false,
            'decimal-pad'
          )}

          <Text style={styles.fieldLabel}>
            Product category
          </Text>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
          >
            {categories
              .filter((category) => category !== 'All')
              .map((category) => (
                <TouchableOpacity
                  key={category}
                  style={[
                    styles.categoryChip,
                    productCategory === category &&
                      styles.selectedCategoryChip,
                  ]}
                  onPress={() => setProductCategory(category)}
                >
                  <Text
                    style={[
                      styles.categoryChipText,
                      productCategory === category &&
                        styles.selectedCategoryChipText,
                    ]}
                  >
                    {category}
                  </Text>
                </TouchableOpacity>
              ))}
          </ScrollView>
          <Text
  style={{
    fontSize: 15,
    fontWeight: 'bold',
    color: '#26352B',
    marginTop: 18,
    marginBottom: 10,
  }}
>
  Product Availability
</Text>

<View
  style={{
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  }}
>
  {[
    'In Stock',
    'Limited Stock',
    'Out of Stock',
  ].map((status) => (
    <TouchableOpacity
      key={status}
      onPress={() => setProductAvailability(status)}
      style={{
        paddingVertical: 10,
        paddingHorizontal: 13,
        borderRadius: 20,
        backgroundColor:
          productAvailability === status
            ? '#16834A'
            : '#EAF4ED',
      }}
    >
      <Text
        style={{
          color:
            productAvailability === status
              ? '#FFFFFF'
              : '#16834A',
          fontWeight: 'bold',
          fontSize: 12,
        }}
      >
        {status}
      </Text>
    </TouchableOpacity>
  ))}
</View>
          <Text
  style={{
    fontSize: 15,
    fontWeight: 'bold',
    color: '#26352B',
    marginTop: 18,
    marginBottom: 10,
  }}
>
  Available Quantity
</Text>

<TextInput
  value={productQuantity}
  onChangeText={(value) =>
    setProductQuantity(value.replace(/[^0-9]/g, ''))
  }
  placeholder="Enter available quantity"
  keyboardType="numeric"
  style={{
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE8DF',
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
    marginBottom: 12,
  }}
/>

          {input(
            'Product description',
            productDescription,
            setProductDescription
          )}

          <Text style={styles.helperText}>
            Product photos and permanent online listings will
            be connected in a later development stage.
          </Text>

          {button(
            'Publish Product',
            addProduct,
            true
          )}

          {button(
            'Cancel',
            () => goTo('dashboard')
          )}
        </ScrollView>
    ) : screen === 'orders' ? (
<ScrollView contentContainerStyle={styles.page}>
{heading(
'Customer Orders',
'Manage orders received from your customers.'
)}

{orders.filter(
  (order) =>
    order.seller ===
    (currentUser?.business ||
      currentUser?.name ||
      'ZimMarket Seller')
).length === 0 ? (
  <View style={styles.emptyState}>
    <Text style={styles.emptyEmoji}>📦</Text>
    <Text style={styles.emptyTitle}>
      No orders yet
    </Text>
    <Text style={styles.emptyDescription}>
      Customer orders will appear here when buyers place them.
    </Text>
  </View>
) : (
  orders
    .filter(
      (order) =>
        order.seller ===
        (currentUser?.business ||
          currentUser?.name ||
          'ZimMarket Seller')
    )
    .map((order) => (
      <View
        key={order.id}
        style={{
          backgroundColor: '#FFFFFF',
          padding: 15,
          borderRadius: 14,
          marginBottom: 14,
          elevation: 2,
        }}
      >
        <Text style={styles.productName}>
          {order.product}
        </Text>

        <Text style={styles.accountDetail}>
          Buyer: {order.buyer}
        </Text>

        <Text style={styles.accountDetail}>
          Quantity: {order.quantity}
        </Text>

        <Text style={styles.accountDetail}>
          Fulfilment: {order.fulfilment}
        </Text>

        <Text style={styles.accountDetail}>
          Status: {order.status}
        </Text>

     {order.status === 'Pending' && (
  <>
   {button('✓ Accept Order', () => {
  const stockedProduct = products.find(
    (product) => product.id === order.productId
  );

  if (
    stockedProduct &&
    stockedProduct.quantity !== undefined
  ) {
    if (stockedProduct.quantity < order.quantity) {
      showNotice(
        'Insufficient Stock',
        'There is not enough stock to accept this order.'
      );
      return;
    }

    setProducts((previous) =>
      previous.map((product) =>
        product.id === order.productId
          ? {
              ...product,
              quantity: product.quantity - order.quantity,
              availability:
                product.quantity - order.quantity === 0
                  ? 'Out of Stock'
                  : product.quantity - order.quantity <= 5
                    ? 'Limited Stock'
                    : 'In Stock',
            }
          : product
      )
    );
  }

  setOrders((previous) =>
    previous.map((item) =>
      item.id === order.id
        ? {
    ...item,
    status: 'Accepted',
    stockDeducted: Boolean(
      stockedProduct &&
      stockedProduct.quantity !== undefined
    ),
  }
        : item
    )
  );

  showNotice(
    'Order Accepted',
    'The order was accepted and stock was updated.'
  );
})} 

    {button('✕ Reject Order', () =>
      setOrders((previous) =>
        previous.map((item) =>
          item.id === order.id
            ? { ...item, status: 'Cancelled' }
            : item
        )
      )
    )}
  </>
)}

        {order.status === 'Accepted' &&
          button('Start Processing', () =>
            setOrders((previous) =>
              previous.map((item) =>
                item.id === order.id
                  ? {
    ...item,
    status: 'Accepted',
    stockDeducted: Boolean(
      stockedProduct &&
      stockedProduct.quantity !== undefined
    ),
  }
                  : item
              )
            )
          )}

        {order.status === 'Processing' &&
          button(
            order.fulfilment === 'Collection'
              ? 'Ready for Collection'
              : 'Mark Completed',
            () =>
              setOrders((previous) =>
                previous.map((item) =>
                  item.id === order.id
                    ? {
                        ...item,
                        status:
                          order.fulfilment === 'Collection'
                            ? 'Ready for Collection'
                            : 'Completed',
                      }
                    : item
                )
              )
          )}

        {order.status === 'Ready for Collection' &&
          button('Mark Completed', () =>
            setOrders((previous) =>
              previous.map((item) =>
                item.id === order.id
                  ? { ...item, status: 'Completed' }
                  : item
              )
            )
          )}
       {['Accepted', 'Processing', 'Ready for Collection'].includes(
  order.status
) &&
  button('✕ Cancel Order', () => {
    if (order.stockDeducted) {
      setProducts((previous) =>
        previous.map((product) => {
          if (product.id !== order.productId) {
            return product;
          }

          const restoredQuantity =
            (product.quantity || 0) + order.quantity;

          return {
            ...product,
            quantity: restoredQuantity,
            availability:
              restoredQuantity === 0
                ? 'Out of Stock'
                : restoredQuantity <= 5
                  ? 'Limited Stock'
                  : 'In Stock',
          };
        })
      );
    }

    setOrders((previous) =>
      previous.map((item) =>
        item.id === order.id
          ? {
              ...item,
              status: 'Cancelled',
              stockDeducted: false,
            }
          : item
      )
    );

    showNotice(
      'Order Cancelled',
      'The order was cancelled and deducted stock was restored.'
    );
  })
} 
      </View>
    ))
)}

{button(
  'Back to Dashboard',
  () => goTo('dashboard'),
  true
)}

  </ScrollView>
) : screen === 'orderHistory' ? (
  <ScrollView contentContainerStyle={styles.page}>
    {heading(
      'Order History',
      'Your completed and cancelled orders.'
    )}

    {orders
      .filter((order) => {
        const isBuyer =
          (currentUser?.type || accountType) === 'Buyer';

        const historical = [
          'Completed',
          'Cancelled',
          'Rejected',
        ].includes(order.status);

        return isBuyer
          ? historical &&
              order.buyer ===
                (currentUser?.name || 'ZimMarket Buyer')
          : historical &&
              order.seller ===
                (currentUser?.business ||
                  currentUser?.name ||
                  'ZimMarket Seller');
      })
      .map((order) => (
        <View
          key={order.id}
          style={{
            backgroundColor: '#FFFFFF',
            padding: 15,
            borderRadius: 14,
            marginBottom: 14,
            elevation: 2,
          }}
        >
          <Text style={styles.productName}>
            {order.product}
          </Text>

          <Text style={styles.accountDetail}>
            Buyer: {order.buyer}
          </Text>

          <Text style={styles.accountDetail}>
            Seller: {order.seller}
          </Text>

          <Text style={styles.accountDetail}>
            Quantity: {order.quantity}
          </Text>

          <Text style={styles.accountDetail}>
            Fulfilment: {order.fulfilment}
          </Text>

          <Text style={styles.accountDetail}>
            Date: {new Date(order.createdAt).toLocaleDateString()}
          </Text>

          <Text style={{
            marginTop: 10,
            fontWeight: 'bold',
            color: order.status === 'Completed'
              ? '#16834A'
              : order.status === 'Cancelled'
                ? '#D32F2F'
                : '#C58B00',
          }}>
            Status: {order.status}
          </Text>
        </View>
      ))}

    {button(
      '⬅️ Back',
      () => goTo(
        (currentUser?.type || accountType) === 'Buyer'
          ? 'myOrders'
          : 'orders'
      ),
      true
    )}
  </ScrollView>
) : screen === 'myOrders' ? (
  <ScrollView contentContainerStyle={styles.page}>
    {heading(
      'My Orders',
      'Track your purchases and order progress.'
    )}
        {button(
      '📜 View Order History',
      () => goTo('orderHistory'),
      true
    )}

    {orders.filter(
      (order) =>
        order.buyer ===
        (currentUser?.name || 'ZimMarket Buyer')
    ).length === 0 ? (
      <View style={styles.emptyState}>
        <Text style={styles.emptyEmoji}>📦</Text>
        <Text style={styles.emptyTitle}>
          No orders yet
        </Text>
        <Text style={styles.emptyDescription}>
          Orders you place with ZimMarket businesses will appear here.
        </Text>
      </View>
    ) : (
      orders
        .filter(
          (order) =>
            order.buyer ===
            (currentUser?.name || 'ZimMarket Buyer')
        )
        .map((order) => (
          <View
            key={order.id}
            style={{
              backgroundColor: '#FFFFFF',
              padding: 15,
              borderRadius: 14,
              marginBottom: 14,
              elevation: 2,
            }}
          >
            <Text style={styles.productName}>
              {order.product}
            </Text>

            <Text style={styles.accountDetail}>
              Seller: {order.seller}
            </Text>

            <Text style={styles.accountDetail}>
              Quantity: {order.quantity}
            </Text>

            <Text style={styles.accountDetail}>
              Unit Price: US${order.unitPrice}
            </Text>

            <Text style={styles.accountDetail}>
              Fulfilment: {order.fulfilment}
            </Text>

            <Text
              style={{
                marginTop: 10,
                fontWeight: 'bold',
                color:
                  order.status === 'Completed'
                    ? '#16834A'
                    : order.status === 'Cancelled'
                      ? '#D32F2F'
                      : '#C58B00',
              }}
            >
              Order Status: {order.status}
            </Text>
          </View>
        ))
    )}

    {button(
      'Continue Shopping',
      () => goTo('home'),
      true
    )}

    {button(
      'Back to Profile',
      () => goTo('profile')
    )}
  </ScrollView>
) : screen === 'messages' ? (
        <ScrollView contentContainerStyle={styles.page}>
          {heading(
            'Messages & Enquiries',
            'Keep track of product enquiries.'
          )}

          {messages.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyEmoji}>💬</Text>
              <Text style={styles.emptyTitle}>
                No enquiries yet
              </Text>
              <Text style={styles.emptyDescription}>
                Contact a seller from a product page to create
                a demonstration enquiry.
              </Text>
            </View>
          ) : (
            messages.map((message) => (
              <View
                key={message.id}
                style={styles.messageCard}
              >
                <Text style={styles.messageEmoji}>💬</Text>

                <View style={styles.messageInfo}>
                  <Text style={styles.accountTitle}>
                    {message.seller}
                  </Text>

                  <Text style={styles.accountDetail}>
                    {message.product}
                  </Text>

                  <Text style={styles.messageText}>
                    {message.message}
                  </Text>
                  <Text
  style={{
    color: '#8A958E',
    fontSize: 11,
    marginTop: 7,
    textAlign: 'right',
  }}
>
  {message.createdAt
    ? new Date(message.createdAt).toLocaleString()
    : ''}
</Text>
                </View>
              </View>
            ))
          )}

          {button(
            'Browse Marketplace',
            () => goTo('home'),
            true
          )}

          {button(
            'Back to Dashboard',
            () => goTo('dashboard')
          )}
        </ScrollView>
 				) : screen === 'businessProfile' ? (
  <ScrollView contentContainerStyle={styles.page}>
    {heading(
      'Business Profile',
      'Learn more about this Zimbabwean business.'
    )}

    <View style={styles.profileCard}>
      <View
  style={[
    styles.profileAvatar,
    {
      width: 110,
      height: 110,
      borderRadius: 55,
      marginBottom: 12,
      borderWidth: 2,
borderColor: '#EAF4ED',
    },
  ]}
>
  {viewedBusiness?.sellerLogo ? (
    <Image
      source={{ uri: viewedBusiness.sellerLogo }}
      style={{
        width: 100,
        height: 100,
        borderRadius: 50,
      }}
    />
  ) : (
    <Text style={styles.profileAvatarText}>🏪</Text>
  )}
</View>

      <Text
  style={[
    styles.dashboardTitle,
    {
      fontSize: 23,
      fontWeight: 'bold',
      textAlign: 'center',
      marginTop: 4,
    },
  ]}
>
        {viewedBusiness?.seller || 'Business Name'}
      </Text>

      <View
  style={[
    styles.accountBadge,
    {
      marginTop: 8,
      alignSelf: 'center',
    },
  ]}
>
        <Text style={styles.accountBadgeText}>
          {viewedBusiness?.sellerType === 'Supplier'
  ? 'Business Supplier'
  : viewedBusiness?.sellerType === 'Retailer'
    ? 'Retail Business'
    : 'ZimMarket Business'}
        </Text>
            </View>

      <View
        style={{
          backgroundColor: '#EAF4ED',
paddingHorizontal: 14,
paddingVertical: 7,
borderRadius: 20,
borderWidth: 1,
borderColor: '#B7DFC5',
          marginTop: 10,
          alignSelf: 'center',
        }}
      >
        <Text
          style={{
            color: '#16834A',
            fontSize: 13,
fontWeight: 'bold',
letterSpacing: 0.2,
          }}
        >
          ✓ ZimMarket Member
        </Text>
      </View>
    </View>
    <Text
  style={{
    color: '#16834A',
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 10,
  }}
>
  {marketplaceProducts.filter(
    (product) =>
      product.seller === viewedBusiness?.seller
  ).length}{' '}
  Products Listed
</Text>

<Text
  style={[
    styles.detailLabel,
    {
      marginTop: 18,
      fontSize: 16,
      fontWeight: 'bold',
    },
  ]}
>
  📍 Business Location
</Text>

<Text
  style={[
    styles.detailDescription,
    {
      fontSize: 14,
      lineHeight: 22,
      marginTop: 5,
      color: '#555555',
    },
  ]}
>
  {viewedBusiness?.location || 'Location not provided'}
</Text>

    <Text
  style={[
    styles.detailLabel,
    {
      marginTop: 18,
      fontSize: 16,
      fontWeight: 'bold',
    },
  ]}
>
  About This Business
</Text>

    <Text
  style={[
    styles.detailDescription,
    {
      fontSize: 14,
      lineHeight: 23,
      marginTop: 5,
      color: '#555555',
    },
  ]}
>
  {viewedBusiness?.sellerDescription ||
    'This business has not added a description yet.'}
</Text>
    
<Text
  style={[
    styles.detailLabel,
    {
      marginTop: 22,
      marginBottom: 12,
      fontSize: 17,
      fontWeight: 'bold',
      color: '#16834A',
    },
  ]}
>
  Products by This Business (
{marketplaceProducts.filter(
  (product) => product.seller === viewedBusiness?.seller
).length}
)
</Text>
<TouchableOpacity
  onPress={() => setScreen('businessProducts')}
  style={{
    alignSelf: 'flex-end',
    marginBottom: 12,
    paddingVertical: 8,
    paddingHorizontal: 14,
    backgroundColor: '#EAF4ED',
    borderRadius: 20,
  }}
>
  <Text
    style={{
      color: '#16834A',
      fontWeight: 'bold',
      fontSize: 13,
    }}
  >
    View All Products →
  </Text>
</TouchableOpacity>
    <View
  style={{
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  }}
>
{marketplaceProducts.filter(
  (product) => product.seller === viewedBusiness?.seller
).length === 0 ? (
  <Text
    style={{
      textAlign: 'center',
      color: '#68756E',
      fontSize: 14,
      paddingVertical: 25,
      width: '100%',
    }}
  >
    No products listed yet.
  </Text>
) : (
  marketplaceProducts
  .filter(
    (product) =>
      product.seller === viewedBusiness?.seller
  )
  .map((product) => (
    <TouchableOpacity
      key={product.id}
      style={[
  styles.productCard,
  {
    padding: 12,
    width: '48%',
    marginBottom: 14,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    elevation: 2,
  },
]}
      onPress={() => {
  setProductOpenedFromBusinessProfile(true);
  setSelectedProduct(product);
  setScreen('product');
}}
        >
      {product.image ? (
        <Image
          source={{ uri: product.image }}
          style={{
            width: '100%',
            height: 150,
            borderRadius: 10,
            marginBottom: 10,
          }}
          resizeMode="cover"
        />
      ) : null}

      <Text style={styles.productName}>
        {product.name}
      </Text>

      <Text
  style={[
    styles.productPrice,
    {
      fontSize: 16,
      fontWeight: 'bold',
      color: '#16834A',
      marginBottom: 5,
    },
  ]}
>
        US${product.price}
      </Text>

      <Text
  style={[
    styles.accountDetail,
    {
      fontSize: 12,
      color: '#68756E',
      marginTop: 3,
    },
  ]}
>
        {product.category}
      </Text>
    </TouchableOpacity>
  ))
)}
</View>
    
{marketplaceProducts.filter(
  (product) =>
    product.seller === viewedBusiness?.seller
).length === 0 && (
  <Text style={styles.detailDescription}>
    This business has no products listed yet.
  </Text>
)}
    {button(
  '💬 Contact Business',
  contactBusiness,
  true
)}
{button(
  '⬅️ Back to Product',
  () => goTo('product'),
  true
)}
  </ScrollView>
) : screen === 'businessProducts' ? (
  <ScrollView contentContainerStyle={styles.page}>
    <TouchableOpacity
      onPress={() => setScreen('businessProfile')}
      style={{
        alignSelf: 'flex-start',
        paddingVertical: 10,
      }}
    >
      <Text style={{ color: '#16834A', fontWeight: 'bold' }}>
        ⬅️ Back to Business Profile
      </Text>
    </TouchableOpacity>

    {heading(
      'All Business Products',
      `${viewedBusiness?.seller || 'Business'} catalogue.`
    )}
    <TextInput
  value={search}
  onChangeText={setSearch}
  placeholder="Search this business's products..."
  placeholderTextColor="#89958E"
  style={{
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE8DF',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 16,
    fontSize: 14,
  }}
/>
    <ScrollView
  horizontal
  showsHorizontalScrollIndicator={false}
  style={{ marginBottom: 16 }}
>
  {[
    { label: 'Newest First', value: 'newest' },
    { label: 'Oldest First', value: 'oldest' },
    { label: 'Price: Low to High', value: 'priceLow' },
    { label: 'Price: High to Low', value: 'priceHigh' },
  ].map((option) => (
    <TouchableOpacity
      key={option.value}
      onPress={() => setSortOption(option.value)}
      style={{
        paddingVertical: 9,
        paddingHorizontal: 13,
        borderRadius: 20,
        marginRight: 8,
        backgroundColor:
          sortOption === option.value ? '#16834A' : '#EAF4ED',
      }}
    >
      <Text
        style={{
          color:
            sortOption === option.value ? '#FFFFFF' : '#16834A',
          fontWeight: 'bold',
          fontSize: 12,
        }}
      >
        {option.label}
      </Text>
    </TouchableOpacity>
  ))}
</ScrollView>

    <View
      style={{
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
      }}
    >
      {marketplaceProducts.filter(
        (product) =>
  product.seller === viewedBusiness?.seller &&
  (
    product.name?.toLowerCase().includes(search.trim().toLowerCase()) ||
    product.category?.toLowerCase().includes(search.trim().toLowerCase())
  )
      ).length === 0 ? (
        <Text
          style={{
            textAlign: 'center',
            color: '#68756E',
            width: '100%',
            paddingVertical: 25,
          }}
        >
         {search.trim()
  ? 'No products found. Try another search.'
  : 'No products listed yet.'} 
        </Text>
      ) : (
        marketplaceProducts
          .filter(
  (product) =>
    product.seller === viewedBusiness?.seller &&
    (
      product.name?.toLowerCase().includes(search.trim().toLowerCase()) ||
      product.category?.toLowerCase().includes(search.trim().toLowerCase())
    )
          )
          .sort((a, b) => {
            if (sortOption === 'priceLow') {
              return (
                Number(String(a.price).replace(/[^0-9.]/g, '')) -
                Number(String(b.price).replace(/[^0-9.]/g, ''))
              );
            }

            if (sortOption === 'priceHigh') {
              return (
                Number(String(b.price).replace(/[^0-9.]/g, '')) -
                Number(String(a.price).replace(/[^0-9.]/g, ''))
              );
            }

            const dateA = a.createdAt || Number(a.id) || 0;
            const dateB = b.createdAt || Number(b.id) || 0;

            if (sortOption === 'oldest') {
              return dateA - dateB;
            }

            return dateB - dateA;
          })
          .map((product) => (
            <TouchableOpacity
              key={product.id}
              style={[
                styles.productCard,
                {
                  width: '48%',
                  padding: 12,
                  marginBottom: 14,
                  borderRadius: 14,
                  backgroundColor: '#FFFFFF',
                  elevation: 2,
                },
              ]}
              onPress={() => {
                setProductOpenedFromBusinessProfile(true);
                setSelectedProduct(product);
                setScreen('product');
              }}
            >
              {product.image ? (
                <Image
                  source={{ uri: product.image }}
                  style={{
                    width: '100%',
                    height: 150,
                    borderRadius: 10,
                    marginBottom: 10,
                  }}
                  resizeMode="cover"
                />
              ) : null}

              <Text style={styles.productName}>
                {product.name}
              </Text>

              <Text style={styles.productPrice}>
                US${product.price}
              </Text>

              <Text style={styles.accountDetail}>
                {product.category}
              </Text>
             <View
  style={{
    alignSelf: 'flex-start',
    marginTop: 8,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 15,
    backgroundColor:
      (product.availability || 'In Stock') === 'Out of Stock'
        ? '#FDEAEA'
        : (product.availability || 'In Stock') === 'Limited Stock'
          ? '#FFF3D6'
          : '#EAF4ED',
  }}
>
  <Text
    style={{
      fontSize: 10,
      fontWeight: 'bold',
      color:
        (product.availability || 'In Stock') === 'Out of Stock'
          ? '#C62828'
          : (product.availability || 'In Stock') === 'Limited Stock'
            ? '#A66A00'
            : '#16834A',
    }}
  >
    {product.availability || 'In Stock'}
  </Text>
</View> 
            </TouchableOpacity>
          ))
      )}
      </View>
  </ScrollView>
) : screen === 'profile' ? (
        <ScrollView contentContainerStyle={styles.page}>
          {heading(
            'My Profile',
            'Your ZimMarket account.'
          )}

          <View style={styles.profileCard}>
<View style={styles.profileAvatar}>
  {(currentUser?.type || accountType) !== 'Buyer' && businessLogo ? (
    <Image
      source={{ uri: businessLogo }}
      style={{
        width: 90,
        height: 90,
        borderRadius: 45,
      }}
    />
  ) : (
    <Text style={styles.profileAvatarText}>
      {(currentUser?.type || accountType) !== 'Buyer' ? '🏪' : '👤'}
    </Text>
  )}
</View>

            <Text style={styles.dashboardTitle}>
{(currentUser?.type || accountType) !== 'Buyer'
  ? currentUser?.business || businessName || 'Business Name'
  : currentUser?.name || 'ZimMarket User'}
            </Text>
{(currentUser?.type || accountType) !== 'Buyer' && (
  <Text style={styles.accountDetail}>
    Account holder: {currentUser?.name || 'User'}
  </Text>
)}
            <Text style={styles.accountDetail}>
              {currentUser?.email || email}
            </Text>
{(currentUser?.type || accountType) !== 'Buyer' &&
  (currentUser?.businessLocation || businessLocation) ? (
    <Text style={styles.accountDetail}>
      📍 {currentUser?.businessLocation || businessLocation}
    </Text>
  ) : null}
            {(currentUser?.type || accountType) !== 'Buyer' &&
  (currentUser?.businessDescription || businessDescription) ? (
    <Text style={styles.accountDetail}>
      {currentUser?.businessDescription || businessDescription}
    </Text>
  ) : null}
{(currentUser?.type || accountType) !== 'Buyer' && (
  <View style={{ marginTop: 18, width: '100%' }}>
    <Text style={{
      fontSize: 13,
      fontWeight: '800',
      color: '#173D32',
      textAlign: 'center',
    }}>
      Business Profile Completion: {businessProfileCompletion}%
    </Text>

    <View style={{
      height: 10,
      backgroundColor: '#E8EEE9',
      borderRadius: 20,
      overflow: 'hidden',
      marginTop: 10,
    }}>
      <View style={{
        width: `${businessProfileCompletion}%`,
        height: 10,
        backgroundColor: '#16834A',
        borderRadius: 20,
      }} />
    </View>

    <Text style={{
      fontSize: 12,
      color: '#66736B',
      marginTop: 9,
      textAlign: 'center',
      lineHeight: 18,
    }}>
      {businessProfileCompletion === 100
        ? 'Your business profile is complete.'
        : 'Add the missing details to complete your business profile.'}
    </Text>
  </View>
)}

            <View
  style={[
    styles.accountBadge,
    {
      backgroundColor:
        viewedBusiness?.sellerType === 'Supplier'
          ? '#CFE2FF'
          : '#EAF4ED',
    },
  ]}
>
             <Text
  style={[
    styles.accountBadgeText,
    {
      color:
        viewedBusiness?.sellerType === 'Supplier'
          ? '#174EA6'
          : '#16834A',
    },
  ]}
> 
                {currentUser?.type || accountType}
              </Text>
            </View>
          </View>

          {(currentUser?.type || accountType) !== 'Buyer' && (
            <>
            {isEditingBusinessProfile ? (
  <>
    <Text style={styles.detailLabel}>
      Business Name
    </Text>
    {input(
      'Enter business name',
      businessName,
      setBusinessName
    )}

    <Text style={styles.detailLabel}>
      Location
    </Text>
    {input(
      'Enter business location',
      businessLocation,
      setBusinessLocation
    )}

    <Text style={styles.detailLabel}>
      Description
    </Text>
    {input(
      'Describe your business',
      businessDescription,
      setBusinessDescription
    )}

    <Text style={styles.detailLabel}>
      Business Logo
    </Text>

    <TouchableOpacity
      onPress={pickBusinessLogo}
      style={{
        backgroundColor: '#EAF4ED',
        padding: 16,
        borderRadius: 14,
        alignItems: 'center',
        marginBottom: 15,
      }}
    >
      {businessLogo ? (
        <Image
          source={{ uri: businessLogo }}
          style={{
            width: 100,
            height: 100,
            borderRadius: 50,
          }}
        />
      ) : (
        <Text style={{ fontSize: 40 }}>🏪</Text>
      )}

      <Text
        style={{
          color: '#16834A',
          fontWeight: 'bold',
          marginTop: 8,
        }}
      >
        {businessLogo ? 'Change Business Logo' : 'Add Business Logo'}
      </Text>
    </TouchableOpacity>

    {button(
      '💾 Save Business Profile',
      () => {
        setCurrentUser((previous) =>
          previous
            ? {
                ...previous,
                business: businessName.trim(),
                businessLocation: businessLocation.trim(),
                businessDescription: businessDescription.trim(),
                businessLogo: businessLogo,
              }
            : null
        );

        setIsEditingBusinessProfile(false);

        Alert.alert(
          'Profile Updated',
          'Your business profile has been saved.'
        );
      },
      true
    )}
  </>
) : (
  <>
    {button(
      '✏️ Edit Profile',
      () => setIsEditingBusinessProfile(true),
      true
    )}
  </>
)}

             
              {button(
                '📊 Business Dashboard',
                () => goTo('dashboard'),
                true
              )}

              {button(
                '➕ Add a Product',
                () => goTo('addProduct')
              )}
            </>
          )}
          {(currentUser?.type || accountType) === 'Buyer' && (
            <>
              {button(
                '📦 My Orders',
                () => goTo('myOrders'),
                true
              )}
            </>
          )}
          {button(
            'Change Account Type',
            () => {
              Alert.alert(
                'Change account type',
                'Choose how you want to continue.',
                [
                  {
                    text: 'Buyer',
                    onPress: () => {
                      setAccountType('Buyer');
                      setCurrentUser((previous) =>
                        previous
                          ? { ...previous, type: 'Buyer' }
                          : null
                      );
                    },
                  },
                  {
                    text: 'Supplier',
                    onPress: () => {
                      setAccountType('Supplier');
                      setCurrentUser((previous) =>
                        previous
                          ? { ...previous, type: 'Supplier' }
                          : null
                      );
                    },
                  },
                  {
                    text: 'Retailer',
                    onPress: () => {
                      setAccountType('Retailer');
                      setCurrentUser((previous) =>
                        previous
                          ? { ...previous, type: 'Retailer' }
                          : null
                      );
                    },
                  },
                  {
                    text: 'Cancel',
                    style: 'cancel',
                  },
                ]
              );
            }
          )}

          {button(
            '⬅️ Back to Marketplace',
            () => goTo('home')
          )}

          {button(
            'Sign Out',
            () => {
              Alert.alert(
                'Sign out',
                'Do you want to leave this account?',
                [
                  {
                    text: 'Cancel',
                    style: 'cancel',
                  },
                  {
                    text: 'Sign Out',
                    onPress: () => {
                      setCurrentUser(null);
                      setUserName('');
                      setEmail('');
                      setPassword('');
                      setBusinessName('');
                      setSearch('');
                      setSelectedCategory('All');
                      setScreen('welcome');
                    },
                  },
                ]
              );
            }
          )}
        </ScrollView>
      ) : (
        <View style={styles.page}>
          {heading(
            'ZimMarket',
            'Welcome to the marketplace.'
          )}

          {button(
            'Return to Home',
            () => goTo('home'),
            true
          )}
        </View>
   )}
    </SafeAreaView>
  </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F8F5',
  },

  flex: {
    flex: 1,
  },

  welcome: {
    flex: 1,
    backgroundColor: '#E7B67A',
    overflow: 'hidden',
  },

  sun: {
    position: 'absolute',
    width: 270,
    height: 270,
    borderRadius: 135,
    backgroundColor: '#FFD66B',
    top: 65,
    right: -65,
    opacity: 0.95,
  },

  welcomeContent: {
    flex: 1,
    paddingHorizontal: 28,
    paddingTop: 75,
    paddingBottom: 25,
    backgroundColor: 'rgba(24, 72, 57, 0.16)',
  },

  logoIcon: {
    width: 66,
    height: 66,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 15,
  },

  logoEmoji: {
    fontSize: 35,
  },

  logoTitle: {
    fontSize: 39,
    fontWeight: '900',
    letterSpacing: -1.5,
  },

  logoZim: {
    color: '#123B32',
  },

  logoMarket: {
    color: '#F4BD32',
  },

  tagline: {
    fontSize: 17,
    color: '#173D32',
    fontWeight: '600',
    marginTop: 4,
  },

  welcomeSpacer: {
    flex: 1,
    minHeight: 55,
  },

  welcomeMessage: {
    color: '#173D32',
    fontSize: 24,
    fontWeight: '800',
    lineHeight: 33,
    marginBottom: 24,
  },

button: {
  minHeight: 54,
  borderRadius: 16,
  borderWidth: 1,
  borderColor: '#E2EAE3',
  backgroundColor: '#FFFFFF',
  alignItems: 'center',
  justifyContent: 'center',
  paddingHorizontal: 18,
  paddingVertical: 14,
  marginTop: 12,
  elevation: 2,
  shadowColor: '#000',
  shadowOffset: {
    width: 0,
    height: 2,
  },
  shadowOpacity: 0.05,
  shadowRadius: 4,
},

  primaryButton: {
    backgroundColor: '#F4C430',
    borderColor: '#F4C430',
  },

 buttonText: {
  fontSize: 15,
  color: '#173D32',
  fontWeight: '800',
  textAlign: 'center',
  letterSpacing: 0.2,
},

  primaryButtonText: {
    color: '#173D32',
    fontWeight: '900',
  },

  footerText: {
    textAlign: 'center',
    color: '#173D32',
    fontSize: 12,
    marginTop: 18,
    fontWeight: '600',
  },

  page: {
    paddingHorizontal: 20,
    paddingTop: 25,
    paddingBottom: 35,
  },

  headingArea: {
    marginBottom: 22,
  },

  heading: {
    color: '#173D32',
    fontSize: 27,
    fontWeight: '900',
    marginBottom: 7,
  },

  subtitle: {
    color: '#6B756F',
    fontSize: 14,
    lineHeight: 21,
  },

  input: {
    minHeight: 52,
    borderWidth: 1,
    borderColor: '#DCE3DC',
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 15,
    paddingVertical: 12,
    color: '#173D32',
    fontSize: 14,
    marginBottom: 13,
  },
    marketplaceSearch: {
    minHeight: 56,
    borderWidth: 1.5,
    borderColor: '#D5E5D9',
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 18,
    paddingVertical: 14,
    color: '#173D32',
    fontSize: 14,
    marginBottom: 22,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
  },

  accountCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#E1E6E0',
    borderRadius: 15,
    padding: 15,
    marginBottom: 12,
  },

  selectedAccountCard: {
    borderColor: '#E5B92E',
    backgroundColor: '#FFF9E5',
  },

  accountEmoji: {
    fontSize: 30,
    marginRight: 13,
  },

  accountTextArea: {
    flex: 1,
  },

 accountTitle: {
  color: '#173D32',
  fontSize: 16,
  fontWeight: '800',
  marginBottom: 3,
},

accountDetail: {
  color: '#66736B',
  fontSize: 13,
  lineHeight: 19,
  marginTop: 4,
  textAlign: 'left',
},

  checkmark: {
    color: '#C59A13',
    fontSize: 22,
    marginLeft: 8,
  },

  helperText: {
    fontSize: 12,
    lineHeight: 19,
    color: '#737D76',
    marginTop: 8,
    marginBottom: 7,
  },

  homeHeader: {
    backgroundColor: '#123B32',
    paddingHorizontal: 20,
    paddingTop: 17,
    paddingBottom: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  homeLogo: {
    fontSize: 28,
    fontWeight: '900',
  },
  homeLogoZim: {
  color: '#FFFFFF',
},


  homeGreeting: {
    color: '#FFFFFF',
    fontSize: 13,
    marginTop: 7,
  },

  profileButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  profileButtonText: {
    fontSize: 23,
  },

  homeContent: {
    paddingHorizontal: 18,
    paddingTop: 22,
    paddingBottom: 40,
  },
  
  marketplaceTitle: {
    color: '#173D32',
    fontSize: 23,
    fontWeight: '900',
  },

  marketplaceSubtitle: {
    color: '#747E77',
    fontSize: 13,
    marginTop: 6,
    marginBottom: 18,
  },

  sectionHeadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
    marginBottom: 12,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: '900',
    color: '#173D32',
  },

  productCount: {
    color: '#737D76',
    fontSize: 12,
  },
  categoryChip: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE8DF',
    borderRadius: 25,
    paddingHorizontal: 17,
    paddingVertical: 11,
    marginRight: 9,
    marginBottom: 9,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
  },

  selectedCategoryChip: {
    backgroundColor: '#16834A',
    borderColor: '#16834A',
    elevation: 2,
  },

  categoryChipText: {
    color: '#45564B',
    fontSize: 12,
    fontWeight: '600',
  },

  selectedCategoryChipText: {
    color: '#FFFFFF',
  },
editorWorkspace: {
  width: '100%',
  height: 340,
  backgroundColor: '#26352D',
  borderRadius: 16,
  overflow: 'hidden',
  marginBottom: 18,
  position: 'relative',
},

editorControls: {
  flexDirection: 'row',
  justifyContent: 'space-around',
  alignItems: 'center',
  flexWrap: 'wrap',
  marginBottom: 14,
  gap: 8,
},

editorButton: {
  backgroundColor: '#EAF0E9',
  paddingVertical: 12,
  paddingHorizontal: 15,
  borderRadius: 10,
  borderWidth: 1,
  borderColor: '#D5DED5',
},

editorButtonText: {
  color: '#183D2B',
  fontWeight: 'bold',
  fontSize: 13,
},

editorZoomText: {
  color: '#183D2B',
  fontSize: 16,
  fontWeight: 'bold',
  paddingHorizontal: 8,
},

editorUseButton: {
  backgroundColor: '#F5C400',
  padding: 16,
  borderRadius: 12,
  alignItems: 'center',
  marginTop: 10,
  marginBottom: 12,
},

editorUseButtonText: {
  color: '#183D2B',
  fontWeight: 'bold',
  fontSize: 16,
},

editorCancelButton: {
  backgroundColor: '#EAF0E9',
  padding: 14,
  borderRadius: 12,
  alignItems: 'center',
},

editorCancelButtonText: {
  color: '#183D2B',
  fontWeight: 'bold',
  fontSize: 15,
},
  photoButton: {
    backgroundColor: '#FFF4CC',
    borderColor: '#E6B800',
    borderWidth: 1,
    borderRadius: 12,
    padding: 15,
    alignItems: 'center',
    marginBottom: 12,
  },

  photoButtonText: {
    color: '#123B32',
    fontSize: 15,
    fontWeight: '700',
  },

  productPreview: {
    width: '100%',
    height: 190,
    borderRadius: 12,
    marginBottom: 14,
    resizeMode: 'cover',
  },

  productGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginTop: 8,
  },
  
 productCard: {
  width: '48%',
  backgroundColor: '#FFFFFF',
  borderRadius: 18,
  overflow: 'hidden',
  marginBottom: 16,
  borderWidth: 1,
  borderColor: '#E8EEE9',
  elevation: 3,
  shadowColor: '#000',
  shadowOffset: {
    width: 0,
    height: 2,
  },
  shadowOpacity: 0.07,
  shadowRadius: 5,
},
productCardImage: {
  width: '100%',
  height: 145,
  resizeMode: 'cover',
},

productImagePlaceholder: {
  height: 145,
  backgroundColor: '#F0F5F1',
  alignItems: 'center',
  justifyContent: 'center',
},
  
  productEmoji: {
    fontSize: 43,
  },
productInfo: {
  padding: 13,
  paddingTop: 14,
  paddingBottom: 15,
},

 productName: {
  color: '#173D32',
  fontSize: 15,
  fontWeight: '800',
  lineHeight: 21,
  minHeight: 42,
  marginBottom: 4,
},

productPrice: {
  color: '#A87900',
  fontSize: 18,
  fontWeight: '900',
  marginTop: 5,
  marginBottom: 5,
  letterSpacing: 0.2,
},

  productSeller: {
    color: '#69766D',
    fontSize: 10,
    marginTop: 8,
  },

  productLocation: {
    color: '#69766D',
    fontSize: 10,
    marginTop: 5,
  },

  productActions: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },

  viewProductButton: {
    flex: 1,
    backgroundColor: '#123B32',
    paddingVertical: 9,
    borderRadius: 8,
    alignItems: 'center',
  },

  viewProductText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },

  favouriteButton: {
    width: 37,
    height: 35,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 4,
  },

  favouriteText: {
    fontSize: 19,
  },

emptyState: {
  alignItems: 'center',
  backgroundColor: '#FFFFFF',
  paddingVertical: 40,
  paddingHorizontal: 22,
  borderRadius: 18,
  marginTop: 12,
  marginBottom: 20,
  borderWidth: 1,
  borderColor: '#E5EAE3',
  elevation: 3,
  shadowColor: '#000000',
  shadowOffset: {
    width: 0,
    height: 2,
  },
  shadowOpacity: 0.12,
  shadowRadius: 5,
}, 

emptyEmoji: {
  fontSize: 50,
  marginBottom: 16,
},

emptyTitle: {
  fontSize: 19,
  fontWeight: '800',
  color: '#173D32',
  marginBottom: 9,
},

emptyDescription: {
  color: '#66736B',
  textAlign: 'center',
  lineHeight: 22,
  fontSize: 14,
  marginTop: 6,
  marginBottom: 15,
  paddingHorizontal: 8,
},

  bottomNav: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E8EEE9',
    paddingTop: 12,
    paddingBottom: 12,
    paddingHorizontal: 8,
    elevation: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
  },

  navItem: {
  alignItems: 'center',
  justifyContent: 'center',
  minWidth: 80,
  paddingVertical: 5,
  borderRadius: 14,
},

navEmoji: {
  fontSize: 23,
  marginBottom: 2,
},

 navText: {
  color: '#7A8580',
  fontSize: 11,
  fontWeight: '600',
  marginTop: 4,
},

 navActiveText: {
  color: '#16834A',
  fontSize: 11,
  fontWeight: '900',
  marginTop: 4,
},

  bottomSpacing: {
    height: 15,
  },

  detailImage: {
    height: 190,
    backgroundColor: '#EAF0E9',
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  detailProductImage: {
  width: '100%',
  height: '100%',
  borderRadius: 18,
  resizeMode: 'cover',
},

  detailEmoji: {
    fontSize: 75,
  },

  detailPrice: {
    color: '#B38706',
    fontSize: 27,
    fontWeight: '900',
    marginBottom: 22,
  },

  detailLabel: {
    color: '#173D32',
    fontSize: 15,
    fontWeight: '900',
    marginTop: 12,
    marginBottom: 6,
  },

  detailDescription: {
    color: '#657169',
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 5,
  },

  savedProduct: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 13,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E8EBE6',
  },

  savedProductEmoji: {
    fontSize: 30,
    marginRight: 13,
  },

  savedProductInfo: {
    flex: 1,
  },

dashboardCard: {
  backgroundColor: '#17483B',
  borderRadius: 22,
  paddingVertical: 26,
  paddingHorizontal: 20,
  alignItems: 'center',
  marginBottom: 20,
  elevation: 4,
  shadowColor: '#000',
  shadowOffset: {
    width: 0,
    height: 3,
  },
  shadowOpacity: 0.12,
  shadowRadius: 7,
},

  dashboardEmoji: {
    fontSize: 40,
    marginBottom: 9,
  },

dashboardTitle: {
  color: '#173D32',
  fontSize: 22,
  fontWeight: '900',
  textAlign: 'center',
  marginBottom: 8,
  letterSpacing: 0.3,
},

  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
statCard: {
  backgroundColor: '#FFFFFF',
  borderWidth: 1,
  borderColor: '#E7EEE8',
  borderRadius: 17,
  width: '31%',
  alignItems: 'center',
  justifyContent: 'center',
  paddingVertical: 20,
  paddingHorizontal: 5,
  elevation: 3,
  shadowColor: '#000',
  shadowOffset: {
    width: 0,
    height: 2,
  },
  shadowOpacity: 0.07,
  shadowRadius: 5,
},

statNumber: {
  color: '#16834A',
  fontSize: 26,
  fontWeight: '900',
  letterSpacing: 0.3,
  marginBottom: 4,
},

  statLabel: {
  color: '#66736B',
  fontSize: 11,
  fontWeight: '700',
  marginTop: 5,
  textAlign: 'center',
  letterSpacing: 0.2,
},

  fieldLabel: {
    color: '#173D32',
    fontSize: 13,
    fontWeight: '800',
    marginTop: 5,
    marginBottom: 9,
  },

 messageCard: {
  flexDirection: 'row',
  alignItems: 'flex-start',
  backgroundColor: '#FFFFFF',
  borderRadius: 16,
  padding: 17,
  marginBottom: 14,
  borderWidth: 1,
  borderColor: '#E5EAE3',
  elevation: 3,
  shadowColor: '#000000',
  shadowOffset: {
    width: 0,
    height: 2,
  },
  shadowOpacity: 0.12,
  shadowRadius: 5,
},
  
  messageEmoji: {
  fontSize: 28,
  marginRight: 14,
  marginTop: 2,
},

  messageInfo: {
    flex: 1,
  },

messageText: {
  color: '#46534B',
  fontSize: 13,
  marginTop: 8,
  lineHeight: 20,
},

 profileCard: {
  alignItems: 'center',
  backgroundColor: '#FFFFFF',
  borderWidth: 1,
  borderColor: '#E8EEE9',
  borderRadius: 22,
  paddingVertical: 28,
  paddingHorizontal: 22,
  marginBottom: 24,
  elevation: 3,
  shadowColor: '#000',
  shadowOffset: {
    width: 0,
    height: 3,
  },
  shadowOpacity: 0.07,
  shadowRadius: 8,
},

  profileAvatar: {
  width: 96,
  height: 96,
  borderRadius: 48,
  backgroundColor: '#F0F6F1',
  borderWidth: 2,
  borderColor: '#DCEADE',
  alignItems: 'center',
  justifyContent: 'center',
  marginBottom: 16,
  overflow: 'hidden',
},

  profileAvatarText: {
    fontSize: 38,
  },

accountBadge: {
  borderRadius: 30,
  paddingHorizontal: 18,
  paddingVertical: 8,
  marginTop: 16,
  borderWidth: 1,
  borderColor: '#D5E8D9',
  alignSelf: 'center',
},

 accountBadgeText: {
  fontWeight: '800',
  fontSize: 12,
  letterSpacing: 0.5,
  textTransform: 'uppercase',
},
});