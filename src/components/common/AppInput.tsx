import React from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TextInputProps,
  TextStyle,
  ViewStyle,
} from 'react-native';
import { useTheme } from '../../state/ThemeContext';
import { borderRadius, fontSizes, fontWeights, spacing } from '../../theme';

interface AppInputProps extends TextInputProps {
  label?: string;
  error?: string;
  helperText?: string;
  containerStyle?: ViewStyle;
  inputStyle?: TextStyle;
  required?: boolean;
}

export const AppInput: React.FC<AppInputProps> = ({
  label,
  error,
  helperText,
  containerStyle,
  inputStyle,
  required,
  ...rest
}) => {
  const { colors } = useTheme();

  return (
    <View style={[styles.container, containerStyle]}>
      {label ? (
        <View style={styles.labelContainer}>
          <Text style={[styles.label, { color: colors.textPrimary }]}>
            {label}
            {required ? <Text style={{ color: colors.danger }}> *</Text> : null}
          </Text>
        </View>
      ) : null}

      <TextInput
        placeholderTextColor={colors.textMuted}
        style={[
          styles.input,
          {
            backgroundColor: colors.card,
            color: colors.textPrimary,
            borderColor: error ? colors.danger : colors.border,
          },
          inputStyle,
        ]}
        {...rest}
      />

      {error ? (
        <Text style={[styles.errorText, { color: colors.danger }]}>{error}</Text>
      ) : helperText ? (
        <Text style={[styles.helperText, { color: colors.textMuted }]}>
          {helperText}
        </Text>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.md,
  },
  labelContainer: {
    marginBottom: spacing.xs,
    flexDirection: 'row',
  },
  label: {
    fontSize: fontSizes.subhead,
    fontWeight: fontWeights.semibold,
  },
  input: {
    borderWidth: 1.5,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    fontSize: fontSizes.body,
    minHeight: 46,
  },
  errorText: {
    fontSize: fontSizes.footnote,
    marginTop: spacing.xxs,
    fontWeight: fontWeights.medium,
  },
  helperText: {
    fontSize: fontSizes.footnote,
    marginTop: spacing.xxs,
  },
});
