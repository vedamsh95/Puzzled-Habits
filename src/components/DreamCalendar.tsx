import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ViewStyle } from 'react-native';
import { ChevronLeft, ChevronRight, X } from 'lucide-react-native';

interface DreamCalendarProps {
  startDate: Date;
  endDate: Date;
  onRangeSelect: (start: Date, end: Date) => void;
  onClose: () => void;
  style?: ViewStyle;
}

export const DreamCalendar: React.FC<DreamCalendarProps> = ({ startDate, endDate, onRangeSelect, onClose, style }) => {
  const [viewDate, setViewDate] = useState(new Date(startDate));
  const [tempStart, setTempStart] = useState<Date | null>(startDate);

  const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const handleDayPress = (day: number) => {
    const clickedDate = new Date(viewDate.getFullYear(), viewDate.getMonth(), day);
    clickedDate.setHours(0,0,0,0);

    if (!tempStart || (tempStart && clickedDate < tempStart)) {
        setTempStart(clickedDate);
    } else {
        onRangeSelect(tempStart, clickedDate);
        setTempStart(null);
    }
  };

  const changeMonth = (offset: number) => {
    const newDate = new Date(viewDate.setMonth(viewDate.getMonth() + offset));
    setViewDate(new Date(newDate));
  };

  const renderDays = () => {
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const daysInMonth = getDaysInMonth(year, month);
    const startDay = getFirstDayOfMonth(year, month);
    
    const days = [];
    // Empty slots
    for (let i = 0; i < startDay; i++) {
        days.push(<View key={`empty-${i}`} className="w-[14%] h-10" />);
    }

    // Days
    for (let d = 1; d <= daysInMonth; d++) {
        const currentDate = new Date(year, month, d);
        currentDate.setHours(0,0,0,0);
        
        const s = tempStart ? new Date(tempStart) : startDate;
        s.setHours(0,0,0,0);
        
        const e = endDate;
        e.setHours(0,0,0,0);

        const isSelectedStart = s.getTime() === currentDate.getTime();
        const isSelectedEnd = e.getTime() === currentDate.getTime();
        const isInRange = currentDate > s && currentDate < e;
        const isTempStart = tempStart && tempStart.getTime() === currentDate.getTime();

        let containerClass = "w-[14%] h-10 items-center justify-center relative my-1";
        let circleClass = "w-8 h-8 items-center justify-center rounded-full";
        let textClass = "text-sm text-gray-400 font-bold";

        if (isSelectedStart || isSelectedEnd || isTempStart) {
            circleClass += " bg-pop-cyan shadow-lg shadow-pop-cyan/50";
            textClass = "text-black font-bold";
        } else if (isInRange) {
            circleClass += " bg-pop-cyan/20";
            textClass = "text-pop-cyan";
        }

        days.push(
            <TouchableOpacity key={d} onPress={() => handleDayPress(d)} className={containerClass}>
                {/* Connector Lines */}
                {isInRange && <View className="absolute left-0 right-0 h-8 bg-pop-cyan/10" />}
                {isSelectedStart && endDate > startDate && <View className="absolute right-0 h-8 w-1/2 bg-pop-cyan/10" />}
                {isSelectedEnd && endDate > startDate && <View className="absolute left-0 h-8 w-1/2 bg-pop-cyan/10" />}
                
                <View className={circleClass}>
                    <Text className={textClass}>{d}</Text>
                </View>
            </TouchableOpacity>
        );
    }
    return days;
  };

  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  return (
    <View className="bg-[#1a1a2e] p-4 rounded-3xl border border-pop-cyan/30" style={style}>
        {/* Header */}
        <View className="flex-row justify-between items-center mb-6">
            <TouchableOpacity onPress={() => changeMonth(-1)} className="p-2 bg-white/5 rounded-full">
                <ChevronLeft size={16} color="white" />
            </TouchableOpacity>
            <Text className="text-white font-bold uppercase tracking-widest">
                {monthNames[viewDate.getMonth()]} {viewDate.getFullYear()}
            </Text>
            <TouchableOpacity onPress={() => changeMonth(1)} className="p-2 bg-white/5 rounded-full">
                <ChevronRight size={16} color="white" />
            </TouchableOpacity>
        </View>

        {/* Days Header */}
        <View className="flex-row mb-2">
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(day => (
                <View key={day} className="w-[14%] items-center">
                    <Text className="text-[10px] font-bold text-gray-500 uppercase">{day}</Text>
                </View>
            ))}
        </View>

        {/* Grid */}
        <View className="flex-row flex-wrap">
            {renderDays()}
        </View>

        {/* Footer */}
        <View className="mt-6 flex-row justify-between items-center border-t border-white/10 pt-4">
            <Text className="text-[10px] text-gray-400 font-mono">
                {tempStart && !endDate ? "Select End Date" : "Range Selected"}
            </Text>
            <TouchableOpacity onPress={onClose} className="flex-row items-center space-x-1 bg-pop-pink/10 px-3 py-1 rounded-full">
                <X size={12} color="#ff00cc" />
                <Text className="text-[10px] font-bold text-pop-pink uppercase tracking-widest ml-1">Close</Text>
            </TouchableOpacity>
        </View>
    </View>
  );
};
