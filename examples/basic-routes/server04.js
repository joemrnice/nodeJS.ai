import { createServer } from 'node:http';
import { URL } from 'node:url';

// ---- Seed data -------------------------------------------------

let idx = 0;

const getAllUsers = [
    { id: ++idx, name: 'Joseph', email: 'joe@gmail.com' },
    { id: ++idx, name: 'Dija', email: 'dija@mail.com' },
    { id: ++idx, name: 'Willy', email: 'willy@gmail.com' },
];

// Default "one user" is just the first user in the list
const getOneUser = getAllUsers[0];

// ---- Indexes (built once, reused for O(1) lookups) --------------

const usersById = new Map(getAllUsers.map((user) => [String(user.id), user]));
const usersByEmail = new Map(
    getAllUsers.map((user) => [user.email.toLowerCase(), user])
);

// ---- Lookup logic (separated, single-responsibility) ------------

function findUserById(id) {
    return usersById.get(String(id)) ?? null;
}

function findUserByEmail(email) {
    if (!email) return null;
    return usersByEmail.get(email.toLowerCase()) ?? null;
}

// ---- Response helpers ---------------------------------------------

function sendJson(res, statusCode, payload) {
    res.writeHead(statusCode, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(payload));
}

function sendNotFound(res, message = '404 Not Found!') {
    sendJson(res, 404, { error: message });
}

// ---- Route handlers -------------------------------------------------

function handleGetOneUser(req, res) {
    sendJson(res, 200, getOneUser);
}

function handleGetAllUsers(req, res) {
    sendJson(res, 200, getAllUsers);
}

function handleGetUserById(req, res, id) {
    const user = findUserById(id);
    if (!user) {
        return sendNotFound(res, `No user found with id "${id}"`);
    }
    sendJson(res, 200, user);
}

function handleGetUserByEmail(req, res, email) {
    const user = findUserByEmail(email);
    if (!user) {
        return sendNotFound(res, `No user found with email "${email}"`);
    }
    sendJson(res, 200, user);
}

// ---- Server / router -------------------------------------------------

const PORT = 3004;

const server04 = createServer((req, res) => {
    if (req.method !== 'GET') {
        return sendNotFound(res);
    }

    const { pathname, searchParams } = new URL(req.url, `http://localhost:${PORT}`);
    const segments = pathname.split('/').filter(Boolean); // e.g. ['users', '123']

    // GET /users/one
    if (pathname === '/users/one') {
        return handleGetOneUser(req, res);
    }

    // GET /users/all
    if (pathname === '/users/all') {
        return handleGetAllUsers(req, res);
    }

    // GET /users/email/:email  -> lookup by email via path param
    // GET /users/email?email=foo@bar.com -> lookup by email via query param
    if (segments[0] === 'users' && segments[1] === 'email') {
        const email = segments[2] ? decodeURIComponent(segments[2]) : searchParams.get('email');
        return handleGetUserByEmail(req, res, email);
    }

    // GET /users/:id  -> lookup by id via path param
    if (segments.length === 2 && segments[0] === 'users') {
        const id = decodeURIComponent(segments[1]);
        return handleGetUserById(req, res, id);
    }

    return sendNotFound(res);
});

server04.listen(PORT, () => {
    console.log(`Server listening on http://localhost:${PORT}`);
});

// make sure to configure package.json type property for esm - { "type":"module" }
// run the server from the terminal with command: node server04.js 
// or use node watchman mode for auto restart for changes - use: node --watch server04.js
