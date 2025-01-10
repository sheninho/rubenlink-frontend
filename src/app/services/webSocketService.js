// webSocketService.js
import { API_URL, WS_URL } from '@/app/services/authService';

class WebSocketService {
    constructor() {
        this.connections = new Map();
        this.maxReconnectAttempts = 5;
        this.reconnectDelay = 5000; // 5 secondes
        this.maxReconnectDelay = 60000; // 1 minute
    }

    connect(endpoint) {
        console.log('Initialisation de la connexion WebSocket');
        const accessToken = localStorage.getItem('accessToken');
        if (!accessToken) {
            console.error('No access token available');
            return;
        }

        // Vérifier si une connexion existe déjà
        if (!this.connections.has(endpoint)) {
            console.log(`Création d'une nouvelle connexion pour ${endpoint}`);
            this.connections.set(endpoint, {
                ws: null,
                reconnectAttempts: 0,
                listeners: new Set(),
                reconnectTimeout: null
            });
        }

        const connection = this.connections.get(endpoint);

        // Ne pas tenter de reconnecter si on a dépassé le nombre maximum de tentatives
        if (connection.reconnectAttempts >= this.maxReconnectAttempts) {
            console.warn(`Maximum reconnection attempts reached for ${endpoint}`, {
                attempts: connection.reconnectAttempts,
                maxAttempts: this.maxReconnectAttempts
            });
            return;
        }

        // Nettoyer toute connexion existante
        if (connection.ws) {
            console.log('Fermeture de la connexion existante');
            connection.ws.close();
        }

        if (connection.reconnectTimeout) {
            console.log('Nettoyage du timeout de reconnexion');
            clearTimeout(connection.reconnectTimeout);
        }

        try {
            const wsUrl = `${WS_URL}${endpoint}?token=${accessToken}`;
            console.log('Tentative de connexion WebSocket:', {
                url: wsUrl,
                tokenPresent: !!accessToken,
                tokenLength: accessToken?.length,
                endpoint: endpoint
            });

            connection.ws = new WebSocket(wsUrl);

            connection.ws.onopen = () => {
                console.log('WebSocket - Connexion établie', {
                    readyState: connection.ws.readyState,
                    endpoint: endpoint,
                    attempts: connection.reconnectAttempts,
                    timestamp: new Date().toISOString()
                });
                connection.reconnectAttempts = 0;
            };

            connection.ws.onmessage = (event) => {
                try {
                    console.log('WebSocket - Message reçu', {
                        data: event.data,
                        timestamp: new Date().toISOString()
                    });
                    const data = JSON.parse(event.data);
                    this.notifyListeners(endpoint, data);
                } catch (error) {
                    console.error('Error parsing WebSocket message:', {
                        error: error.toString(),
                        rawData: event.data
                    });
                }
            };

            connection.ws.onclose = async (event) => {
                console.log('WebSocket - Détails fermeture:', {
                    code: event.code,
                    reason: event.reason || 'Pas de raison fournie',
                    wasClean: event.wasClean,
                    timestamp: new Date().toISOString(),
                    endpoint: endpoint,
                    attempts: connection.reconnectAttempts
                });

                // Diagnostic spécifique pour le code 1006
                if (event.code === 1006) {
                    console.log('Diagnostic code 1006:', {
                        wsUrl: wsUrl,
                        tokenPresent: !!accessToken,
                        tokenFirstChars: accessToken ? `${accessToken.substr(0, 10)}...` : null,
                        connectionState: connection.ws.readyState,
                        bufferAmount: connection.ws.bufferedAmount,
                        endpoint: endpoint,
                        timestamp: new Date().toISOString()
                    });
                }

                // Si la connexion a été fermée à cause d'un token invalide
                if (event.code === 4001) {
                    console.log('Token expiré, tentative de refresh');
                    try {
                        const refreshToken = localStorage.getItem('refreshToken');
                        if (!refreshToken) {
                            console.error('No refresh token available');
                            window.location.href = '/login';
                            return;
                        }

                        const response = await fetch(`${API_URL}token-refresh/`, {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json',
                            },
                            body: JSON.stringify({ refresh: refreshToken }),
                        });

                        if (response.ok) {
                            const { access } = await response.json();
                            localStorage.setItem('accessToken', access);
                            console.log('Token rafraîchi avec succès');
                            connection.reconnectAttempts = 0;
                            this.connect(endpoint);
                        } else {
                            console.error('Échec du refresh du token');
                            window.location.href = '/login';
                        }
                    } catch (error) {
                        console.error('Error refreshing token:', error);
                        window.location.href = '/login';
                    }
                } else if (connection.reconnectAttempts < this.maxReconnectAttempts) {
                    const delay = Math.min(
                        this.reconnectDelay * Math.pow(2, connection.reconnectAttempts),
                        this.maxReconnectDelay
                    );
                    connection.reconnectAttempts++;
                    
                    console.log('Planification de la reconnexion:', {
                        attempt: connection.reconnectAttempts,
                        maxAttempts: this.maxReconnectAttempts,
                        delay: delay,
                        timestamp: new Date().toISOString()
                    });
                    
                    connection.reconnectTimeout = setTimeout(() => {
                        this.connect(endpoint);
                    }, delay);
                }
            };

            connection.ws.onerror = (error) => {
                console.error('WebSocket - Erreur détaillée:', {
                    error: error,
                    type: error.type,
                    timestamp: new Date().toISOString(),
                    readyState: connection.ws.readyState,
                    endpoint: endpoint,
                    wsUrl: wsUrl.replace(accessToken, '***') // Masquer le token dans les logs
                });
            };

        } catch (error) {
            console.error('Erreur critique WebSocket:', {
                error: error.toString(),
                stack: error.stack,
                timestamp: new Date().toISOString(),
                endpoint: endpoint
            });
        }
    }

    addListener(endpoint, callback) {
        if (!this.connections.has(endpoint)) {
            console.log(`Initialisation des listeners pour ${endpoint}`);
            this.connections.set(endpoint, {
                ws: null,
                reconnectAttempts: 0,
                listeners: new Set(),
                reconnectTimeout: null
            });
        }

        const connection = this.connections.get(endpoint);
        connection.listeners.add(callback);
        console.log(`Listener ajouté pour ${endpoint}`, {
            totalListeners: connection.listeners.size
        });
        
        return () => {
            connection.listeners.delete(callback);
            console.log(`Listener supprimé pour ${endpoint}`, {
                remainingListeners: connection.listeners.size
            });
        };
    }

    notifyListeners(endpoint, data) {
        console.log(`Notification des listeners pour ${endpoint}`, {
            dataType: data?.type,
            timestamp: new Date().toISOString()
        });
        
        const connection = this.connections.get(endpoint);
        if (connection) {
            connection.listeners.forEach(callback => {
                try {
                    callback(data);
                } catch (error) {
                    console.error('Erreur dans un listener:', {
                        error: error.toString(),
                        endpoint: endpoint
                    });
                }
            });
        }
    }

    disconnect(endpoint) {
        console.log(`Déconnexion de ${endpoint}`);
        const connection = this.connections.get(endpoint);
        if (connection) {
            if (connection.reconnectTimeout) {
                clearTimeout(connection.reconnectTimeout);
            }
            if (connection.ws) {
                connection.ws.close();
            }
            this.connections.delete(endpoint);
        }
    }

    disconnectAll() {
        console.log('Déconnexion de tous les endpoints');
        this.connections.forEach((connection, endpoint) => {
            this.disconnect(endpoint);
        });
    }
}

export const webSocketService = new WebSocketService();