import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Modal,
  TouchableWithoutFeedback,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { TaskStatus, TaskSortField, TaskSortOrder } from '../../types/task';
import { useTasks } from '../../state/TaskContext';
import { useTheme } from '../../state/ThemeContext';
import { borderRadius, fontSizes, fontWeights, spacing } from '../../theme';

const STATUS_FILTERS: { label: string; value: TaskStatus | 'ALL' }[] = [
  { label: 'All', value: 'ALL' },
  { label: 'New', value: 'NEW' },
  { label: 'In Progress', value: 'IN_PROGRESS' },
  { label: 'Completed', value: 'COMPLETED' },
  { label: 'Cancelled', value: 'CANCELLED' },
];

export const TaskFilterBar: React.FC = () => {
  const { filterOptions, setFilterOptions, resetFilter } = useTasks();
  const { colors } = useTheme();
  const [sortModalVisible, setSortModalVisible] = useState(false);

  const isFiltered =
    filterOptions.status !== 'ALL' ||
    (filterOptions.searchQuery || '').trim().length > 0 ||
    !!filterOptions.startDate ||
    !!filterOptions.endDate;

  const handleStatusSelect = (status: TaskStatus | 'ALL') => {
    setFilterOptions(prev => ({ ...prev, status }));
  };

  const handleSearchChange = (text: string) => {
    setFilterOptions(prev => ({ ...prev, searchQuery: text }));
  };

  const handleSortChange = (field: TaskSortField, order: TaskSortOrder) => {
    setFilterOptions(prev => ({ ...prev, sortField: field, sortOrder: order }));
    setSortModalVisible(false);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Search Input and Sort Button */}
      <View style={styles.searchRow}>
        <View
          style={[
            styles.searchBox,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Ionicons
            name="search-outline"
            size={18}
            color={colors.textMuted}
            style={styles.searchIcon}
          />
          <TextInput
            placeholder="Search tasks by title, location..."
            placeholderTextColor={colors.textMuted}
            value={filterOptions.searchQuery}
            onChangeText={handleSearchChange}
            style={[styles.searchInput, { color: colors.textPrimary }]}
          />
          {filterOptions.searchQuery ? (
            <TouchableOpacity
              onPress={() => handleSearchChange('')}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Ionicons name="close-circle" size={18} color={colors.textMuted} />
            </TouchableOpacity>
          ) : null}
        </View>

        {/* Sort Button */}
        <TouchableOpacity
          style={[
            styles.sortBtn,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
          onPress={() => setSortModalVisible(true)}
          activeOpacity={0.7}
        >
          <Ionicons name="swap-vertical" size={20} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {/* Status Filter Chips */}
      <View style={styles.chipRow}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipScroll}
        >
          {STATUS_FILTERS.map(item => {
            const isSelected = filterOptions.status === item.value;
            return (
              <TouchableOpacity
                key={item.value}
                onPress={() => handleStatusSelect(item.value)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: isSelected ? colors.primary : colors.card,
                    borderColor: isSelected ? colors.primary : colors.border,
                  },
                ]}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.chipText,
                    {
                      color: isSelected ? '#FFFFFF' : colors.textSecondary,
                      fontWeight: isSelected ? fontWeights.bold : fontWeights.medium,
                    },
                  ]}
                >
                  {item.label}
                </Text>
              </TouchableOpacity>
            );
          })}

          {isFiltered ? (
            <TouchableOpacity
              onPress={resetFilter}
              style={[
                styles.chip,
                { backgroundColor: colors.dangerLight, borderColor: 'transparent' },
              ]}
              activeOpacity={0.7}
            >
              <Ionicons name="refresh" size={14} color={colors.danger} />
              <Text
                style={[
                  styles.chipText,
                  { color: colors.danger, marginLeft: 4, fontWeight: fontWeights.semibold },
                ]}
              >
                Reset
              </Text>
            </TouchableOpacity>
          ) : null}
        </ScrollView>
      </View>

      {/* Sort Options Modal */}
      <Modal
        visible={sortModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setSortModalVisible(false)}
      >
        <TouchableWithoutFeedback onPress={() => setSortModalVisible(false)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <View
                style={[
                  styles.sortCard,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                <View style={styles.sortHeader}>
                  <Text style={[styles.sortTitle, { color: colors.textPrimary }]}>
                    Sort Tasks
                  </Text>
                  <TouchableOpacity onPress={() => setSortModalVisible(false)}>
                    <Ionicons name="close" size={22} color={colors.textMuted} />
                  </TouchableOpacity>
                </View>

                {[
                  { label: 'Date Created (Newest First)', field: 'createdAt' as const, order: 'desc' as const },
                  { label: 'Date Created (Oldest First)', field: 'createdAt' as const, order: 'asc' as const },
                  { label: 'Deadline (Earliest First)', field: 'dueDate' as const, order: 'asc' as const },
                  { label: 'Deadline (Latest First)', field: 'dueDate' as const, order: 'desc' as const },
                  { label: 'Status (New → Done)', field: 'status' as const, order: 'asc' as const },
                ].map(opt => {
                  const isSelected =
                    filterOptions.sortField === opt.field &&
                    filterOptions.sortOrder === opt.order;

                  return (
                    <TouchableOpacity
                      key={`${opt.field}_${opt.order}`}
                      style={[
                        styles.sortOption,
                        {
                          backgroundColor: isSelected ? colors.primaryLight : 'transparent',
                        },
                      ]}
                      onPress={() => handleSortChange(opt.field, opt.order)}
                    >
                      <Text
                        style={[
                          styles.sortOptionText,
                          {
                            color: isSelected ? colors.primary : colors.textPrimary,
                            fontWeight: isSelected ? fontWeights.bold : fontWeights.regular,
                          },
                        ]}
                      >
                        {opt.label}
                      </Text>
                      {isSelected ? (
                        <Ionicons name="checkmark" size={20} color={colors.primary} />
                      ) : null}
                    </TouchableOpacity>
                  );
                })}
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xs,
    paddingBottom: spacing.sm,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: borderRadius.lg,
    paddingHorizontal: spacing.md,
    height: 44,
    marginRight: spacing.xs,
  },
  searchIcon: {
    marginRight: spacing.xs,
  },
  searchInput: {
    flex: 1,
    fontSize: fontSizes.body,
    paddingVertical: 0,
  },
  sortBtn: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipRow: {
    flexDirection: 'row',
  },
  chipScroll: {
    paddingVertical: 2,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    marginRight: spacing.xs,
  },
  chipText: {
    fontSize: fontSizes.subhead,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  sortCard: {
    width: '100%',
    maxWidth: 360,
    borderRadius: borderRadius.xl,
    borderWidth: 1,
    padding: spacing.lg,
  },
  sortHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
    paddingBottom: spacing.xs,
    borderBottomWidth: 0.5,
    borderBottomColor: '#E2E8F0',
  },
  sortTitle: {
    fontSize: fontSizes.headline,
    fontWeight: fontWeights.bold,
  },
  sortOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    borderRadius: borderRadius.md,
    marginBottom: 2,
  },
  sortOptionText: {
    fontSize: fontSizes.body,
  },
});
