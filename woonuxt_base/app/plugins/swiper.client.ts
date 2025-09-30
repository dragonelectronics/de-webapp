import { Swiper } from 'swiper'
import { Navigation, Pagination, Autoplay } from 'swiper/modules'
import 'swiper/css'
import 'swiper/css/navigation'
import 'swiper/css/pagination'

export default defineNuxtPlugin(() => {
  // Register modules globally
  Swiper.use([Navigation, Pagination, Autoplay])
  
  // Global Swiper manager
  const swiperInstances = new Map<string, Swiper>()
  
  // Utility to wait for container dimensions
  const waitForDimensions = (container: HTMLElement, maxWait = 1000): Promise<boolean> => {
    return new Promise((resolve) => {
      const startTime = Date.now()
      
      const checkDimensions = () => {
        if (container.offsetWidth > 0 && container.offsetHeight > 0) {
          resolve(true)
          return
        }
        
        if (Date.now() - startTime > maxWait) {
          console.warn('Swiper container dimensions timeout')
          resolve(false)
          return
        }
        
        requestAnimationFrame(checkDimensions)
      }
      
      checkDimensions()
    })
  }
  
  // Utility to wait for images to load (with timeout)
  const waitForImages = (container: HTMLElement, timeout = 2000): Promise<void> => {
    const images = container.querySelectorAll('img')
    if (!images.length) return Promise.resolve()
    
    return new Promise<void>(resolve => {
      let loadedCount = 0
      const totalImages = images.length
      const timeoutId = setTimeout(() => resolve(), timeout) // Force resolve after timeout
      
      const checkComplete = () => {
        loadedCount++
        if (loadedCount >= totalImages) {
          clearTimeout(timeoutId)
          resolve()
        }
      }
      
      Array.from(images).forEach(img => {
        if (img.complete) {
          checkComplete()
        } else {
          img.onload = checkComplete
          img.onerror = checkComplete // Count errors as "loaded"
        }
      })
    })
  }
  
  return {
    provide: {
      createSwiper: async (container: HTMLElement, options: any = {}): Promise<{ swiper: Swiper; id: string } | null> => {
        if (!process.client || !container) {
          console.warn('Swiper: Not in client environment or no container provided')
          return null
        }
        
        try {
          // Wait for container to have proper dimensions first (faster check)
          const hasDimensions = await waitForDimensions(container)
          if (!hasDimensions) {
            console.warn('Swiper: Container still has no dimensions after timeout')
            return null
          }
          
          // Wait for images to load (with timeout to prevent blocking)
          await waitForImages(container, 1000)
          
          // Small delay for layout stability
          await new Promise(resolve => setTimeout(resolve, 50))
          
          // Create Swiper with enhanced default options
          const swiper = new Swiper(container, {
            // Essential options for stability
            observer: true,
            observeParents: true,
            watchOverflow: true,
            
            // Default responsive behavior
            breakpoints: {
              320: {
                slidesPerView: 1,
                spaceBetween: 16,
              },
              768: {
                slidesPerView: 2,
                spaceBetween: 24,
              },
              1024: {
                slidesPerView: 3,
                spaceBetween: 32,
              },
            },
            
            // Merge with user options (user options override defaults)
            ...options,
            
            // Ensure these callbacks are preserved/extended
            on: {
              ...options.on,
              resize: () => {
                // Handle resize events
                if (swiper && !swiper.destroyed) {
                  swiper.update()
                }
                // Call user's resize handler if provided
                if (options.on?.resize) {
                  options.on.resize()
                }
              },
              init: () => {
                // Call user's init handler if provided
                if (options.on?.init) {
                  options.on.init()
                }
              }
            }
          })
          
          const id = `swiper_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
          swiperInstances.set(id, swiper)
          
          // Add resize observer for better dimension tracking
          if (typeof ResizeObserver !== 'undefined') {
            const resizeObserver = new ResizeObserver(() => {
              if (swiper && !swiper.destroyed) {
                swiper.update()
              }
            })
            resizeObserver.observe(container)
            
            // Store observer for cleanup
            ;(swiper as any)._resizeObserver = resizeObserver
          }
          
          return { swiper, id }
        } catch (error) {
          console.error('Failed to create Swiper instance:', error)
          return null
        }
      },
      
      destroySwiper: (id: string) => {
        const swiper = swiperInstances.get(id)
        if (swiper) {
          // Cleanup resize observer if exists
          if ((swiper as any)._resizeObserver) {
            ;(swiper as any)._resizeObserver.disconnect()
          }
          
          swiper.destroy(true, true)
          swiperInstances.delete(id)
        }
      },
      
      // Utility to get all active swiper instances (for debugging)
      getSwiperInstances: () => swiperInstances
    }
  }
})
