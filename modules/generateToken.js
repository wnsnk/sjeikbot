'use strict';
import passport from 'passport';
import { Strategy } from 'passport-twitch-strategy';
import express, { response } from 'express';
import open from 'open';
import writeDotEnvFile from './editDotEnv.js';
import session from 'express-session';
import logColor from './logColor.js';

/**
 * Handles authorization for user access tokens.
 * @param {string} clientID - Twitch Client ID.
 * @param {string} clientSecret - Twitch Client SECRET.
 * @param {string} scope - The scope of the bot EXAMPLE: 'user:bot user:read:chat user:write:chat'
 * @param {string} dotEnvFile - The location of your .env file. Default: '.env'
 * @param {number} port - The port used for authentication. Default: 3000
 */
export default class tokenGenerator {
    constructor(
        clientID,
        clientSecret,
        accessToken = null,
        refreshToken = null,
        scope,
        dotEnvFile = '.env',
        port = 3000,
    ) {
        this.clientID = clientID;
        this.clientSecret = clientSecret;
        this.scope = scope;
        this.accessToken = accessToken;
        this.refreshToken = refreshToken;
        this.dotEnvFile = dotEnvFile;
        this.port = port;

        this.tokenExpiresIn = null;
        this.validateTokenTries = 0;

        this.authURL = 'https://id.twitch.tv/oauth2/authorize?';
        this.authURL += new URLSearchParams({
            client_id: this.clientID,
            force_verify: true,
            redirect_uri: `http://localhost:${this.port}/auth/twitch`,
            response_type: 'token',
            scope: this.scope,
        }).toString();
    }

    /**
     * Tries authentication with refresh token first. if that fails it starts the manual authentication process
     */
    async tryAuthentication() {
        const authenticationSuccesful =
            await this.authenticateWithRefreshToken();
        if (!authenticationSuccesful) {
            await this.authenticateManually();
        }
    }

    /**
     * Checks if User Access token is (still) valid.
     */
    async validateToken() {
        console.log('VALIDATING TOKEN...');

        try {
            const response = await fetch(
                'https://id.twitch.tv/oauth2/validate',
                {
                    headers: {
                        Authorization: `OAuth ${this.accessToken}`,
                    },
                },
            );
            const result = await response.json();
            console.log(result);

            if (!response.ok) {
                throw new Error(`Response status: ${response.status}`);
            }

            result.tokenExpiresIn = new Date(result.expires_in * 1000);

            if (result.expires_in < 600) {
                await this.tryAuthentication();
            } else {
                logColor('Validated token!', 'green');
            }
        } catch (error) {
            console.log(error);
            logColor('Validation failed', 'yellow');
            await this.tryAuthentication();
        }
    }

    /**
     * Tries authentication via refresh token.
     * @returns true/false depending if authentication is successfull
     */
    async authenticateWithRefreshToken() {
        console.log('Trying to authenticate with refresh token...');
        const url = 'https://id.twitch.tv/oauth2/token';
        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    client_id: this.clientID,
                    client_secret: this.clientSecret,
                    grant_type: 'refresh_token',
                    refresh_token: encodeURI(this.refreshToken),
                }),
            });
            const result = await response.json();
            if (!response.ok) {
                throw new Error(
                    JSON.stringify({
                        responseStatus: response.status,
                        msg: result.message,
                    }),
                );
            }

            this.accessToken = result.access_token;
            this.refreshToken = result.refresh_token;
            writeDotEnvFile(
                this.dotEnvFile,
                this.accessToken,
                this.refreshToken,
            );
            logColor('AUTHENTICATION WITH REFRESH TOKEN: SUCCES', 'green');
            return true;
        } catch (error) {
            console.log(error.message);
            logColor('AUTHENTICATION WITH REFRESH TOKEN: FAILED', 'red');
            return false;
        }
    }

    /**
     * Opens browser and asks user to authorize. If succesfull it updates the .env file with a new access token.
     */
    async authenticateManually() {
        this.app = express();
        this.server = this.app.listen(this.port);
        console.log('Starting manual authentication...');
        return new Promise((resolve, reject) => {
            this.app.use(
                session({
                    secret: 'secret',
                    resave: false,
                    saveUninitialized: false,
                }),
            );
            this.app.use(passport.initialize());
            this.app.use(passport.session());
            passport.use(
                'twitch',
                new Strategy(
                    {
                        clientID: this.clientID,
                        clientSecret: this.clientSecret,
                        callbackURL: `http://localhost:${this.port}/auth/twitch/callback`,
                        scope: this.scope,
                    },
                    function (accessToken, refreshToken, profile, done) {
                        writeDotEnvFile(
                            this.dotEnvFile,
                            accessToken,
                            refreshToken,
                        );
                        logColor(
                            `Succes! Bot authenticated by: ${profile.login}`,
                            'green',
                        );
                        this.authenticated = true;
                        this.accessToken = accessToken;
                        this.refreshToken = refreshToken;
                        done(null, profile);
                        this.server.close();
                        resolve(profile);
                    }.bind(this),
                ),
            );

            passport.serializeUser(function (user, done) {
                done(null, user);
            });

            passport.deserializeUser(function (user, done) {
                done(null, user);
            });
            this.app.get('/', (req, res) => {
                if (!this.authenticated) {
                    res.send(`<a href=${this.authURL}>Authenticate</a>`);
                } else {
                    res.send('Already authenticated');
                }
            });
            this.app.get(
                '/auth/twitch',
                passport.authenticate('twitch'),
                function (req, res) {
                    console.log('auth/twitch');
                },
            );
            this.app.get(
                '/auth/twitch/callback',
                passport.authenticate('twitch', { failureRedirect: '/' }),
                function (req, res) {
                    // Successful authentication, redirect home.
                    res.redirect('/');
                },
            );
            this.app.listen(this.port, () => {
                console.log(
                    `Started authentication on:  http://localhost:${this.port}`,
                );
            });
            open(this.authURL);
        });
    }
}
