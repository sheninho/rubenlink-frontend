// webSocketService.js
import { API_URL, WS_URL } from '@/app/services/authService';

class WebSocketService {
    constructor() {
        this.connections = new Map(); // Stocker plusieurs connexions
        this.maxReconnectAttempts = 5;
    }

    connect(endpoint) {
        const accessToken = localStorage.getItem('accessToken');
        if (!accessToken) {
            console.error('No access token available');
            return;
        }

        // Créer ou récupérer l'état de la connexion
        if (!this.connections.has(endpoint)) {
            this.connections.set(endpoint, {
                ws: null,
                reconnectAttempts: 0,
                listeners: new Set()
            });
        }

        const connection = this.connections.get(endpoint);
        
        // Si une connexion existe déjà, la fermer
        if (connection.ws) {
            connection.ws.close();
        }

        connection.ws = new WebSocket(`${WS_URL}${endpoint}?token=${accessToken}`);

        connection.ws.onopen = () => {
            console.log(`WebSocket Connected to ${endpoint}`);
            connection.reconnectAttempts = 0;
        };

        connection.ws.onmessage = (event) => {
            const data = JSON.parse(event.data);
            this.notifyListeners(endpoint, data);
        };

        connection.ws.onclose = async (event) => {
            console.log(`WebSocket Disconnected from ${endpoint}`);

            // Si la connexion a été fermée à cause d'un token invalide (code 4001)
            if (event.code === 4001) {
                try {
                    // Tenter de rafraîchir le token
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
                        // Reconnecter avec le nouveau token
                        this.connect(endpoint);
                    } else {
                        // Si le refresh échoue, déconnecter l'utilisateur
                        window.location.href = '/login';
                    }
                } catch (error) {
                    console.error('Error refreshing token:', error);
                    window.location.href = '/login';
                }
            } 
            // Sinon, tenter une reconnexion normale
            else if (connection.reconnectAttempts < this.maxReconnectAttempts) {
                connection.reconnectAttempts++;
                setTimeout(() => this.connect(endpoint), 3000);
            }
        };

        connection.ws.onerror = (error) => {
            console.error(`WebSocket Error for ${endpoint}:`, error);
        };
    }

    addListener(endpoint, callback) {
        if (!this.connections.has(endpoint)) {
            this.connections.set(endpoint, {
                ws: null,
                reconnectAttempts: 0,
                listeners: new Set()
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
        if (endpoint) {
            // Déconnecter un endpoint spécifique
            const connection = this.connections.get(endpoint);
            if (connection && connection.ws) {
                connection.ws.close();
                this.connections.delete(endpoint);
            }
        } else {
            // Déconnecter tous les endpoints
            this.connections.forEach((connection, endpoint) => {
                if (connection.ws) {
                    connection.ws.close();
                }
            });
            this.connections.clear();
        }
    }
}

export const webSocketService = new WebSocketService();