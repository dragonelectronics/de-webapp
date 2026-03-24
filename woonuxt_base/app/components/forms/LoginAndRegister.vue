<template>
  <div class="max-w-lg mx-auto my-16 min-h-[600px] text-center">
    <Logo />
    <div class="flex flex-col my-2">
      <h1 class="text-xl font-semibold lg:text-3xl">{{ formTitle }}</h1>
      <p class="text-gray-500 mt-2">{{ welcomeMessage }}</p>
    </div>

    <LoginProviders class="my-8" v-if="formView === 'login' || formView === 'register'" />

    <form class="mt-6" @submit.prevent="handleFormSubmit(userInfo)">
      <div v-if="formView === 'register' || formView === 'forgotPassword'" for="email">
        <input id="email" v-model="userInfo.email" :placeholder="inputPlaceholder.email" autocomplete="email" type="text" required />
      </div>
      <p v-if="formView === 'forgotPassword'" class="text-sm text-gray-500">{{ $t('messages.account.enterEmailOrUsernameForReset') }}</p>
      <div v-if="formView !== 'forgotPassword'">
        <input class="mt-1" v-model="userInfo.username" :placeholder="inputPlaceholder.username" autocomplete="username" type="text" required />

        <PasswordInput
          className="border rounded-lg w-full p-3 px-4 bg-white mt-1"
          v-model="userInfo.password"
          :placeholder="passwordLabel"
          :autocomplete="formView === 'login' ? 'current-password' : 'new-password'"
          :required="true" />
      </div>
      <Transition name="scale-y" mode="out-in">
        <div v-if="message" class="my-4 text-sm text-green-500" v-html="message"></div>
      </Transition>
      <Transition name="scale-y" mode="out-in">
        <div v-if="errorMessage" class="my-4 text-sm text-red-500" v-html="errorMessage"></div>
      </Transition>

      <div class="flex items-center justify-between mt-4" v-if="formView === 'login'">
        <label class="flex items-center gap-2"><input v-model="userInfo.rememberMe" type="checkbox" />Remember me </label>
        <div class="font-semibold cursor-pointer text-sm text-primary hover:text-primary" @click="navigate('forgotPassword')">
          Forgot password?
        </div>
      </div>
      <div v-if="formView === 'register'" class="mt-2 text-left">
        <label class="flex items-start gap-2 text-sm text-gray-600">
          <input v-model="hasAcceptedPolicies" type="checkbox" class="mt-1" :required="formView === 'register'" />
          <span>
            {{ $t('messages.account.acceptLegalPrefix') }}
            <button type="button" class="font-semibold text-primary hover:underline" @click="openModal('terms')">
              {{ $t('messages.account.termsAndConditions') }}
            </button>
            {{ $t('messages.account.and') }}
            <button type="button" class="font-semibold text-primary hover:underline" @click="openModal('privacy')">
              {{ $t('messages.account.privacyPolicy') }}
            </button>
            .
          </span>
        </label>
      </div>

      <!-- Login button -->
      <button class="flex items-center justify-center gap-4 my-6 text-lg">
        <LoadingIcon v-if="isPending" stroke="4" size="16" color="#fff" />
        <span>{{ buttonText }}</span>
      </button>
    </form>

    <div v-if="formView === 'login'" class="my-6 text-center">
      {{ $t('messages.account.noAccount') }}
      <a class="font-semibold cursor-pointer text-primary" @click="navigate('register')"> {{ $t('messages.account.accountRegister') }} </a>.
    </div>

    <div v-if="formView === 'register'" class="my-2 text-center justify-center">
      {{ $t('messages.account.hasAccount') }}
      <a class="font-semibold cursor-pointer text-primary" @click="navigate('login')">
        {{ $t('messages.general.please') }} {{ $t('messages.account.accountLogin') }}
      </a>
    </div>

    <div class="my-8 text-center cursor-pointer" @click="navigate('login')" v-if="formView === 'forgotPassword'">{{ $t('messages.account.backToLogin') }}</div>

    <div v-if="showTermsModal" class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" @click.self="closeModals">
      <div class="w-full max-w-xl rounded-lg bg-white p-5 text-left">
        <div class="mb-3 flex items-center justify-between">
          <h2 class="text-lg font-semibold">{{ $t('messages.account.termsAndConditions') }}</h2>
          <button type="button" class="text-sm font-semibold text-primary hover:underline" @click="closeModals">
            {{ $t('messages.shop.close') }}
          </button>
        </div>
        <p class="text-sm leading-6 text-gray-600">{{ $t('messages.account.termsModalBody') }}</p>
      </div>
    </div>

    <div v-if="showPrivacyModal" class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" @click.self="closeModals">
      <div class="w-full max-w-xl rounded-lg bg-white p-5 text-left">
        <div class="mb-3 flex items-center justify-between">
          <h2 class="text-lg font-semibold">{{ $t('messages.account.privacyPolicy') }}</h2>
          <button type="button" class="text-sm font-semibold text-primary hover:underline" @click="closeModals">
            {{ $t('messages.shop.close') }}
          </button>
        </div>
        <p class="text-sm leading-6 text-gray-600">{{ $t('messages.account.privacyModalBody') }}</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const { t } = useI18n();
