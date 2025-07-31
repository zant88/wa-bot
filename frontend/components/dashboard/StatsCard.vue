<template>
  <div class="bg-white overflow-hidden shadow rounded-lg">
    <div class="p-5">
      <div class="flex items-center">
        <div class="flex-shrink-0">
          <div :class="`p-3 rounded-md bg-${color}-100`">
            <svg class="h-6 w-6" :class="`text-${color}-600`" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" :d="icon" />
            </svg>
          </div>
        </div>
        <div class="ml-5 w-0 flex-1">
          <dl>
            <dt class="text-sm font-medium text-gray-500 truncate">
              {{ title }}
            </dt>
            <dd>
              <div class="text-lg font-medium text-gray-900">
                {{ value }}
              </div>
            </dd>
          </dl>
        </div>
      </div>
    </div>
    <div v-if="change !== null" class="bg-gray-50 px-5 py-3">
      <div class="text-sm">
        <span 
          :class="{
            'font-medium': true,
            'text-green-600': change > 0,
            'text-red-600': change < 0,
            'text-gray-500': change === 0
          }"
        >
          <template v-if="change > 0">↑</template>
          <template v-else-if="change < 0">↓</template>
          <template v-else>→</template>
          {{ Math.abs(change) }}%
        </span>
        <span class="text-gray-500"> from previous period</span>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  props: {
    title: {
      type: String,
      required: true
    },
    value: {
      type: [String, Number],
      required: true
    },
    icon: {
      type: String,
      required: true
    },
    color: {
      type: String,
      default: 'wa'
    },
    change: {
      type: Number,
      default: null
    }
  }
}
</script>