// Fallback for using MaterialIcons on Android and web.

import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { SymbolWeight, SymbolViewProps } from 'expo-symbols';
import { ComponentProps } from 'react';
import { OpaqueColorValue, type StyleProp, type TextStyle } from 'react-native';

const MAPPING = {
  'house.fill': 'home',
  'paperplane.fill': 'send',
  'chevron.left.forwardslash.chevron.right': 'code',
  'chevron.right': 'chevron-right',
  'chevron.left': 'chevron-left',
  'heart.fill': 'favorite',
  'heart': 'favorite-border',
  'doc.text.fill': 'receipt-long',
  'person.crop.circle.fill': 'person',
  'magnifyingglass': 'search',
  'cart.fill': 'shopping-cart',
  'map.fill': 'map',
  'star.fill': 'star',
  'checkmark.circle.fill': 'check-circle',
  'building.2.fill': 'business',
  'plus': 'add',
  'minus': 'remove',
  'trash': 'delete',
  'phone.fill': 'phone',
  'message.fill': 'chat',
  'location.fill': 'location-on',
  'fork.knife': 'restaurant',
  'cup.and.saucer.fill': 'local-cafe',
  'takeoutbag.and.cup.and.straw.fill': 'lunch-dining',
  'pizza': 'local-pizza',
  'ramen': 'ramen-dining',
  'icecream': 'icecream',
  'bread': 'bakery-dining',
  'moped.fill': 'delivery-dining',
} as const;

type IconSymbolName = keyof typeof MAPPING;

/**
 * An icon component that uses native SF Symbols on iOS, and Material Icons on Android and web.
 * This ensures a consistent look across platforms, and optimal resource usage.
 * Icon name's are based on SF Symbols and require manual mapping to Material Icons.
 */
export function IconSymbol({
  name,
  size = 24,
  color,
  style,
}: {
  name: IconSymbolName;
  size?: number;
  color: string | OpaqueColorValue;
  style?: StyleProp<TextStyle>;
  weight?: SymbolWeight;
}) {
  return <MaterialIcons color={color} size={size} name={MAPPING[name]} style={style} />;
}
