const db = require('../../config/database'); 

class User {
    constructor({
        id,
        username,
        email,
        password_hash, // Store hashed passwords
        first_name,
        last_name,
        date_of_birth,
        gender,
        phone_number,
        address,
        profile_picture_url,
        is_verified,
        is_active,
        role, // e.g., 'user', 'doctor', 'admin' - though you have separate modules, a 'user' might still have a role field
        created_at,
        updated_at
    }) {
        this.id = id;
        this.username = username;
        this.email = email;
        this.password_hash = password_hash;
        this.first_name = first_name;
        this.last_name = last_name;
        this.date_of_birth = date_of_birth;
        this.gender = gender;
        this.phone_number = phone_number;
        this.address = address;
        this.profile_picture_url = profile_picture_url;
        this.is_verified = is_verified;
        this.is_active = is_active;
        this.role = role;
        this.created_at = created_at;
        this.updated_at = updated_at;
    }

    // --- Database Interaction Methods (Conceptual - replace with your ORM/pg logic) ---

    static async findById(id) {
        // Example: Replace with actual DB query using your ORM/pg client
        // const result = await db.query('SELECT * FROM users WHERE id = $1', [id]);
        // if (result.rows.length === 0) return null;
        // return new User(result.rows[0]);
        console.warn("User.findById not implemented. Replace with actual DB logic.");
        return { id: id, username: 'testuser', email: 'test@example.com', role: 'user', is_verified: true, is_active: true }; // Placeholder
    }

    static async findByEmail(email) {
        // Example: Replace with actual DB query
        // const result = await db.query('SELECT * FROM users WHERE email = $1', [email]);
        // if (result.rows.length === 0) return null;
        // return new User(result.rows[0]);
        console.warn("User.findByEmail not implemented. Replace with actual DB logic.");
        if (email === 'user@example.com') {
            return {
                id: 'some-uuid-123',
                username: 'exampleuser',
                email: 'user@example.com',
                password_hash: '$2b$10$C820fR8QeG4X.z/M2x/D.OQ/iV0K.0R2J.V0U.V0U.V0U.V0U.', // Placeholder for a hashed password
                first_name: 'Example',
                last_name: 'User',
                is_verified: true,
                is_active: true,
                role: 'user'
            };
        }
        return null; // Placeholder
    }

    static async create(userData) {
        // Example: Replace with actual DB insert
        // const { username, email, password_hash, ...rest } = userData;
        // const result = await db.query(
        //     `INSERT INTO users (username, email, password_hash, ...) VALUES ($1, $2, $3, ...) RETURNING *`,
        //     [username, email, password_hash, ...]
        // );
        // return new User(result.rows[0]);
        console.warn("User.create not implemented. Replace with actual DB logic.");
        return { id: 'new-uuid-' + Math.random(), ...userData, is_verified: false, is_active: true, role: 'user', created_at: new Date() }; // Placeholder
    }

    async save() {
        // Example: Replace with actual DB update
        // await db.query(
        //     `UPDATE users SET username=$1, email=$2, ... WHERE id=$3`,
        //     [this.username, this.email, this.id]
        // );
        console.warn("User.save not implemented. Replace with actual DB logic.");
        return this; // Placeholder
    }
}

module.exports = User;