const route = useRoute();
const router = useRouter();
const { loginUser, isPending, registerUser, sendResetPasswordEmail, loginClients } = useAuth();

const userInfo = ref({ email: '', password: '', username: '', rememberMe: false });
const formView = ref('login');
const message = ref('');
const errorMessage = ref('');
const hasAcceptedPolicies = ref(false);
const showTermsModal = ref(false);
const showPrivacyModal = ref(false);

const updateFormView = () => {
  if (route.query.action === 'forgotPassword') {
    formView.value = 'forgotPassword';
  } else if (route.query.action === 'register') {
    formView.value = 'register';
  } else {
    formView.value = 'login';
  }
};
watch(route, updateFormView, { immediate: true });

const login = async (userInfo: UserInfo) => {
  const { success, error } = await loginUser(userInfo);
  switch (error) {
    case 'invalid_username':
      errorMessage.value = t('messages.error.invalidUsername');
      break;
    case 'incorrect_password':
      errorMessage.value = t('messages.error.incorrectPassword');
      break;
    default:
      errorMessage.value = error;
      break;
  }

  if (success) {
    errorMessage.value = '';
    message.value = t('messages.account.loggingIn');
    // Force a reload to ensure all states (headers, cookies, viewer) are fresh and synced
    // This resolves potential race conditions between initStore and loginUser
    window.location.reload();
  }
};

const handleFormSubmit = async (userInfo: UserInfo) => {
  if (formView.value === 'register') {
    if (!hasAcceptedPolicies.value) {
      errorMessage.value = t('messages.account.acceptLegalRequired');
      return;
    }

    // Create a registration payload without the rememberMe field
    const registrationData = {
      email: userInfo.email,
      password: userInfo.password,
      username: userInfo.username
    };
    
    const { success, error } = await registerUser(registrationData);
    if (success) {
      errorMessage.value = '';
      message.value = t('messages.account.accountCreated') + ' ' + t('messages.account.loggingIn');
      setTimeout(() => {
        login(userInfo);
      }, 2000);
    } else {
      errorMessage.value = error;
    }
  } else if (formView.value === 'forgotPassword') {
    resetPassword(userInfo);
  } else {
    login(userInfo);
  }
};

const resetPassword = async (userInfo: UserInfo) => {
  const { success, error } = await sendResetPasswordEmail({ username: userInfo.email });
  if (success) {
    errorMessage.value = '';
    message.value = t('messages.account.ifRegistered');
  } else {
    errorMessage.value = error;
  }
};

const navigate = (view: string) => {
  formView.value = view;
  if (view === 'forgotPassword') {
    router.push({ query: { action: 'forgotPassword' } });
  } else if (view === 'register') {
    router.push({ query: { action: 'register' } });
  } else {
    router.push({ query: {} });
  }
};

const openModal = (modalType: 'terms' | 'privacy') => {
  if (modalType === 'terms') {
    showTermsModal.value = true;
  } else {
    showPrivacyModal.value = true;
  }
};

const closeModals = () => {
  showTermsModal.value = false;
  showPrivacyModal.value = false;
};

const formTitle = computed(() => {
  if (formView.value === 'login') {
    return t('messages.account.loginToAccount');
  } else if (formView.value === 'register') {
    return t('messages.account.accountRegister');
  } else if (formView.value === 'forgotPassword') {
    return t('messages.account.forgotPassword');
  }
});

const buttonText = computed(() => {
  if (formView.value === 'login') {
    return t('messages.account.login');
  } else if (formView.value === 'register') {
    return t('messages.account.register');
  } else if (formView.value === 'forgotPassword') {
    return t('messages.account.sendPasswordResetEmail');
  }
});

const welcomeMessage = computed(() => {
  if (formView.value === 'login') {
    return 'Welcome back! Select method to login.';
  } else if (formView.value === 'register') {
    return 'Join us! Create your account below.';
  } else if (formView.value === 'forgotPassword') {
    return 'Reset your password to regain access.';
  }
  return 'Welcome back! Select method to login.';
});

const emailLabel = computed(() => (formView.value === 'register' ? t('messages.billing.email') : t('messages.account.emailOrUsername')));
const usernameLabel = computed(() => (formView.value === 'login' ? t('messages.account.emailOrUsername') : t('messages.account.username')));
const passwordLabel = computed(() => t('messages.account.password'));

const inputPlaceholder = computed(() => {
  return {
    email: 'johndoe@email.com',
    username: formView.value === 'login' ? 'johndoe@email.com' : 'johndoe',
    password: '********',
  };
});
</script>

<style lang="postcss" scoped>
input[type='text'],
input[type='password'],
button {
  @apply border rounded-lg mb-4 w-full p-3 px-4 bg-white;
}

form button {
  @apply rounded-lg font-bold bg-gray-800 text-white py-3 px-8 hover:bg-gray-800;
}
</style>
