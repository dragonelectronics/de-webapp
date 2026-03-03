<script setup lang="ts">
interface Props {
  user?: {
    firstName?: string | null;
    lastName?: string | null;
    username?: string | null;
    email?: string | null;
  } | null;
  size?: number;
}

const props = withDefaults(defineProps<Props>(), {
  size: 48,
});

const initials = computed(() => {
  if (!props.user) return '?';
  
  const firstName = props.user.firstName?.trim();
  const lastName = props.user.lastName?.trim();
  
  if (firstName && lastName) {
    return `${firstName[0]}${lastName[0]}`.toUpperCase();
  }
  
  if (firstName) {
    return firstName.slice(0, 2).toUpperCase();
  }
  
  if (lastName) {
    return lastName.slice(0, 2).toUpperCase();
  }
  
  const username = props.user.username?.trim();
  if (username) {
    return username.slice(0, 2).toUpperCase();
  }
  
  const email = props.user.email?.trim();
  if (email) {
    return email.slice(0, 2).toUpperCase();
  }
  
  return '?';
});

const fontSize = computed(() => {
  return Math.round(props.size * 0.4);
});
</script>

<template>
  <div 
    class="user-initials"
    :style="{
      width: `${props.size}px`,
      height: `${props.size}px`,
      fontSize: `${fontSize}px`
    }">
    {{ initials }}
  </div>
</template>

<style scoped>
.user-initials {
  @apply bg-accent text-white rounded-full flex items-center justify-center font-semibold select-none;
  line-height: 1;
}
</style>
