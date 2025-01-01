class FastSpringService {
    constructor() {
        if (!process.env.NEXT_PUBLIC_FASTSPRING_STORE_ID) {
            console.error('NEXT_PUBLIC_FASTSPRING_STORE_ID is not configured');
        }
        if (!process.env.NEXT_PUBLIC_FASTSPRING_ACCESS_KEY) {
            console.error('NEXT_PUBLIC_FASTSPRING_ACCESS_KEY is not configured');
        }
        
        this.storeId = process.env.NEXT_PUBLIC_FASTSPRING_STORE_ID;
        this.accessKey = process.env.NEXT_PUBLIC_FASTSPRING_ACCESS_KEY;
        this.initialized = false;
    }

    init() {
        if (this.initialized) return Promise.resolve();

        return new Promise((resolve, reject) => {
            if (window.fastspring) {
                this.initialized = true;
                resolve();
                return;
            }

            try {
                const script = document.createElement('script');
                script.id = 'fsc-api';
                script.src = 'https://d1f8f9xcsvx3ha.cloudfront.net/sbl/0.8.3/fastspring-builder.min.js';
                script.type = 'text/javascript';
                script.async = true;
                script.setAttribute('data-storefront', `${this.storeId}.onfastspring.com`); // Ajout du domaine complet
                script.setAttribute('data-access-key', this.accessKey);
                
                script.onload = () => {
                    const checkFastSpring = setInterval(() => {
                        if (window.fastspring) {
                            clearInterval(checkFastSpring);
                            window.fastspring.builder.secure = true;
                            this.initialized = true;
                            resolve();
                        }
                    }, 100);

                    setTimeout(() => {
                        clearInterval(checkFastSpring);
                        reject(new Error('FastSpring initialization timeout'));
                    }, 10000);
                };

                script.onerror = () => {
                    reject(new Error('Failed to load FastSpring script'));
                };
                
                document.head.appendChild(script);
            } catch (error) {
                reject(error);
            }
        });
    }

    setupHandlers(onSuccess, onError) {
        if (!window.fastspring) return;

        // Configuration initiale
        window.fastspring.builder.add({
            'reset': true
        });

        // Gestionnaires d'événements corrects
        window.fastspring.on('order.completed', (order) => {
            if (order?.reference) {
                onSuccess(order);
            }
        });

        window.fastspring.on('error', (error) => {
            if (onError) {
                onError(error);
            }
        });
    }

    startCheckout(productPath) {
        if (!window.fastspring) {
            throw new Error('FastSpring not initialized');
        }

        window.fastspring.builder.push({
            'reset': true,
            'products': [{
                'path': productPath
            }],
            'tags': {
                'source': 'website'
            }
        });

        window.fastspring.builder.checkout();
    }
}

export const fastspringService = new FastSpringService();