/**
 * WooNuxt Rogers Capital Finance Payment Component
 * 
 * This file contains the Vue.js composable and component for integrating
 * Rogers Capital Finance payment method with WooNuxt.
 * 
 * Usage:
 * 1. Copy this file to your WooNuxt project (suggested: composables/useRogersCapital.js)
 * 2. Import the composable in your checkout component
 * 3. Use the provided component template and methods
 * 
 * Dependencies:
 * - WooNuxt framework
 * - Nuxt 3
 * - Vue 3 Composition API
 */

// Composable for Rogers Capital Finance payment
export function useRogersCapital() {
    
    const isProcessing = ref(false)
    const phone = ref('')
    const nic = ref('')
    const errors = ref([])
    
    /**
     * Validate phone number for RCF
     */
    const validatePhone = (phoneNumber) => {
      let cleanPhone = phoneNumber.replace(/[^0-9]/g, '')
      // Remove +230 country code if present
      if (cleanPhone.startsWith('230')) {
        cleanPhone = cleanPhone.slice(3)
      }
      
      if (!cleanPhone) {
        return 'Phone number is required'
      }
      
      if (cleanPhone.length !== 8) {
        return 'Mobile Number must contain 8 digits'
      }
      
      if (cleanPhone[0] !== '5') {
        return 'Mobile Number must start with 5'
      }
      
      return null
    }
    
    /**
     * Validate NIC (National ID Card) — just non-empty check, backend validates format
     */
    const validateNIC = (nicValue: string) => {
      if (!nicValue || !nicValue.trim()) {
        return 'National ID (NIC) is required for Rogers Capital Finance'
      }
      return null
    }
    
    /**
     * Check if order meets minimum amount requirement
     */
    const checkMinimumAmount = (orderTotal, minAmount = 1000) => {
      return orderTotal >= minAmount
    }
    
    /**
     * Process Rogers Capital Finance payment
     */
    const processPayment = async (orderId, phoneNumber) => {
      isProcessing.value = true
      errors.value = []
      
      try {
        // Validate phone number
        const phoneError = validatePhone(phoneNumber)
        if (phoneError) {
          errors.value.push(phoneError)
          return { success: false, errors: errors.value }
        }
        
        // Clean phone number
        const cleanPhone = phoneNumber.replace(/[^0-9]/g, '')
        
        // Make API call to WordPress backend
        console.log('Making Rogers Capital API call with:', { order_id: orderId, phone: cleanPhone });
        
        // Use fetch API since $woocommerce might not be available
        const apiUrl = `${window.location.origin}/wp-json/wc/v3/rogers-capital/process`;
        const response = await fetch(apiUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            order_id: orderId,
            phone: cleanPhone
          })
        });
        
        const responseData = await response.json();
        
        console.log('Rogers Capital API response:', responseData);
        
        if (responseData.success) {
          // Redirect to Rogers Capital Noula page
          window.location.href = responseData.redirect_url
          return { success: true, redirectUrl: responseData.redirect_url }
        } else {
          errors.value.push(responseData.message || 'Payment processing failed')
          return { success: false, errors: errors.value }
        }
        
      } catch (error) {
        console.error('Rogers Capital payment error:', error)
        
        if (error.response?.data?.message) {
          errors.value.push(error.response.data.message)
        } else if (error.message) {
          errors.value.push(error.message)
        } else {
          errors.value.push('Failed to process payment. Please try again.')
        }
        
        return { success: false, errors: errors.value }
      } finally {
        isProcessing.value = false
      }
    }
    
    return {
      phone,
      nic,
      errors,
      isProcessing,
      validatePhone,
      validateNIC,
      checkMinimumAmount,
      processPayment
    }
}
  
  // Vue component template for Rogers Capital Finance payment method
  export const RogersCapitalPaymentComponent = {
    template: `
      <div class="rogers-capital-payment">
        <!-- Payment Method Selection -->
        <div class="payment-method-header">
          <input 
            type="radio" 
            id="rogers_capital" 
            :value="paymentMethod.id"
            v-model="selectedPaymentMethod"
            class="payment-method-radio"
          />
          <label for="rogers_capital" class="payment-method-label">
            {{ paymentMethod.title }}
          </label>
        </div>
        
        <!-- Payment Method Details (shown when selected) -->
        <div v-if="selectedPaymentMethod === paymentMethod.id" class="payment-method-details">
          <div class="payment-description">
            <p>{{ paymentMethod.description }}</p>
            <div class="alert alert-info">
              <p><strong>Note:</strong> Credit is subject to approval by Rogers Capital Finance Ltd.</p>
              <p>You will be redirected to Noula for OTP verification.</p>
            </div>
          </div>
          
          <!-- Phone Number Field -->
          <div class="form-group">
            <label for="rcf_phone" class="form-label">
              Verification code will be sent to this phone number: <span class="required">*</span>
            </label>
            <input 
              id="rcf_phone"
              v-model="phone"
              type="tel"
              pattern="[0-9]{8}"
              placeholder="59876543"
              maxlength="8"
              class="form-control"
              :class="{ 'is-invalid': phoneError }"
              @input="validatePhoneNumber"
              @blur="validatePhoneNumber"
              required
            />
            <div v-if="phoneError" class="invalid-feedback">
              {{ phoneError }}
            </div>
            <small class="form-text text-muted">
              Enter your 8-digit mobile number starting with 5
            </small>
          </div>
          
          <!-- Error Messages -->
          <div v-if="errors.length > 0" class="alert alert-danger">
            <ul class="mb-0">
              <li v-for="error in errors" :key="error">{{ error }}</li>
            </ul>
          </div>
        </div>
      </div>
    `,
    
    props: {
      selectedPaymentMethod: {
        type: String,
        required: true
      },
      orderTotal: {
        type: Number,
        required: true
      }
    },
    
    emits: ['update:selectedPaymentMethod', 'update:phone'],
    
    setup(props, { emit }) {
      const { phone, errors, validatePhone } = useRogersCapital()
      const phoneError = ref('')
      
      const paymentMethod = {
        id: 'rogers_capital',
        title: 'Rogers Capital Finance',
        enabled: true,
        minAmount: 1000
      }
      
      // Check if payment method should be available
      const isAvailable = computed(() => {
        return props.orderTotal >= paymentMethod.minAmount
      })
      
      // Validate phone number on input
      const validatePhoneNumber = () => {
        phoneError.value = validatePhone(phone.value)
        emit('update:phone', phone.value)
      }
      
      // Watch for phone changes
      watch(phone, () => {
        validatePhoneNumber()
      })
      
      return {
        paymentMethod,
        phone,
        errors,
        phoneError,
        isAvailable,
        validatePhoneNumber
      }
    }
  }
  
  // Checkout integration example
  export const useCheckoutRogersCapital = () => {
    const { processPayment, phone, errors, isProcessing } = useRogersCapital()
    
    /**
     * Handle checkout submission with Rogers Capital
     */
    const handleRogersCapitalCheckout = async (order) => {
      if (!order?.id) {
        throw new Error('Order ID is required')
      }
      
      if (!phone.value) {
        throw new Error('Phone number is required')
      }
      
      const result = await processPayment(order.id, phone.value)
      
      if (result.success) {
        // Redirect will happen automatically
        return result
      } else {
        // Handle errors in your checkout component
        throw new Error(result.errors.join(', '))
      }
    }
    
    return {
      handleRogersCapitalCheckout,
      phone,
      errors,
      isProcessing
    }
  }
  
  /**
   * USAGE EXAMPLE:
   * 
   * In your checkout component (e.g., pages/checkout.vue):
   * 
   * <template>
   *   <div class="checkout">
   *     <!-- Other checkout fields -->
   *     
   *     <div class="payment-methods">
   *       <h3>Payment Methods</h3>
   *       
   *       <!-- Rogers Capital Payment Method -->
   *       <RogersCapitalPayment
   *         v-model:selectedPaymentMethod="selectedPaymentMethod"
   *         v-model:phone="rcfPhone"
   *         :order-total="cart.total"
   *       />
   *       
   *       <!-- Other payment methods -->
   *     </div>
   *     
   *     <button 
   *       @click="placeOrder" 
   *       :disabled="isProcessingOrder"
   *       class="btn btn-primary"
   *     >
   *       {{ isProcessingOrder ? 'Processing...' : 'Place Order' }}
   *     </button>
   *   </div>
   * </template>
   * 
   * <script setup>
   * import { RogersCapitalPaymentComponent, useCheckoutRogersCapital } from '~/composables/useRogersCapital'
   * 
   * const selectedPaymentMethod = ref('')
   * const rcfPhone = ref('')
   * const isProcessingOrder = ref(false)
   * 
   * const { handleRogersCapitalCheckout } = useCheckoutRogersCapital()
   * const { cart } = useCart() // Your cart composable
   * 
   * const placeOrder = async () => {
   *   isProcessingOrder.value = true
   *   
   *   try {
   *     // Create order first
   *     const order = await createOrder() // Your order creation logic
   *     
   *     if (selectedPaymentMethod.value === 'rogers_capital') {
   *       await handleRogersCapitalCheckout(order)
   *     } else {
   *       // Handle other payment methods
   *     }
   *   } catch (error) {
   *     console.error('Checkout error:', error)
   *     // Show error to user
   *   } finally {
   *     isProcessingOrder.value = false
   *   }
   * }
   * 
   * // Register component
   * const RogersCapitalPayment = RogersCapitalPaymentComponent
   * </script>
   */
  
  /**
   * CSS STYLES (add to your stylesheet):
   * 
   * .rogers-capital-payment {
   *   border: 1px solid #ddd;
   *   border-radius: 4px;
   *   margin-bottom: 1rem;
   * }
   * 
   * .payment-method-header {
   *   padding: 1rem;
   *   background-color: #f8f9fa;
   *   border-bottom: 1px solid #ddd;
   *   display: flex;
   *   align-items: center;
   * }
   * 
   * .payment-method-radio {
   *   margin-right: 0.5rem;
   * }
   * 
   * .payment-method-label {
   *   font-weight: 500;
   *   margin: 0;
   *   cursor: pointer;
   * }
   * 
   * .payment-method-details {
   *   padding: 1rem;
   * }
   * 
   * .payment-description {
   *   margin-bottom: 1rem;
   * }
   * 
   * .alert {
   *   padding: 0.75rem 1rem;
   *   border-radius: 4px;
   *   margin-bottom: 1rem;
   * }
   * 
   * .alert-info {
   *   color: #0c5460;
   *   background-color: #d1ecf1;
   *   border: 1px solid #bee5eb;
   * }
   * 
   * .alert-danger {
   *   color: #721c24;
   *   background-color: #f8d7da;
   *   border: 1px solid #f5c6cb;
   * }
   * 
   * .form-group {
   *   margin-bottom: 1rem;
   * }
   * 
   * .form-label {
   *   display: block;
   *   margin-bottom: 0.5rem;
   *   font-weight: 500;
   * }
   * 
   * .required {
   *   color: #dc3545;
   * }
   * 
   * .form-control {
   *   display: block;
   *   width: 100%;
   *   padding: 0.375rem 0.75rem;
   *   font-size: 1rem;
   *   line-height: 1.5;
   *   color: #495057;
   *   background-color: #fff;
   *   border: 1px solid #ced4da;
   *   border-radius: 0.25rem;
   *   transition: border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out;
   * }
   * 
   * .form-control:focus {
   *   color: #495057;
   *   background-color: #fff;
   *   border-color: #80bdff;
   *   outline: 0;
   *   box-shadow: 0 0 0 0.2rem rgba(0, 123, 255, 0.25);
   * }
   * 
   * .form-control.is-invalid {
   *   border-color: #dc3545;
   * }
   * 
   * .invalid-feedback {
   *   display: block;
   *   width: 100%;
   *   margin-top: 0.25rem;
   *   font-size: 0.875em;
   *   color: #dc3545;
   * }
   * 
   * .form-text {
   *   display: block;
   *   margin-top: 0.25rem;
   *   font-size: 0.875em;
   *   color: #6c757d;
   * }
   */
  
  /**
   * NUXT CONFIG ADDITION:
   * 
   * Add to your nuxt.config.ts for better type support:
   * 
   * export default defineNuxtConfig({
   *   // ... other config
   *   
   *   runtimeConfig: {
   *     public: {
   *       woocommerce: {
   *         storeUrl: process.env.WOOCOMMERCE_STORE_URL,
   *         consumerKey: process.env.WOOCOMMERCE_CONSUMER_KEY,
   *         consumerSecret: process.env.WOOCOMMERCE_CONSUMER_SECRET,
   *       }
   *     }
   *   }
   * })
   */
  
  export default useRogersCapital
  