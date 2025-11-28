// Supabase Configuration for AR Dementia Aid
// Replace these with your actual Supabase credentials

const SUPABASE_CONFIG = {
    // 🔧 REPLACE THESE WITH YOUR ACTUAL SUPABASE CREDENTIALS
    url: 'https://your-project-id.supabase.co',
    anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.your-anon-key-here',
    
    // Optional: Configure options
    options: {
        auth: {
            persistSession: true,
            detectSessionInUrl: true
        },
        db: {
            schema: 'public'
        },
        global: {
            headers: {
                'X-Client-Info': 'ar-dementia-aid@1.0.0'
            }
        }
    }
};

class SupabaseClient {
    constructor() {
        this.supabase = null;
        this.currentUser = null;
        this.isInitialized = false;
        this.initializationPromise = null;
    }

    async initialize() {
        if (this.isInitialized) {
            return this.supabase;
        }

        if (this.initializationPromise) {
            return this.initializationPromise;
        }

        this.initializationPromise = this._doInitialization();
        return this.initializationPromise;
    }

    async _doInitialization() {
        try {
            // Check if Supabase is loaded
            if (typeof supabase === 'undefined') {
                console.error('Supabase library not loaded');
                throw new Error('Supabase library not loaded. Please check your internet connection.');
            }

            // Initialize Supabase client
            this.supabase = supabase.createClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.anonKey, SUPABASE_CONFIG.options);
            
            // Test connection
            const { data, error } = await this.supabase
                .from('app_users')
                .select('count')
                .limit(1);
            
            if (error && !error.message.includes('permission denied')) {
                throw error;
            }

            this.isInitialized = true;
            console.log('✅ Supabase initialized successfully');
            
            // Set up or get current user
            await this.ensureUser();
            
            return this.supabase;
        } catch (error) {
            console.error('❌ Supabase initialization failed:', error);
            this.isInitialized = false;
            throw error;
        }
    }

    async ensureUser() {
        try {
            // For demo purposes, create a simple user session
            // In production, this would use proper authentication
            
            let storedUserId = localStorage.getItem('demo_user_id');
            
            if (storedUserId) {
                // Try to find existing user
                const { data: existingUser, error } = await this.supabase
                    .from('app_users')
                    .select('*')
                    .eq('id', storedUserId)
                    .single();
                
                if (existingUser && !error) {
                    this.currentUser = existingUser;
                    console.log('✅ Found existing user:', existingUser.username);
                    return existingUser;
                }
            }

            // Create new demo user
            const username = `DemoUser_${Date.now()}`;
            const { data: newUser, error } = await this.supabase
                .from('app_users')
                .insert([{ username: username }])
                .select()
                .single();

            if (error) {
                throw error;
            }

            this.currentUser = newUser;
            localStorage.setItem('demo_user_id', newUser.id);
            console.log('✅ Created new user:', username);
            
            return newUser;
        } catch (error) {
            console.error('❌ User setup failed:', error);
            throw error;
        }
    }

    getCurrentUser() {
        return this.currentUser;
    }

    // Known Faces Operations
    async saveKnownFace(name, relation, faceDescriptor) {
        try {
            await this.initialize();
            
            const faceData = {
                user_id: this.currentUser.id,
                name: name,
                relation: relation,
                face_descriptor: Array.from(faceDescriptor) // Convert Float32Array to regular array
            };

            const { data, error } = await this.supabase
                .from('known_faces')
                .insert([faceData])
                .select()
                .single();

            if (error) throw error;
            
            console.log('✅ Saved face to Supabase:', name);
            return data;
        } catch (error) {
            console.error('❌ Failed to save face:', error);
            throw error;
        }
    }

    async getKnownFaces() {
        try {
            await this.initialize();

            const { data, error } = await this.supabase
                .from('known_faces')
                .select('*')
                .eq('user_id', this.currentUser.id)
                .order('created_at', { ascending: false });

            if (error) throw error;

            // Convert face_descriptor back to Float32Array
            const faces = data.map(face => ({
                ...face,
                descriptor: new Float32Array(face.face_descriptor)
            }));

            console.log(`✅ Loaded ${faces.length} faces from Supabase`);
            return faces;
        } catch (error) {
            console.error('❌ Failed to load faces:', error);
            throw error;
        }
    }

    async deleteKnownFace(faceId) {
        try {
            await this.initialize();

            const { error } = await this.supabase
                .from('known_faces')
                .delete()
                .eq('id', faceId)
                .eq('user_id', this.currentUser.id);

            if (error) throw error;
            
            console.log('✅ Deleted face from Supabase');
        } catch (error) {
            console.error('❌ Failed to delete face:', error);
            throw error;
        }
    }

    async clearAllFaces() {
        try {
            await this.initialize();

            const { error } = await this.supabase
                .from('known_faces')
                .delete()
                .eq('user_id', this.currentUser.id);

            if (error) throw error;
            
            console.log('✅ Cleared all faces from Supabase');
        } catch (error) {
            console.error('❌ Failed to clear faces:', error);
            throw error;
        }
    }

    // Medicine Reminders Operations
    async saveReminder(time) {
        try {
            await this.initialize();

            const reminderData = {
                user_id: this.currentUser.id,
                time: time,
                active: true
            };

            const { data, error } = await this.supabase
                .from('medicine_reminders')
                .insert([reminderData])
                .select()
                .single();

            if (error) throw error;
            
            console.log('✅ Saved reminder to Supabase:', time);
            return data;
        } catch (error) {
            console.error('❌ Failed to save reminder:', error);
            throw error;
        }
    }

    async getReminders() {
        try {
            await this.initialize();

            const { data, error } = await this.supabase
                .from('medicine_reminders')
                .select('*')
                .eq('user_id', this.currentUser.id)
                .eq('active', true)
                .order('time', { ascending: true });

            if (error) throw error;

            console.log(`✅ Loaded ${data.length} reminders from Supabase`);
            return data;
        } catch (error) {
            console.error('❌ Failed to load reminders:', error);
            throw error;
        }
    }

    async deleteReminder(reminderId) {
        try {
            await this.initialize();

            const { error } = await this.supabase
                .from('medicine_reminders')
                .delete()
                .eq('id', reminderId)
                .eq('user_id', this.currentUser.id);

            if (error) throw error;
            
            console.log('✅ Deleted reminder from Supabase');
        } catch (error) {
            console.error('❌ Failed to delete reminder:', error);
            throw error;
        }
    }

    // Real-time subscriptions
    subscribeToFaces(callback) {
        if (!this.supabase || !this.currentUser) return null;

        return this.supabase
            .channel('faces-changes')
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'known_faces',
                    filter: `user_id=eq.${this.currentUser.id}`
                },
                callback
            )
            .subscribe();
    }

    subscribeToReminders(callback) {
        if (!this.supabase || !this.currentUser) return null;

        return this.supabase
            .channel('reminders-changes')
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'medicine_reminders',
                    filter: `user_id=eq.${this.currentUser.id}`
                },
                callback
            )
            .subscribe();
    }

    // Utility methods
    async testConnection() {
        try {
            await this.initialize();
            
            const { data, error } = await this.supabase
                .from('known_faces')
                .select('count')
                .eq('user_id', this.currentUser.id);

            return { success: true, error: null };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    isReady() {
        return this.isInitialized && this.currentUser;
    }

    // Fallback to localStorage if Supabase fails
    async withFallback(supabaseOperation, localStorageOperation) {
        try {
            return await supabaseOperation();
        } catch (error) {
            console.warn('Supabase operation failed, falling back to localStorage:', error);
            return localStorageOperation();
        }
    }
}

// Global instance
window.supabaseClient = new SupabaseClient();