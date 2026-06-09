<template>
  <div>
    <div class="label-row">
      <label class="form-label">{{ label }}<span v-if="required"> *</span></label>
      <span v-if="maxlength" class="char-counter" :class="{ 'char-counter-low': length > warnAt }">
        {{ length }}/{{ maxlength }}
      </span>
    </div>
    <input
      :value="modelValue"
      :type="type"
      :maxlength="maxlength || undefined"
      class="form-input"
      :class="{ 'input-error': error }"
      @input="$emit('update:modelValue', $event.target.value)"
      @blur="$emit('blur')"
    />
    <p v-if="error" class="form-error">{{ error }}</p>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  modelValue: { type: String, default: '' },
  label: { type: String, required: true },
  type: { type: String, default: 'text' },
  maxlength: { type: Number, default: 0 },
  required: { type: Boolean, default: false },
  error: { type: String, default: '' },
})
defineEmits(['update:modelValue', 'blur'])

const length = computed(() => (props.modelValue || '').length)
// Warn when within ~10% of the limit.
const warnAt = computed(() => Math.max(0, Math.round(props.maxlength * 0.9)))
</script>
