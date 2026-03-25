<template>
  <div class="grid gap-8 account-form">
    <PersonalInformation />
    <BillingAndShipping />
    <ChangePassword />
  </div>
</template>

<style lang="postcss">
.account-form input[type='text'],
.account-form input[type='email'],
.account-form input[type='tel'],
.account-form input[type='password'],
.account-form textarea,
.account-form .StripeElement,
.account-form select {
  @apply bg-white border border-gray-300 rounded-md outline-none w-full py-2 px-3 block focus:ring-2 focus:ring-primary;
}

.account-form label {
  @apply block text-sm font-medium mb-1;
}
</style>
