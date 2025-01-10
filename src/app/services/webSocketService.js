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
        const accessToken = localStorage.getItem('accessToken');
        if (!accessToken) {
            console.error('No access token available');
            return;
        }

        // Vérifier si une connexion existe déjà
        if (!this.connections.has(endpoint)) {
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
            console.warn(`Maximum reconnection attempts reached for ${endpoint}`);
            return;
        }

        // Nettoyer toute connexion existante
        if (connection.ws) {
            connection.ws.close();
        }

        if (connection.reconnectTimeout) {
            clearTimeout(connection.reconnectTimeout);
        }

        try {
            // Construire l'URL avec le bon préfixe wss://
            const wsUrl = `${WS_URL}${endpoint}?token=${accessToken}`;
            connection.ws = new WebSocket(wsUrl);

            connection.ws.onopen = () => {
                console.log(`WebSocket Connected to ${endpoint}`);
                connection.reconnectAttempts = 0;
            };

            connection.ws.onmessage = (event) => {
                try {
                    const data = JSON.parse(event.data);
                    this.notifyListeners(endpoint, data);
                } catch (error) {
                    console.error('Error parsing WebSocket message:', error);
                }
            };

            connection.ws.onclose = async (event) => {
                console.log(`WebSocket Disconnected from ${endpoint}`, event.code);

                // Si la connexion a été fermée à cause d'un token invalide
                if (event.code === 4001) {
                    try {
                        const refreshToken = localStorage.getItem('refreshToken');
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
                            // Reset des tentatives après un refresh réussi
                            connection.reconnectAttempts = 0;
                            this.connect(endpoint);
                        } else {
                            window.location.href = '/login';
                        }
                    } catch (error) {
                        console.error('Error refreshing token:', error);
                        window.location.href = '/login';
                    }
                } else if (connection.reconnectAttempts < this.maxReconnectAttempts) {
                    // Délai exponentiel pour les reconnexions
                    const delay = Math.min(
                        this.reconnectDelay * Math.pow(2, connection.reconnectAttempts),
                        this.maxReconnectDelay
                    );
                    connection.reconnectAttempts++;
                    
                    console.log(`Attempting reconnect ${connection.reconnectAttempts} of ${this.maxReconnectAttempts} in ${delay}ms`);
                    
                    connection.reconnectTimeout = setTimeout(() => {
                        this.connect(endpoint);
                    }, delay);
                }
            };

            connection.ws.onerror = (error) => {
                console.error(`WebSocket Error for ${endpoint}:`, error);
                // Laisser onclose gérer la reconnexion
            };

        } catch (error) {
            console.error('Error creating WebSocket connection:', error);
        }
    }

    addListener(endpoint, callback) {
        if (!this.connections.has(endpoint)) {
            this.connections.set(endpoint, {
                ws: null,
                reconnectAttempts: 0,
                listeners: new Set(),
                reconnectTimeout: null
            });
        }

        const connection = this.connections.get(endpoint);
        connection.listeners.add(callback);
        return () => connection.listeners.delete(callback);
    }

    notifyListeners(endpoint, data) {
        const connection = this.connections.get(endpoint);
        if (connection) {
            connection.listeners.forEach(callback => callback(data));
        }
    }

    disconnect(endpoint) {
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
        this.connections.forEach((connection, endpoint) => {
            this.disconnect(endpoint);
        });
    }
}

export const webSocketService = new WebSocketService();