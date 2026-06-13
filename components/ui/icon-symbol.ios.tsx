// Use MaterialIcons on iOS as well to guarantee cross-platform consistency and fix missing icons.

import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { SymbolWeight } from 'expo-symbols';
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
