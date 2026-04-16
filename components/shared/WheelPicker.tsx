import { useRef, useEffect, useCallback } from "react";
import { View, Text, ScrollView, NativeSyntheticEvent, NativeScrollEvent } from "react-native";

const ITEM_HEIGHT = 52;
const VISIBLE_ITEMS = 3;
const PICKER_HEIGHT = ITEM_HEIGHT * VISIBLE_ITEMS;

interface WheelPickerProps {
  items: { value: number; label: string }[];
  selectedValue: number;
  onValueChange: (value: number) => void;
  width?: number;
}

export function WheelPicker({
  items,
  selectedValue,
  onValueChange,
  width = 80,
}: WheelPickerProps) {
  const scrollRef = useRef<ScrollView>(null);
  const isScrolling = useRef(false);

  const selectedIndex = items.findIndex((i) => i.value === selectedValue);

  useEffect(() => {
    if (!isScrolling.current && selectedIndex >= 0) {
      setTimeout(() => {
        scrollRef.current?.scrollTo({
          y: selectedIndex * ITEM_HEIGHT,
          animated: false,
        });
      }, 50);
    }
  }, []);

  const handleMomentumEnd = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const y = event.nativeEvent.contentOffset.y;
      const index = Math.round(y / ITEM_HEIGHT);
      const clampedIndex = Math.max(0, Math.min(index, items.length - 1));

      isScrolling.current = false;

      if (items[clampedIndex] && items[clampedIndex].value !== selectedValue) {
        onValueChange(items[clampedIndex].value);
      }
    },
    [items, selectedValue, onValueChange]
  );

  const handleScrollBegin = useCallback(() => {
    isScrolling.current = true;
  }, []);

  return (
    <View style={{ height: PICKER_HEIGHT, width }} className="overflow-hidden">
      {/* Selection highlight band */}
      <View
        style={{ top: ITEM_HEIGHT, height: ITEM_HEIGHT }}
        className="absolute left-0 right-0 bg-baby-blue/10 rounded-xl z-0"
        pointerEvents="none"
      />

      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        snapToInterval={ITEM_HEIGHT}
        decelerationRate="fast"
        bounces={false}
        nestedScrollEnabled
        onScrollBeginDrag={handleScrollBegin}
        onMomentumScrollEnd={handleMomentumEnd}
        contentContainerStyle={{
          paddingTop: ITEM_HEIGHT,
          paddingBottom: ITEM_HEIGHT,
        }}
      >
        {items.map((item) => {
          const isSelected = item.value === selectedValue;
          return (
            <View
              key={item.value}
              style={{ height: ITEM_HEIGHT }}
              className="items-center justify-center"
            >
              <Text
                className={`text-center ${
                  isSelected
                    ? "text-charcoal text-4xl font-extralight"
                    : "text-pebble text-2xl font-extralight"
                }`}
              >
                {item.label}
              </Text>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}
